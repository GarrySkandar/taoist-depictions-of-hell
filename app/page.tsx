import type { Metadata } from "next";
import HellScrollViewerClient from "@/components/HellScrollViewerClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const metadata: Metadata = {
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
};

export default function Home() {
  const artworkJsonLd = {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: "地狱变相图",
    alternateName: "《地狱变相图》数字长卷",
    creator: {
      "@type": "Person",
      name: "江逸子",
    },
    artform: "长卷绘画",
    inLanguage: "zh-CN",
    description: "江逸子先生《地狱变相图》高清数字长卷与十殿图文导览。",
    url: siteUrl,
    image: siteUrl ? `${siteUrl}/images/preview/01.webp` : undefined,
  };

  return (
    <>
      <HellScrollViewerClient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(artworkJsonLd) }}
      />
    </>
  );
}
