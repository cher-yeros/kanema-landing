import { canmaApiBaseUrl } from "@/lib/graphql-env";

/** Public site origin for absolute URLs (OG tags, canonical links). */
export function siteOrigin(): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`;

  return process.env.NODE_ENV === "production"
    ? "https://canmaet.net"
    : "http://localhost:3000";
}

export function absoluteSiteUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteOrigin()}${cleanPath}`;
}

/** Resolve member/API media paths to absolute URLs for crawlers. */
export function absoluteMediaUrl(url: string): string {
  const trimmed = url.trim();
  const uploadMatch = trimmed.match(
    /(?:https?:\/\/[^/?#]+)?(\/uploads\/(?:events|marketplace-media|marketplace-digital|forum-media|community-avatars|community-covers)\/[^?#]+)/i,
  );
  if (uploadMatch?.[1]) {
    return `${canmaApiBaseUrl()}${uploadMatch[1]}`;
  }
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("//")
  ) {
    return trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
  }
  // Uploaded avatars/media live on the Canma API host, not the marketing site.
  if (/^\/uploads\//i.test(trimmed)) {
    return `${canmaApiBaseUrl()}${trimmed}`;
  }
  return absoluteSiteUrl(trimmed);
}

/** Public creative profile path: https://canmaet.net/community/{username}. */
export function communityMemberPath(username: string): string {
  return `/community/${encodeURIComponent(username)}`;
}

export function eventPath(slug: string): string {
  return `/events/${encodeURIComponent(slug)}`;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}
