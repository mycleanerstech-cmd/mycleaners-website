import type { Metadata } from "next";

import { BlogListing, listingHref, parsePage } from "@/components/sections/blog/BlogListing";
import { getCategories } from "@/lib/blog";

type Props = { params: Promise<{ slug: string; page: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page: rawPage } = await params;
  const page = parsePage(rawPage);
  const name = (await getCategories()).find((c) => c.slug === slug)?.name ?? "Blog";
  return {
    title: `${name} Articles, page ${page}`,
    description: `Older ${name.toLowerCase()} articles from Mycleaners, page ${page}.`,
    alternates: { canonical: listingHref(page, slug) },
  };
}

export default async function BlogCategoryOlderPage({ params }: Props) {
  const { slug, page } = await params;
  return <BlogListing categorySlug={slug} page={parsePage(page)} />;
}
