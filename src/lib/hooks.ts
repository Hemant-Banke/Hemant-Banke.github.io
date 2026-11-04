import { useEffect, useState } from "react";
import { site } from "../data/site";

/** True when the visitor prefers reduced motion; kept in sync live. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/**
 * Drives an animation loop only while `el` is on screen and the tab is in the
 * foreground. Returns a teardown that also stops the loop.
 */
export function whileVisible(
  el: Element,
  start: () => void,
  stop: () => void,
): () => void {
  let onScreen = false;
  const sync = () => {
    if (onScreen && document.visibilityState === "visible") start();
    else stop();
  };
  const io = new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting;
      sync();
    },
    { threshold: 0 },
  );
  io.observe(el);
  document.addEventListener("visibilitychange", sync);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    stop();
  };
}

/** True on devices that can actually hover (mouse/trackpad), false on touch. */
export function useHasHover(): boolean {
  const [hover, setHover] = useState(
    () =>
      typeof matchMedia === "undefined" ||
      matchMedia("(hover: hover) and (pointer: fine)").matches,
  );
  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => setHover(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return hover;
}

/** Tracks whether the viewport is at/under `px` wide (default 720). */
export function useIsNarrow(px = 720): boolean {
  const [narrow, setNarrow] = useState(
    () => typeof matchMedia !== "undefined" && matchMedia(`(max-width:${px}px)`).matches,
  );
  useEffect(() => {
    const mq = matchMedia(`(max-width:${px}px)`);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [px]);
  return narrow;
}

/**
 * Close a popover on Esc or on a pointer-down outside `ref` (which should wrap
 * both the trigger and the popover, so clicking the trigger still toggles).
 */
export function useDismiss(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  close: () => void,
): void {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, ref, close]);
}

/**
 * Sets the tab title: "<page> | <name>", or just the name when `page` is
 * omitted (the home page).
 */
export function useDocumentTitle(page?: string): void {
  useEffect(() => {
    document.title = page ? `${page} | ${site.name}` : site.name;
  }, [page]);
}

/**
 * Keeps something mounted for `ms` after `open` turns false, so it can play
 * an exit animation. `leaving` is true during that window (put it on a
 * class). Under reduced motion it unmounts immediately.
 */
export function usePresence(
  open: boolean,
  ms: number,
): { mounted: boolean; leaving: boolean } {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (reduced) {
      setMounted(false);
      return;
    }
    const t = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(t);
  }, [open, ms, reduced]);
  return { mounted: open || mounted, leaving: !open && mounted };
}
