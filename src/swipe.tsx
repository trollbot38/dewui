import {
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useRef,
} from "react";

import { useGlass } from "./glass";
import { outline, type Spring, stepSpring, stillMotion } from "./shape";

export type DewSwipeAction = {
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  /** `danger` removes something; `plain` is a quiet action. The default wears the app's colour. */
  tone?: "danger" | "plain";
  /** The app's own colour for the space the row leaves (any CSS colour), in place of a tone. */
  color?: string;
};

/** Slide this far and let go, and the action runs, in px. */
const ACT = 100;
/** A quick flick needs only this far, in px, at this speed, in px per second. */
const FLICK = { far: 50, speed: 400 };

/**
 * A row that slides aside to act. Slide it left for the trailing action, right for the leading one: the colour and
 * icon of the action show in the space the row leaves. Past a short way, letting go runs the action and the row
 * leaves that way; short of it, the row springs back.
 *
 * The row bends under the finger like any other content, and the colour under it bends the same way in the same
 * place, so the two read as one piece.
 */
export function DewSwipeRow({
  trailing,
  leading,
  children,
  className,
  onSlideStart,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  /** Runs when the row slides left. */
  trailing?: DewSwipeAction;
  /** Runs when the row slides right. */
  leading?: DewSwipeAction;
  /** Called when a touch turns into a slide, for an app that also times a long press. */
  onSlideStart?: () => void;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  // The row leans under the finger once the press shows (not while a finger that may scroll waits).
  const glass = useGlass<HTMLDivElement>({
    onPress: () => {
      const s = live.current;
      if (!stillMotion()) {
        s.lean.to = 1;
        s.reach.to = 1;
      }
      wake();
    },
  });
  const actions = useRef({ trailing, leading });
  actions.current = { trailing, leading };
  const live = useRef<{
    x: Spring;
    lean: Spring;
    reach: Spring;
    fx: number;
    y: number;
    drag: {
      id: number;
      fromX: number;
      fromY: number;
      on: boolean;
      lastX: number;
      lastT: number;
      v: number;
    } | null;
    after: (() => void) | null;
    frame: number;
    last: number;
    moved: boolean;
  }>({
    x: { x: 0, v: 0, to: 0 },
    lean: { x: 0, v: 0, to: 0 },
    reach: { x: 0, v: 0, to: 0 },
    fx: 0,
    y: 0,
    drag: null,
    after: null,
    frame: 0,
    last: 0,
    moved: false,
  });

  const paint = () => {
    const el = root.current;
    if (!el) return;
    const s = live.current;
    const x = s.x.x;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    el.style.setProperty("--dew-s", `${x.toFixed(1)}px`);
    const far = Math.abs(x);
    el.style.setProperty("--dew-show", Math.min(1, far / ACT).toFixed(3));
    el.style.setProperty(
      "--dew-pop",
      (0.6 + 0.6 * Math.min(1, far / ACT)).toFixed(3),
    );
    const side = x < 0 ? "trailing" : x > 0 ? "leading" : "";
    if (el.dataset.side !== side) el.dataset.side = side;
    const bed = el.querySelector<HTMLElement>(
      `:scope > .dew-swipe-bed[data-side="${side}"]`,
    );
    if (!bed) return;
    // The colour under the row is the row's own shape where it rests, with the same swell at the finger as the row
    // above it. The two bend as one piece, and the row slides across it.
    const d = outline(
      w,
      h,
      [20, 20, 20, 20],
      [
        {
          x: s.fx,
          y: s.y,
          amp: Math.min(7, h * 0.16) * s.lean.x,
          reach: Math.max(26, Math.min(h, 64) * 0.8) * (1 + 0.3 * s.reach.x),
        },
      ],
    );
    bed.style.clipPath = `path("${d}")`;
  };

  const loop = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    loop.current = (now: number) => {
      const s = live.current;
      const dt = s.last ? (now - s.last) / 1000 : 0.016;
      s.last = now;
      if (!s.drag?.on) stepSpring(s.x, 19, 0.7, dt);
      // The same two springs the row's own swell rides, so the colour under it bends in step.
      stepSpring(s.lean, 22, 0.36, dt);
      stepSpring(s.reach, 13, 0.4, dt);
      paint();
      // A row on its way out runs its action as soon as it is out of sight.
      if (
        s.after &&
        Math.abs(s.x.x) > (root.current?.offsetWidth ?? 0) * 1.05
      ) {
        const after = s.after;
        s.after = null;
        after();
      }
      const still =
        !s.drag?.on &&
        Math.abs(s.x.x - s.x.to) < 0.4 &&
        Math.abs(s.x.v) < 6 &&
        Math.abs(s.lean.x - s.lean.to) < 0.01 &&
        Math.abs(s.lean.v) < 0.05 &&
        Math.abs(s.reach.x - s.reach.to) < 0.01 &&
        Math.abs(s.reach.v) < 0.05;
      if (still) {
        s.x.x = s.x.to;
        s.x.v = 0;
        paint();
        s.frame = 0;
        s.last = 0;
        const after = s.after;
        s.after = null;
        after?.();
        return;
      }
      s.frame = requestAnimationFrame((t) => loop.current(t));
    };
  });

  const wake = () => {
    const s = live.current;
    if (!s.frame) s.frame = requestAnimationFrame((t) => loop.current(t));
  };

  useEffect(() => {
    const s = live.current;
    return () => {
      cancelAnimationFrame(s.frame);
      s.frame = 0;
    };
  }, []);

  const end = (e: ReactPointerEvent<HTMLDivElement>) => {
    (e.type === "pointercancel" ? rest.onPointerCancel : rest.onPointerUp)?.(e);
    glass.handlers.onPointerUp(e);
    const s = live.current;
    const el = root.current;
    const d = s.drag;
    s.drag = null;
    s.lean.to = 0;
    s.reach.to = 0;
    wake();
    if (!el || !d?.on) return;
    el.removeAttribute("data-dragging");
    el.removeAttribute("data-commit");
    const x = s.x.x;
    const act =
      Math.abs(x) > ACT ||
      (Math.abs(x) > FLICK.far &&
        Math.sign(d.v) === Math.sign(x) &&
        Math.abs(d.v) > FLICK.speed);
    const action = x < 0 ? actions.current.trailing : actions.current.leading;
    if (act && action) {
      // The row leaves the way it was going, the action runs, and the row comes back if it is still there.
      s.x.to = Math.sign(x) * el.offsetWidth * 1.2;
      s.x.v = d.v;
      s.after = () => {
        action.onSelect();
        s.x.to = 0;
        wake();
      };
    } else {
      s.x.to = 0;
      s.x.v = d.v;
    }
    wake();
  };

  const bed = (
    action: DewSwipeAction | undefined,
    side: "trailing" | "leading",
  ) =>
    action ? (
      <span
        className="dew-swipe-bed"
        data-side={side}
        data-tone={action.color ? "own" : action.tone}
        style={
          action.color
            ? ({ "--dew-bed": action.color } as CSSProperties)
            : undefined
        }
        aria-hidden
      >
        <span className="dew-swipe-icon">{action.icon}</span>
      </span>
    ) : null;

  return (
    <div ref={root} className="dew-swipe">
      {bed(leading, "leading")}
      {bed(trailing, "trailing")}
      <div
        tabIndex={0}
        {...rest}
        ref={glass.ref}
        className={`dew-cnt dew-row dew-check-row${className ? ` ${className}` : ""}`}
        onPointerDown={(e) => {
          rest.onPointerDown?.(e);
          if (e.button !== 0) return;
          glass.handlers.onPointerDown(e);
          const s = live.current;
          const box = root.current?.getBoundingClientRect();
          s.fx = e.clientX - (box?.left ?? 0);
          s.y = e.clientY - (box?.top ?? 0);
          s.moved = false;
          s.after = null;
          s.drag = {
            id: e.pointerId,
            fromX: e.clientX,
            fromY: e.clientY,
            on: false,
            lastX: e.clientX,
            lastT: e.timeStamp,
            v: 0,
          };
        }}
        onPointerMove={(e) => {
          rest.onPointerMove?.(e);
          glass.handlers.onPointerMove(e);
          const s = live.current;
          const d = s.drag;
          if (!d || d.id !== e.pointerId) return;
          const box = root.current?.getBoundingClientRect();
          s.fx = e.clientX - (box?.left ?? 0);
          s.y = e.clientY - (box?.top ?? 0);
          const dx = e.clientX - d.fromX;
          if (!d.on) {
            // Only a mostly sideways move starts a slide, so a list still scrolls.
            if (
              Math.abs(dx) < 6 ||
              Math.abs(dx) < Math.abs(e.clientY - d.fromY)
            )
              return;
            d.on = true;
            s.moved = true;
            onSlideStart?.();
            e.currentTarget.setPointerCapture(e.pointerId);
            root.current?.setAttribute("data-dragging", "");
            wake();
          }
          const dt = Math.max(1, e.timeStamp - d.lastT);
          d.v = 0.6 * d.v + 0.4 * (((e.clientX - d.lastX) / dt) * 1000);
          d.lastX = e.clientX;
          d.lastT = e.timeStamp;
          const has =
            dx < 0 ? actions.current.trailing : actions.current.leading;
          // With nothing to do that way, the row only gives a little. Past 250px it gives a fifth.
          let x = has ? dx : Math.sign(dx) * Math.min(24, Math.abs(dx) * 0.2);
          if (Math.abs(x) > 250)
            x = Math.sign(x) * (250 + (Math.abs(x) - 250) * 0.2);
          s.x.x = x;
          s.x.to = x;
          s.x.v = 0;
          const commit = !!has && Math.abs(x) > ACT;
          root.current?.toggleAttribute("data-commit", commit);
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={(e) => {
          if (!live.current.drag?.on) glass.handlers.onPointerLeave(e);
        }}
        onClickCapture={(e) => {
          // The click that ends a slide is not a tap on the row.
          if (live.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            live.current.moved = false;
          }
        }}
        onKeyDown={(e) => {
          rest.onKeyDown?.(e);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
          }
        }}
      >
        <span className="dew-glass" aria-hidden>
          <span className="dew-fx">
            <span className="dew-glow" />
          </span>
        </span>
        <span className="dew-body">{children}</span>
      </div>
    </div>
  );
}
