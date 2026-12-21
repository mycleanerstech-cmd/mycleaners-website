import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticle } from "@/components/sections/blog/BlogArticle";
import { getPreview } from "@/lib/blog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
  // The address is the key to the draft. Do not hand it to sites it links to.
  referrer: "no-referrer",
};

export default async function BlogPreviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const page = await getPreview((await params).token);
  if (!page) notFound();
  return (
    <>
      <p className="bg-dark px-4 py-2.5 text-center text-body-sm text-white">
        Preview. Only people with this link can see it, and it stops working after seven days.
      </p>
      <BlogArticle {...page} />
    </>
  );
}
