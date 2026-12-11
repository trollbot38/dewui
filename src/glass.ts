import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from "react";

import { bloom, SLOP_PX, TOUCH_WAIT_MS } from "./press";
import {
  type Bump,
  onResize,
  outline,
  PAD,
  settled,
  type Spring,
  stepSpring,
  stillMotion,
} from "./shape";

/** The membrane: quick, and loose enough to overshoot and wobble once as it settles. */
export const MEMBRANE = { omega: 22, zeta: 0.36 };
/** The reach of the swell breathes on a slower, looser spring, out of step with its height: that is the liquid. */
export const REACH = { omega: 13, zeta: 0.4 };
/** How far the outline swells under the finger, in px. */
export const SWELL_PX = 7;

type State = {
  swell: Spring;
  reach: Spring;
  x: number;
  y: number;
  start: { x: number; y: number; id: number } | null;
  frame: number;
  last: number;
  /** The timer of a finger's press that waits to see whether the finger scrolls. */
  wait: number;
};

function radii(el: HTMLElement): [number, number, number, number] {
  const cs = getComputedStyle(el);
  const px = (v: string) => parseFloat(v) || 0;
  return [
    px(cs.borderTopLeftRadius),
    px(cs.borderTopRightRadius),
    px(cs.borderBottomRightRadius),
    px(cs.borderBottomLeftRadius),
  ];
}

/** A pull that gets harder the further it goes, and never passes `limit`. */
function rubber(d: number, limit: number): number {
  return Math.sign(d) * limit * (1 - 1 / ((Math.abs(d) * 0.55) / limit + 1));
}

/** Everything that bends by itself: a touchable part belongs to the nearest of these around it. */
const HOSTS =
  ".dew-cnt, .dew-ctl, .dew-seg, .dew-switch, .dew-search, .dew-slide, .dew-bend, [data-dew-live]";

/**
 * A part inside an element that bends (a knob, the lens on the chosen segment, a tick circle: class `dew-inner`)
 * swells with the outline around it. `x` and `y` are the touch, in px from the element's top-left corner.
 */
export function bendParts(el: HTMLElement, x: number, y: number, bump: Bump) {
  const parts = el.querySelectorAll<HTMLElement>(".dew-inner");
  if (!parts.length) return;
  const hr = el.getBoundingClientRect();
  const kx = el.offsetWidth ? hr.width / el.offsetWidth : 1;
  for (const part of parts) {
    if (part.closest(HOSTS) !== el) continue;
    const r = part.getBoundingClientRect();
    const k = part.offsetWidth ? r.width / part.offsetWidth : 1;
    const pw = part.offsetWidth - 2 * PAD;
    const ph = part.offsetHeight - 2 * PAD;
    if (pw <= 0 || ph <= 0) continue;
    // The nearer the finger is to the part, the more the part swells; far from it, the part keeps its shape.
    const px = (hr.left + x * kx - r.left) / k - PAD;
    const py = (hr.top + y * kx - r.top) / k - PAD;
    const away = Math.hypot(
      Math.max(0, -px, px - pw),
      Math.max(0, -py, py - ph),
    );
    const inner: Bump = {
      x: px,
      y: py,
      amp:
        Math.sign(bump.amp) *
        Math.min(Math.abs(bump.amp), ph * 0.2) *
        Math.exp(-((away / bump.reach) ** 2)),
      reach: bump.reach,
    };
    part.style.clipPath = `path("${outline(pw, ph, [999, 999, 999, 999], [inner])}")`;
  }
}

/**
 * Glass that behaves like liquid under a finger. The element holds a `.dew-glass` body (the material, clipped to the
 * outline), a `.dew-rim` svg (the outline's light) and optionally a `.dew-label`.
 *
 * Touched, only the part of the outline near the finger swells, and what is written there grows a little with it. The
 * swell follows the finger, and on release it falls back past flat and settles. Colour blooms from the touch inside the
 * body. With `gel`, the whole control also leans a few px after a finger that drags away.
 */
export function useGlass<T extends HTMLElement>(
  opts: {
    gel?: boolean;
    /** Runs when a press shows: at once for a mouse or pen, after `TOUCH_WAIT_MS` for a finger that did not scroll. */
    onPress?: () => void;
    /** More swells to draw on the outline, for an element that moves on its own. Call `draw` after changing them. */
    extra?: RefObject<Bump[]>;
  } = {},
) {
  const host = useRef<T | null>(null);
  const more = useRef(opts.extra);
  const onPress = useRef(opts.onPress);
  onPress.current = opts.onPress;
  const state = useRef<State>({
    swell: { x: 0, v: 0, to: 0 },
    reach: { x: 0, v: 0, to: 0 },
    x: 0,
    y: 0,
    start: null,
    frame: 0,
    last: 0,
    wait: 0,
  });

  const draw = useCallback(() => {
    const el = host.current;
    if (!el) return;
    const s = state.current;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const body = el.querySelector<HTMLElement>(":scope > .dew-glass");
    const rim = el.querySelector<SVGSVGElement>(":scope > .dew-rim");
    const bumps: Bump[] = [
      {
        x: s.x,
        y: s.y,
        amp: Math.min(SWELL_PX, h * 0.16) * s.swell.x,
        reach: Math.max(26, Math.min(h, 64) * 0.8) * (1 + 0.3 * s.reach.x),
      },
    ];
    const d = outline(w, h, radii(el), [
      ...bumps,
      ...(more.current?.current ?? []),
    ]);
    if (body) {
      body.style.clipPath = `path("${d}")`;
      body.style.setProperty("--dew-x", `${s.x + PAD}px`);
      body.style.setProperty("--dew-y", `${s.y + PAD}px`);
    }
    if (rim) {
      rim.setAttribute("width", String(w + 2 * PAD));
      rim.setAttribute("height", String(h + 2 * PAD));
      rim.firstElementChild?.setAttribute("d", d);
    }
    bendParts(el, s.x, s.y, bumps[0]);
    const label = el.querySelector<HTMLElement>(":scope > .dew-label");
    if (label) {
      label.style.transformOrigin = `${s.x - label.offsetLeft}px ${s.y - label.offsetTop}px`;
      label.style.transform = `scale(${(1 + 0.05 * Math.max(-0.5, s.swell.x)).toFixed(4)})`;
    }
  }, []);

  // The frame loop lives in a ref, so a frame can ask for the next one.
  const loop = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    loop.current = (now: number) => {
      const s = state.current;
      const dt = s.last ? (now - s.last) / 1000 : 0.016;
      s.last = now;
      stepSpring(s.swell, MEMBRANE.omega, MEMBRANE.zeta, dt);
      stepSpring(s.reach, REACH.omega, REACH.zeta, dt);
      draw();
      if (settled(s.swell) && settled(s.reach) && !s.start) {
        s.frame = 0;
        s.last = 0;
        return;
      }
      s.frame = requestAnimationFrame((t) => loop.current(t));
    };
  }, [draw]);

  const run = useCallback(() => {
    const s = state.current;
    if (!s.frame) s.frame = requestAnimationFrame((t) => loop.current(t));
  }, []);

  // The outline at rest, redrawn when the element changes size.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    draw();
    const stop = onResize([el, ...el.querySelectorAll(".dew-inner")], draw);
    const s = state.current;
    return () => {
      stop();
      cancelAnimationFrame(s.frame);
      s.frame = 0;
    };
  }, [draw]);

  const at = (el: HTMLElement, e: ReactPointerEvent) => {
    const r = el.getBoundingClientRect();
    return {
      x: Math.min(el.offsetWidth, Math.max(0, e.clientX - r.left)),
      y: Math.min(el.offsetHeight, Math.max(0, e.clientY - r.top)),
    };
  };

  // The press shows: the outline swells under the finger and colour blooms from it.
  const press = (el: HTMLElement) => {
    const s = state.current;
    s.wait = 0;
    el.setAttribute("data-pressed", "");
    if (!stillMotion()) {
      s.swell.to = 1;
      s.reach.to = 1;
    }
    draw();
    bloom(el.querySelector(":scope > .dew-glass > .dew-fx"), el, {
      x: s.x + PAD,
      y: s.y + PAD,
    });
    run();
    onPress.current?.();
  };

  const release = (el: HTMLElement) => {
    const s = state.current;
    clearTimeout(s.wait);
    s.wait = 0;
    s.start = null;
    s.swell.to = 0;
    s.reach.to = 0;
    el.removeAttribute("data-pressed");
    el.style.removeProperty("--dew-dx");
    el.style.removeProperty("--dew-dy");
    run();
  };

  const still = stillMotion;

  return {
    ref: host,
    draw,
    handlers: {
      onPointerDown(e: ReactPointerEvent<T>) {
        if (e.button !== 0) return;
        const el = e.currentTarget;
        const s = state.current;
        const p = at(el, e);
        s.x = p.x;
        s.y = p.y;
        s.start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        clearTimeout(s.wait);
        if (e.pointerType === "touch")
          s.wait = window.setTimeout(() => press(el), TOUCH_WAIT_MS);
        else press(el);
        if (opts.gel) el.setPointerCapture(e.pointerId);
      },
      onPointerMove(e: ReactPointerEvent<T>) {
        const s = state.current;
        if (!s.start || s.start.id !== e.pointerId) return;
        const el = e.currentTarget;
        // A finger that moves before its press shows is scrolling: nothing lights.
        if (
          s.wait &&
          Math.hypot(e.clientX - s.start.x, e.clientY - s.start.y) > SLOP_PX
        ) {
          clearTimeout(s.wait);
          s.wait = 0;
          s.start = null;
          return;
        }
        const p = at(el, e);
        // The swell slides to stay under the finger.
        s.x = p.x;
        s.y = p.y;
        if (opts.gel && !still()) {
          el.style.setProperty(
            "--dew-dx",
            `${(rubber(e.clientX - s.start.x, 40) * 0.3).toFixed(2)}px`,
          );
          el.style.setProperty(
            "--dew-dy",
            `${(rubber(e.clientY - s.start.y, 40) * 0.3).toFixed(2)}px`,
          );
        }
      },
      onPointerUp(e: ReactPointerEvent<T>) {
        const s = state.current;
        // A quick tap shows its press now, then lets go. A cancelled touch (the page scrolled) shows nothing.
        if (s.wait && s.start?.id === e.pointerId && e.type === "pointerup")
          press(e.currentTarget);
        release(e.currentTarget);
      },
      onPointerCancel(e: ReactPointerEvent<T>) {
        release(e.currentTarget);
      },
      onPointerLeave(e: ReactPointerEvent<T>) {
        if (!e.currentTarget.hasPointerCapture(e.pointerId))
          release(e.currentTarget);
      },
    },
  };
}
