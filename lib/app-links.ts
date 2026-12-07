/** Android / iOS identifiers — must match the Flutter app. */
export const ANDROID_APPLICATION_ID = "net.canmaet.app";
export const IOS_BUNDLE_ID = "net.canmaet.app";

/**
 * SHA-256 fingerprints of the Android signing cert(s).
 * Defaults include upload (release) + debug certs for App Link verification.
 * Override with ANDROID_APP_LINK_SHA256 (comma-separated) if needed.
 */
const DEFAULT_ANDROID_SHA256_FINGERPRINTS = [
  // upload / release keystore (android/app/upload-keystore.jks)
  "28:1A:93:39:FD:2D:58:C9:73:40:F0:BF:2E:95:91:A1:DF:41:BE:A6:A9:8B:56:47:C1:5A:F0:11:08:96:CD:ED",
  // local debug keystore
  "F6:19:CD:FD:E7:F5:82:7C:B3:71:9F:92:87:2F:92:CE:9F:B5:F2:6F:1B:35:04:61:7F:0B:16:65:92:FF:0C:E3",
  // Play App Signing / additional certs from Play Console
  "34:53:0E:6A:20:E1:CF:E4:ED:1E:31:4D:05:5A:AA:1E:B3:3D:77:71:88:04:F7:A5:17:00:9E:15:A0:9F:95:3E",
  "24:D7:B5:4E:95:D3:42:68:B2:A8:74:F7:3B:9C:C5:EB:AB:87:E6:BE:80:A7:F7:1C:E2:53:50:18:E6:77:29:20",
  "F0:4A:73:08:B4:46:C6:B7:BA:7D:3E:DF:8C:AB:62:9F:47:3E:E3:68:E2:81:61:70:72:FE:D8:C6:01:BE:19:75",
].join(",");

export const ANDROID_SHA256_FINGERPRINTS = (
  process.env.ANDROID_APP_LINK_SHA256 ?? DEFAULT_ANDROID_SHA256_FINGERPRINTS
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/** Optional Apple Team ID for Universal Links (10-char). */
export const APPLE_TEAM_ID = process.env.APPLE_TEAM_ID?.trim() || "";

export function playStoreUrl(): string {
  return (
    process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim() ||
    process.env.PLAY_STORE_URL?.trim() ||
    ""
  );
}

export function appStoreUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_STORE_URL?.trim() ||
    process.env.APP_STORE_URL?.trim() ||
    ""
  );
}

/** Only allow in-app paths that map to known Canma screens. */
export function sanitizeOpenPath(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  let path = raw.trim();
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);

  if (
    path === "/" ||
    path === "/marketplace" ||
    path === "/jobs" ||
    path === "/channels" ||
    path === "/forum" ||
    path === "/community" ||
    path === "/events" ||
    path === "/learn"
  ) {
    return path;
  }

  const ok =
    /^\/marketplace\/l\/[^/]+$/.test(path) ||
    /^\/marketplace\/[^/]+$/.test(path) ||
    /^\/jobs\/[^/]+$/.test(path) ||
    /^\/channels\/p\/[^/]+$/.test(path) ||
    /^\/channels\/[^/]+$/.test(path) ||
    /^\/forum\/c\/[^/]+$/.test(path) ||
    /^\/forum\/t\/[^/]+$/.test(path) ||
    /^\/community\/[^/]+$/.test(path) ||
    /^\/events\/[^/]+\/ticket$/.test(path) ||
    /^\/events\/[^/]+$/.test(path) ||
    /^\/learn\/[^/]+$/.test(path);

  return ok ? path : null;
}

export function customSchemeUrl(path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  return `canma://${clean}`;
}

/** Android Intent URL that tries the app, then falls back to [fallbackUrl]. */
export function androidIntentUrl(path: string, fallbackUrl: string): string {
  const hostPath = `canmaet.net${path.startsWith("/") ? path : `/${path}`}`;
  const encodedFallback = encodeURIComponent(fallbackUrl);
  return (
    `intent://${hostPath}` +
    `#Intent;scheme=https;package=${ANDROID_APPLICATION_ID};` +
    `S.browser_fallback_url=${encodedFallback};end`
  );
}
