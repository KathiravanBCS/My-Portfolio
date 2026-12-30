// Static decorative background. It used to wait for client mount and paint a
// 120px CSS blur filter over a full-width layer, which is one of the most
// expensive things a browser can composite. A radial gradient gives the same
// soft palette glow with no filter, and dark/light is handled by Tailwind classes
// so it renders on the server with no flash.
export function AnimatedBackground() {
  return (
    <>
      {/* Full-page backdrop: mist blue to lavender in light mode, deep indigo to dark violet in dark */}
      <div aria-hidden="true" className="fixed inset-0 -z-20 pointer-events-none bg-page-gradient" />

      {/* Soft indigo / violet / periwinkle glow at the top of the page.
          Teal theme glow: linear-gradient(120deg, rgb(var(--p-teal)) 0%, rgb(var(--p-sand)) 45%, rgb(var(--p-coral)) 85%)
          Old Midnight glow: linear-gradient(to bottom, rgb(var(--accent-600)) 0%, rgb(var(--accent2-400)) 70%, transparent 100%) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[120%] h-[700px] -z-10 pointer-events-none opacity-10 dark:opacity-20"
        style={{
          background:
            "linear-gradient(120deg, rgb(var(--p-periwinkle)) 0%, rgb(var(--p-indigo)) 45%, rgb(var(--p-violet)) 85%)",
          maskImage: "linear-gradient(to bottom, #000 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 100%)",
        }}
      />

      {/* Grid background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[size:40px_40px] -z-10 pointer-events-none bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)]"
      />
    </>
  );
}
