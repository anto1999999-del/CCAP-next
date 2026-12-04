import { Bricolage_Grotesque, Onest } from "next/font/google";

/**
 * The home page's two faces.
 *
 * Chosen so the page shares a typeface with none of the competing yards: GJ
 * Auto Parts sets Hanken Grotesk, Family Auto Parts Archivo, S-Twins Arial.
 *
 * - Bricolage Grotesque for headings, at modest sizes in sentence case: it has
 *   enough character to carry a heading without being set huge.
 * - Onest for reading.
 *
 * Self-hosted by next/font, so no request leaves for Google at runtime.
 */
export const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--ff-display",
  display: "swap",
});

export const bodyFont = Onest({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
});

/** Put on <html> so the font-display and font-body utilities resolve. */
export const homeFontVariables = `${displayFont.variable} ${bodyFont.variable}`;
