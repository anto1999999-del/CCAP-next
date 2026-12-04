import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import Pagination from "@/components/layout/Pagination";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { listArticles } from "@/lib/blog/repository";
import { site } from "@/lib/site";

const BASE_METADATA: Metadata = {
  title: "Car Parts Blog | Guides & Advice | Central Coast Auto Parts",
  description:
    "Practical guides on used car parts, common faults by make and model, and what to check before you buy. Written by the workshop team at Central Coast Auto Parts.",
  alternates: { canonical: "/blog" },
};

/** Australian format, matching how dates are written elsewhere on the site. */
function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Page one is the blog. Pages two to eight are how you reach it.
 *
 * They used to canonicalise to /blog, which claims they are duplicates of page
 * one when each holds twelve different articles. They point at themselves now
 * and carry `noindex, follow`: every article is in the sitemap and indexed on
 * its own, so the list pages exist to be crawled through rather than found.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { page } = await searchParams;
  const number = Number(page) || 1;
  const base = await withSeoOverride("/blog", BASE_METADATA);

  if (number <= 1) return base;

  return {
    ...base,
    alternates: { canonical: `/blog?page=${number}` },
    robots: { index: false, follow: true },
  };
}

/**
 * Twelve to a page.
 *
 * Eighty-seven articles in one column is a page nobody reaches the bottom of,
 * and it made the browser lay out eighty-seven images at once. Page one leads
 * with the newest article and shows eleven more; every page after that is a
 * plain grid of twelve.
 *
 * The page number is in the URL rather than in state, so page four can be
 * linked to, crawled and reached with the back button.
 */
const PER_PAGE = 12;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const posts = await listArticles();
  const params = await searchParams;

  const pageCount = Math.max(1, Math.ceil(posts.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(params.page) || 1), pageCount);

  const start = (page - 1) * PER_PAGE;
  const onThisPage = posts.slice(start, start + PER_PAGE);

  // The featured card is page one's alone; later pages are an even grid.
  const latest = page === 1 ? onThisPage[0] : undefined;
  const rest = page === 1 ? onThisPage.slice(1) : onThisPage;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      {/*
        An ItemList of the articles, so search engines can see this is an index
        of 113 posts rather than one long page of links.
      */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${site.url}/blog#blog`,
          name: "Central Coast Auto Parts Blog",
          url: `${site.url}/blog`,
          publisher: { "@id": `${site.url}/#organization` },
          blogPost: onThisPage.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: `${site.url}/blog/${post.slug}`,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt ?? post.publishedAt,
          })),
        }}
      />

      {/*
        The first screen works as the home page's does: the heading on the
        dark ground and, beside it, the newest article large with its own
        photograph, so the page opens on something to read rather than on a
        banner. Later pages have no featured article and open on the heading
        alone.
      */}
      <section className="bg-night border-night-line font-body border-b text-white">
        <Container
          className={`grid items-center gap-10 pt-10 pb-12 lg:gap-12 lg:pt-14 lg:pb-16 ${
            latest ? "lg:grid-cols-12" : ""
          }`}
        >
          <div className={latest ? "lg:col-span-5" : "max-w-3xl"}>
            <p className="text-haze mb-5 inline-flex items-center gap-2 text-[13px] font-medium">
              <span
                className="bg-brand h-1.5 w-1.5 rounded-full"
                aria-hidden="true"
              />
              Guides &amp; advice
            </p>
            <h1 className="font-display mb-5 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
              Blog
            </h1>
            <p className="text-haze max-w-[50ch] text-[0.95rem] leading-relaxed">
              Common faults by make and model, what to check before buying a
              used part, and how to get more life out of the car you have.
              Written by the workshop team.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold transition-colors active:translate-y-px"
              >
                Browse parts
                <ArrowRight
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/gallery"
                className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold transition-colors hover:bg-white/[0.13]"
              >
                Vehicle gallery
              </Link>
            </div>
          </div>

          {latest && (
            <Link
              href={`/blog/${latest.slug}`}
              className="group border-night-line bg-night-raised rounded-tile block overflow-hidden border transition-colors hover:border-white/20 lg:col-span-7"
            >
              {latest.featuredImage && (
                /*
                  A fixed shape, not the height of the text beside it, so a
                  short excerpt can never squash the frame into a letterbox
                  that crops the roof and the wheels off the car.
                */
                <div className="bg-tile-well relative aspect-[16/9]">
                  <Image
                    src={latest.featuredImage.url}
                    alt={latest.featuredImage.alt || latest.title}
                    fill
                    priority
                    sizes="(min-width: 1024px) 680px, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-7">
                <p className="text-brand-text mb-2 text-sm font-semibold">
                  Latest
                </p>
                <h2 className="font-display mb-2 text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.15] font-semibold tracking-[-0.03em] text-balance">
                  {latest.title}
                </h2>
                <p className="text-haze mb-5 line-clamp-2 text-[0.95rem] leading-relaxed">
                  {latest.excerpt}
                </p>
                <p className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-haze">
                    {formatDate(latest.publishedAt)}
                  </span>
                  <span className="text-brand-text inline-flex items-center gap-1.5 font-semibold">
                    Read more
                    <ArrowRight
                      size={14}
                      weight="bold"
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </p>
              </div>
            </Link>
          )}
        </Container>
      </section>

      <section className="bg-snow font-body py-14 text-black md:py-20">
        <Container>
          <h2 className="font-display mb-8 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
            {page === 1 ? "More from the workshop" : `Articles, page ${page}`}
          </h2>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group border-snow-line rounded-tile flex h-full flex-col overflow-hidden border bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]"
                >
                  {post.featuredImage && (
                    <div className="bg-snow relative aspect-[16/10]">
                      <Image
                        src={post.featuredImage.url}
                        alt={post.featuredImage.alt || post.title}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display mb-1.5 line-clamp-2 text-lg leading-snug font-semibold tracking-tight">
                      {post.title}
                    </h3>
                    <p className="text-graphite mb-3 text-[13px]">
                      {formatDate(post.publishedAt)}
                    </p>
                    <p className="text-graphite mb-5 line-clamp-3 text-[0.9rem] leading-relaxed">
                      {post.excerpt}
                    </p>
                    <span className="text-brand mt-auto inline-flex items-center gap-1.5 text-sm font-semibold">
                      Read more
                      <ArrowRight
                        size={15}
                        weight="bold"
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/*
            The shared pagination is drawn for a dark ground, so on this light
            band it sits on a dark bar of its own rather than fading into it.
          */}
          <Pagination
            tone="light"
            page={page}
            pageCount={pageCount}
            totalResults={posts.length}
            shown={onThisPage.length}
            perPage={PER_PAGE}
            noun="articles"
            label="Article pages"
            hrefForPage={(target) =>
              target === 1 ? "/blog" : `/blog?page=${target}`
            }
          />
        </Container>
      </section>
    </>
  );
}
