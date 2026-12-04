import { MAKE_PAGES } from "./make-pages";

/*
  Names that keep their capitals once a tagline is lowered: the place, the
  state, and every make with a page. Taken from the make data so a new make
  page cannot come out as "subaru parts".
*/
const PROPER_NOUNS = [
  "Berkeley Vale",
  "Central Coast",
  "NSW",
  ...MAKE_PAGES.map((page) => page.label),
];

/**
 * "ENGINES, BERKELEY VALE NSW" to "Engines, Berkeley Vale NSW".
 *
 * The taglines are stored in capitals because the old design shouted them
 * through CSS anyway. The redesign bans capitalised labels, and CSS has no
 * sentence case, so the words are the same and only their case changes.
 */
export function sentenceCase(text: string): string {
  let result = text.toLowerCase();
  for (const noun of PROPER_NOUNS) {
    result = result.replace(
      new RegExp(`\\b${noun.toLowerCase()}\\b`, "g"),
      noun,
    );
  }
  return result.charAt(0).toUpperCase() + result.slice(1);
}
