"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// These widgets are decorative or opened on demand, so they are split into
// their own chunks instead of the main bundle. The cursor is small and
// the visitor should see it right away, so it loads straight after the
// first paint. The chat bot is large, so it waits until the browser is idle.
// Previous single-dot cursor, kept for reference. Swap back by uncommenting
// this and <CustomCursor /> below, and removing TrailCursor.
// const CustomCursor = dynamic(
//   () => import("@/components/common/CustomCursor").then((m) => m.CustomCursor),
//   { ssr: false },
// );
const TrailCursor = dynamic(
  () => import("@/components/common/TrailCursor").then((m) => m.TrailCursor),
  { ssr: false },
);
// Neko cat (pixel cat that follows the pointer, plus its menu button) is
// hidden for now. To bring it back, uncomment this and <OnekoCat /> below.
// const OnekoCat = dynamic(() => import("@/components/common/OnekoCat"), { ssr: false });
const BackToTop = dynamic(() => import("@/components/BackToTop"), { ssr: false });
const KathiravanBot = dynamic(() => import("@/components/layout/KathiravanBot"), { ssr: false });

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

export function DeferredWidgets() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as IdleWindow;
    const start = () => setReady(true);

    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(start, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* <CustomCursor /> */}
      <TrailCursor />
      {/* <OnekoCat /> */}
      <BackToTop />
      {ready && <KathiravanBot />}
    </>
  );
}
