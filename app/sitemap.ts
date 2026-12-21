import type { MetadataRoute } from "next";

import { getAllPosts, getCategories } from "@/lib/blog";
import { SITE_URL } from "@/lib/constants";
import cities from "@/mock/cities.json";
import services from "@/mock/services.json";

/**
 * Built per request. Next 16 loses the refresh tag of a cached file route after
 * serving it once, so a cached sitemap stopped picking up new posts. Only crawlers
 * ask for this, and the post list behind it is a cheap read.
 */
export const dynamic = "force-dynamic";

const PAGES = [
  "",
  "/services",
  "/locations",
  "/schedule-pickup",
  "/franchise",
  "/about",
  "/contact",
  "/careers",
  "/donations",
  "/blogs",
  "/privacy-policy",
  "/terms-and-conditions",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([getAllPosts({ fresh: true }), getCategories()]);
  const paths = new Set([
    ...PAGES,
    ...services.map((service) => `/services/${service.slug}`),
    ...cities.map((city) => `/locations/${city.slug}`),
    ...services.flatMap((service) =>
      cities.map((city) => `/best-${service.slug}-in-${city.slug}`)
    ),
    ...categories.map((category) => `/blogs/category/${category.slug}`),
  ]);

  return [
    ...[...paths].map((path) => ({ url: `${SITE_URL}${path}` })),
    // Only posts carry a date, because only they have one that means something.
    ...posts.map((post) => ({
      url: `${SITE_URL}/blogs/${post.slug}`,
      lastModified: post.updatedAt,
      images: post.cover ? [post.cover.ogUrl] : undefined,
    })),
  ];
}
