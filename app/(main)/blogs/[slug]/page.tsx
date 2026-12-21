import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { BlogArticle } from "@/components/sections/blog/BlogArticle";
import { getAllPosts, getPost } from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import type { BlogPost } from "@/types/blog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getAllPosts()).map(({ slug }) => ({ slug }));
}

async function loadPage(slug: string) {
  const result = await getPost(slug);
  if (!result) notFound();
  // The post moved. Search engines pass the old address's ranking on.
  if ("redirectTo" in result) permanentRedirect(`/blogs/${result.redirectTo}`);
  return result;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await loadPage((await params).slug);
  const images = post.cover
    ? [{ url: post.cover.ogUrl, width: 1200, height: 630, alt: post.cover.alt }]
    : undefined;
  return {
    // No brand suffix here: the root layout title template appends "| Mycleaners".
    title: post.seoTitle,
    description: post.seoDescription,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: post.seoTitle,
      description: post.seoDescription,
      url: `/blogs/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.seoDescription,
      images,
    },
  };
}

function structuredData(post: BlogPost): string {
  const url = `${SITE_URL}/blogs/${post.slug}`;
  const publisher = {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.png` },
  };
  const isTeam = !post.authorName || post.authorName.startsWith(SITE_NAME);
  const crumbs = [
    { name: "Blogs", item: `${SITE_URL}/blogs` },
    ...(post.category
      ? [{ name: post.category.name, item: `${SITE_URL}/blogs/category/${post.category.slug}` }]
      : []),
    { name: post.title, item: url },
  ];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription,
        image: post.cover ? [post.cover.ogUrl] : undefined,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: isTeam ? publisher : { "@type": "Person", name: post.authorName },
        publisher,
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...crumb,
        })),
      },
    ],
  };
  // A title containing "</script>" must not be able to end the tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function BlogPostPage({ params }: Props) {
  const page = await loadPage((await params).slug);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(page.post) }}
      />
      <BlogArticle {...page} />
    </>
  );
}
