/** Web forum feed sort / media helpers — mirrors app board semantics for SSR + URL state. */

export const FORUM_FEED_SORTS = [
  { value: "trending", label: "Trending" },
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Popular" },
  { value: "unanswered", label: "Unanswered" },
  { value: "discussed", label: "Most discussed" },
  { value: "featured", label: "Featured" },
] as const;

export type ForumFeedSortValue = (typeof FORUM_FEED_SORTS)[number]["value"];

export function parseForumFeedSort(
  value: string | null | undefined,
): ForumFeedSortValue {
  const match = FORUM_FEED_SORTS.find((s) => s.value === value);
  return match?.value ?? "trending";
}

export function forumDiscussionHref(opts: {
  sort?: string;
  space?: string | null;
}): string {
  const params = new URLSearchParams();
  const sort = parseForumFeedSort(opts.sort);
  if (sort !== "trending") params.set("sort", sort);
  if (opts.space?.trim()) params.set("space", opts.space.trim());
  const qs = params.toString();
  return qs ? `/discussion?${qs}` : "/discussion";
}

const VIDEO_EXTS = [
  ".mp4",
  ".mov",
  ".m4v",
  ".webm",
  ".mkv",
  ".avi",
  ".3gp",
  ".ogg",
];
const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"];

/** Normalize media kind when uploads arrive as octet-stream → "document". */
export function normalizeForumMediaKind(
  kind: string | null | undefined,
  url: string | null | undefined,
): string {
  const declared = (kind ?? "").toLowerCase().trim();
  if (
    declared === "image" ||
    declared === "video" ||
    declared === "youtube" ||
    declared === "vimeo"
  ) {
    return declared;
  }

  const path = (url ?? "").toLowerCase().split("?")[0] ?? "";
  for (const ext of VIDEO_EXTS) {
    if (path.endsWith(ext)) return "video";
  }
  for (const ext of IMAGE_EXTS) {
    if (path.endsWith(ext)) return "image";
  }

  if (declared) return declared;
  return "image";
}

export function guessForumMediaKindFromFile(file: File): "image" | "video" {
  const mime = (file.type || "").toLowerCase();
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("image/")) return "image";
  const name = file.name.toLowerCase();
  for (const ext of VIDEO_EXTS) {
    if (name.endsWith(ext)) return "video";
  }
  return "image";
}
