import type { Metadata } from "next";

import { BlogListing, listingHref } from "@/components/sections/blog/BlogListing";
import { getCategories } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCategories()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return { title: "Blogs" };
  return {
    title: `${category.name} Articles`,
    description: category.description || `${category.name} articles from Mycleaners.`,
    alternates: { canonical: listingHref(1, slug) },
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  return <BlogListing categorySlug={(await params).slug} />;
}
