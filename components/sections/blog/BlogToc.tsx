"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { BlogTocEntry } from "@/types/blog";

function TocLinks({ toc, activeId }: { toc: BlogTocEntry[]; activeId?: string }) {
  return (
    <ul className="space-y-2.5 text-body-sm leading-snug">
      {toc.map((entry) => (
        <li key={entry.id} className={cn(entry.level === 3 && "pl-4")}>
          <a
            href={`#${entry.id}`}
            aria-current={entry.id === activeId ? "location" : undefined}
            className={cn(
              "block hover:text-primary-ink",
              entry.id === activeId ? "font-semibold text-dark" : "text-dark-secondary"
            )}
          >
            {entry.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Folded above the article on phones and tablets. */
export function BlogTocFold({ toc }: { toc: BlogTocEntry[] }) {
  return (
    <details className="mb-8 rounded-xl bg-surface px-5 py-4 lg:hidden">
      <summary className="cursor-pointer font-semibold text-dark">In this article</summary>
      <div className="pt-4">
        <TocLinks toc={toc} />
      </div>
    </details>
  );
}

/** Beside the article on wide screens, marking the section being read. */
export function BlogTocRail({ toc }: { toc: BlogTocEntry[] }) {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const headings = toc
      .map((entry) => document.getElementById(entry.id))
      .filter((el) => el !== null);

    const update = () => {
      // The last heading to have passed under the sticky navbar.
      const passed = headings.filter((el) => el.getBoundingClientRect().top < 140);
      setActiveId(passed.at(-1)?.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [toc]);

  return (
    <nav aria-label="In this article">
      <p className="mb-3 font-semibold text-dark">In this article</p>
      <TocLinks toc={toc} activeId={activeId} />
    </nav>
  );
}
