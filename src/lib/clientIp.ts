/**
 * The visitor's address, for rate limiting only.
 *
 * X-Forwarded-For is a list: every proxy appends the address it received the request from, so the entries on the
 * LEFT are whatever the client claimed and cannot be trusted. Only the entry added by our own proxy (counted from
 * the right) is real. TRUSTED_PROXY_HOPS says how many proxies sit in front of the app:
 *   1 (default) one proxy or CDN, such as Vercel, Netlify, Azure or a single nginx
 *   2 two proxies in a row (for example a CDN in front of a load balancer)
 *   0 no proxy at all: every forwarding header is ignored and all clients share one bucket
 */
export function clientIp(headers: Headers, hopsEnv = process.env.TRUSTED_PROXY_HOPS): string {
  const hops = Number(hopsEnv ?? "1");
  if (!Number.isInteger(hops) || hops < 1) return "direct";
  const list = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ip = list[list.length - hops];
  return ip && ip.length <= 45 && /^[0-9a-fA-F:.]+$/.test(ip) ? ip : "unknown";
}
