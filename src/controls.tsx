

import {
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { useGlass } from "./glass";
import { outline, settled, type Spring, stepSpring, trackOutline } from "./shape";

/**
 * What every glass control is made of: the blur of the page behind it, the body (the material, cut to the outline,
 * with the light under the finger and the colour that blooms from it inside) and the rim (the outline's own light).
 * `useGlass` draws the body and the rim.
 */
export function Glass({ children }: { children?: ReactNode }) {
  return (
    <>
      <span className="dew-back" aria-hidden />
      <span className="dew-glass" aria-hidden>
        {children}
        <span className="dew-fx">
          <span className="dew-glow" />
        </span>
      </span>
      <svg className="dew-rim" aria-hidden>
        <path />
      </svg>
    </>
  );
}

export type DewButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** `accent` marks the one action that matters on the screen. */
  tone?: "glass" | "accent";
  /** `round` is an icon alone. */
  shape?: "pill" | "round";
  size?: "md" | "lg";
};

/**
 * A glass control. Where the finger lands its outline swells and settles back like liquid, colour blooms from the
 * touch, and it leans after a finger that drags away.
 */
export function DewButton({
  tone = "glass",
  shape = "pill",
  size = "md",
  className,
  children,
  ...rest
}: DewButtonProps) {
  const glass = useGlass<HTMLButtonElement>({ gel: true });
  return (
    <button
      type="button"
      {...rest}
      {...glass.handlers}
      ref={glass.ref}
      className={`dew-ctl${className ? ` ${className}` : ""}`}
      data-tone={tone}
      data-shape={shape}
      data-size={size}
    >
      <Glass />
      <span className="dew-label">{children}</span>
    </button>
  );
}

/** Controls that share one row. */
export function DewGroup({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="dew-group" role="group" aria-label={label}>
      {children}
    </div>
  );
}

export type DewSegmentedOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode };

/**
 * One choice out of a few. A glass lens marks the choice and stretches as it travels to the next one; the bar's own
 * outline swells where it is touched. `bar` is the tall form with icons, for the foot of a screen; `flat` sits inside
 * content.
 */
export function DewSegmented<T extends string>({
  options,
  value,
  onChange,
  variant = "glass",
  label,
}: {
  options: DewSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "glass" | "bar" | "flat";
  label?: string;
}) {
  const glass = useGlass<HTMLDivElement>();
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [moving, setMoving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  const pick = (i: number) => {
    if (i === index) return;
    setDir(i > index ? "fwd" : "back");
    setMoving(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(false), 320);
    onChange(options[i].value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    pick(next);
    glass.ref.current?.querySelectorAll<HTMLButtonElement>(".dew-seg-item")[next]?.focus();
  };

  return (
    <div
      {...glass.handlers}
      ref={glass.ref}
      className="dew-seg"
      role="tablist"
      aria-label={label}
      data-variant={variant}
      data-dir={dir}
      data-moving={moving ? "" : undefined}
      style={{ "--dew-n": options.length, "--dew-i": index } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <Glass />
      <span className="dew-seg-lens dew-inner" aria-hidden />
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={i === index}
          tabIndex={i === index ? 0 : -1}
          className="dew-seg-item"
          onClick={() => pick(i)}
        >
          {o.icon}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** On or off. Held, the thumb turns to glass; on every change the palette sweeps the track once. */
export function DewSwitch({
  checked,
  onChange,
  label,
  className,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children"> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Its name for screen readers. Leave out when `aria-labelledby` points at visible text. */
  label?: string;
}) {
  const sweep = useRef<HTMLSpanElement>(null);
  const glass = useGlass<HTMLButtonElement>();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      {...rest}
      className={`dew-switch${className ? ` ${className}` : ""}`}
      ref={glass.ref}
      {...glass.handlers}
      onClick={() => {
        sweep.current?.animate(
          [
            { opacity: 0, transform: `translateX(${checked ? "60%" : "-60%"})` },
            { opacity: 0.95, offset: 0.35 },
            { opacity: 0, transform: `translateX(${checked ? "-60%" : "60%"})` },
          ],
          { duration: 700, easing: "ease-out" }
        );
        onChange(!checked);
      }}
    >
      <span className="dew-glass dew-switch-track" aria-hidden>
        <span ref={sweep} className="dew-switch-sweep" />
        <span className="dew-fx">
          <span className="dew-glow" />
        </span>
      </span>
      <span className="dew-switch-thumb" aria-hidden>
        <span className="dew-knob dew-inner" />
      </span>
    </button>
  );
}

/** The slider's thumb is this wide, in px. */
const THUMB = 38;
/** The slider is this tall, and its track this thick, in px. */
const TALL = 44;
const THICK = 6;

/**
 * A value on a line. Held, the track swells around the thumb, as if the thumb were pressing into liquid, and the
 * thumb turns to a glass lens with the track showing through it. Moved, the lens stretches with the speed of the drag
 * and its trailing end draws out. The stretch of track beside the lens takes the colour while it is held.
 */
export function DewSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
}) {
  const id = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const share = (value - min) / (max - min || 1);
  const live = useRef({ share, width });
  live.current = { share, width };
  const anim = useRef<{
    swell: Spring;
    drag: { id: number; lastX: number; lastT: number } | null;
    stretch: number;
    lean: number;
    fx: number;
    fy: number;
    frame: number;
    last: number;
  }>({
    swell: { x: 0, v: 0, to: 0 },
    drag: null,
    stretch: 0,
    lean: 0,
    fx: 0,
    fy: 22,
    frame: 0,
    last: 0,
  });

  const draw = useCallback(() => {
    const el = root.current;
    const { share: v, width: w } = live.current;
    if (!el || !w) return;
    const a = anim.current;
    const cx = THUMB / 2 + v * (w - THUMB);
    const d = trackOutline(w, TALL / 2, THICK, cx, 8 * a.swell.x, 30);
    for (const path of el.querySelectorAll("path")) path.setAttribute("d", d);
    el.querySelector("clipPath > rect")?.setAttribute("width", String(cx));
    const hue = el.querySelector("linearGradient");
    hue?.setAttribute("x1", String(cx - 110));
    hue?.setAttribute("x2", String(cx));
    // The knob is liquid too: it swells where the finger holds it, and its trailing end draws out as it moves.
    const knob = el.querySelector<HTMLElement>(".dew-knob");
    if (knob) {
      const left = v * (w - THUMB);
      const back = a.lean > 0 ? 0 : THUMB;
      knob.style.clipPath = `path("${outline(
        THUMB,
        24,
        [12, 12, 12, 12],
        [
          { x: a.fx - left, y: a.fy - (TALL - 24) / 2, amp: 5 * a.swell.x, reach: 22 },
          { x: back, y: 12, amp: 9 * Math.abs(a.lean) + 14 * a.stretch, reach: 16 },
        ]
      )}")`;
    }
    el.style.setProperty("--dew-swell", Math.max(0, a.swell.x).toFixed(3));
    el.style.setProperty("--dew-stretch", a.stretch.toFixed(3));
    el.style.setProperty("--dew-lean", a.lean.toFixed(3));
  }, []);

  // The frame loop lives in a ref, so a frame can ask for the next one.
  const loop = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    loop.current = (now: number) => {
      const a = anim.current;
      const dt = a.last ? (now - a.last) / 1000 : 0.016;
      a.last = now;
      stepSpring(a.swell, 22, 0.36, dt);
      a.stretch *= 0.86;
      a.lean *= 0.84;
      draw();
      if (!a.drag && settled(a.swell) && a.stretch < 0.002) {
        a.frame = 0;
        a.last = 0;
        return;
      }
      a.frame = requestAnimationFrame((t) => loop.current(t));
    };
  }, [draw]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new ResizeObserver(() => setWidth(el.offsetWidth));
    seen.observe(el);
    setWidth(el.offsetWidth);
    const a = anim.current;
    return () => {
      seen.disconnect();
      cancelAnimationFrame(a.frame);
      a.frame = 0;
    };
  }, []);

  useLayoutEffect(draw, [draw, share, width]);

  const valueAt = (clientX: number) => {
    const el = root.current;
    if (!el) return value;
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left - THUMB / 2) / (r.width - THUMB || 1)));
    return Math.min(max, Math.max(min, Math.round((min + t * (max - min)) / step) * step));
  };

  const end = () => {
    const a = anim.current;
    a.drag = null;
    a.swell.to = 0;
    root.current?.removeAttribute("data-pressed");
  };

  return (
    <div
      ref={root}
      className="dew-slider"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{ "--dew-v": share } as CSSProperties}
      onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.setAttribute("data-pressed", "");
        const a = anim.current;
        a.drag = { id: e.pointerId, lastX: e.clientX, lastT: e.timeStamp };
        const box = e.currentTarget.getBoundingClientRect();
        a.fx = e.clientX - box.left;
        a.fy = e.clientY - box.top;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) a.swell.to = 1;
        if (!a.frame) a.frame = requestAnimationFrame((t) => loop.current(t));
        onChange(valueAt(e.clientX));
      }}
      onPointerMove={(e) => {
        const a = anim.current;
        const d = a.drag;
        if (!d || d.id !== e.pointerId) return;
        const velocity = (e.clientX - d.lastX) / Math.max(1, e.timeStamp - d.lastT);
        a.stretch = Math.min(0.22, Math.max(a.stretch, Math.abs(velocity) * 0.18));
        // Positive while moving right: the left, trailing end draws out.
        const lean = Math.max(-1, Math.min(1, velocity * 0.9));
        if (Math.abs(lean) > Math.abs(a.lean)) a.lean = lean;
        d.lastX = e.clientX;
        d.lastT = e.timeStamp;
        const box = e.currentTarget.getBoundingClientRect();
        a.fx = e.clientX - box.left;
        a.fy = e.clientY - box.top;
        onChange(valueAt(e.clientX));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        const by =
          e.key === "ArrowRight" || e.key === "ArrowUp"
            ? step
            : e.key === "ArrowLeft" || e.key === "ArrowDown"
              ? -step
              : 0;
        if (!by) return;
        e.preventDefault();
        onChange(Math.min(max, Math.max(min, value + by)));
      }}
    >
      <svg className="dew-slider-track" width={width} height={TALL} aria-hidden>
        <defs>
          <clipPath id={`${id}c`}>
            <rect x="0" y="0" height={TALL} />
          </clipPath>
          <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" y1="0" y2="0">
            <stop offset="0" className="dew-stop-0" />
            <stop offset="0.45" className="dew-stop-1" />
            <stop offset="0.8" className="dew-stop-2" />
            <stop offset="1" className="dew-stop-3" />
          </linearGradient>
        </defs>
        <path className="dew-slider-rail" />
        <g clipPath={`url(#${id}c)`}>
          <path className="dew-slider-fill" />
          <path className="dew-slider-hue" fill={`url(#${id}g)`} />
        </g>
      </svg>
      <div className="dew-slider-thumb" aria-hidden>
        <span className="dew-knob" />
      </div>
    </div>
  );
}

/**
 * An action that needs a deliberate slide. The bar's outline swells around the thumb while it is held, colour fills
 * the bar behind it, and letting go past the far end confirms. Short of that the thumb springs home.
 */
export function DewSlideToConfirm({
  label,
  onConfirm,
  children,
}: {
  label: string;
  onConfirm: () => void;
  /** The thumb's icon. */
  children?: ReactNode;
}) {
  const glass = useGlass<HTMLDivElement>();
  const drag = useRef<{ id: number; from: number } | null>(null);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const travel = (el: HTMLElement) => el.offsetWidth - el.offsetHeight;
  const place = (el: HTMLElement, x: number) =>
    el.style.setProperty("--dew-t", `${x.toFixed(1)}px`);

  const finish = (el: HTMLDivElement) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    el.removeAttribute("data-dragging");
    const x = parseFloat(el.style.getPropertyValue("--dew-t")) || 0;
    if (x >= travel(el) * 0.9) {
      place(el, travel(el));
      setDone(true);
      onConfirm();
      timer.current = setTimeout(() => {
        setDone(false);
        place(el, 0);
      }, 1400);
    } else {
      place(el, 0);
    }
  };

  return (
    <div
      ref={glass.ref}
      className="dew-slide"
      role="button"
      tabIndex={0}
      aria-label={label}
      data-done={done ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onConfirm();
      }}
      onPointerDown={(e) => {
        if (done || e.button !== 0) return;
        // The bar bends wherever it is touched; only the thumb starts a slide.
        glass.handlers.onPointerDown(e);
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        if (e.clientX - r.left > el.offsetHeight + 8) return;
        el.setPointerCapture(e.pointerId);
        el.setAttribute("data-dragging", "");
        drag.current = { id: e.pointerId, from: e.clientX };
      }}
      onPointerMove={(e) => {
        glass.handlers.onPointerMove(e);
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const el = e.currentTarget;
        place(el, Math.min(travel(el), Math.max(0, e.clientX - d.from)));
      }}
      onPointerLeave={(e) => {
        if (!drag.current) glass.handlers.onPointerLeave(e);
      }}
      onPointerUp={(e) => {
        finish(e.currentTarget);
        glass.handlers.onPointerUp(e);
      }}
      onPointerCancel={(e) => {
        finish(e.currentTarget);
        glass.handlers.onPointerCancel(e);
      }}
    >
      <Glass>
        <span className="dew-slide-fill" />
      </Glass>
      <span className="dew-label">{done ? "Done" : label}</span>
      <span className="dew-slide-thumb" aria-hidden>
        <span className="dew-knob dew-inner" />
        <span className="dew-slide-icon">{children}</span>
      </span>
    </div>
  );
}
