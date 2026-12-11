import { bendParts, MEMBRANE, REACH, SWELL_PX } from "./glass";
import { bloom, SLOP_PX, TOUCH_WAIT_MS } from "./press";
import {
  outline,
  PAD,
  settled,
  type Spring,
  stepSpring,
  stillMotion,
} from "./shape";

/** What counts as something a user can tap. `data-dew="on"` adds an element, `data-dew="off"` leaves one (and all inside it) alone, and `data-dew="group"` makes an element the one shape that bends for every button inside it. */
const TOUCHABLE =
  'button, a[href], summary, [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="checkbox"], [role="radio"], [role="switch"], [data-dew="on"]';
/** Dew's own components bend by themselves, and so does an element an app built on `useGlass` (class `dew-bend`). */
const OWN =
  ".dew-ctl, .dew-cnt, .dew-seg, .dew-switch, .dew-search, .dew-slide, .dew-slider, .dew-swipe, .dew-bend";
/** Taller than this, an element is a tile: it bends, and shows no colour (PRINCIPLES.md). */
const TILE_PX = 72;

type Live = {
  host: HTMLElement;
  body: HTMLElement;
  line: SVGPathElement | null;
  bare: boolean;
  swell: Spring;
  reach: Spring;
  x: number;
  y: number;
  pointer: number | null;
  frame: number;
  last: number;
  undo: (() => void)[];
};

const px = (v: string) => parseFloat(v) || 0;
const clear = (colour: string) =>
  colour === "transparent" || /,\s*0\)$|\/\s*0\)$/.test(colour);

/**
 * Makes every button, link and tappable role under `root` bend under a finger, without changing how it is built: for
 * an app whose elements are not Dew components. While an element is touched it gets a body like a Dew component's (a
 * child cut to the liquid outline, wearing the element's own background and border), and loses it again once the
 * outline has settled, so nothing is added to the page at rest.
 *
 * Returns a function that stops it. An element with `overflow: hidden` round a picture keeps its edge still (the
 * picture cannot follow the outline): build such a tile with `DewContent` and its `cover` instead.
 */
export function adoptTouches(root: HTMLElement): () => void {
  const lives = new Map<HTMLElement, Live>();
  const still = stillMotion;

  const drop = (live: Live) => {
    cancelAnimationFrame(live.frame);
    live.body.remove();
    live.host.removeAttribute("data-dew-live");
    for (const undo of live.undo) undo();
    lives.delete(live.host);
  };

  const draw = (live: Live) => {
    const { host, body } = live;
    const cs = getComputedStyle(host);
    const h = host.offsetHeight;
    // A fill that shows only while touched (a text button, an icon) has soft corners, whatever the element's own.
    const soft = live.bare ? Math.min(12, h / 2) : 0;
    const bump = {
      x: live.x,
      y: live.y,
      amp: Math.min(SWELL_PX, h * 0.16) * live.swell.x,
      reach: Math.max(26, Math.min(h, 64) * 0.8) * (1 + 0.3 * live.reach.x),
    };
    const d = outline(
      host.offsetWidth,
      h,
      [
        Math.max(soft, px(cs.borderTopLeftRadius)),
        Math.max(soft, px(cs.borderTopRightRadius)),
        Math.max(soft, px(cs.borderBottomRightRadius)),
        Math.max(soft, px(cs.borderBottomLeftRadius)),
      ],
      [bump],
    );
    body.style.clipPath = `path("${d}")`;
    body.style.setProperty("--dew-x", `${live.x + PAD}px`);
    body.style.setProperty("--dew-y", `${live.y + PAD}px`);
    live.line?.setAttribute("d", d);
    // A tick circle or a knob inside the element swells when the finger is near it.
    bendParts(host, live.x, live.y, bump);
  };

  const tick = (live: Live, now: number) => {
    const dt = live.last ? (now - live.last) / 1000 : 0.016;
    live.last = now;
    stepSpring(live.swell, MEMBRANE.omega, MEMBRANE.zeta, dt);
    stepSpring(live.reach, REACH.omega, REACH.zeta, dt);
    if (!live.host.isConnected) return drop(live);
    // The app may have redrawn the element's children and taken the body with them.
    if (live.body.parentNode !== live.host) live.host.appendChild(live.body);
    draw(live);
    // Done once the outline is flat again and the last colour has faded.
    if (
      live.pointer === null &&
      settled(live.swell) &&
      settled(live.reach) &&
      !live.body.querySelector(".dew-bloom")
    )
      return drop(live);
    live.frame = requestAnimationFrame((t) => tick(live, t));
  };

  const make = (host: HTMLElement): Live | null => {
    const cs = getComputedStyle(host);
    if (cs.display === "inline" || cs.display === "contents") return null;
    const undo: (() => void)[] = [];
    const set = (prop: string, value: string) => {
      const was = host.style.getPropertyValue(prop);
      host.style.setProperty(prop, value);
      undo.push(() =>
        was
          ? host.style.setProperty(prop, was)
          : host.style.removeProperty(prop),
      );
    };
    if (cs.position === "static") set("position", "relative");
    set("isolation", "isolate");
    // Let the outline swell past the element's own box, unless the box is cutting a picture or text to shape.
    if (
      cs.overflow !== "visible" &&
      !/auto|scroll/.test(cs.overflow) &&
      cs.textOverflow !== "ellipsis" &&
      !host.querySelector("img, video, canvas, iframe")
    )
      set("overflow", "visible");

    const body = document.createElement("span");
    body.className = "dew-adopt";
    body.setAttribute("aria-hidden", "true");
    // A positioned child is placed from the padding box; the outline is drawn from the border box.
    body.style.inset = [
      cs.borderTopWidth,
      cs.borderRightWidth,
      cs.borderBottomWidth,
      cs.borderLeftWidth,
    ]
      .map((w) => `${-(PAD + px(w))}px`)
      .join(" ");
    // An element with no fill of its own (a text button, a list row) gets one while it is touched.
    const bare = clear(cs.backgroundColor) && cs.backgroundImage === "none";
    if (bare) body.classList.add("dew-adopt-bare");
    const tile = host.offsetHeight > TILE_PX;
    if (!tile)
      body.innerHTML =
        '<span class="dew-fx"><span class="dew-glow"></span></span>';
    let line: SVGPathElement | null = null;
    const bw = px(cs.borderTopWidth);
    if (bw > 0 && cs.borderTopStyle !== "none" && !clear(cs.borderTopColor)) {
      // The border follows the outline. Half of the stroke falls outside the body and is cut off, so it is drawn double.
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", cs.borderTopColor);
      line.setAttribute("stroke-width", String(2 * bw));
      svg.appendChild(line);
      body.appendChild(svg);
    }
    host.appendChild(body);
    const live: Live = {
      host,
      body,
      line,
      bare,
      swell: { x: 0, v: 0, to: 0 },
      reach: { x: 0, v: 0, to: 0 },
      x: 0,
      y: 0,
      pointer: null,
      frame: 0,
      last: 0,
      undo,
    };
    lives.set(host, live);
    return live;
  };

  type At = { clientX: number; clientY: number };
  const place = (live: Live, e: At) => {
    const r = live.host.getBoundingClientRect();
    live.x = Math.min(live.host.offsetWidth, Math.max(0, e.clientX - r.left));
    live.y = Math.min(live.host.offsetHeight, Math.max(0, e.clientY - r.top));
  };

  // A finger's press waits to see whether the finger scrolls (TOUCH_WAIT_MS), by pointer.
  const waiting = new Map<
    number,
    { host: HTMLElement; at: At; timer: number }
  >();

  const press = (host: HTMLElement, id: number, at: At) => {
    const live = lives.get(host) ?? make(host);
    if (!live) return;
    live.pointer = id;
    place(live, at);
    if (!still()) {
      live.swell.to = 1;
      live.reach.to = 1;
    }
    // The element's own fill and border step aside for the body's, which can bend.
    host.setAttribute("data-dew-live", "down");
    draw(live);
    bloom(live.body.querySelector(".dew-fx"), host, {
      x: live.x + PAD,
      y: live.y + PAD,
    });
    if (!live.frame || live.last === 0)
      live.frame = requestAnimationFrame((t) => tick(live, t));
  };

  const forget = (id: number) => {
    const w = waiting.get(id);
    if (w) clearTimeout(w.timer);
    waiting.delete(id);
    return w;
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !(e.target instanceof Element)) return;
    // Buttons that share one shape (`data-dew="group"`, such as a pill of toolbar buttons) bend as that one shape.
    const host =
      e.target.closest<HTMLElement>('[data-dew="group"]') ??
      e.target.closest<HTMLElement>(TOUCHABLE);
    if (!host || !root.contains(host) || host.closest('[data-dew="off"]'))
      return;
    // A touch on, or inside, something that bends by itself is that thing's own.
    const own = e.target.closest(OWN);
    if (own && (host.contains(own) || own.contains(host))) return;
    if (host.matches(":disabled, [aria-disabled='true']")) return;
    const id = e.pointerId;
    const at = { clientX: e.clientX, clientY: e.clientY };
    forget(id);
    if (e.pointerType !== "touch") return press(host, id, at);
    const timer = window.setTimeout(() => {
      const w = forget(id);
      if (w) press(w.host, id, w.at);
    }, TOUCH_WAIT_MS);
    waiting.set(id, { host, at, timer });
  };

  const move = (e: PointerEvent) => {
    const w = waiting.get(e.pointerId);
    // A finger that moves before its press shows is scrolling: nothing lights.
    if (
      w &&
      Math.hypot(e.clientX - w.at.clientX, e.clientY - w.at.clientY) > SLOP_PX
    )
      forget(e.pointerId);
    for (const live of lives.values())
      if (live.pointer === e.pointerId) place(live, e);
  };

  const up = (e: PointerEvent) => {
    const w = forget(e.pointerId);
    // A quick tap shows its press now, then lets go.
    if (w && e.type === "pointerup") press(w.host, e.pointerId, e);
    for (const live of lives.values()) {
      if (live.pointer !== e.pointerId) continue;
      live.pointer = null;
      live.swell.to = 0;
      live.reach.to = 0;
      live.host.setAttribute("data-dew-live", "up");
    }
  };

  root.addEventListener("pointerdown", down, { capture: true, passive: true });
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up, { passive: true });
  addEventListener("pointercancel", up, { passive: true });
  return () => {
    root.removeEventListener("pointerdown", down, { capture: true });
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    for (const id of [...waiting.keys()]) forget(id);
    for (const live of [...lives.values()]) drop(live);
  };
}
