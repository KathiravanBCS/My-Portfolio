interface MdxVideoProps {
  src: string;
  poster?: string;
  captions?: string;
  title?: string;
  caption?: string;
}

const frameClass = "w-full h-auto rounded-lg border border-gray-200 dark:border-gray-800 bg-black";

export function MdxVideo({ src, poster, captions, title, caption }: MdxVideoProps) {
  if (!src) return null;
  return (
    <figure className="my-6">
      <video controls playsInline preload="metadata" poster={poster} aria-label={title} className={frameClass}>
        <source src={src} type="video/mp4" />
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
      </video>
      {caption && (
        <figcaption className="mt-2 text-sm text-gray-500 dark:text-gray-400">{caption}</figcaption>
      )}
    </figure>
  );
}
