"use client";

import dynamic from "next/dynamic";

const HellScrollViewer = dynamic(() => import("@/components/HellScrollViewer"), {
  ssr: false,
  loading: () => <main className="app-loading">正在开启数字长卷…</main>,
});

export default function HellScrollViewerClient() {
  return <HellScrollViewer />;
}
