# Deployment Guide

`pnpm build` generates `out/`, a static site with no server-side rendering, database, or Node.js runtime requirement. Deploy only the contents of `out/`.

## Prepare a release

In Windows PowerShell:

```powershell
copy .env.example .env.local
notepad .env.local
pnpm install --frozen-lockfile
pnpm build
```

Set the real public address in `.env.local` before building. For example:

```dotenv
NEXT_PUBLIC_SITE_URL=https://example.org
NEXT_PUBLIC_BASE_PATH=
```

If the site is hosted below a path prefix, set `NEXT_PUBLIC_BASE_PATH` to that prefix, such as `/archive/hell-scroll`. Rebuild whenever either public variable changes.

After the build, verify that `out/index.html`, `out/tiles/`, `out/images/`, `out/robots.txt`, and `out/sitemap.xml` exist. Do not publish the project root, `node_modules`, `.next`, or source-only files.

## Windows IIS

1. Run `build-static.bat` on the build machine to create `out/`.
2. Install and enable Windows **Internet Information Services (IIS)** with the **Static Content** feature.
3. In IIS Manager, create a website whose physical path is `out/`; configure the intended port, host name, HTTPS certificate, and access controls.
4. Keep `out/web.config` with the deployed files. It maps `.dzi` to `application/xml` and `.webp` to `image/webp`.
5. In a browser, test `/`, `/tiles/01.dzi`, `/robots.txt`, and `/sitemap.xml`. The `.dzi` URL should return XML rather than a download prompt or 404 error.

For updates, build and test in a new local release directory first, then publish the completed `out/` contents to the IIS site. Do not run `pnpm install` in the production web root.

## Troubleshooting

### The scroll is blank or image sections do not load

Confirm that the entire `out/tiles/` directory was published and that the static server permits `.dzi` and `.webp` files. On IIS, verify that `web.config` is present and Static Content is enabled.

### A DZI file downloads or returns 404

Ensure `out/web.config` was deployed. If your IIS policy overrides it, add a MIME mapping for `.dzi` to `application/xml` in IIS.

### Sharing, canonical URLs, or the sitemap use an old address

`NEXT_PUBLIC_SITE_URL` is compiled into the static output. Update `.env.local`, run `pnpm build`, and deploy the new `out/` files.
