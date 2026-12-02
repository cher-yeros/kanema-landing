/** Role-tinted cover fallback — mirrors app `communityMemberHeroGradient`. */
export function communityHeroCoverClass(
  role: string | null | undefined,
): string {
  const key = (role || "").trim().toUpperCase();
  switch (key) {
    case "PRODUCER":
      return "community-hero-cover--producer";
    case "BUSINESS":
      return "community-hero-cover--business";
    case "STUDENT":
      return "community-hero-cover--student";
    case "VOLUNTEER":
      return "community-hero-cover--volunteer";
    default:
      return "community-hero-cover--default";
  }
}
