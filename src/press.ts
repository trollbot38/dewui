/**
 * A finger's press shows only after this wait, as on an iPhone: a finger that starts a scroll in that time lights
 * nothing. A tap that lifts sooner shows its press at once.
 */
export const TOUCH_WAIT_MS = 120;
/** A finger that moves further than this before the wait ends is scrolling, not pressing. */
export const SLOP_PX = 10;

/** A touch point inside an element, in CSS px from its top-left corner. */
type Point = { x: number; y: number };

/** One bloom of colour from the touch point, sized to reach the element's far corner, removed when it ends. */
export function bloom(layer: Element | null, host: HTMLElement, at: Point) {
  if (!layer) return;
  const w = host.offsetWidth;
  const h = host.offsetHeight;
  const reach = Math.hypot(Math.max(at.x, w - at.x), Math.max(at.y, h - at.y));
  const s = document.createElement("span");
  s.className = "dew-bloom";
  s.style.setProperty("--dew-d", `${Math.round(2 * reach * 1.15)}px`);
  s.style.setProperty("--dew-x", `${at.x}px`);
  s.style.setProperty("--dew-y", `${at.y}px`);
  s.addEventListener("animationend", () => s.remove(), { once: true });
  layer.appendChild(s);
}
