

import { type CSSProperties, type ReactNode, type Ref, type TextareaHTMLAttributes, useState } from "react";

import { DewContent } from "./content";
import { useGlass } from "./glass";

const ARROW = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6 3 5 5-5 5" />
  </svg>
);

/** Several lines of text to type; it grows with them. It bends where it is touched, like a field. With no `label` it is bare, as `DewField` is. */
export function DewTextArea({
  label,
  className,
  ref,
  rows = 3,
  style,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; ref?: Ref<HTMLTextAreaElement> }) {
  const glass = useGlass<HTMLLabelElement>();
  return (
    <label
      ref={glass.ref}
      {...glass.handlers}
      className={`dew-cnt dew-field dew-area${label ? "" : " dew-bare"}${className ? ` ${className}` : ""}`}
    >
      <span className="dew-glass" aria-hidden>
        <span className="dew-fx">
          <span className="dew-glow" />
        </span>
      </span>
      <svg className="dew-rim" aria-hidden>
        <path />
      </svg>
      {label ? <span className="dew-field-label">{label}</span> : null}
      <textarea
        {...rest}
        rows={rows}
        style={{ "--dew-rows": rows, ...style } as CSSProperties}
        ref={ref}
        className="dew-input"
      />
    </label>
  );
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** A month of days to pick one from. Every day bends under the finger; the chosen day is the app's colour. */
export function DewCalendar({
  value,
  onChange,
  locale,
}: {
  value: Date;
  onChange: (value: Date) => void;
  locale?: string;
}) {
  const [shown, setShown] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const lead = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const move = (by: number) => setShown(new Date(year, month + by, 1));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  return (
    <div className="dew-cal">
      <div className="dew-cal-head">
        <DewContent
          as="chip"
          className="dew-cal-step"
          aria-label="Previous month"
          onClick={() => move(-1)}
        >
          <span className="dew-cal-back">{ARROW}</span>
        </DewContent>
        <span className="dew-cal-title">
          {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(shown)}
        </span>
        <DewContent
          as="chip"
          className="dew-cal-step"
          aria-label="Next month"
          onClick={() => move(1)}
        >
          {ARROW}
        </DewContent>
      </div>
      <div className="dew-cal-grid">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={`w${i}`} className="dew-cal-week">
            {weekday.format(new Date(2023, 0, 1 + i))}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`l${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const day = new Date(year, month, i + 1);
          return (
            <DewContent
              key={`${year}-${month}-${i}`}
              as="chip"
              className="dew-cal-day"
              aria-pressed={sameDay(day, value)}
              data-today={sameDay(day, today) ? "" : undefined}
              onClick={() => onChange(day)}
            >
              {i + 1}
            </DewContent>
          );
        })}
      </div>
    </div>
  );
}

/** A few words that explain a control, shown while the pointer rests on it or it has focus. */
export function DewTooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="dew-tip">
      {children}
      <span className="dew-tip-text" role="tooltip">
        {text}
      </span>
    </span>
  );
}

/** How far along something is, from 0 to 1. Leave `value` out while the length is unknown. */
export function DewProgress({ value, label }: { value?: number; label: string }) {
  return (
    <div
      className="dew-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={value}
      data-open={value === undefined ? "" : undefined}
    >
      <span style={value === undefined ? undefined : { width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

/** Work under way with no length to show. It moves, so it wears the gradient. */
export function DewSpinner({ label = "Loading" }: { label?: string }) {
  return <span className="dew-spinner" role="status" aria-label={label} />;
}

/** The shape of content that has not arrived yet. */
export function DewSkeleton({ width, height = 16 }: { width?: number | string; height?: number }) {
  return <span className="dew-skeleton" aria-hidden style={{ width, height }} />;
}
