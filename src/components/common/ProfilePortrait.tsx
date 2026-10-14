import Image from "next/image";
import { person } from "@/config";
import { iconLibrary } from "@/config/icons";
import { cn } from "@/lib/utils";

interface ProfilePortraitProps {
  compact?: boolean;
  priority?: boolean;
}

const portraitStyles = {
  outline: cn(
    "pointer-events-none absolute -inset-2 -rotate-3 rounded-[2rem]",
    "border border-pink-300 dark:border-pink-800/70",
  ),
  card: cn(
    "group relative aspect-square overflow-hidden rounded-[1.75rem]",
    "border border-gray-200 bg-gray-100 shadow-xl shadow-pink-950/10",
    "dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/30",
  ),
  photo: cn(
    "object-cover object-center",
    "motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.025]",
  ),
  caption: cn(
    "absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl p-4",
    "border border-white/60 bg-white/90 text-gray-900 backdrop-blur-md",
    "dark:border-white/10 dark:bg-gray-950/90 dark:text-white",
  ),
  label: cn("block text-[9px] uppercase tracking-[0.14em]", "text-gray-600 dark:text-gray-400"),
  badge: cn(
    "absolute -right-2 top-6 flex items-center gap-2 rounded-xl px-3 py-2.5",
    "border border-pink-200 bg-white/95 text-xs text-gray-700 shadow-lg shadow-black/5",
    "dark:border-pink-800/50 dark:bg-gray-900/95 dark:text-gray-200",
    "motion-safe:animate-[portrait-float_6s_ease-in-out_infinite]",
  ),
};

export function ProfilePortrait({ compact = false, priority = false }: ProfilePortraitProps) {
  const ReactIcon = iconLibrary.react;
  const CodeIcon = iconLibrary.code;

  return (
    <div className={cn("relative mx-auto w-full", compact ? "max-w-[280px]" : "max-w-[420px]")}>
      <div className={portraitStyles.outline} aria-hidden="true" />
      <figure className={portraitStyles.card}>
        <Image
          src={person.avatar}
          alt={`Portrait of ${person.name}`}
          fill
          sizes={compact ? "(max-width: 640px) 280px, 240px" : "(max-width: 767px) 360px, 420px"}
          priority={priority}
          className={portraitStyles.photo}
        />
        {!compact && (
          <figcaption className={portraitStyles.caption}>
            <div>
              <span className={portraitStyles.label}>The person behind the code</span>
              <span className="mt-1 block text-lg font-semibold">{person.name}</span>
            </div>
            <CodeIcon className="h-6 w-6 text-[#ff4081]" aria-hidden="true" />
          </figcaption>
        )}
      </figure>
      {!compact && (
        <div className={portraitStyles.badge} aria-hidden="true">
          <ReactIcon className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          <span>Built with React</span>
        </div>
      )}
    </div>
  );
}
