"use client";

import { useEffect, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { cn } from "@/lib/utils";

interface NextSectionArrowProps {
  className?: string;
}

export function NextSectionArrow({ className }: NextSectionArrowProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hasNext, setHasNext] = useState(true);

  const findNext = () => {
    let el = ref.current?.closest("section")?.nextElementSibling ?? null;
    while (el && el.tagName !== "SECTION") el = el.nextElementSibling;
    return el as HTMLElement | null;
  };

  useEffect(() => {
    setHasNext(Boolean(findNext()));
  }, []);

  const handleClick = () => {
    const next = findNext();
    if (!next) return;
    const header = document.querySelector("header");
    const headerHeight =
      header && getComputedStyle(header).display !== "none" ? header.getBoundingClientRect().height : 0;
    const top = next.getBoundingClientRect().top + window.scrollY - headerHeight - 8;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
  };

  if (!hasNext) return null;

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      aria-label="Scroll to next section"
      className={cn(
        "mx-auto flex h-11 w-11 items-center justify-center rounded-full",
        "text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "motion-safe:animate-[portrait-float_3s_ease-in-out_infinite]",
        className,
      )}
    >
      <HiChevronDown className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}
