/**
 * The look of the site's forms, in one place.
 *
 * Every public form sits on a light section, so each is one white card with
 * pale fields inside it. They used to be a dark card inside a second dark
 * panel inside a light section: three surfaces and two borders around a few
 * text boxes, which the owner rightly called "off".
 */

/** The single surface a form sits on. */
export const FORM_CARD =
  "rounded-tile border-snow-line border bg-white p-5 text-black shadow-[0_24px_60px_-40px_rgb(0_0_0/0.35)] sm:p-8";

export const FIELD_LABEL = "mb-1.5 block text-[13px] font-medium text-gray-700";

/** Pale until focused, then white with a red edge, so the active field is obvious. */
export const FIELD_INPUT =
  "rounded-control border-snow-line bg-snow w-full border px-4 py-3 text-[0.95rem] text-black placeholder-gray-400 transition-[border-color,background-color,box-shadow] focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 focus:outline-none";

export const FIELD_ERROR = "mt-1.5 text-xs font-semibold text-red-700";

/** The banner above a form after sending, by outcome. */
export const FORM_STATUS = {
  success: "rounded-control mb-6 border border-green-600/30 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800",
  error: "rounded-control mb-6 border border-brand/30 bg-brand/5 px-4 py-3 text-sm font-semibold text-red-800",
} as const;
