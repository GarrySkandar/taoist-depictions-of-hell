import type { Metadata } from "next";
import Link from "next/link";
import rawScrollData from "@/data/scroll.json";
import scenes from "@/data/scenes.json";
import { withBasePath } from "@/lib/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const metadata: Metadata = {
  title: "作品介绍与场景索引",
  description: "了解江逸子先生《地狱变相图》数字长卷，并通过场景索引进入高清画面。",
  alternates: siteUrl ? { canonical: `${siteUrl}/about` } : undefined,
};

export default function AboutPage() {
  return (
    <main className="content-page">
      <header className="content-header">
        <div>
          <p className="content-kicker">DIGITAL HANDSCROLL</p>
          <h1>《地狱变相图》数字长卷</h1>
        </div>
        <Link className="content-primary-link" href="/">进入高清长卷</Link>
      </header>

      <article className="content-article">
        <section className="content-intro">
          <p>
            本站以八段高清图像呈现江逸子先生《地狱变相图》，保留长卷连续阅览的方式，
            并将画面与原图题注分层，方便缩放观察和图文导览。
          </p>
          <p>
            高清浏览器采用分片加载，不需要一次下载整幅超长图。可使用鼠标拖动、方向键、
            缩略导航或十殿目录前往不同画面。
          </p>
        </section>

        <section aria-labelledby="scene-index">
          <div className="content-section-heading">
            <p>SCENE INDEX</p>
            <h2 id="scene-index">场景解读</h2>
          </div>
          <div className="scene-index-grid">
            {scenes.map((scene) => (
              <Link href={`/scenes/${scene.id}`} key={scene.id}>
                <small>图 {scene.number}</small>
                <h3>{scene.title}</h3>
                <p>{scene.description}</p>
                <span>阅读场景说明 →</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="scroll-sections">
          <div className="content-section-heading">
            <p>EIGHT SECTIONS</p>
            <h2 id="scroll-sections">八段画面概览</h2>
          </div>
          <div className="scroll-preview-grid">
            {[...rawScrollData].reverse().map((image, index) => (
              <figure key={image.id}>
                <img
                  src={withBasePath(image.preview)}
                  alt={`《地狱变相图》数字长卷第${index + 1}段画面`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
                <figcaption>长卷图像 {image.id}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
