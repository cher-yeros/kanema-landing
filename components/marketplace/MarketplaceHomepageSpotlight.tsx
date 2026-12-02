import Link from "next/link";

import { MarketplaceListingCard } from "@/components/marketplace/MarketplaceListingCard";
import { listingIsHomepageSpotlight } from "@/lib/marketplace-board-utils";
import type { PublicMarketplaceListing } from "@/lib/marketplace-public";

type Props = {
  listings: PublicMarketplaceListing[];
};

export function MarketplaceHomepageSpotlight({ listings }: Props) {
  const spotlight = listings.filter(listingIsHomepageSpotlight).slice(0, 6);
  if (spotlight.length === 0) return null;

  return (
    <section
      className="services section"
      aria-labelledby="marketplace-spotlight-heading"
    >
      <div className="container" data-aos="fade-up">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-3">
          <div>
            <p className="text-uppercase small text-muted mb-1">Marketplace</p>
            <h2 id="marketplace-spotlight-heading" className="h3 mb-0">
              Gear &amp; digital products
            </h2>
            <p className="text-muted mb-0 mt-2">
              Buy creative gear or unlock digital downloads. Sell with review,
              Chapa checkout, and Canma wallet payouts.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link href="/marketplace/new" className="btn btn-accent btn-sm">
              Sell
            </Link>
            <Link href="/marketplace" className="explore-btn d-inline-flex">
              Browse market
              <i className="bi bi-chevron-right" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="row g-3">
          {spotlight.map((listing) => (
            <div key={listing.id} className="col-md-6 col-lg-4">
              <MarketplaceListingCard listing={listing} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
