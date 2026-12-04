/**
 * A post's HTML body, set for the light reading band.
 *
 * The body arrives as HTML, so it is styled by element: `.blog-body` carries
 * the typography and `.blog-body-light` the colours for a white page (both in
 * globals.css).
 */
export default function ArticleBody({ html }: { html: string }) {
  return (
    <div
      className="blog-body blog-body-light"
      // Sanitised before it reaches here, by cleanPostHtml in the repository.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
