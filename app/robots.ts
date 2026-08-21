import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/site";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const tilesPath = withBasePath("/tiles/");

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: tilesPath,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: tilesPath,
      },
      {
        userAgent: "GPTBot",
        disallow: "/",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
