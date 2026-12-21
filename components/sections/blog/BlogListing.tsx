import Link from "next/link";
import { notFound } from "next/navigation";

import { getCategories, getPosts } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { BlogCard } from "./BlogCard";

export function listingHref(page: number, categorySlug?: string): string {
  const base = categorySlug ? `/blogs/category/${categorySlug}` : "/blogs";
  return page > 1 ? `${base}/page/${page}` : base;
}

/** Page numbers in the address start at 2. Page 1 already has its own address. */
export function parsePage(value: string): number {
  if (!/^[1-9]\d{0,4}$/.test(value) || value === "1") notFound();
  return Number(value);
}

export async function BlogListing({
  page = 1,
  categorySlug,
}: {
  page?: number;
  categorySlug?: string;
}) {
  const [{ posts, totalPages }, categories] = await Promise.all([
    getPosts(page, categorySlug),
    getCategories(),
  ]);
  const category = categories.find((c) => c.slug === categorySlug);
  if ((categorySlug && !category) || (page > 1 && posts.length === 0)) notFound();

  const [lead, ...rest] = posts;

  return (
    <div className="container pb-20 pt-10 sm:pt-14">
      <header className="max-w-2xl">
        <h1 className="text-balance text-display-sm font-bold text-dark md:text-display-md">
          {category?.name ?? "Laundry & dry cleaning blog"}
        </h1>
        <p className="mt-3 text-body-lg text-dark-secondary">
          {category
            ? category.description
            : "Fabric care guides, stain fixes and franchise advice from the Mycleaners team."}
        </p>
      </header>

      {categories.length > 1 && (
        <nav
          aria-label="Blog categories"
          className="no-scrollbar -mx-4 mt-8 overflow-x-auto border-b border-border-light px-4 sm:mx-0 sm:px-0"
        >
          <ul className="flex gap-7">
            {[{ slug: undefined, name: "All posts" }, ...categories].map((item) => {
              const isCurrent = item.slug === categorySlug;
              return (
                <li key={item.name}>
                  <Link
                    href={listingHref(1, item.slug)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "block whitespace-nowrap border-b-2 py-3 text-body-md",
                      isCurrent
                        ? "border-primary font-semibold text-dark"
                        : "border-transparent text-dark-secondary hover:text-dark"
                    )}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {lead ? (
        <div className="mt-10">
          <BlogCard post={lead} lead />
          {rest.length > 0 && (
            <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
              {rest.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="mt-16 text-body-lg text-dark-secondary">
          New articles are on their way. Please check back soon.
        </p>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="More posts"
          className="mt-16 flex items-center justify-between border-t border-border-light pt-6 text-body-md"
        >
          <PageLink page={page - 1} show={page > 1} categorySlug={categorySlug}>
            Newer posts
          </PageLink>
          <span className="text-dark-muted">
            Page {page} of {totalPages}
          </span>
          <PageLink page={page + 1} show={page < totalPages} categorySlug={categorySlug}>
            Older posts
          </PageLink>
        </nav>
      )}
    </div>
  );
}

function PageLink(props: {
  page: number;
  show: boolean;
  categorySlug?: string;
  children: string;
}) {
  // Keeps the middle in the middle when there is no page on this side.
  if (!props.show) return <span className="w-24" />;
  return (
    <Link
      href={listingHref(props.page, props.categorySlug)}
      className="font-semibold text-primary-ink hover:underline"
    >
      {props.children}
    </Link>
  );
}
