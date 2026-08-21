"use client";

import OpenSeadragon from "openseadragon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import rawScrollData from "@/data/scroll.json";
import seamCalibration from "@/data/seams.json";
import guide from "@/data/guide.json";
import annotations from "@/data/annotations.json";
import { withBasePath } from "@/lib/site";

type GuideTarget = { id: string; title: string; image: string; x: number };

export default function HellScrollViewer() {
  const shellRef = useRef<HTMLElement>(null);
  const elementRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<OpenSeadragon.Viewer | null>(null);
  const annotationElementsRef = useRef<HTMLElement[]>([]);
  const annotationsVisibleRef = useRef(true);
  const [viewerReady, setViewerReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [expandedCourt, setExpandedCourt] = useState("court-01");
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [minimapViewport, setMinimapViewport] = useState({ left: 0, width: 1 });
  const [minimapVisible, setMinimapVisible] = useState(true);
  const [annotationsVisible, setAnnotationsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const scrollData = useMemo(() => {
    let offsetX = 0;

    return rawScrollData.map((image) => {
      const seam = seamCalibration.find((entry) => entry.left === image.id);
      const pixelScale = image.height / image.sourceHeight;
      const trimRight = (seam?.trimRight ?? 0) * pixelScale;
      const overlapPx = (seam?.overlapPx ?? 0) * pixelScale;
      const visiblePixels = image.width - trimRight;
      const positionedImage = {
        ...image,
        tileSource: withBasePath(image.tileSource),
        preview: withBasePath(image.preview),
        offsetX,
        trimRight,
        overlapPx,
        visibleWidth: visiblePixels / image.height,
      };

      offsetX += Math.max(1, visiblePixels - overlapPx) / image.height;
      return positionedImage;
    });
  }, []);
  const totalWidth = useMemo(
    () => {
      const lastImage = scrollData.at(-1);
      return lastImage ? lastImage.offsetX + lastImage.visibleWidth : 0;
    },
    [scrollData],
  );
  const fitArtwork = useCallback((immediate = false) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const current = viewer.viewport.getCenter().x;
    const aspect = viewer.container.clientWidth / Math.max(viewer.container.clientHeight, 1);
    const width = Math.min(totalWidth, aspect);
    const x = Math.max(0, Math.min(totalWidth - width, current - width / 2));
    viewer.viewport.fitBounds(new OpenSeadragon.Rect(x, 0, width, 1), immediate);
  }, [totalWidth]);

  const toggleAnnotations = useCallback(() => {
    const nextVisible = !annotationsVisibleRef.current;
    annotationsVisibleRef.current = nextVisible;
    setAnnotationsVisible(nextVisible);
    annotationElementsRef.current.forEach((element) => {
      element.hidden = !nextVisible;
      if (!nextVisible) {
        element.classList.remove("expanded", "located");
        element.querySelector(".art-annotation-summary")?.setAttribute("aria-expanded", "false");
      }
    });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await shellRef.current?.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => viewerRef.current?.viewport.applyConstraints(), 120);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const moveToProgress = useCallback((readingProgress: number) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const aspect = viewer.container.clientWidth / Math.max(viewer.container.clientHeight, 1);
    const width = Math.min(totalWidth, aspect);
    const centerX = totalWidth - readingProgress * totalWidth;
    const x = Math.max(0, Math.min(totalWidth - width, centerX - width / 2));
    viewer.viewport.fitBounds(new OpenSeadragon.Rect(x, 0, width, 1));
    setMenuOpen(false);
  }, [totalWidth]);

  const updateViewportIndicators = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const bounds = viewer.viewport.getBounds(true);
    const centerX = viewer.viewport.getCenter(true).x;
    const minimapWidth = Math.max(0.012, Math.min(1, bounds.width / totalWidth));
    setProgress(Math.max(0, Math.min(1, (totalWidth - centerX) / totalWidth)));
    setMinimapViewport({
      left: Math.max(0, Math.min(1 - minimapWidth, bounds.x / totalWidth)),
      width: minimapWidth,
    });
  }, [totalWidth]);

  const moveToGuide = useCallback((target: GuideTarget, closeMenu = true) => {
    const viewer = viewerRef.current;
    const image = scrollData.find((item) => item.id === target.image);
    if (!viewer || !image) return;
    const imageWidth = image.width / image.height;
    const viewportAspect = viewer.container.clientWidth / Math.max(viewer.container.clientHeight, 1);
    const width = Math.min(totalWidth, viewportAspect);
    const centerX = image.offsetX + target.x * imageWidth;
    const x = Math.max(0, Math.min(totalWidth - width, centerX - width / 2));
    // Red titles live in the note layer; navigation only borrows their x coordinate
    // and always focuses the corresponding painted region at y=0..1.
    viewer.viewport.fitBounds(new OpenSeadragon.Rect(x, 0, width, 1));
    setActiveGuideId(target.id);
    window.history.replaceState(null, "", `?guide=${target.id}`);
    window.setTimeout(() => {
      const marker = annotationElementsRef.current.find(
        (element) => element.dataset.annotationId === target.id,
      );
      marker?.classList.add("located");
      window.setTimeout(() => marker?.classList.remove("located"), 1800);
    }, 180);
    if (closeMenu) setMenuOpen(false);
  }, [totalWidth]);

  const announceShare = useCallback((message: string) => {
    setShareStatus(message);
    window.setTimeout(() => setShareStatus(""), 2600);
  }, []);

  const currentShareUrl = useCallback(() => window.location.href, []);

  const shareToApps = useCallback(async () => {
    const shareData = {
      title: "《地狱变相图》数字长卷",
      text: "《地狱变相图》高清数字长卷",
      url: currentShareUrl(),
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        announceShare("已打开系统分享");
      } else {
        await navigator.clipboard.writeText(shareData.url);
        announceShare("链接已复制，请粘贴到社交应用");
      }
      setShareOpen(false);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      announceShare("分享失败，请复制地址栏链接");
    }
  }, [announceShare, currentShareUrl]);

  const copyShareLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentShareUrl());
      announceShare("链接已复制");
      setShareOpen(false);
    } catch {
      announceShare("复制失败，请复制地址栏链接");
    }
  }, [announceShare, currentShareUrl]);

  const openSocialShare = useCallback((platform: "whatsapp" | "facebook" | "x" | "telegram") => {
    const pageUrl = encodeURIComponent(currentShareUrl());
    const title = encodeURIComponent("《地狱变相图》高清数字长卷");
    const targets = {
      whatsapp: `https://wa.me/?text=${title}%20${pageUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
      x: `https://twitter.com/intent/tweet?url=${pageUrl}&text=${title}`,
      telegram: `https://t.me/share/url?url=${pageUrl}&text=${title}`,
    };
    const target = targets[platform];
    window.open(target, "_blank", "noopener,noreferrer");
    setShareOpen(false);
  }, [currentShareUrl]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === "INPUT"
        || target?.tagName === "TEXTAREA"
        || target?.isContentEditable;

      if (event.key === "Escape") {
        setShareOpen(false);
        setMenuOpen(false);
        annotationElementsRef.current.forEach((element) => element.classList.remove("expanded"));
        return;
      }
      if (isTyping) return;

      const viewer = viewerRef.current;
      if (!viewer) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        const distance = viewer.viewport.getBounds(true).width * 0.32 * direction;
        viewer.viewport.panBy(new OpenSeadragon.Point(distance, 0));
        viewer.viewport.applyConstraints();
      } else if (event.key === "Home") {
        event.preventDefault();
        moveToProgress(0);
      } else if (event.key === "End") {
        event.preventDefault();
        moveToProgress(1);
      } else if (event.key.toLowerCase() === "m") {
        setMinimapVisible((visible) => !visible);
      } else if (event.key.toLowerCase() === "n") {
        toggleAnnotations();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveToProgress, toggleAnnotations]);

  useEffect(() => {
    if (!elementRef.current || viewerRef.current) return;
    const viewer = OpenSeadragon({
      element: elementRef.current,
      prefixUrl: "https://cdn.jsdelivr.net/npm/openseadragon@5.0.1/build/openseadragon/images/",
      showNavigationControl: false,
      showNavigator: false,
      animationTime: 0.65,
      blendTime: 0.18,
      constrainDuringPan: true,
      visibilityRatio: 0.5,
      minZoomImageRatio: 0.04,
      maxZoomPixelRatio: 2.5,
      gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, scrollToZoom: false },
      gestureSettingsTouch: { pinchToZoom: true, flickEnabled: true, clickToZoom: false },
    });
    viewerRef.current = viewer;

    let loaded = 0;
    scrollData.forEach((image) => {
      viewer.addTiledImage({
        tileSource: image.tileSource,
        x: image.offsetX,
        y: 0,
        width: image.width / image.height,
        clip: new OpenSeadragon.Rect(0, 0, image.width - image.trimRight, image.height),
        success: () => {
          loaded += 1;
          if (loaded === scrollData.length) {
            setViewerReady(true);
            const aspect = viewer.container.clientWidth / Math.max(viewer.container.clientHeight, 1);
            const width = Math.min(totalWidth, aspect);
            viewer.viewport.fitBounds(
              new OpenSeadragon.Rect(totalWidth - width, 0, width, 1),
              true,
            );
            updateViewportIndicators();

            annotations.forEach((annotation) => {
              const item = scrollData.find((entry) => entry.id === annotation.image);
              if (!item) return;
              const imageWidth = item.width / item.height;
              const card = document.createElement("article");
              card.className = "art-annotation";
              card.dataset.annotationId = annotation.id;
              card.hidden = !annotationsVisibleRef.current;

              const summary = document.createElement("button");
              summary.className = "art-annotation-summary";
              summary.type = "button";
              summary.setAttribute("aria-expanded", "false");
              const seal = document.createElement("span");
              seal.className = "art-annotation-seal";
              seal.textContent = "注";
              const title = document.createElement("span");
              title.className = "art-annotation-title";
              title.textContent = annotation.title;
              summary.append(seal, title);

              const detail = document.createElement("div");
              detail.className = "art-annotation-detail";
              const close = document.createElement("button");
              close.className = "art-annotation-close";
              close.type = "button";
              close.setAttribute("aria-label", `关闭“${annotation.title}”图说`);
              close.textContent = "×";
              const status = document.createElement("small");
              status.textContent = "机器识别 · 待校订";
              const text = document.createElement("p");
              text.textContent = annotation.text;
              detail.append(close, status, text);
              card.append(summary, detail);

              summary.addEventListener("click", (event) => {
                event.stopPropagation();
                const expanded = card.classList.toggle("expanded");
                summary.setAttribute("aria-expanded", String(expanded));
              });
              close.addEventListener("click", (event) => {
                event.stopPropagation();
                card.classList.remove("expanded");
                summary.setAttribute("aria-expanded", "false");
              });
              card.addEventListener("pointerdown", (event) => event.stopPropagation());
              card.addEventListener("wheel", (event) => event.stopPropagation());

              annotationElementsRef.current.push(card);
              viewer.addOverlay({
                element: card,
                location: new OpenSeadragon.Point(
                  item.offsetX + annotation.x * imageWidth,
                  annotation.y,
                ),
                placement: OpenSeadragon.Placement.CENTER,
              });
            });

            const guideLink = new URLSearchParams(window.location.search).get("guide");
            const guideTarget = guide.flatMap((court) => [court, ...court.items]).find((entry) => entry.id === guideLink);
            if (guideTarget) setTimeout(() => moveToGuide(guideTarget), 250);
          }
        },
      });
    });

    viewer.addHandler("canvas-scroll", (event) => {
      event.preventDefaultAction = true;
      const distance = viewer.viewport.getBounds().width * 0.1;
      viewer.viewport.panBy(new OpenSeadragon.Point(event.scroll * distance, 0));
      viewer.viewport.applyConstraints();
    });

    viewer.addHandler("animation", updateViewportIndicators);
    viewer.addHandler("resize", updateViewportIndicators);
    return () => {
      viewer.destroy();
      viewerRef.current = null;
      annotationElementsRef.current = [];
    };
  }, [moveToGuide, totalWidth, updateViewportIndicators]);

  return (
    <main ref={shellRef} className={`museum-shell ${isFullscreen ? "fullscreen-mode" : ""}`}>
      <header className="masthead">
        <div className="seal" aria-hidden="true">典<br />藏</div>
        <div className="title-block">
          <p className="eyebrow">江逸子先生绘 · 数字典藏</p>
          <h1>地狱变相图</h1>
          <p className="subtitle">一卷因果万象，徐徐展开</p>
        </div>
        <button className="chapter-trigger" aria-label="十殿导览" onClick={() => setMenuOpen(!menuOpen)}>
          <span>十殿导览</span><i aria-hidden="true">{menuOpen ? "收" : "览"}</i>
        </button>
      </header>

      <section className="viewer-stage" aria-label="《地狱变相图》高清数字长卷">
        <div className="stage-caption" aria-hidden="true"><span>右起</span><b />由右向左阅卷</div>
        <div
          ref={elementRef}
          className={`viewer-canvas ${annotationsVisible ? "" : "annotations-hidden"}`}
        />
        {!viewerReady && <div className="loading"><span className="loading-mark">卷</span><p>正在展卷</p></div>}

        <button
          className={`annotation-toggle ${annotationsVisible ? "active" : ""}`}
          aria-pressed={!annotationsVisible}
          aria-label={annotationsVisible ? "隐藏全部图说" : "显示全部图说"}
          onClick={toggleAnnotations}
        >
          <span aria-hidden="true">注</span>{annotationsVisible ? "隐藏图说" : "显示图说"}
        </button>

        <div className="toolbar" aria-label="长卷浏览工具">
          <button onClick={() => viewerRef.current?.viewport.zoomBy(1.5)}>＋<span>放大</span></button>
          <button onClick={() => viewerRef.current?.viewport.zoomBy(0.67)}>−<span>缩小</span></button>
          <button onClick={() => fitArtwork()}><span className="tool-glyph">↕</span><span>适屏</span></button>
          <button onClick={() => viewerRef.current?.viewport.goHome()}><span className="tool-glyph">全</span><span>全卷</span></button>
          <button className="desktop-tool" aria-label={isFullscreen ? "退出全屏" : "进入全屏"} onClick={toggleFullscreen}>
            <span className="tool-glyph">{isFullscreen ? "↙" : "⛶"}</span><span>{isFullscreen ? "退出" : "全屏"}</span>
          </button>
          <button className={minimapVisible ? "active" : ""} aria-label={minimapVisible ? "隐藏缩略导航" : "显示缩略导航"} onClick={() => setMinimapVisible(!minimapVisible)}>
            <span className="tool-glyph">略</span><span>{minimapVisible ? "隐藏缩略" : "显示缩略"}</span>
          </button>
          <button className={shareOpen ? "active" : ""} aria-label="分享当前画面" onClick={() => setShareOpen(!shareOpen)}>
            <span className="tool-glyph">享</span><span>分享</span>
          </button>
        </div>

        {shareOpen && (
          <section className="share-panel" aria-label="分享长卷">
            <div className="share-heading">
              <div><strong>分享长卷</strong><small>将当前导览位置分享给朋友</small></div>
              <button aria-label="关闭分享" onClick={() => setShareOpen(false)}>×</button>
            </div>
            <div className="share-options">
              <button onClick={shareToApps}>
                <i className="share-system" aria-hidden="true">···</i>
                <span>更多应用<small>调用手机或电脑系统分享</small></span>
              </button>
              <button onClick={() => openSocialShare("whatsapp")}>
                <i className="share-whatsapp" aria-hidden="true">W</i>
                <span>WhatsApp<small>发送给联系人或群组</small></span>
              </button>
              <button onClick={() => openSocialShare("facebook")}>
                <i className="share-facebook" aria-hidden="true">f</i>
                <span>Facebook<small>发布到动态或分享给好友</small></span>
              </button>
              <button onClick={() => openSocialShare("x")}>
                <i className="share-x" aria-hidden="true">X</i>
                <span>X<small>发布当前长卷链接</small></span>
              </button>
              <button onClick={() => openSocialShare("telegram")}>
                <i className="share-telegram" aria-hidden="true">T</i>
                <span>Telegram<small>发送到聊天或频道</small></span>
              </button>
              <button onClick={copyShareLink}>
                <i className="share-copy" aria-hidden="true">链</i>
                <span>复制链接<small>粘贴到任意社交软件</small></span>
              </button>
            </div>
            <p className="share-note">部分平台可能要求先登录对应账号。</p>
          </section>
        )}

        {minimapVisible && (
          <div className="minimap-wrap">
            <span>缩略导航</span>
            <button className="minimap-track" aria-label="长卷缩略导航" onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const position = (event.clientX - rect.left) / rect.width;
              moveToProgress(1 - position);
            }}>
              {scrollData.map((image) => (
                <span
                  className="minimap-segment"
                  key={image.id}
                  style={{ width: `${(image.visibleWidth / totalWidth) * 100}%` }}
                >
                  <img
                    src={image.preview}
                    alt=""
                    draggable={false}
                    style={{ width: `${(image.width / (image.width - image.trimRight)) * 100}%` }}
                  />
                </span>
              ))}
              <i
                className="minimap-window"
                style={{ left: `${minimapViewport.left * 100}%`, width: `${minimapViewport.width * 100}%` }}
              />
            </button>
          </div>
        )}

        <div className="progress-wrap">
          <span>卷尾</span>
          <button className="progress-track" onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            moveToProgress((rect.right - event.clientX) / rect.width);
          }} aria-label="长卷进度导航">
            <i style={{ right: `${progress * 100}%` }} />
          </button>
          <span>卷首</span>
        </div>
        {shareStatus && <div className="share-toast" role="status">{shareStatus}</div>}
      </section>

      <aside className={`chapter-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <div className="drawer-heading">
          <span>十殿阎君</span>
          <p>据原图红色题签定位</p>
          <a className="drawer-about-link" href={withBasePath("/about/")}>作品介绍与场景索引 →</a>
        </div>
        <nav className="guide-nav">
          {guide.map((court) => {
            const expanded = expandedCourt === court.id;
            const hasItems = court.items.length > 0;
            return (
              <div className={`guide-group ${expanded ? "expanded" : ""}`} key={court.id}>
                <button className={`court-link ${activeGuideId === court.id ? "active" : ""}`} onClick={() => {
                  setExpandedCourt(hasItems ? (expanded ? "" : court.id) : "");
                  moveToGuide(court, false);
                }}>
                  <small>{court.id.startsWith("court-") ? court.id.slice(-2) : "·"}</small>
                  <span>{court.title}</span>
                  <i aria-hidden="true">{hasItems ? (expanded ? "−" : "+") : ""}</i>
                </button>
                {expanded && hasItems && (
                  <div className="guide-items">
                    {court.items.map((item, itemIndex) => (
                      <button className={activeGuideId === item.id ? "active" : ""} key={item.id} onClick={() => moveToGuide(item)}>
                        <small>{String(itemIndex + 1).padStart(2, "0")}</small>
                        <span>{item.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      <footer><p>滚轮或 ← → 键横向阅卷 · 双击缩放 · M 显隐缩略导航 · N 显隐图说</p><span>透明图说 · 点击展开</span></footer>
    </main>
  );
}
