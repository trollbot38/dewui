

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

import { DewContent } from "./content";
import { DewButton, type DewButtonProps, Glass } from "./controls";
import { useGlass } from "./glass";
import { type Bump, type Spring, stepSpring } from "./shape";

const TICK = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

const UP_DOWN = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 6.2 8 3.4l3 2.8M5 9.8l3 2.8 3-2.8" />
  </svg>
);

/** Open state for a panel that hangs off a button: a touch outside it or Escape closes it. */
function usePanel() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector<HTMLElement>("button")?.focus();
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return { open, setOpen, root };
}

/**
 * The glass of a panel and the way it arrives. Opening, it grows from the corner nearest its button, wider and
 * taller on two springs that are out of step, so it wobbles like a drop; a neck on the button's side holds on and
 * lets go. Touched, its outline swells like any other glass.
 */
function useDrop(open: boolean, align: "start" | "end", side: "bottom" | "top") {
  const extra = useRef<Bump[]>([]);
  const glass = useGlass<HTMLDivElement>({ extra });
  const { ref, draw } = glass;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.scale = "";
      extra.current = [];
      draw();
      return;
    }
    const sx: Spring = { x: 0.35, v: 0, to: 1 };
    const sy: Spring = { x: 0.2, v: 0, to: 1 };
    const neck: Spring = { x: 1, v: 0, to: 0 };
    const rest = (s: Spring) => Math.abs(s.x - s.to) < 0.002 && Math.abs(s.v) < 0.02;
    let last = 0;
    let frame = 0;
    const step = (now: number) => {
      const dt = last ? (now - last) / 1000 : 0.016;
      last = now;
      stepSpring(sx, 19, 0.5, dt);
      stepSpring(sy, 13, 0.46, dt);
      stepSpring(neck, 12, 0.42, dt);
      el.style.scale = `${sx.x.toFixed(4)} ${sy.x.toFixed(4)}`;
      extra.current = [
        {
          x: align === "start" ? 34 : el.offsetWidth - 34,
          y: side === "bottom" ? 0 : el.offsetHeight,
          amp: 12 * neck.x,
          reach: 30,
        },
      ];
      draw();
      if (rest(sx) && rest(sy) && rest(neck)) {
        el.style.scale = "";
        extra.current = [];
        draw();
        return;
      }
      frame = requestAnimationFrame(step);
    };
    el.style.scale = "0.35 0.2";
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [open, align, side, ref, draw]);
  return glass;
}

type PanelProps = {
  /** What the button shows. */
  trigger: ReactNode;
  /** Props for the button, such as `shape` or `aria-label`. */
  button?: DewButtonProps;
  /** Which edge of the button the panel lines up with. */
  align?: "start" | "end";
  /** Whether the panel opens under or over the button. */
  side?: "bottom" | "top";
};

/** A glass panel that grows out of its button and holds anything. */
export function DewPopover({
  trigger,
  button,
  align = "start",
  side = "bottom",
  label,
  children,
}: PanelProps & { label: string; children: ReactNode }) {
  const { open, setOpen, root } = usePanel();
  const glass = useDrop(open, align, side);
  return (
    <div ref={root} className="dew-pop">
      <DewButton
        {...button}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </DewButton>
      <div
        ref={glass.ref}
        {...glass.handlers}
        className="dew-panel dew-panel-pad"
        role="dialog"
        aria-label={label}
        data-open={open ? "" : undefined}
        data-align={align}
        data-side={side}
        inert={!open}
      >
        <Glass />
        <div className="dew-panel-body">{children}</div>
      </div>
    </div>
  );
}

export type DewMenuItem =
  | "separator"
  | { heading: string }
  | {
      label: string;
      icon?: ReactNode;
      onSelect?: () => void;
      /** `danger` is an action that removes something. */
      tone?: "danger";
      /** Shows a tick in front of the label; `false` keeps the room for one. */
      checked?: boolean;
    };

/** A list of actions that grows out of its button. Each row swells under the finger like any other content. */
export function DewMenu({
  trigger,
  button,
  align = "start",
  side = "bottom",
  label,
  items,
}: PanelProps & { label: string; items: DewMenuItem[] }) {
  const { open, setOpen, root } = usePanel();
  const glass = useDrop(open, align, side);
  return (
    <div ref={root} className="dew-pop">
      <DewButton
        {...button}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </DewButton>
      <div
        ref={glass.ref}
        {...glass.handlers}
        className="dew-panel"
        role="menu"
        aria-label={label}
        data-open={open ? "" : undefined}
        data-align={align}
        data-side={side}
        inert={!open}
      >
        <Glass />
        <div className="dew-panel-body">
          {items.map((item, i) =>
            item === "separator" ? (
              <span key={i} className="dew-menu-line" role="separator" />
            ) : "heading" in item ? (
              <span key={i} className="dew-menu-heading">
                {item.heading}
              </span>
            ) : (
              <DewContent
                key={i}
                as="row"
                role={item.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={item.checked}
                className="dew-menu-item"
                data-tone={item.tone}
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
              >
                {item.checked === undefined ? null : (
                  <span className="dew-menu-tick">{item.checked ? TICK : null}</span>
                )}
                {item.icon}
                <span>{item.label}</span>
              </DewContent>
            )
          )}
        </div>
      </div>
    </div>
  );
}

/** One value out of a list, shown on a button; the list is a menu with a tick on the current value. */
export function DewSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  align,
  side,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  align?: "start" | "end";
  side?: "bottom" | "top";
}) {
  return (
    <DewMenu
      label={label}
      align={align}
      side={side}
      trigger={
        <>
          {options.find((o) => o.value === value)?.label}
          <span className="dew-select-mark">{UP_DOWN}</span>
        </>
      }
      items={options.map((o) => ({
        label: o.label,
        checked: o.value === value,
        onSelect: () => onChange(o.value),
      }))}
    />
  );
}

/** Escape closes whatever is open over the page. */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, onClose]);
}

/** A glass sheet that rises from the foot of the screen. A touch on the dimmed page behind it closes it. */
export function DewSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEscape(open, onClose);
  return (
    <div className="dew-over" data-open={open ? "" : undefined} inert={!open}>
      <div className="dew-scrim" onClick={onClose} />
      <div className="dew-sheet" role="dialog" aria-modal aria-label={title}>
        <span className="dew-sheet-grip" aria-hidden />
        <div className="dew-sheet-title">{title}</div>
        {children}
      </div>
    </div>
  );
}

/** A question that must be answered before anything else. */
export function DewAlert({
  open,
  title,
  children,
  actions,
}: {
  open: boolean;
  title: string;
  children?: ReactNode;
  actions: { label: string; tone?: "accent" | "danger"; onSelect: () => void }[];
}) {
  return (
    <div className="dew-over" data-open={open ? "" : undefined} inert={!open}>
      <div className="dew-scrim" />
      <div className="dew-alert" role="alertdialog" aria-modal aria-label={title}>
        <div className="dew-alert-title">{title}</div>
        {children ? <div className="dew-alert-text">{children}</div> : null}
        <div className="dew-alert-actions">
          {actions.map((a) => (
            <DewButton
              key={a.label}
              tone={a.tone ? "accent" : "glass"}
              data-danger={a.tone === "danger" ? "" : undefined}
              onClick={a.onSelect}
            >
              {a.label}
            </DewButton>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A short word from the app that drops in at the top of the screen and leaves on its own. */
export function DewToast({
  open,
  icon,
  children,
}: {
  open: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="dew-toast" role="status" data-open={open ? "" : undefined}>
      {icon}
      <span>{children}</span>
    </div>
  );
}
