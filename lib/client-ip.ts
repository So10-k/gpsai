/** Best-effort client IP for rate limits and audit (trust proxy headers when present). */
export function getClientIpFromHeaders(
  headers: Headers | null | undefined
): string {
  if (!headers) return "unknown";
  const xf = headers.get("x-forwarded-for");
  if (xf) {
    const first = xf.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "unknown";
}

/** NextAuth credentials `req.headers` may be a plain object. */
export function getClientIpFromRequestLike(req: {
  headers?: unknown;
}): string {
  const h = req.headers;
  if (!h) return "unknown";
  if (typeof (h as Headers).get === "function") {
    return getClientIpFromHeaders(h as Headers);
  }
  const rec = h as Record<string, string | string[] | undefined>;
  const xf = rec["x-forwarded-for"];
  const s = Array.isArray(xf) ? xf[0] : xf?.split(",")[0];
  if (s?.trim()) return s.trim();
  const xr = rec["x-real-ip"];
  const r = Array.isArray(xr) ? xr[0] : xr;
  return r?.trim() || "unknown";
}
