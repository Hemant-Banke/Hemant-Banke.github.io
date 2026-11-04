import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Figure } from "../content/types";
import { useReducedMotion } from "../lib/hooks";

const MIN = 1;
const MAX = 8;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface View {
  s: number; // scale
  x: number; // translation (px) of the image centre from the stage centre
  y: number;
}
const FIT: View = { s: 1, x: 0, y: 0 };

type Pt = { x: number; y: number };

/**
 * In-page image viewer for a note's figures: a terminal-framed overlay with
 * zoom (wheel / pinch / buttons / double-click on the image), drag-to-pan
 * (bounded to the image's edges), and ←/→ or a swipe between figures.
 * Esc or the backdrop closes it.
 *
 * Cursor contract: on the image, zoom-in at fit and grab when zoomed;
 * grabbing everywhere while a drag is live; plain arrow elsewhere; buttons
 * are buttons.
 */
export default function ImageViewer({
  figures,
  index,
  onIndex,
  onClose,
  leaving = false,
}: {
  figures: Figure[];
  index: number;
  leaving?: boolean; // playing the exit animation; ignore input
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>(FIT);
  const viewRef = useRef(view);
  viewRef.current = view;
  const raf = useRef(0);
  const reduced = useReducedMotion();
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, Pt>());
  const gesture = useRef<{
    start: View;
    sx: number; // single-pointer start (pan / swipe)
    sy: number;
    dist: number; // pinch start distance (0 = not pinching)
    m: Pt; // pinch midpoint, stage-centre coords
    moved: boolean;
  } | null>(null);

  const fig = figures[index];
  const n = figures.length;

  // Change figure and drop back to fit in the same render, so the new image
  // never shows (or animates out of) the previous one's zoom.
  const go = useCallback(
    (d: number) => {
      cancelAnimationFrame(raf.current);
      animating.current = false;
      setView(FIT);
      gesture.current = null;
      pointers.current.clear();
      setDragging(false);
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex],
  );

  /** Keep the image covering the stage when larger than it, centred when not. */
  const bound = useCallback((v: View): View => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img || v.s <= MIN) return FIT;
    // offsetWidth/Height are the fitted layout size, before the transform.
    const mx = Math.max(0, (img.offsetWidth * v.s - stage.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * v.s - stage.clientHeight) / 2);
    return { s: v.s, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
  }, []);

  // Point (client coords) → coords relative to the stage centre.
  const local = (cx: number, cy: number): Pt => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2) };
  };

  // Zoom to scale `s` keeping stage point p fixed on screen, then bound.
  const zoomAbout = useCallback(
    (v: View, s: number, p: Pt): View => {
      const ns = clamp(s, MIN, MAX);
      if (ns === MIN) return FIT;
      const k = ns / v.s;
      return bound({ s: ns, x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k });
    },
    [bound],
  );
  // Discrete zooms (buttons, keys, double-click) step the scale over a few
  // frames, always re-deriving the view from the same start + anchor so the
  // anchor stays put. Wheel / pinch / drag never animate — they cancel this.
  const animating = useRef(false);
  const targetS = useRef(1);
  const stopAnim = useCallback(() => {
    cancelAnimationFrame(raf.current);
    animating.current = false;
  }, []);
  const zoomTo = useCallback(
    (s: number, p: Pt = { x: 0, y: 0 }) => {
      stopAnim();
      const start = viewRef.current;
      const end = clamp(s, MIN, MAX);
      targetS.current = end;
      if (reduced || end === start.s) {
        setView(zoomAbout(start, end, p));
        return;
      }
      const t0 = performance.now();
      const D = 140;
      animating.current = true;
      const step = (now: number) => {
        const u = Math.min(1, (now - t0) / D);
        const e = 1 - (1 - u) ** 3; // ease-out
        setView(zoomAbout(start, start.s * (end / start.s) ** e, p));
        if (u < 1) raf.current = requestAnimationFrame(step);
        else animating.current = false;
      };
      raf.current = requestAnimationFrame(step);
    },
    [reduced, stopAnim, zoomAbout],
  );
  // Repeated presses compound from where the zoom is heading, not from a
  // mid-animation frame.
  const zoomBy = useCallback(
    (f: number) => zoomTo((animating.current ? targetS.current : viewRef.current.s) * f),
    [zoomTo],
  );
  const fit = useCallback(() => zoomTo(1), [zoomTo]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Scroll lock + focus handoff. Lock on <html>, not <body>: html has
  // overflow-x: clip, so a body overflow wouldn't reach the viewport — it'd
  // make body its own scroll container and un-stick the sticky nav (the
  // "header jumps" bug). The stable gutter stops a sideways shift when the
  // scrollbar goes away.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const root = document.documentElement;
    const prev = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    return () => {
      root.style.overflow = prev.overflow;
      root.style.scrollbarGutter = prev.gutter;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // While the viewer is up, the site header slides out of the top margin;
  // it slides back in as the viewer starts closing (see .nav in app.css).
  useEffect(() => {
    const root = document.documentElement;
    if (leaving) {
      delete root.dataset.viewer;
      return;
    }
    root.dataset.viewer = "open";
    return () => {
      delete root.dataset.viewer;
    };
  }, [leaving]);

  useEffect(() => {
    if (leaving) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "+" || e.key === "=") zoomBy(1.4);
      else if (e.key === "-" || e.key === "_") zoomBy(1 / 1.4);
      else if (e.key === "0") fit();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, zoomBy, fit, leaving]);

  // Wheel zoom about the cursor (needs a non-passive listener), and
  // re-bound the pan when the window resizes.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopAnim();
      const p = local(e.clientX, e.clientY);
      // line/page-mode wheels report tiny deltas; normalise to pixels
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
      const f = Math.exp(-clamp(dy, -60, 60) * (e.ctrlKey ? 0.01 : 0.004));
      setView((v) => zoomAbout(v, v.s * f, p));
    };
    const onResize = () => setView((v) => bound(v));
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [bound, zoomAbout, stopAnim]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // No text selection / native image drag from inside the stage.
    e.preventDefault();
    stopAnim();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 1) {
      gesture.current = {
        start: view,
        sx: e.clientX,
        sy: e.clientY,
        dist: 0,
        m: { x: 0, y: 0 },
        moved: false,
      };
    } else if (pts.length === 2) {
      const [a, b] = pts;
      gesture.current = {
        start: view,
        sx: 0,
        sy: 0,
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        m: local((a.x + b.x) / 2, (a.y + b.y) / 2),
        moved: true,
      };
      setDragging(true); // live gesture: track fingers without easing
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length >= 2 && g.dist > 0) {
      const [a, b] = pts;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      setView(zoomAbout(g.start, g.start.s * (d / g.dist), g.m));
      return;
    }
    const dx = e.clientX - g.sx;
    const dy = e.clientY - g.sy;
    if (!g.moved && Math.hypot(dx, dy) > 3) {
      g.moved = true;
      if (g.start.s > 1) setDragging(true);
    }
    if (g.moved && g.start.s > 1) {
      setView(bound({ s: g.start.s, x: g.start.x + dx, y: g.start.y + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) {
      // Pinch → one finger left: continue as a pan from here.
      const [p] = [...pointers.current.values()];
      gesture.current = { start: view, sx: p.x, sy: p.y, dist: 0, m: { x: 0, y: 0 }, moved: true };
      return;
    }
    gesture.current = null;
    setDragging(false);
    // Swipe between figures when not zoomed in.
    if (g && wasSingle && g.start.s === 1 && n > 1) {
      const dx = e.clientX - g.sx;
      const dy = e.clientY - g.sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }
  };

  // Double-click toggles zoom — only on the image itself, so fast clicks on
  // the ‹ › buttons (or the empty stage) can never trigger it.
  const onImgDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (viewRef.current.s > 1) fit();
    else zoomTo(2.5, local(e.clientX, e.clientY));
  };

  if (!fig) return null;

  const zoomed = view.s > 1;
  return createPortal(
    <div
      className={"iv" + (dragging ? " is-dragging" : "") + (leaving ? " is-leaving" : "")}
      role="dialog"
      aria-modal="true"
      aria-label={`figure ${index + 1} of ${n}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="iv-win">
        <div className="iv-bar">
          <span className="iv-title">
            <span className="iv-num">
              fig. {index + 1}/{n}
            </span>
            {fig.caption && <span className="iv-cap">{fig.caption}</span>}
          </span>
          <span className="iv-tools">
            <button type="button" onClick={() => zoomBy(1 / 1.4)} aria-label="zoom out">
              −
            </button>
            <span className="iv-zoom" aria-live="polite">
              {Math.round(view.s * 100)}%
            </span>
            <button type="button" onClick={() => zoomBy(1.4)} aria-label="zoom in">
              +
            </button>
            <button type="button" onClick={fit} aria-label="fit to window">
              fit
            </button>
            <a
              href={fig.src}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="open original in a new tab"
            >
              ↗
            </a>
            <button type="button" ref={closeRef} onClick={onClose} aria-label="close">
              ✕
            </button>
          </span>
        </div>

        <div
          className={"iv-stage" + (zoomed ? " is-zoomed" : "")}
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <img
            key={fig.src}
            ref={imgRef}
            src={fig.src}
            alt={fig.caption ?? `figure ${index + 1}`}
            draggable={false}
            onDoubleClick={onImgDoubleClick}
            onDragStart={(e) => e.preventDefault()}
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
          />
          {n > 1 && (
            <>
              <button
                type="button"
                className="iv-nav iv-prev"
                onClick={() => go(-1)}
                onDoubleClick={(e) => e.stopPropagation()}
                aria-label="previous figure"
              >
                ‹
              </button>
              <button
                type="button"
                className="iv-nav iv-next"
                onClick={() => go(1)}
                onDoubleClick={(e) => e.stopPropagation()}
                aria-label="next figure"
              >
                ›
              </button>
            </>
          )}
        </div>

        <div className="iv-foot dim">
          scroll / pinch to zoom · drag to pan · double-click image to toggle · ←/→ · esc
        </div>
      </div>
    </div>,
    document.body,
  );
}
