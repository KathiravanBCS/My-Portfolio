"use client";

import { useEffect, useRef, useState } from "react";
import { HiChevronDown, HiChevronUp } from "react-icons/hi2";
import { cn } from "@/lib/utils";

interface NextSectionArrowProps {
  className?: string;
}

const buttonClass = cn(
  "mx-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
  "text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  "motion-safe:animate-[portrait-float_3s_ease-in-out_infinite]",
);

function findNextSection(from: HTMLElement | null) {
  let el = from?.closest("section")?.nextElementSibling ?? null;
  while (el && el.tagName !== "SECTION") el = el.nextElementSibling;
  return el as HTMLElement | null;
}

function visibleHeaderHeight() {
  const header = document.querySelector("header");
  if (!header || getComputedStyle(header).display === "none") return 0;
  return header.getBoundingClientRect().height;
}

export function NextSectionArrow({ className }: NextSectionArrowProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isLast, setIsLast] = useState(false);

  useEffect(() => {
    setIsLast(!findNextSection(ref.current));
  }, []);

  const handleClick = () => {
    const next = findNextSection(ref.current);
    const top = next ? next.getBoundingClientRect().top + window.scrollY - visibleHeaderHeight() : 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: reduced ? "auto" : "smooth" });
  };

  const Icon = isLast ? HiChevronUp : HiChevronDown;

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      aria-label={isLast ? "Back to top" : "Scroll to next section"}
      className={cn(buttonClass, className)}
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}
