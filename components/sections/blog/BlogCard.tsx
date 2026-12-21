import Link from "next/link";

import { formatPostDate } from "@/lib/blog";
import { cn } from "@/lib/utils";
import type { BlogPostSummary } from "@/types/blog";
import { BlogImg } from "./BlogImg";

export function PostMeta({ post, className }: { post: BlogPostSummary; className?: string }) {
  return (
    <p className={cn("flex flex-wrap gap-x-4 text-body-sm text-dark-muted", className)}>
      <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
      <span>{post.readingMinutes} min read</span>
    </p>
  );
}

/** `lead` is the newest post at the top of a listing: same content, more room. */
export function BlogCard({ post, lead = false }: { post: BlogPostSummary; lead?: boolean }) {
  const Title = lead ? "h2" : "h3";
  return (
    <article
      className={cn(
        "group relative",
        lead ? "grid items-center gap-6 lg:grid-cols-12 lg:gap-12" : "flex flex-col gap-4"
      )}
    >
      <div
        className={cn(
          "overflow-hidden rounded-2xl bg-surface-alt",
          lead ? "aspect-[16/10] lg:col-span-7" : "aspect-[3/2]"
        )}
      >
        {post.cover && (
          <BlogImg
            // The title right beside it is the link text; hearing both is noise.
            image={{ ...post.cover, alt: "" }}
            priority={lead}
            sizes={
              lead
                ? "(max-width: 1024px) 100vw, 680px"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            }
            className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        )}
      </div>

      <div className={cn(lead && "lg:col-span-5")}>
        {post.category && (
          <Link
            href={`/blogs/category/${post.category.slug}`}
            // Above the card-wide link below.
            className="relative z-10 text-body-sm font-semibold text-primary-ink hover:underline"
          >
            {post.category.name}
          </Link>
        )}
        <Title
          className={cn(
            "mt-1.5 text-balance font-bold text-dark",
            lead ? "text-[1.75rem] leading-tight sm:text-display-sm" : "text-[1.25rem] leading-snug"
          )}
        >
          <Link
            href={`/blogs/${post.slug}`}
            className="underline-offset-4 after:absolute after:inset-0 group-hover:underline group-hover:decoration-primary group-hover:decoration-2"
          >
            {post.title}
          </Link>
        </Title>
        <p
          className={cn(
            "mt-2.5 text-dark-secondary",
            lead ? "line-clamp-3 text-body-lg" : "line-clamp-2 text-body-md"
          )}
        >
          {post.excerpt}
        </p>
        <PostMeta post={post} className={lead ? "mt-5" : "mt-3"} />
      </div>
    </article>
  );
}
