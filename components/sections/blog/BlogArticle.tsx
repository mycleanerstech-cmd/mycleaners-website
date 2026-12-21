import Link from "next/link";

import { formatPostDate } from "@/lib/blog";
import { PICKUP_HREF, SCHEDULE_PICKUP_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { BlogPage } from "@/types/blog";
import { BlogCard } from "./BlogCard";
import { BlogImg } from "./BlogImg";
import { BlogTocFold, BlogTocRail } from "./BlogToc";

const DAY_MS = 86_400_000;
/** Below this, a cover stretched across the whole page looks blurry. */
const WIDE_COVER_MIN = 1000;

function BookingCard({ className }: { className?: string }) {
  return (
    <aside className={cn("rounded-2xl bg-primary-light p-6", className)}>
      <p className="text-heading-sm font-bold text-dark">Laundry day, handled</p>
      <p className="mt-1.5 text-body-md text-dark-secondary">
        We pick up, clean and deliver to your door, seven days a week.
      </p>
      <Link
        href={PICKUP_HREF}
        className="mt-5 flex h-11 items-center justify-center rounded-btn bg-dark px-5 font-semibold text-white transition-colors hover:bg-black"
      >
        {SCHEDULE_PICKUP_LABEL}
      </Link>
    </aside>
  );
}

export function BlogArticle({ post, related }: BlogPage) {
  const isWideCover = (post.cover?.width ?? 0) >= WIDE_COVER_MIN;
  const wasUpdated = Date.parse(post.updatedAt) - Date.parse(post.publishedAt) > DAY_MS;
  // Two headings fit on one screen. A contents list only earns its place after that.
  const showToc = post.toc.length > 2;

  return (
    <>
      <article className="container pt-8 sm:pt-12">
        <header>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap gap-2 text-body-sm text-dark-muted">
              <li>
                <Link href="/blogs" className="hover:text-dark hover:underline">
                  Blogs
                </Link>
              </li>
              {post.category && (
                <li className="flex gap-2">
                  <span aria-hidden="true">/</span>
                  <Link
                    href={`/blogs/category/${post.category.slug}`}
                    className="hover:text-dark hover:underline"
                  >
                    {post.category.name}
                  </Link>
                </li>
              )}
            </ol>
          </nav>
          <h1 className="mt-4 max-w-4xl text-balance text-[2rem] font-bold leading-[1.15] tracking-tight text-dark sm:text-display-md lg:text-[3.25rem]">
            {post.title}
          </h1>
          <p className="mt-4 max-w-3xl text-[1.1875rem] leading-relaxed text-dark-secondary sm:text-[1.3125rem]">
            {post.excerpt}
          </p>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-body-md text-dark-muted">
            {post.authorName && (
              <span>
                By <span className="font-semibold text-dark">{post.authorName}</span>
              </span>
            )}
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            {wasUpdated && (
              <span>
                Updated <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time>
              </span>
            )}
            <span>{post.readingMinutes} min read</span>
          </p>
        </header>

        {post.cover && isWideCover && (
          <BlogImg
            image={post.cover}
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="mt-8 aspect-[16/9] w-full rounded-2xl bg-surface-alt object-cover sm:mt-10 lg:aspect-[2/1]"
          />
        )}

        <div className="mt-10 grid justify-between gap-16 lg:mt-14 lg:grid-cols-[minmax(0,720px)_300px]">
          <div className="min-w-0">
            {post.cover && !isWideCover && (
              <BlogImg
                image={post.cover}
                priority
                sizes="(max-width: 760px) 100vw, 720px"
                className="mb-10 aspect-[16/9] w-full rounded-2xl bg-surface-alt object-cover"
              />
            )}
            {showToc && <BlogTocFold toc={post.toc} />}
            <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.html }} />
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            {showToc && (
              <div className="mb-8 hidden max-h-[45vh] overflow-y-auto lg:block">
                <BlogTocRail toc={post.toc} />
              </div>
            )}
            <BookingCard />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-posts" className="mt-20 bg-surface py-16">
          <div className="container">
            <h2 id="related-posts" className="text-heading-lg font-bold text-dark">
              Keep reading
            </h2>
            <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item.slug} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
