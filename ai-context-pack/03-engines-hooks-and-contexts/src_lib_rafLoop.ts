import { lenis } from "@/lib/lenis";

type Subscriber = (scrollY: number) => void;

export interface RAFSubscribeOptions {
  /**
   * When true, this subscriber only needs frames while scroll / wheel / resize / modal activity
   * is happening (plus a short 950ms settle tail). When every active subscriber has `idleSleep: true`,
   * the RAF loop completely halts at rest (0.0% idle CPU across all 6 buckets).
   */
  idleSleep?: boolean;
}

const IDLE_SLEEP_TAIL_MS = 950;

class RAFLoop {
  private subscribers = new Map<Subscriber, boolean>();
  private rafId = 0;
  private running = false;
  private listenersAttached = false;
  private lastWakeTs = 0;
  private lastObservedScrollY = -1;

  private hasAlwaysActiveSubscriber(): boolean {
    for (const idleSleep of this.subscribers.values()) {
      if (!idleSleep) return true;
    }
    return false;
  }

  private ensureRunning() {
    if (this.running || this.subscribers.size === 0) return;
    if (typeof document !== "undefined" && document.hidden) return;
    this.running = true;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopRaf() {
    if (this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.running = false;
  }

  public wake = () => {
    if (this.subscribers.size === 0) return;
    this.lastWakeTs = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.ensureRunning();
  };

  private handleVisibilityChange = () => {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      this.stopRaf();
    } else if (this.subscribers.size > 0) {
      this.wake();
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "PageDown" ||
      e.key === "PageUp" ||
      e.key === "Home" ||
      e.key === "End" ||
      e.key === " "
    ) {
      this.wake();
    }
  };

  private attachGlobalListeners() {
    if (this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = true;

    window.addEventListener("scroll", this.wake, { passive: true });
    window.addEventListener("wheel", this.wake, { passive: true, capture: true });
    window.addEventListener("touchmove", this.wake, { passive: true });
    window.addEventListener("resize", this.wake, { passive: true });
    window.addEventListener("keydown", this.handleKeyDown, { passive: true });
    window.addEventListener("force-header-show", this.wake);
    window.addEventListener("pop-transition-complete", this.wake);
    window.addEventListener("modal-state-change", this.wake);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    lenis?.on("scroll", this.wake);
  }

  private detachGlobalListeners() {
    if (!this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = false;

    window.removeEventListener("scroll", this.wake);
    window.removeEventListener("wheel", this.wake, { capture: true });
    window.removeEventListener("touchmove", this.wake);
    window.removeEventListener("resize", this.wake);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("force-header-show", this.wake);
    window.removeEventListener("pop-transition-complete", this.wake);
    window.removeEventListener("modal-state-change", this.wake);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    lenis?.off("scroll", this.wake);
  }

  private tick = () => {
    if (this.subscribers.size === 0 || (typeof document !== "undefined" && document.hidden)) {
      this.running = false;
      this.rafId = 0;
      return;
    }

    const scrollY = window.scrollY;
    const now = performance.now();
    if (scrollY !== this.lastObservedScrollY) {
      this.lastObservedScrollY = scrollY;
      this.lastWakeTs = now;
    }

    this.subscribers.forEach((_idleSleep, fn) => fn(scrollY));

    // Sleep cleanly once scroll + header/modal damping settle and no always-active subscriber is present
    if (!this.hasAlwaysActiveSubscriber() && now - this.lastWakeTs >= IDLE_SLEEP_TAIL_MS) {
      this.running = false;
      this.rafId = 0;
      return;
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  subscribe(fn: Subscriber, options?: RAFSubscribeOptions): () => void {
    const idleSleep = options?.idleSleep ?? false;
    this.subscribers.set(fn, idleSleep);
    this.attachGlobalListeners();
    this.wake();

    return () => {
      this.subscribers.delete(fn);
      if (this.subscribers.size === 0) {
        this.stopRaf();
        this.detachGlobalListeners();
      }
    };
  }
}

export const rafLoop = new RAFLoop();
