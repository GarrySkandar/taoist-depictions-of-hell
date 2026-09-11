# Taoist Depictions of Hell

**Live website:** [diyubianxiangtu.xizhoutemple.com](https://diyubianxiangtu.xizhoutemple.com/)

[中文说明](README.zh-CN.md)

A static, high-resolution digital handscroll viewer for *Taoist Depictions of Hell* (地狱变相图). Built with Next.js, TypeScript, and OpenSeadragon, it loads eight Deep Zoom image sections on demand and presents the accompanying captions as optional, transparent HTML annotations.

This is a self-contained open-source package for Windows development and static hosting. It does not depend on or modify the original `diyubianxiangtuV01` project.

> [!IMPORTANT]
> The [MIT License](LICENSE) applies only to the software code and documentation. It does not automatically license the artwork images, tiles, OCR text, inscriptions, names, or other cultural materials. Read [ASSET-NOTICE.md](ASSET-NOTICE.md) and confirm the relevant rights before publishing, mirroring, or using the assets commercially.

## Features

- Eight Deep Zoom sections with on-demand tiles, horizontal scrolling, and arrow-key navigation
- Double-click and touch zoom, fullscreen, fit-to-screen, and full-scroll viewing
- Collapsible thumbnail navigation, right-to-left progress, and a Ten Courts guide
- Expand individual annotations or hide all of them at once; press `N` to toggle annotations and `M` to toggle thumbnail navigation
- Sharing panel for system share, WhatsApp, Facebook, X, Telegram, and copying a link
- Static export with `robots.txt`, `sitemap.xml`, metadata, and JSON-LD

## Windows quick start

Install [Node.js 22 LTS](https://nodejs.org/), then open PowerShell:

```powershell
corepack enable
corepack prepare pnpm@10.34.5 --activate
cd diyubianxiangtuV01-github
pnpm install
```

Double-click [start-scroll.bat](start-scroll.bat), or run:

```powershell
pnpm dev
```

The local viewer opens at `http://127.0.0.1:3000/`. Close the batch window or press `Ctrl+C` to stop it.

## Build a static release

Double-click [build-static.bat](build-static.bat), or run:

```powershell
pnpm install --frozen-lockfile
pnpm build
```

The resulting `out/` directory is fully static: a production server does not need Node.js. Publish the **contents** of `out/` to a static web root. For Windows IIS, `public/web.config` is copied to `out/web.config` and configures the required MIME types for `.dzi` and `.webp` files.

See the English [deployment guide](docs/DEPLOYMENT.md) for Windows IIS steps and verification checks.

## Public URL configuration

Copy `.env.example` to `.env.local` and set the public site address before building:

```dotenv
NEXT_PUBLIC_SITE_URL=https://example.org
NEXT_PUBLIC_BASE_PATH=
```

- `NEXT_PUBLIC_SITE_URL` is the public site root, without a trailing slash. It is used for canonical URLs, sitemap entries, and sharing.
- `NEXT_PUBLIC_BASE_PATH` is optional. Set it only when the static site is served beneath a subdirectory, such as `/archive/hell-scroll`; leave it empty for a domain root and local development.

These are build-time values. Run `pnpm build` again after changing either value.

## Editable content

- `data/annotations.json`: annotation titles, OCR text, and marker positions
- `data/guide.json`: Ten Courts guide entries and horizontal destinations
- `data/seams.json`: crop and overlap calibration for the eight image sections
- `data/scenes.json`: scene-page text and SEO keywords

Deep Zoom tiles are in `public/tiles/`, and previews are in `public/images/preview/`. Refresh the development server after changing data; rebuild before publishing a static release.

## License

The source code and documentation are released under the [MIT License](LICENSE). Artwork and other bundled materials are covered separately in [ASSET-NOTICE.md](ASSET-NOTICE.md).
