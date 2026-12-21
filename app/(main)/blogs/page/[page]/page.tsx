import type { Metadata } from "next";

import { BlogListing, listingHref, parsePage } from "@/components/sections/blog/BlogListing";

type Props = { params: Promise<{ page: string }> };

export function generateStaticParams() {
  // Built when first visited, then kept like the rest.
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePage((await params).page);
  return {
    title: `Laundry & Dry Cleaning Blog, page ${page}`,
    description: `Older laundry, dry cleaning and fabric care articles from Mycleaners, page ${page}.`,
    alternates: { canonical: listingHref(page) },
  };
}

export default async function BlogsOlderPage({ params }: Props) {
  return <BlogListing page={parsePage((await params).page)} />;
}
