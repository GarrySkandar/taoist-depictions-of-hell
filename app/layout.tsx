import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const socialImage = `${siteUrl.replace(/\/$/, "")}/images/preview/01.webp`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "地狱变相图｜数字长卷",
    template: "%s｜地狱变相图数字长卷",
  },
  description: "江逸子先生《地狱变相图》数字长卷与十殿图文导览",
  keywords: ["地狱变相图", "江逸子", "数字长卷", "十殿阎王", "佛教绘画"],
  applicationName: "地狱变相图数字长卷",
  category: "艺术与文化",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "地狱变相图数字长卷",
    title: "地狱变相图｜数字长卷",
    description: "江逸子先生《地狱变相图》高清数字长卷与十殿图文导览",
    images: [{ url: socialImage, alt: "《地狱变相图》数字长卷预览" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "地狱变相图｜数字长卷",
    description: "江逸子先生《地狱变相图》高清数字长卷与十殿图文导览",
    images: [socialImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
