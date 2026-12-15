/** Join a site-relative path with the configured base (works for subpath deployments). */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
/** Absolute URL using the configured `site`. */
export function absUrl(path = '', site?: URL): string {
  return new URL(url(path), site ?? import.meta.env.SITE).href;
}
