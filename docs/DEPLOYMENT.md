# 部署指南

本项目执行 `pnpm build` 后会生成 `out/`，其中没有服务器端渲染、数据库或 Node.js 运行时依赖。部署时只发布 `out/` 中的内容。

## 发布前检查

在 Windows PowerShell 中：

```powershell
copy .env.example .env.local
notepad .env.local
pnpm install --frozen-lockfile
pnpm build
```

在 `.env.local` 中填写实际网址。例：

```dotenv
NEXT_PUBLIC_SITE_URL=https://example.org
NEXT_PUBLIC_BASE_PATH=
```

构建完成后确认 `out/index.html`、`out/tiles/`、`out/images/`、`out/sitemap.xml` 都存在。不要上传项目根目录的 `node_modules`、`.next` 或源码目录。

## GitHub Pages（已内置自动发布）

### 普通项目仓库

1. 在 GitHub 新建公开仓库，例如 `hell-scroll`。
2. 推送本项目到 `main` 分支。
3. 打开仓库 **Settings → Pages**，在 **Source** 选择 **GitHub Actions**。
4. 等待 **Actions → Deploy to GitHub Pages** 成功。
5. 访问 `https://<用户名>.github.io/hell-scroll/`。

内置工作流会以 Node.js 22、锁定的 pnpm 依赖进行构建，并上传 `out/`。它自动设置：

```dotenv
NEXT_PUBLIC_SITE_URL=https://<用户名>.github.io/<仓库名>
NEXT_PUBLIC_BASE_PATH=/<仓库名>
```

因此 DZI 瓦片和缩略图可从项目页子路径正常加载。GitHub Pages 站点公开可访问；在公开前务必核查 [ASSET-NOTICE.md](../ASSET-NOTICE.md) 中的素材权利要求。

### 用户或组织根站点

若仓库名为 `<用户名>.github.io`，站点没有仓库子路径。编辑 `.github/workflows/deploy-pages.yml` 的 `env`：

```yaml
NEXT_PUBLIC_SITE_URL: https://<用户名>.github.io
NEXT_PUBLIC_BASE_PATH: ""
```

提交到 `main` 后重新发布。

### 自定义域名

先在 GitHub Pages 设置中绑定并验证域名，然后将工作流中的环境变量改为：

```yaml
NEXT_PUBLIC_SITE_URL: https://scroll.example.org
NEXT_PUBLIC_BASE_PATH: ""
```

不要只添加 `CNAME` 文件；域名仍必须在 GitHub Pages 设置中完成绑定与验证。更新域名后重新推送以生成正确的 canonical、Open Graph 与 sitemap 地址。

## Windows IIS

1. 在开发机运行 `build-static.bat`，获得 `out/`。
2. 安装并启用 Windows 的 **Internet Information Services (IIS)** 与“静态内容”。
3. 在 IIS 管理器新增网站，物理路径设为 `out`，配置所需端口、主机名与 HTTPS 证书。
4. 确认 `out/web.config` 随构建产物一起部署；它会映射 `.dzi` 为 `application/xml`、`.webp` 为 `image/webp`。
5. 用浏览器依次访问 `/`、`/tiles/01.dzi`、`/robots.txt`、`/sitemap.xml`。其中 `.dzi` 应返回 XML，而不是下载或 404。

若只更新内容，先在新的本地目录构建并测试，再将 `out` 的内容发布到 IIS 站点目录。不要在生产目录中运行 `pnpm install`。

## 常见问题

### GitHub Pages 首页正常但画卷空白

通常是仓库子路径未传给构建。检查工作流是否保留：

```yaml
NEXT_PUBLIC_BASE_PATH: /${{ github.event.repository.name }}
```

并确认页面网址确实是 `https://<用户名>.github.io/<仓库名>/`，而不是漏掉仓库名的根网址。

### IIS 上 DZI 返回 404 或下载文件

检查部署目录中是否包含 `web.config`，并确认 IIS 已安装“静态内容”功能。必要时在 IIS 的 MIME Types 中手工添加 `.dzi` → `application/xml`。

### 分享、canonical 或 sitemap 仍是旧网址

`NEXT_PUBLIC_SITE_URL` 是构建期变量。修改后需要重新运行 `pnpm build` 并部署新的 `out/`。
