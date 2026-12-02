export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;

const USERNAME_RE = /^[a-z][a-z0-9_-]{2,29}$/;

const RESERVED_USERNAMES = new Set([
  "about",
  "admin",
  "api",
  "app",
  "apps",
  "auth",
  "canma",
  "community",
  "creative",
  "creatives",
  "discussion",
  "event",
  "events",
  "forum",
  "help",
  "home",
  "jobs",
  "join",
  "kanema",
  "learn",
  "login",
  "logout",
  "marketplace",
  "me",
  "member",
  "members",
  "notifications",
  "null",
  "profile",
  "root",
  "settings",
  "signup",
  "static",
  "support",
  "team",
  "u",
  "undefined",
  "user",
  "users",
  "www",
]);

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, "");
}

export function formatUsernameHandle(username: string | null | undefined): string {
  const value = normalizeUsername(username ?? "");
  return value ? `@${value}` : "";
}

export function isValidUsernameFormat(username: string): boolean {
  return USERNAME_RE.test(username);
}

export function usernameValidationError(
  raw: string | null | undefined,
): string | null {
  const username = normalizeUsername(raw ?? "");
  if (!username) return "Username is required.";
  if (
    username.length < USERNAME_MIN_LENGTH ||
    username.length > USERNAME_MAX_LENGTH
  ) {
    return `Username must be ${USERNAME_MIN_LENGTH}–${USERNAME_MAX_LENGTH} characters.`;
  }
  if (!isValidUsernameFormat(username)) {
    return "Start with a letter; use lowercase letters, numbers, underscores, or hyphens.";
  }
  if (RESERVED_USERNAMES.has(username)) {
    return "That username is reserved.";
  }
  return null;
}

/** Match @handles in plain text (not already inside markdown links). */
export const USERNAME_MENTION_RE =
  /(^|[^a-z0-9_/-])@([a-z][a-z0-9_-]{2,29})\b/gi;
