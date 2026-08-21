import type { MetadataRoute } from "next";
import rawScrollData from "@/data/scroll.json";
import scenes from "@/data/scenes.json";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const previewImages = rawScrollData.map((image) => `${siteUrl}${image.preview}`);

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: previewImages,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
      images: previewImages,
    },
    ...scenes.map((scene) => {
      const image = rawScrollData.find((item) => item.id === scene.image);
      return {
        url: `${siteUrl}/scenes/${scene.id}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        images: image ? [`${siteUrl}${image.preview}`] : undefined,
      };
    }),
  ];
}
