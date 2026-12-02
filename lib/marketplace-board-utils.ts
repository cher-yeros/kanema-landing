import type { PublicMarketplaceListing } from "@/lib/marketplace-public";

export function listingBoostIds(
  listing: Pick<PublicMarketplaceListing, "boost_ids" | "is_featured">,
): string[] {
  const ids = Array.isArray(listing.boost_ids) ? listing.boost_ids : [];
  return ids.map((id) => String(id).trim()).filter(Boolean);
}

export function listingHasBoost(
  listing: Pick<PublicMarketplaceListing, "boost_ids" | "is_featured">,
  boostId: string,
): boolean {
  return listingBoostIds(listing).includes(boostId);
}

/** Same idea as job homepage spotlight: paid homepage boost. */
export function listingIsHomepageSpotlight(
  listing: Pick<PublicMarketplaceListing, "boost_ids" | "is_featured" | "status">,
): boolean {
  if ((listing.status || "").toUpperCase() !== "PUBLISHED") return false;
  return listingHasBoost(listing, "homepage");
}
