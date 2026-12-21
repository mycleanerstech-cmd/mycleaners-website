import "server-only";

import type { BlogCategory, BlogPage, BlogPostSummary } from "@/types/blog";

/** Marks everything read from the blog API, so one call can refresh it all. */
export const BLOG_TAG = "blog";
/** Marks the page of one post, including the "not found" kept for a free address. */
export const postTag = (slug: string) => `blog:${slug}`;
/** One large post, then rows of three. */
export const POSTS_PER_PAGE = 13;

/** Backstop for scheduled posts, and for a refresh call that never arrived. */
const REFRESH_SECONDS = 300;

type Paged = {
  items: BlogPostSummary[];
  pagination: { page: number; pageSize: number; total: number };
};

/**
 * Null means the API says there is no such post. Any other failure throws, and
 * that difference matters: Next keeps serving the last good page when a refresh
 * throws, but would cache a "not found" as the truth.
 *
 * Lists always exist, so a 404 for one means this API has no blog yet. That throws
 * too, which stops a build from replacing the live blog with an empty one.
 */
async function read<T>(path: string, options: RequestInit): Promise<T | null> {
  const baseUrl = process.env.LEADS_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    console.warn("[blog] LEADS_API_URL is not set, so the blog is empty");
    return null;
  }
  const response = await fetch(`${baseUrl}/api/v1/public/blog${path}`, options);
  if (response.status === 404 && /^\/(posts|preview)\/./.test(path)) return null;
  if (!response.ok) throw new Error(`Blog API answered ${response.status} for ${path}`);
  return ((await response.json()) as { data: T }).data;
}

/**
 * A new object each time, on purpose. Next modifies the options it is given, and
 * with one shared constant only the first page built was ever refreshed.
 */
const cached = (...extraTags: string[]): RequestInit => ({
  next: { revalidate: REFRESH_SECONDS, tags: [BLOG_TAG, ...extraTags] },
});

export async function getPosts(page: number, category?: string) {
  const query = new URLSearchParams({ page: String(page), pageSize: String(POSTS_PER_PAGE) });
  if (category) query.set("category", category);
  const data = await read<Paged>(`/posts?${query}`, cached());
  return {
    posts: data?.items ?? [],
    totalPages: Math.ceil((data?.pagination.total ?? 0) / POSTS_PER_PAGE),
  };
}

/** `fresh` skips the cache, for the sitemap. */
export async function getAllPosts({ fresh = false } = {}): Promise<BlogPostSummary[]> {
  const all: BlogPostSummary[] = [];
  for (let page = 1; ; page += 1) {
    const data = await read<Paged>(
      `/posts?page=${page}&pageSize=50`,
      fresh ? { cache: "no-store" } : cached()
    );
    all.push(...(data?.items ?? []));
    if (!data || data.items.length === 0 || all.length >= data.pagination.total) return all;
  }
}

export async function getCategories(): Promise<BlogCategory[]> {
  return (await read<BlogCategory[]>("/categories", cached())) ?? [];
}

export function getPost(slug: string) {
  return read<BlogPage | { redirectTo: string }>(
    `/posts/${encodeURIComponent(slug)}`,
    cached(postTag(slug))
  );
}

export function getPreview(token: string) {
  return read<BlogPage>(`/preview/${encodeURIComponent(token)}`, { cache: "no-store" });
}

export function formatPostDate(iso: string): string {
  // Fixed zone: the server runs in UTC, and midnight in India is the day before there.
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
