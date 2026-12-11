

import { type ButtonHTMLAttributes, type ReactNode } from "react";

import { useGlass } from "./glass";

export type DewContentProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** `card` is a tile, `row` a list row, `flat` a tinted button, `chip` a small choice. */
  as?: "card" | "row" | "flat" | "chip";
  /** A picture that belongs to the element's surface, such as a tile's photo. It bends with the outline. */
  cover?: ReactNode;
};

/**
 * Something on the page that can be tapped: a tile, a row, a tinted button, a chip. At rest it is flat and matte.
 * Touched, it behaves like the glass: only the part under the finger swells, and colour blooms from the touch.
 */
export function DewContent({ as = "card", cover, className, children, ...rest }: DewContentProps) {
  const glass = useGlass<HTMLButtonElement>();
  const kind = as === "card" ? "" : ` dew-${as}`;
  return (
    <button
      type="button"
      {...rest}
      {...glass.handlers}
      ref={glass.ref}
      className={`dew-cnt${kind}${className ? ` ${className}` : ""}`}
    >
      <span className="dew-glass" aria-hidden>
        {cover ? <span className="dew-cover">{cover}</span> : null}
        <span className="dew-fx">
          <span className="dew-glow" />
        </span>
      </span>
      <span className="dew-body">{children}</span>
    </button>
  );
}

/** The circle of a row that is ticked off. It reads `aria-checked` from the row around it. */
export function DewCheck({ className }: { className?: string }) {
  return (
    <span className={`dew-check${className ? ` ${className}` : ""}`} aria-hidden>
      <span className="dew-check-dot dew-inner" />
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  );
}

/** A list row that is ticked off. The tick fills with the app's colour, the text is struck out. */
export function DewCheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <DewContent
      as="row"
      className="dew-check-row"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <DewCheck />
      <span className="dew-row-text">{children}</span>
    </DewContent>
  );
}

/** A small choice that stays chosen. Chosen, it takes the app's colour. */
export function DewChip({
  selected,
  onChange,
  children,
}: {
  selected: boolean;
  onChange: (selected: boolean) => void;
  children: ReactNode;
}) {
  return (
    <DewContent as="chip" aria-pressed={selected} onClick={() => onChange(!selected)}>
      {children}
    </DewContent>
  );
}
