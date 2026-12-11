/** A point where the outline swells: centre (px, in the element's own box), height of the swell and its reach. */
/** With `raw`, the swell fades with distance from the bump, so a part far from the touch stays still. */
export type Bump = { x: number; y: number; amp: number; reach: number; raw?: boolean };

/** Room around a glass body for its outline to swell into, in px. */
export const PAD = 14;

/**
 * The outline of a rounded box as an SVG path, pushed outward near each bump. Every point of the edge moves along its
 * own normal by a bell of its distance to the bump, so only the part of the edge near the touch swells, and the nearest
 * point swells by exactly `amp`. Coordinates are offset by PAD, for a body that overhangs its element by PAD all round.
 */
export function outline(
  w: number,
  h: number,
  radii: [number, number, number, number],
  bumps: Bump[]
): string {
  const cap = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(r, cap)));
  const pts: [number, number, number, number][] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4));
    for (let i = 0; i < n; i++)
      pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, nx, ny]);
  };
  const arc = (cx: number, cy: number, r: number, from: number) => {
    const n = r < 1 ? 1 : Math.max(8, Math.round((r * Math.PI) / 2 / 2));
    for (let i = 0; i < n; i++) {
      const a = from + ((Math.PI / 2) * i) / n;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  };
  edge(tl, 0, w - tr, 0, 0, -1);
  arc(w - tr, tr, tr, -Math.PI / 2);
  edge(w, tr, w, h - br, 1, 0);
  arc(w - br, h - br, br, 0);
  edge(w - br, h, bl, h, 0, 1);
  arc(bl, h - bl, bl, Math.PI / 2);
  edge(0, h - bl, 0, tl, -1, 0);
  arc(tl, tl, tl, Math.PI);

  const push = new Float32Array(pts.length);
  for (const b of bumps) {
    if (Math.abs(b.amp) < 0.01) continue;
    let top = 0;
    const weight = pts.map(([x, y]) => {
      const d2 = (x - b.x) ** 2 + (y - b.y) ** 2;
      const wgt = Math.exp(-d2 / (b.reach * b.reach));
      if (wgt > top) top = wgt;
      return wgt;
    });
    if (top <= 0) continue;
    // The nearest point of the edge swells most. A touch deep inside a large element is far from every edge, so the
    // whole swell is smaller there: the element must never look as if it grew as a whole.
    const nearest = Math.sqrt(-Math.log(top)) * b.reach;
    const scale = b.raw ? 1 : Math.exp(-((nearest / 110) ** 2)) / top;
    for (let i = 0; i < pts.length; i++) push[i] += b.amp * weight[i] * scale;
  }
  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const [x, y, nx, ny] = pts[i];
    d += `${i ? "L" : "M"}${(x + nx * push[i] + PAD).toFixed(1)} ${(y + ny * push[i] + PAD).toFixed(1)}`;
  }
  return `${d}Z`;
}

/** A thin track (a capsule `thick` px tall, centred on `mid`) that swells around `cx`, as a path. */
export function trackOutline(
  w: number,
  mid: number,
  thick: number,
  cx: number,
  amp: number,
  reach: number
): string {
  const r = thick / 2;
  const half = (x: number) => {
    const end = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const base = end ? Math.sqrt(Math.max(0, r * r - end * end)) : r;
    return base + amp * Math.exp(-(((x - cx) / reach) ** 2)) * Math.min(1, base / r);
  };
  // Close steps across the rounded ends, wider ones along the straight.
  const xs: number[] = [];
  for (let x = 0; x < r; x += 0.5) xs.push(x);
  for (let x = r; x < w - r; x += 3) xs.push(x);
  for (let x = w - r; x < w; x += 0.5) xs.push(x);
  xs.push(w);
  let top = "";
  let bottom = "";
  xs.forEach((x, i) => {
    const hh = half(x);
    top += `${i ? "L" : "M"}${x.toFixed(1)} ${(mid - hh).toFixed(1)}`;
    bottom = `L${x.toFixed(1)} ${(mid + hh).toFixed(1)}${bottom}`;
  });
  return `${top}${bottom}Z`;
}

/** A spring: position, velocity and where it is headed. */
export type Spring = { x: number; v: number; to: number };

/** Advance a spring by `dt` seconds. `omega` is its speed, `zeta` its damping (under 1 overshoots and wobbles). */
export function stepSpring(s: Spring, omega: number, zeta: number, dt: number) {
  let left = Math.min(dt, 0.05);
  while (left > 0) {
    const step = Math.min(left, 0.004);
    s.v += (-omega * omega * (s.x - s.to) - 2 * zeta * omega * s.v) * step;
    s.x += s.v * step;
    left -= step;
  }
}

/** True when a spring has come to rest at its target. */
export const settled = (s: Spring) => Math.abs(s.x - s.to) < 0.002 && Math.abs(s.v) < 0.02;

/** True when the person asked the system for less motion. Also true where there is no screen to ask (a test runner). */
export function stillMotion(): boolean {
  return typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Calls `run` when any of the elements changes size, where the browser can tell; returns the way to stop. */
export function onResize(els: Element[], run: () => void): () => void {
  if (typeof ResizeObserver === "undefined") return () => {};
  const seen = new ResizeObserver(run);
  for (const el of els) seen.observe(el);
  return () => seen.disconnect();
}
