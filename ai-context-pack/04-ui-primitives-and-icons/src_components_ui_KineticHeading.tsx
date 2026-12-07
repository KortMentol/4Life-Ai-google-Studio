/**
 * @module src/components/ui/KineticHeading.tsx
 * @description Canonical, zero-WebGL kinetic heading reveal for all 7 pages (see src/styles/DESIGN_SYSTEM.md).
 *
 * Modes:
 * - "statement": Monumental staggered word-by-word architectural masked rise (max 1-2 per page).
 *   * Desktop High: staggered word masked rise (y: 112% -> 0%, stagger 55ms, 0.88s) + optical focus
 *     (blur(8px) -> blur(0px)) that clears `filter` to "none" on settle.
 *   * Desktop Mid: pure compositor staggered word masked rise (0 blur).
 * - "section": Crisp staggered word masked rise (y: 105% -> 0%, stagger 45ms, 0.78s) for standard section H2s.
 * - Low / Touch: lightweight whole-block fade-up (y: 20px -> 0, zero per-word DOM spans).
 *
 * Guarantees:
 * - Triggers inside the eye's reading zone (`margin: "0px 0px -14% 0px"`) so the user clearly sees
 *   the reveal play during Lenis scroll instead of finishing off-screen at the bottom edge.
 * - Strictly `once: true` — headings never disappear or re-jump on upward scroll.
 * - Generous inline mask bleed (`padding: 0.14em 0.08em; margin: -0.14em -0.08em`) prevents clipping
 *   Cormorant Garamond Italic overhangs or Cyrillic descenders (`у`, `д`, `р`, `ф`).
 * - Zero animation on `prefers-reduced-motion: reduce`.
 */

import { useIsMobile } from "@/hooks/useIsMobile";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { motion, useInView, useReducedMotion } from "framer-motion";
import React, { useMemo, useRef, useState } from "react";

export type KineticHeadingTag = "h1" | "h2" | "h3" | "p" | "blockquote";
export type KineticHeadingVariant = "statement" | "section";

export interface KineticHeadingProps {
  as?: KineticHeadingTag;
  variant?: KineticHeadingVariant;
  className?: string;
  style?: Omit<React.CSSProperties, "pathLength" | "pathOffset" | "pathSpacing">;
  delay?: number;
  children: React.ReactNode;
}

const SWISS_EASE: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TokenizeContext {
  wordIndex: number;
  isInView: boolean;
  hasSettled: boolean;
  baseDelay: number;
  staggerSec: number;
  durationSec: number;
  initialY: string;
  useOpticalBlur: boolean;
  totalWords: number;
  onLastWordComplete: () => void;
}

function countWordsInNode(node: React.ReactNode): number {
  if (typeof node === "string") {
    const matches = node.trim().split(/\s+/).filter(Boolean);
    return matches.length;
  }
  if (typeof node === "number") {
    return 1;
  }
  if (Array.isArray(node)) {
    return node.reduce((sum, child) => sum + countWordsInNode(child), 0);
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return countWordsInNode(node.props.children);
  }
  return 0;
}

function tokenizeChildren(node: React.ReactNode, ctx: TokenizeContext, keyPrefix = "kw"): React.ReactNode {
  if (typeof node === "string" || typeof node === "number") {
    const text = String(node);
    const parts = text.split(/(\s+)/);
    return parts.map((part, i) => {
      if (!part) return null;
      if (/^\s+$/.test(part)) {
        return <React.Fragment key={`${keyPrefix}-sp-${i}`}>{part}</React.Fragment>;
      }

      const idx = ctx.wordIndex;
      ctx.wordIndex += 1;
      const isLastWord = idx === ctx.totalWords - 1;
      const wordDelay = ctx.baseDelay + idx * ctx.staggerSec;

      const initialState = ctx.useOpticalBlur
        ? { y: ctx.initialY, opacity: 0, filter: "blur(8px)" }
        : { y: ctx.initialY, opacity: 0 };

      const animateState = ctx.isInView
        ? ctx.useOpticalBlur
          ? { y: "0%", opacity: 1, filter: "blur(0px)" }
          : { y: "0%", opacity: 1 }
        : initialState;

      return (
        <span
          key={`${keyPrefix}-w-${idx}`}
          style={{
            display: "inline-block",
            overflow: ctx.hasSettled ? "visible" : "clip",
            verticalAlign: "bottom",
            padding: "0.14em 0.08em",
            margin: "-0.14em -0.08em",
          }}
        >
          <motion.span
            style={{
              display: "inline-block",
              willChange: ctx.hasSettled ? "auto" : ctx.useOpticalBlur ? "transform, opacity, filter" : "transform, opacity",
              filter: !ctx.useOpticalBlur || ctx.hasSettled ? "none" : undefined,
            }}
            initial={initialState}
            animate={animateState}
            transition={{
              duration: ctx.durationSec,
              delay: wordDelay,
              ease: SWISS_EASE,
            }}
            onAnimationComplete={() => {
              if (ctx.isInView && isLastWord && !ctx.hasSettled) {
                ctx.onLastWordComplete();
              }
            }}
          >
            {part}
          </motion.span>
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <React.Fragment key={`${keyPrefix}-arr-${i}`}>
        {tokenizeChildren(child, ctx, `${keyPrefix}-${i}`)}
      </React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    if (node.props.children === undefined || node.props.children === null) {
      return node;
    }
    return React.cloneElement(
      node,
      undefined,
      tokenizeChildren(node.props.children, ctx, `${keyPrefix}-el`),
    );
  }

  return node;
}

const KineticHeading: React.FC<KineticHeadingProps> = ({
  as = "h2",
  variant = "section",
  className = "",
  style,
  delay = 0,
  children,
}) => {
  const tier = usePerformanceTier();
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLElement>(null);
  const [hasSettled, setHasSettled] = useState(false);

  // Reading-zone trigger: waits until heading is ~14% inside the viewport so the user clearly
  // watches the reveal assemble right in front of them during Lenis scroll (strictly once: true).
  const isInView = useInView(headingRef, {
    once: true,
    amount: 0.25,
    margin: "0px 0px -14% 0px",
  });

  const totalWords = useMemo(() => countWordsInNode(children), [children]);

  const isDesktopHigh = !isMobile && tier === "high";
  const useStaggeredWords = !isMobile && tier !== "low" && totalWords > 0 && totalWords <= 24;
  const staggerSec = variant === "statement" ? 0.055 : 0.045;
  const durationSec = variant === "statement" ? 0.88 : 0.78;

  // Deterministic settle guarantee: even if the user toggles tier live in Effects Debug
  // mid-transition, release clip/filter/will-change cleanly right after the final word lands.
  React.useEffect(() => {
    if (!isInView || hasSettled || prefersReducedMotion) return;
    const totalMs = useStaggeredWords
      ? Math.ceil((delay + Math.max(0, totalWords - 1) * staggerSec + durationSec + 0.12) * 1000)
      : Math.ceil((delay + (isMobile ? 0.6 : 0.72) + 0.12) * 1000);
    const timer = window.setTimeout(() => setHasSettled(true), totalMs);
    return () => window.clearTimeout(timer);
  }, [isInView, hasSettled, prefersReducedMotion, useStaggeredWords, delay, totalWords, staggerSec, durationSec, isMobile]);

  const Tag = as as React.ElementType;

  if (prefersReducedMotion) {
    return (
      <Tag className={className} style={style} data-kinetic-heading={variant} data-kinetic-settled="true">
        {children}
      </Tag>
    );
  }

  // Low Tier / Mobile Touch: calm whole-block fade-up (0 extra word spans)
  if (!useStaggeredWords) {
    return (
      <Tag
        ref={headingRef}
        className={className}
        style={style}
        data-kinetic-heading={variant}
        data-kinetic-settled={hasSettled ? "true" : "false"}
      >
        <motion.span
          style={{ display: "block" }}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: isMobile ? 0.6 : 0.72, delay, ease: SWISS_EASE }}
          onAnimationComplete={() => {
            if (isInView && !hasSettled) setHasSettled(true);
          }}
        >
          {children}
        </motion.span>
      </Tag>
    );
  }

  const useOpticalBlur = variant === "statement" && isDesktopHigh;
  const ctx: TokenizeContext = {
    wordIndex: 0,
    isInView,
    hasSettled,
    baseDelay: delay,
    staggerSec,
    durationSec,
    initialY: variant === "statement" ? "112%" : "105%",
    useOpticalBlur,
    totalWords,
    onLastWordComplete: () => setHasSettled(true),
  };

  return (
    <Tag
      ref={headingRef}
      className={className}
      style={style}
      data-kinetic-heading={variant}
      data-kinetic-settled={hasSettled ? "true" : "false"}
    >
      {tokenizeChildren(children, ctx)}
    </Tag>
  );
};

export default React.memo(KineticHeading);
