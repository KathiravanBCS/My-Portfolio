'use client';

import { useEffect, useState } from 'react';

// Floating section index (xl screens only) that highlights the section in view.
export function SectionRail({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? '');

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="Page sections"
      className="fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-2xl border border-accent-200/70 bg-white/80 p-2 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-gray-900/70 min-[1500px]:block"
    >
      <ul className="m-0 list-none space-y-0.5 p-0" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active === i.id
                  ? 'bg-accent-100 text-accent-800 dark:bg-accent-500/20 dark:text-accent-200'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${active === i.id ? 'bg-accent-600 dark:bg-accent-300' : 'bg-gray-400'}`} />
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
