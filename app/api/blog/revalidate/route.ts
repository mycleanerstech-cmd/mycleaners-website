import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import { after, NextResponse, type NextRequest } from "next/server";

import { BLOG_TAG, postTag } from "@/lib/blog";

/**
 * Called by the billing API when a post is published, changed or taken down.
 *
 * The posts named in the body are dropped at once: a post that was taken down must
 * not be served even one more time. Everything else (listings, categories, related
 * posts) keeps its last good copy until a new one is ready, so an API outage right
 * after a publish cannot take the blog down.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.BLOG_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ success: false, error: "Not configured" }, { status: 503 });
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { slugs?: unknown } | null;
  const slugs = Array.isArray(body?.slugs) ? body.slugs : [];

  revalidateTag(BLOG_TAG, "max");
  for (const slug of slugs) {
    if (typeof slug === "string") revalidateTag(postTag(slug), { expire: 0 });
  }

  // A kept copy is replaced after its next visit. Be that visit for the main page,
  // which is where whoever just pressed Publish looks.
  after(() => fetch(new URL("/blogs", request.nextUrl.origin)).catch(() => undefined));

  return NextResponse.json({ success: true });
}
