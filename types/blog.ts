/**
 * The blog API's public answers (`/api/v1/public/blog`), copied from
 * `packages/shared/src/types/blog.ts` in the billing repo. Change them there first.
 */
export type BlogImage = {
  /** Ascending by width, never empty. */
  variants: { width: number; height: number; url: string }[];
  /** 1200x630 JPEG for link previews. */
  ogUrl: string;
  width: number;
  height: number;
};

export type BlogCategory = {
  slug: string;
  name: string;
  description: string;
  postCount: number;
};

export type BlogPostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  authorName: string;
  category: { slug: string; name: string } | null;
  cover: (BlogImage & { alt: string }) | null;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
};

export type BlogTocEntry = { id: string; text: string; level: 2 | 3 };

export type BlogPost = BlogPostSummary & {
  /** Sanitised by the API, with heading ids and responsive images in place. */
  html: string;
  toc: BlogTocEntry[];
  seoTitle: string;
  seoDescription: string;
};

export type BlogPage = { post: BlogPost; related: BlogPostSummary[] };
