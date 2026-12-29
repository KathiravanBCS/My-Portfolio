"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// These widgets are decorative or opened on demand, so none of them should
// compete with the page content for bandwidth or main-thread time. They are
// split into their own chunks and loaded once the browser is idle.
const CustomCursor = dynamic(
  () => import("@/components/common/CustomCursor").then((m) => m.CustomCursor),
  { ssr: false },
);
const OnekoCat = dynamic(() => import("@/components/common/OnekoCat"), { ssr: false });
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

  if (!ready) return null;

  return (
    <>
      <CustomCursor />
      <OnekoCat />
      <KathiravanBot />
      <BackToTop />
    </>
  );
}
