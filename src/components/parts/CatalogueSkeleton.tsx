import Container from "@/components/layout/Container";

/**
 * What the catalogue looks like while it loads.
 *
 * The parts pages are rendered on request (they read live stock), which from
 * Australia takes about a second and from further away longer. Without
 * something on screen at once, clicking "Parts" or "Browse every part" in the
 * header looked like the click had not registered, and the owner reported the
 * menu as broken. This shows the shape of the page immediately, so the click
 * visibly lands, and the real page replaces it as soon as it arrives.
 *
 * Grey blocks only: no words that could be mistaken for content, and nothing
 * for a screen reader beyond the one status line.
 *
 * Deliberately not used on a single part's page: that page answers 404 for a
 * part that has sold, and a loading screen sends the page's headers before
 * the part is looked up, which turns that 404 into a 200 for Google.
 */
function Block({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-control bg-white/[0.06] ${className}`}
    />
  );
}

export function CatalogueSkeleton() {
  return (
    <div className="bg-night font-body min-h-screen text-white">
      <p role="status" className="sr-only">
        Loading parts
      </p>
      <div className="border-night-line border-b">
        <Container className="py-12 lg:py-16">
          <Block className="h-10 w-72 max-w-full" />
          <Block className="mt-4 h-4 w-96 max-w-full" />
          <Block className="mt-7 h-12 w-full max-w-xl" />
        </Container>
      </div>
      <Container className="grid gap-6 py-10 lg:grid-cols-12">
        <Block className="hidden h-96 lg:col-span-3 lg:block" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="border-night-line bg-night-raised rounded-tile overflow-hidden border"
            >
              <div className="aspect-[4/3] animate-pulse bg-white/[0.04]" />
              <div className="space-y-3 p-5">
                <Block className="h-5 w-2/3" />
                <Block className="h-3 w-1/2" />
                <Block className="h-11 w-full" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
