import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import rawScrollData from "@/data/scroll.json";
import scenes from "@/data/scenes.json";
import sections from "@/data/sections.json";
import { withBasePath } from "@/lib/site";

type ScenePageProps = {
  params: Promise<{ slug: string }>;
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export function generateStaticParams() {
  return scenes.map((scene) => ({ slug: scene.id }));
}

export async function generateMetadata({ params }: ScenePageProps): Promise<Metadata> {
  const { slug } = await params;
  const scene = scenes.find((item) => item.id === slug);
  if (!scene) return {};
  const image = rawScrollData.find((item) => item.id === scene.image);

  return {
    title: scene.title,
    description: scene.description,
    keywords: scene.keywords,
    alternates: siteUrl ? { canonical: `${siteUrl}/scenes/${scene.id}` } : undefined,
    openGraph: {
      type: "article",
      title: `${scene.title}｜地狱变相图`,
      description: scene.description,
      url: siteUrl ? `${siteUrl}/scenes/${scene.id}` : undefined,
      images: siteUrl && image ? [`${siteUrl}${image.preview}`] : undefined,
    },
  };
}

export default async function ScenePage({ params }: ScenePageProps) {
  const { slug } = await params;
  const scene = scenes.find((item) => item.id === slug);
  if (!scene) notFound();

  const image = rawScrollData.find((item) => item.id === scene.image);
  const section = sections.find((item) => item.id === scene.section);
  if (!image) notFound();

  const sceneJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: scene.title,
    description: scene.description,
    about: scene.keywords,
    isPartOf: {
      "@type": "VisualArtwork",
      name: "地狱变相图",
      creator: { "@type": "Person", name: "江逸子" },
    },
    url: siteUrl ? `${siteUrl}/scenes/${scene.id}` : undefined,
    image: siteUrl ? `${siteUrl}${image.preview}` : undefined,
    inLanguage: "zh-CN",
  };

  return (
    <main className="content-page scene-content-page">
      <header className="content-header">
        <div>
          <p className="content-kicker">{section?.title ?? "场景解读"}</p>
          <h1>{scene.title}</h1>
        </div>
        <Link className="content-primary-link" href={`/?scene=${scene.id}`}>在长卷中查看</Link>
      </header>

      <article className="scene-article">
        <figure className="scene-hero">
          <img
            src={withBasePath(image.preview)}
            alt={`《地狱变相图》中的${scene.title}场景所在画幅`}
            style={{ objectPosition: `${(scene.region.x + scene.region.w / 2) * 100}% center` }}
          />
          <figcaption>场景所在画幅 · 图像 {scene.image}</figcaption>
        </figure>

        <div className="scene-reading">
          <p className="content-kicker">图 {scene.number}</p>
          <h2>场景说明</h2>
          <p>{scene.description}</p>
          {scene.originalText && (
            <>
              <h2>原图文字</h2>
              <p>{scene.originalText}</p>
            </>
          )}
          <div className="keyword-list" aria-label="相关主题">
            {scene.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}
          </div>
          <nav className="scene-page-nav" aria-label="场景导航">
            <Link href="/about">返回作品介绍</Link>
            <Link href={`/?scene=${scene.id}`}>进入高清画面</Link>
          </nav>
        </div>
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sceneJsonLd) }}
      />
    </main>
  );
}
