/**
 * Post and vehicle HTML, set for the light reading band.
 *
 * The body arrives as HTML, so it is styled by element under `.blog-body` in
 * globals.css. Those rules were written for a dark page (white headings, pale
 * grey text) and are unlayered, so they beat any ordinary utility. Each
 * override here is marked important for that reason, and only for the
 * properties that would otherwise vanish on a light ground.
 *
 * This belongs in globals.css as a light variant of `.blog-body`; it lives
 * here only because that file was out of scope for the redesign of these
 * pages. Move it across, delete this list, and nothing should change.
 */
const ON_LIGHT = [
  "text-gray-800!",
  "[&_:is(h2,h3,h4)]:font-display",
  "[&_:is(h2,h3,h4)]:text-black!",
  "[&_:is(h2,h3,h4)]:font-semibold!",
  "[&_:is(h2,h3,h4)]:tracking-[-0.02em]",
  // The lighter brand red is for dark grounds; on white it fails contrast.
  "[&_a]:text-brand!",
  "[&_a:hover]:text-black!",
  "[&_strong]:text-black!",
  "[&_blockquote]:text-black!",
  "[&_hr]:border-snow-line!",
  "[&_:is(th,td)]:border-snow-line!",
  "[&_th]:bg-snow!",
  "[&_th]:text-black!",
  "[&_code]:bg-black/5!",
  "[&_figcaption]:text-graphite!",
  "[&_img]:rounded-control!",
  "marker:text-brand!",
].join(" ");

export default function ArticleBody({ html }: { html: string }) {
  return (
    <div
      className={`blog-body ${ON_LIGHT}`}
      // Sanitised before it reaches here, by cleanPostHtml in the repository.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
