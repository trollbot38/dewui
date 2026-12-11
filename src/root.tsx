import { type CSSProperties, type HTMLAttributes } from "react";

export type DewRootProps = HTMLAttributes<HTMLDivElement> & {
  /** The app's main colour, any CSS colour. Every gradient is worked out from it. */
  accent?: string;
  /** The colour of text and icons on top of the accent. */
  onAccent?: string;
  /** `auto` follows the system. */
  theme?: "light" | "dark" | "auto";
};

/**
 * The wrapper every Dew component must sit inside. It carries the tokens (colours, springs) and sets the page's
 * colours. Put one around the app, or around the part of a page that uses Dew.
 */
export function DewRoot({ accent, onAccent, theme = "auto", className, style, ...rest }: DewRootProps) {
  const tokens = {
    ...(accent ? { "--dew-accent": accent } : null),
    ...(onAccent ? { "--dew-on-accent": onAccent } : null),
    ...style,
  } as CSSProperties;
  return <div {...rest} className={`dew${className ? ` ${className}` : ""}`} data-theme={theme} style={tokens} />;
}
