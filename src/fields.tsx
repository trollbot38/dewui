

import { type InputHTMLAttributes, type ReactNode, type Ref, useId, useState } from "react";

import { DewContent } from "./content";
import { Glass } from "./controls";
import { useGlass } from "./glass";

const GLASS_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="9" cy="9" r="5.5" />
    <path d="m13.5 13.5 3.5 3.5" />
  </svg>
);

const CLEAR_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <path d="m6.5 6.5 7 7m0-7-7 7" />
  </svg>
);

const CHEVRON = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m4 6 4 4 4-4" />
  </svg>
);

/**
 * A line of text to type, part of the page. It swells where it is touched and wears the app's colour while typing.
 * With no `label` the field is bare: the app names it with its own label or `aria-label`, and the text starts at the edge.
 */
export function DewField({
  label,
  className,
  ref,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; ref?: Ref<HTMLInputElement> }) {
  const glass = useGlass<HTMLLabelElement>();
  return (
    <label
      ref={glass.ref}
      {...glass.handlers}
      className={`dew-cnt dew-field${label ? "" : " dew-bare"}${className ? ` ${className}` : ""}`}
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
      <input {...rest} ref={ref} className="dew-input" />
    </label>
  );
}

/** A search bar: glass, because it floats over what it searches. */
export function DewSearch({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
}) {
  const glass = useGlass<HTMLLabelElement>();
  return (
    <label ref={glass.ref} {...glass.handlers} className="dew-search">
      <Glass />
      <span className="dew-search-icon" aria-hidden>
        {GLASS_ICON}
      </span>
      <input
        className="dew-input"
        type="search"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value ? (
        <DewContent
          as="chip"
          className="dew-search-clear"
          aria-label="Clear"
          onClick={() => onChange("")}
        >
          {CLEAR_ICON}
        </DewContent>
      ) : null}
    </label>
  );
}

/** A heading that opens to show what is under it. */
export function DewAccordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="dew-fold" data-open={open ? "" : undefined}>
      <DewContent as="row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="dew-fold-title">{title}</span>
        <span className="dew-fold-mark" aria-hidden>
          {CHEVRON}
        </span>
      </DewContent>
      <div id={id} className="dew-fold-body" inert={!open}>
        <div>
          <div className="dew-fold-text">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** A small label on content: a count or a state. */
export function DewBadge({
  tone = "plain",
  children,
}: {
  tone?: "plain" | "accent";
  children: ReactNode;
}) {
  return (
    <span className="dew-badge" data-tone={tone}>
      {children}
    </span>
  );
}
