import type { BlogImage } from "@/types/blog";

/**
 * A plain `img` on purpose. The API already stores each picture as WebP in
 * several widths, so sending it through the image optimiser would only add cost.
 */
export function BlogImg({
  image,
  sizes,
  priority = false,
  className,
}: {
  image: BlogImage & { alt: string };
  sizes: string;
  /** For the one picture visible as the page opens. */
  priority?: boolean;
  className?: string;
}) {
  const fallback = image.variants.find((v) => v.width >= 960) ?? image.variants.at(-1)!;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={fallback.url}
      srcSet={image.variants.map((v) => `${v.url} ${v.width}w`).join(", ")}
      sizes={sizes}
      width={fallback.width}
      height={fallback.height}
      alt={image.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
