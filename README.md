# 地狱变相图 · Taoist Depictions of Hell

一个基于 Next.js、TypeScript 与 OpenSeadragon 的高清数字长卷浏览器。英文项目名为 **Taoist Depictions of Hell**；它将八段画面以 Deep Zoom 瓦片按需加载，并把图说作为可展开、可关闭、可整体隐藏的透明 HTML 注释呈现。

本仓库是面向 **Windows 本地开发与静态发布** 的独立开源包。原始 `diyubianxiangtuV01` 不会被此项目依赖或修改。

> [!IMPORTANT]
> `LICENSE` 仅许可程序代码与文档。画作图片、瓦片和 OCR/题签资料的权利不随 MIT 自动开放；公开发布、镜像或商用前请阅读 [ASSET-NOTICE.md](ASSET-NOTICE.md) 并确认素材授权。

## 功能

- 8 段 Deep Zoom 画面，滚轮或方向键横向阅卷
- 双击缩放、触摸缩放、全屏、全卷与适屏浏览
- 可收起的缩略导航、右到左进度条、十殿导览
- 单条展开或一键隐藏全部图说；按 `N` 显隐图说、按 `M` 显隐缩略导航
- 分享面板：系统分享、WhatsApp、Facebook、X、Telegram 与复制链接
- 静态导出、`robots.txt`、`sitemap.xml`、页面元数据与 JSON-LD

## Windows 快速开始

### 1. 安装工具

安装 [Node.js 22 LTS](https://nodejs.org/)，然后打开 PowerShell：

```powershell
corepack enable
corepack prepare pnpm@10.34.5 --activate
```

### 2. 安装依赖并启动

```powershell
cd diyubianxiangtuV01-github
pnpm install
```

随后双击 [start-scroll.bat](start-scroll.bat)，或运行：

```powershell
pnpm dev
```

浏览器打开 `http://127.0.0.1:3000/`。关闭批处理窗口或按 `Ctrl+C` 即可停止本地服务。

## Windows 静态发布

双击 [build-static.bat](build-static.bat)，或运行：

```powershell
pnpm install --frozen-lockfile
pnpm build
```

构建结果位于 `out/`。这是纯静态文件：生产环境无需 Node.js，只要将 `out` **内的内容**放到静态网站根目录即可。

使用 IIS 时，`public/web.config` 会被带入 `out/web.config`，为 `.dzi` 和 `.webp` 配置必要 MIME 类型。完整 IIS 与 GitHub Pages 操作见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## GitHub Pages 自动部署

仓库内已包含 [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)。把项目推送到 GitHub 的 `main` 分支后，在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**；随后每次推送 `main` 都会构建并发布静态站。

该工作流默认适用于普通项目仓库，地址为：

```text
https://<GitHub 用户名>.github.io/<仓库名>/
```

它会自动设置仓库子路径，因此画面瓦片、缩略图、站内链接与 SEO 地址不会丢失路径前缀。若使用 `用户名.github.io` 根站点或自定义域名，请按部署文档调整两个公开环境变量。

## 配置公开网址

复制 `.env.example` 为 `.env.local` 后设置：

```dotenv
NEXT_PUBLIC_SITE_URL=https://example.org
NEXT_PUBLIC_BASE_PATH=
```

- `NEXT_PUBLIC_SITE_URL`：对外可访问的完整网站根地址，不带结尾 `/`；用于 canonical、sitemap 和分享。
- `NEXT_PUBLIC_BASE_PATH`：仅当网站部署在子目录时填写，例如 GitHub Pages 项目站点的 `/hell-scroll`；根域名与本地运行留空。

这两个值会编译进静态输出，修改后必须重新执行 `pnpm build`。

## 发布到 GitHub

在 GitHub 创建一个空仓库后，在本目录运行：

```powershell
git init
git add .
git commit -m "Initial open-source release"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

提交前请检查 `.env`、`.env.local`、`node_modules`、`.next` 与 `out` 没有被加入版本控制；它们已被 `.gitignore` 排除。

## 可编辑内容

- `data/annotations.json`：图说标题、OCR 正文与标记位置
- `data/guide.json`：十殿导览和横向定位
- `data/seams.json`：八段图像的裁切、重叠校准
- `data/scenes.json`：场景页正文与 SEO 关键词

画面瓦片位于 `public/tiles/`，缩略图位于 `public/images/preview/`。修改数据后刷新本地服务；修改静态发布版本前请重新构建。

## 许可

程序代码和文档采用 [MIT License](LICENSE)。作品与素材请见 [ASSET-NOTICE.md](ASSET-NOTICE.md)。
