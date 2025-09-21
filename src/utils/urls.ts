/**
 * Join a base URL with a relative URL/path safely.
 * - Keeps protocol, host, port, search, hash handling correct.
 * - Treats the base path as a directory (so "…/api" + "v1" => "…/api/v1").
 * - If `rel` is absolute, it's returned as-is (or error thrown if required).
 */
export function generateAbsURL(base: string, rel: string): string {
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(rel);
  if (hasScheme) {
    const u = new URL(rel);
    if (u.pathname === "/" && !u.search && !u.hash) {
      return u.origin;
    }
    return u.toString();
  }

  const b = new URL(base);
  const basePath = b.pathname.length > 1 ? b.pathname.replace(/\/+$/, "") : b.pathname;
  const relTrimmed = rel.replace(/^\/+/, "");

  const combined = basePath === "/" ? `/${relTrimmed}` : `${basePath}/${relTrimmed}`;
  b.pathname = combined;

  return b.toString();
}
