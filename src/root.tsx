import { type CSSProperties, type HTMLAttributes, useEffect, useRef } from "react";

import { adoptTouches } from "./adopt";

export type DewRootProps = HTMLAttributes<HTMLDivElement> & {
  /** The app's main colour, any CSS colour. Every gradient is worked out from it. */
  accent?: string;
  /** The colour of text and icons on top of the accent. */
  onAccent?: string;
  /** `auto` follows the system. `class` is dark when an element around it has the class `dark` (Tailwind's way). */
  theme?: "light" | "dark" | "auto" | "class";
  /** Also bend every plain button, link and tappable role inside, for an app not built from Dew components. */
  adopt?: boolean;
};

/**
 * The wrapper every Dew component must sit inside. It carries the tokens (colours, springs) and sets the page's
 * colours. Put one around the app, or around the part of a page that uses Dew.
 */
export function DewRoot({ accent, onAccent, theme = "auto", adopt = false, className, style, ...rest }: DewRootProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (adopt && root.current ? adoptTouches(root.current) : undefined), [adopt]);
  const tokens = {
    ...(accent ? { "--dew-accent": accent } : null),
    ...(onAccent ? { "--dew-on-accent": onAccent } : null),
    ...style,
  } as CSSProperties;
  return <div {...rest} ref={root} className={`dew${className ? ` ${className}` : ""}`} data-theme={theme} data-dew-adopt={adopt ? "" : undefined} style={tokens} />;
}
