// Shared look for home page sections, taken from the "Coding in public" (GitHubActivity) section:
// small eyebrow label, big heading with one gradient word, glass cards, roughly one screen per section on laptops.

/** Section wrapper: compact padding on phones, fills (and centres in) one screen from lg up. */
export const SECTION =
  "w-full px-4 py-10 md:py-12 lg:py-6 lg:min-h-[calc(100svh-4.5rem)] lg:flex lg:items-center";
export const CONTAINER = "container mx-auto max-w-6xl md:px-10 w-full";
/** Row holding the eyebrow + heading on the left and an optional pill / control on the right. */
export const HEADER_ROW = "flex flex-wrap items-end justify-between gap-4 mb-5";
export const EYEBROW = "font-mono text-accent-600 dark:text-accent-400 text-xs sm:text-sm tracking-widest uppercase mb-1.5";
export const TITLE = "font-mono font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white";
export const SUBTITLE = "mt-2 font-mono text-sm text-gray-600 dark:text-gray-400 max-w-xl";
/** Glass card with the 1px gradient border (same as the GitHub section cards). */
export const CARD = "gradient-border rounded-2xl shadow-sm dark:shadow-[0_8px_30px_-12px_rgb(var(--p-indigo)/0.45)]";
export const CARD_TITLE = "font-mono text-xs tracking-widest uppercase font-semibold text-gray-600 dark:text-gray-300";
/** Rounded pill used for the call-to-action on the right of a section header. */
export const PILL = `${CARD} inline-flex items-center gap-3 rounded-full pl-3 pr-5 py-2 hover:-translate-y-0.5 transition-transform`;
export const ICON_TILE =
  "grid shrink-0 place-items-center w-9 h-9 rounded-xl border border-accent-500/25 bg-accent-500/10 text-accent-600 dark:text-accent-300";
