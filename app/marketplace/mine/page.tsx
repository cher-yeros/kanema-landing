"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import { useEffect, useMemo, useState } from "react";

import { MarketplaceBoostModal } from "@/components/marketplace/MarketplaceBoostModal";
import { MarketplaceDigitalTermsModal } from "@/components/marketplace/MarketplaceDigitalTermsModal";
import { MarketplacePageShell } from "@/components/marketplace/MarketplacePageShell";
import { MarketplacePayToPublishModal } from "@/components/marketplace/MarketplacePayToPublishModal";
import { ME_QUERY } from "@/lib/auth-graphql";
import type { MeQuery } from "@/types/auth-apollo";
import { MARKETPLACE_PRODUCTS_ONLY } from "@/lib/marketplace-config";
import {
  MY_MARKETPLACE_LISTINGS_QUERY,
  MY_MARKETPLACE_STORE_QUERY,
  PUBLISH_MARKETPLACE_LISTING_MUTATION,
} from "@/lib/marketplace-graphql";

type ListingRow = {
  id: string;
  slug: string;
  title: string;
  listing_type: string;
  status: string;
  price: string;
  currency: string;
  cover_url: string | null;
  is_featured?: boolean;
  boost_ids?: string[];
};

function statusHint(status: string, listingType: string): string {
  switch (status) {
    case "DRAFT":
      return "Finish details, then submit for review.";
    case "PENDING_REVIEW":
      return "Waiting for admin approval.";
    case "APPROVED_PENDING_PAYMENT":
      return listingType === "DIGITAL"
        ? "Approved — accept Canma commission terms to publish."
        : "Approved — pay to publish it live.";
    case "PUBLISHED":
      return "Live on the marketplace.";
    case "SOLD":
      return "Marked as sold.";
    default:
      return "";
  }
}

export default function MyListingsPage() {
  const router = useRouter();
  const { data: meData, loading: meLoading } = useQuery<MeQuery>(ME_QUERY);
  const me = meData?.me;
  const [tab, setTab] = useState<"active" | "sold">("active");
  const [payListing, setPayListing] = useState<ListingRow | null>(null);
  const [termsListing, setTermsListing] = useState<ListingRow | null>(null);
  const [boostListing, setBoostListing] = useState<ListingRow | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, loading, refetch } = useQuery<{
    myMarketplaceListings: ListingRow[];
  }>(MY_MARKETPLACE_LISTINGS_QUERY, { skip: !me });

  const { data: storeData } = useQuery<{
    myMarketplaceStore: { slug: string; name: string } | null;
  }>(MY_MARKETPLACE_STORE_QUERY, {
    skip: !me || MARKETPLACE_PRODUCTS_ONLY,
  });

  const [publishListing, { loading: submitting }] = useMutation(
    PUBLISH_MARKETPLACE_LISTING_MUTATION,
  );

  useEffect(() => {
    if (!meLoading && !me) {
      router.replace(`/login?next=${encodeURIComponent("/marketplace/mine")}`);
    }
  }, [me, meLoading, router]);

  const listings = data?.myMarketplaceListings ?? [];
  const store = storeData?.myMarketplaceStore;

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      const status = (l.status || "").toUpperCase();
      if (tab === "sold") return status === "SOLD";
      return status !== "SOLD" && status !== "REMOVED";
    });
  }, [listings, tab]);

  if (meLoading || loading) {
    return (
      <MarketplacePageShell title="My listings">
        <p className="py-3">Loading…</p>
      </MarketplacePageShell>
    );
  }
  if (!me) return null;

  async function onSubmitForReview(listing: ListingRow) {
    setActionError(null);
    try {
      await publishListing({ variables: { id: listing.id } });
      await refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not submit for review.",
      );
    }
  }

  return (
    <MarketplacePageShell
      title="My listings"
      description="Track review, pay/accept terms to publish, and manage sold items."
    >
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-4">
        <div className="btn-group" role="group" aria-label="Listing filters">
          <button
            type="button"
            className={`btn btn-sm ${tab === "active" ? "btn-accent" : "btn-ghost"}`}
            onClick={() => setTab("active")}
          >
            Active
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === "sold" ? "btn-accent" : "btn-ghost"}`}
            onClick={() => setTab("sold")}
          >
            Sold
          </button>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link
            href="/marketplace/my-products"
            className="btn btn-ghost btn-sm"
          >
            My products
          </Link>
          <Link href="/marketplace/wallet" className="btn btn-ghost btn-sm">
            Wallet
          </Link>
          <Link href="/marketplace/new" className="btn btn-accent btn-sm">
            New listing
          </Link>
          {!MARKETPLACE_PRODUCTS_ONLY && (
            <Link
              href="/marketplace/stores/new"
              className="btn btn-ghost btn-sm"
            >
              {store ? "Edit store" : "Create store"}
            </Link>
          )}
        </div>
      </div>

      {actionError ? (
        <div className="alert alert-danger">{actionError}</div>
      ) : null}

      {!MARKETPLACE_PRODUCTS_ONLY && store && (
        <p className="small text-muted mb-4">
          Your store:{" "}
          <Link href={`/marketplace/stores/${store.slug}`}>{store.name}</Link>
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="alert alert-light border">
          <p className="mb-2">
            {tab === "sold"
              ? "No sold listings yet."
              : "You have not created any listings yet."}
          </p>
          {tab === "active" ? (
            <Link href="/marketplace/new" className="btn btn-accent btn-sm">
              Create your first listing
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Listing</th>
                <th>Type</th>
                <th>Status</th>
                <th>Price</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => {
                const status = (l.status || "").toUpperCase();
                const type = (l.listing_type || "").toUpperCase();
                const hint = statusHint(status, type);
                return (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/marketplace/l/${l.slug}`}>{l.title}</Link>
                      {hint ? (
                        <div className="small text-muted">{hint}</div>
                      ) : null}
                    </td>
                    <td className="small text-muted">{l.listing_type}</td>
                    <td>
                      <span className="badge bg-secondary">{l.status}</span>
                    </td>
                    <td>
                      {l.price} {l.currency}
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex flex-wrap gap-2 justify-content-end">
                        {status === "DRAFT" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-accent"
                            disabled={submitting}
                            onClick={() => void onSubmitForReview(l)}
                          >
                            Submit for review
                          </button>
                        ) : null}
                        {status === "APPROVED_PENDING_PAYMENT" &&
                        type === "DIGITAL" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-accent"
                            onClick={() => setTermsListing(l)}
                          >
                            Accept terms
                          </button>
                        ) : null}
                        {status === "APPROVED_PENDING_PAYMENT" &&
                        type !== "DIGITAL" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-accent"
                            onClick={() => setPayListing(l)}
                          >
                            Pay to publish
                          </button>
                        ) : null}
                        {status === "PUBLISHED" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setBoostListing(l)}
                          >
                            Boost
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <MarketplacePayToPublishModal
        open={Boolean(payListing)}
        listingId={payListing?.id || ""}
        listingTitle={payListing?.title}
        onClose={() => setPayListing(null)}
        onStarted={() => setPayListing(null)}
      />
      <MarketplaceDigitalTermsModal
        open={Boolean(termsListing)}
        listingId={termsListing?.id || ""}
        listingTitle={termsListing?.title}
        onClose={() => setTermsListing(null)}
        onAccepted={() => {
          setTermsListing(null);
          void refetch();
        }}
      />
      <MarketplaceBoostModal
        open={Boolean(boostListing)}
        listingId={boostListing?.id || ""}
        listingTitle={boostListing?.title}
        existingBoostIds={boostListing?.boost_ids ?? []}
        onClose={() => setBoostListing(null)}
        onStarted={() => {
          setBoostListing(null);
          void refetch();
        }}
      />
    </MarketplacePageShell>
  );
}
