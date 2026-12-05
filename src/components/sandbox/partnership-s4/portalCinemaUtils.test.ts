import assert from "node:assert/strict";
import test from "node:test";
import {
  CHAPTER_SCROLL_DETENTS,
  PORTAL_CHAPTER_COPY,
  PORTAL_EXIT_COORDINATES,
  PORTAL_EXIT_COPY,
  PORTAL_MANIFESTO,
  computePortalTimelineState,
  expDamp,
} from "./portalCinemaUtils";

test("aperture slit starts framed with visible manifesto and opens cleanly by 0.24", () => {
  const start = computePortalTimelineState(0);
  assert.equal(start.apertureOpen, 0);
  assert.ok(start.clipInsetTop >= 40, "expected generous top clearance for 2-line display headline");
  assert.ok(start.clipInsetBottom >= 12, "expected lower margin for Phase 0 lead & scroll cue");
  assert.ok(start.clipInsetX >= 20, "expected initial horizontal slit inset");
  assert.equal(start.headlineOpacity, 1);
  assert.equal(start.activeChapterIndex, 0);

  const open = computePortalTimelineState(0.25);
  assert.equal(open.apertureOpen, 1);
  assert.equal(open.clipInsetTop, 0);
  assert.equal(open.clipInsetBottom, 0);
  assert.equal(open.clipInsetX, 0);
  assert.equal(open.headlineOpacity, 0);
  assert.ok(open.chromeOpacity > 0.8);
});

test("chapter detents settle cleanly onto chapters 01, 02, and 03 with zero active wipe", () => {
  CHAPTER_SCROLL_DETENTS.forEach((detent, expectedIdx) => {
    const state = computePortalTimelineState(detent);
    assert.equal(state.activeChapterIndex, expectedIdx);
    assert.equal(state.fromIndex, expectedIdx);
    assert.equal(state.toIndex, expectedIdx);
    assert.equal(state.wipeProgress, 0);
    assert.equal(state.captionOpacity, 1);
  });
});

test("prism wipe midpoints interpolate smoothly between adjacent chapters", () => {
  const mid01 = computePortalTimelineState(0.5);
  assert.equal(mid01.fromIndex, 0);
  assert.equal(mid01.toIndex, 1);
  assert.ok(mid01.wipeProgress > 0.45 && mid01.wipeProgress < 0.55);

  const mid12 = computePortalTimelineState(0.8);
  assert.equal(mid12.fromIndex, 1);
  assert.equal(mid12.toIndex, 2);
  assert.ok(mid12.wipeProgress > 0.45 && mid12.wipeProgress < 0.55);
});

test("expDamp is frame-rate independent between 60Hz and 240Hz", () => {
  let v60 = 0;
  for (let i = 0; i < 60; i += 1) {
    v60 = expDamp(v60, 1, 7.5, 1 / 60);
  }
  let v240 = 0;
  for (let i = 0; i < 240; i += 1) {
    v240 = expDamp(v240, 1, 7.5, 1 / 240);
  }
  assert.ok(Math.abs(v60 - v240) < 0.001, `60Hz (${v60}) and 240Hz (${v240}) must match`);
});

test("Layer-1 Russian editorial copy obeys forbidden jargon & zero-emoji constitution", () => {
  const allCopy = [
    PORTAL_MANIFESTO.eyebrow,
    PORTAL_MANIFESTO.displayLine1,
    PORTAL_MANIFESTO.displayLine2Italic,
    PORTAL_MANIFESTO.lead,
    PORTAL_MANIFESTO.scrollCue,
    ...PORTAL_CHAPTER_COPY.flatMap((c) => [
      c.shortLabel,
      c.eyebrow,
      c.title,
      c.lead,
      c.coordinate,
      c.alt,
    ]),
    ...PORTAL_EXIT_COORDINATES.flatMap((c) => [c.label, c.value]),
    PORTAL_EXIT_COPY.eyebrow,
    PORTAL_EXIT_COPY.statement,
    PORTAL_EXIT_COPY.primaryCta,
    PORTAL_EXIT_COPY.secondaryCta,
  ].join(" | ");

  const forbiddenPatterns: ReadonlyArray<{ label: string; regex: RegExp }> = [
    { label: "LP jargon", regex: /\bLP\b/i },
    { label: "TV jargon", regex: /\bTV\b/ },
    { label: "L3V jargon", regex: /\bL3V\b/i },
    { label: "RC 67 jargon", regex: /РЦ\s*67/i },
    { label: "NPD jargon", regex: /\bНПД\b/i },
    { label: "64% payout claim", regex: /64\s*%/ },
    { label: "pharmacy bash", regex: /аптек/i },
    { label: "Vineyard / Utah Layer-2", regex: /Vineyard|Utah|Юта/i },
    { label: "slang banks from hands", regex: /банки\s+с\s+рук/i },
    { label: "buddy referral cliché", regex: /\bдругу\b/i },
    { label: "Rapid Rewards jargon", regex: /Rapid\s*Rewards/i },
    { label: "wholesale misnomer", regex: /\bопт(овая|овый|ом)?\b/i },
    { label: "Unicode emojis", regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u },
  ];

  for (const rule of forbiddenPatterns) {
    assert.equal(
      rule.regex.test(allCopy),
      false,
      `Forbidden Layer-1 pattern matched (${rule.label})`,
    );
  }
});
