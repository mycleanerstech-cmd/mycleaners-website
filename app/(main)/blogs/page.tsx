import type { Metadata } from "next";

import { BlogListing } from "@/components/sections/blog/BlogListing";

export const metadata: Metadata = {
  // No brand suffix here: the root layout title template appends "| Mycleaners".
  title: "Laundry & Dry Cleaning Blog",
  description:
    "Read the latest laundry and dry cleaning tips, fabric care guides, and updates from Mycleaners.",
  alternates: { canonical: "/blogs" },
};

export default function BlogsPage() {
  return <BlogListing />;
}
