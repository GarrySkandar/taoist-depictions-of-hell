# 地狱变相图

**在线浏览：** [diyubianxiangtu.xizhoutemple.com](https://diyubianxiangtu.xizhoutemple.com/)

[English README](README.md)

这是《地狱变相图》（*Taoist Depictions of Hell*）的静态高清数字长卷浏览器，使用 Next.js、TypeScript 与 OpenSeadragon 制作。八段 Deep Zoom 画面按需加载，图说以可隐藏、可展开的透明 HTML 注释呈现。

## Windows 快速开始

安装 [Node.js 22 LTS](https://nodejs.org/) 后，在 PowerShell 中运行：

```powershell
corepack enable
corepack prepare pnpm@10.34.5 --activate
cd diyubianxiangtuV01-github
pnpm install
```

双击 [start-scroll.bat](start-scroll.bat)，或运行 `pnpm dev`，然后访问 `http://127.0.0.1:3000/`。

构建静态版本可双击 [build-static.bat](build-static.bat)，或运行：

```powershell
pnpm install --frozen-lockfile
pnpm build
```

发布时将 `out/` 内的内容放到静态网站根目录。Windows IIS 的部署和检查说明见英文 [deployment guide](docs/DEPLOYMENT.md)。

## 注意

[MIT License](LICENSE) 只覆盖程序代码与文档，不自动覆盖画作图像、切片、缩略图、OCR 文本、题签及其他文化资料。公开发布、镜像或商用前，请阅读 [ASSET-NOTICE.md](ASSET-NOTICE.md) 并确认素材权利。
