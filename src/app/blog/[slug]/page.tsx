import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarBlank,
  Clock,
} from "@phosphor-icons/react/dist/ssr";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import ContactFormSection from "@/components/ContactFormSection";
import ArticleBody from "@/components/gallery/ArticleBody";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { getPost, getRelatedPosts, listPostSlugs } from "@/lib/blog/repository";
import { readingTimeMinutes } from "@/lib/blog/html";
import { catalogueLinksForTags } from "@/lib/blog/catalogue-links";
import { absoluteUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

/**
 * Every published article is known at build time and prerendered as static
 * HTML, so nothing waits on the database when a reader arrives. Publishing from
 * the admin revalidates the page it affects.
 */
export async function generateStaticParams() {
  return (await listPostSlugs()).map((slug) => ({ slug }));
}

/**
 * Metadata carried across from Yoast verbatim.
 *
 * These articles already rank, one sits around position 11 and is the third
 * most-visited page on the site, so the title and description Google has
 * indexed are reproduced exactly rather than rewritten.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  const title = post.seo.metaTitle ?? post.title;
  const description = post.seo.metaDescription ?? post.excerpt;

  // The title agent's override, when there is one, wins over the post's own
  // SEO fields: it is the newer decision and the one being measured.
  return withSeoOverride(`/blog/${post.slug}`, {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    // Set from the admin. A published article can still be held back from
    // search results while it is being corrected.
    robots: post.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt ?? undefined,
      images: post.seo.ogImage ? [{ url: post.seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  });
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // Already rendered and sanitised by the repository, whichever format it was
  // written in.
  const html = post.contentHtml;
  const minutes = readingTimeMinutes(html);
  const [related, catalogueLinks] = await Promise.all([
    getRelatedPosts(slug),
    // Built from this article's own tags, and only for makes and models the
    // yard actually holds, so none of these can lead to an empty result.
    catalogueLinksForTags(
      post.tags.map((tag) => tag.name),
      6,
      post.title,
    ),
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.seo.metaDescription ?? post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt ?? post.publishedAt,
          image: post.featuredImage
            ? absoluteUrl(post.featuredImage.url)
            : undefined,
          mainEntityOfPage: `${site.url}/blog/${post.slug}`,
          author: { "@id": `${site.url}/#organization` },
          publisher: { "@id": `${site.url}/#organization` },
        }}
      />

      <article className="font-body">
        {/*
          Editorial opening, as the home page opens: the headline on the dark
          ground with the article's photograph in a rounded frame beside it.
        */}
        <header className="bg-night border-night-line border-b text-white">
          <Container
            className={`grid items-center gap-10 pt-8 pb-12 lg:gap-12 lg:pt-10 lg:pb-14 ${
              post.featuredImage ? "lg:grid-cols-12" : ""
            }`}
          >
            <div className={post.featuredImage ? "lg:col-span-6" : "max-w-3xl"}>
              <nav className="mb-6">
                <Link
                  href="/blog"
                  className="group text-haze rounded-control -ml-3 inline-flex h-10 items-center gap-2 px-3 text-sm font-medium transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <ArrowLeft
                    size={15}
                    weight="bold"
                    aria-hidden="true"
                    className="transition-transform group-hover:-translate-x-0.5"
                  />
                  All articles
                </Link>
              </nav>

              {/*
                The first tag, where there is one. This used to print the
                category, which said "Blog" on all 87 articles and told the
                reader nothing they could not see from the address bar.
              */}
              {post.tags[0] && (
                <p className="text-haze mb-4 inline-flex items-center gap-2 text-[13px] font-medium">
                  <span
                    className="bg-brand h-1.5 w-1.5 rounded-full"
                    aria-hidden="true"
                  />
                  {post.tags[0].name}
                </p>
              )}
              <h1 className="font-display mb-5 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                {post.title}
              </h1>
              <p className="text-haze inline-flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarBlank
                    size={15}
                    weight="duotone"
                    aria-hidden="true"
                  />
                  <time dateTime={post.publishedAt ?? undefined}>
                    {formatDate(post.publishedAt)}
                  </time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} weight="duotone" aria-hidden="true" />
                  {minutes} min read
                </span>
              </p>
            </div>

            {post.featuredImage && (
              <div className="bg-night-raised rounded-tile relative aspect-[16/10] overflow-hidden lg:col-span-6">
                <Image
                  src={post.featuredImage.url}
                  alt={post.featuredImage.alt || post.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </Container>
        </header>

        {/*
          The reading band. Light, because these are the pages people sit and
          read for several minutes, and a column of about seventy characters a
          line: the full prose container ran to eighty-four, long enough that
          the eye loses its place returning to the next line.
        */}
        <div className="bg-snow py-12 text-black md:py-16">
          <Container>
            <div className="mx-auto max-w-[38rem]">
              {/*
                The body is sanitised in cleanPostHtml before it reaches here:
                anything executable is stripped, attributes are allowlisted,
                and links to the old blog subdomain are rewritten to in-app
                paths.
              */}
              <ArticleBody html={html} />

              {/*
                A way from the article to the parts it is about.

                These pages rank and this one runs to four thousand words on
                what goes wrong with a Kia, and until now the only route out of
                it was the navigation. That is a dead end for a reader who has
                just been convinced they need a part, and it wastes the link
                equity of the pages that actually rank.
              */}
              {catalogueLinks.length > 0 && (
                <aside className="bg-night rounded-tile mt-12 p-6 text-white sm:p-7">
                  <h2 className="font-display mb-1 text-lg font-semibold tracking-tight">
                    Parts for the cars in this article
                  </h2>
                  <p className="text-haze mb-5 text-[0.9rem]">
                    Second-hand, inspected, and shipped Australia-wide from
                    Berkeley Vale.
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {catalogueLinks.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-10 items-center gap-2 px-4 text-sm font-semibold text-white transition-colors"
                        >
                          {link.label}
                          <ArrowRight
                            size={14}
                            weight="bold"
                            aria-hidden="true"
                            className="transition-transform group-hover:translate-x-0.5"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}

              {post.tags.length > 0 && (
                <div className="border-snow-line mt-12 flex flex-wrap gap-2 border-t pt-8">
                  {post.tags.map((tag) => (
                    <span
                      key={tag.slug}
                      className="rounded-control border-snow-line text-graphite border bg-white px-3 py-1.5 text-xs"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Container>
        </div>

        {related.length > 0 && (
          <div className="bg-night py-14 text-white md:py-20">
            <Container>
              <h2 className="font-display mb-8 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
                Keep reading
              </h2>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={`/blog/${other.slug}`}
                      className="group border-night-line bg-night-raised rounded-tile flex h-full flex-col overflow-hidden border transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-white/20"
                    >
                      {other.featuredImage && (
                        <div className="bg-tile-well relative aspect-[16/10]">
                          <Image
                            src={other.featuredImage.url}
                            alt={other.featuredImage.alt || other.title}
                            fill
                            sizes="(min-width: 1024px) 33vw, 50vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-display line-clamp-2 text-lg leading-snug font-semibold tracking-tight">
                          {other.title}
                        </h3>
                        <p className="mt-auto flex items-center justify-between gap-4 pt-5 text-[13px]">
                          <span className="text-haze">
                            {formatDate(other.publishedAt)}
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
                  </li>
                ))}
              </ul>
            </Container>
          </div>
        )}
      </article>

      <ContactFormSection />
    </>
  );
}
