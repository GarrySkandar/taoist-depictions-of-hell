const configuredBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/^\/+|\/+$/g, "");

export const basePath = configuredBasePath ? `/${configuredBasePath}` : "";

export function withBasePath(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}
