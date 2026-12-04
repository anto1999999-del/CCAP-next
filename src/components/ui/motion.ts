import type { CSSProperties } from "react";

/**
 * The delay slot for an element that animates in with `home-enter` or
 * `home-reveal` (globals.css). Each step is one beat later than the last, so a
 * row of cards arrives in order rather than all at once.
 *
 * A function rather than an inline object because React's style type has no
 * custom properties, and the cast that works around it had been copied into
 * three dozen places.
 */
export function stagger(step: number): CSSProperties {
  return { "--i": step } as CSSProperties;
}
