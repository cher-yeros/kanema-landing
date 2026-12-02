"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@apollo/client/react";
import { useEffect } from "react";

import { MarketplacePageShell } from "@/components/marketplace/MarketplacePageShell";
import { ME_QUERY } from "@/lib/auth-graphql";
import type { MeQuery } from "@/types/auth-apollo";
import { MY_DIGITAL_PURCHASES_QUERY } from "@/lib/marketplace-graphql";

type PurchaseRow = {
  id: string;
  listing_id: string;
  payment_status: string;
  amount: string;
  currency: string;
  digital_delivery_url: string | null;
  listing: {
    id: string;
    slug: string;
    title: string;
    cover_url: string | null;
  } | null;
};

export default function MyDigitalProductsPage() {
  const router = useRouter();
  const { data: meData, loading: meLoading } = useQuery<MeQuery>(ME_QUERY);
  const me = meData?.me;

  const { data, loading, refetch } = useQuery<{
    myDigitalPurchases: PurchaseRow[];
  }>(MY_DIGITAL_PURCHASES_QUERY, {
    skip: !me,
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (!meLoading && !me) {
      router.replace(
        `/login?next=${encodeURIComponent("/marketplace/my-products")}`,
      );
    }
  }, [me, meLoading, router]);

  if (meLoading || loading) {
    return (
      <MarketplacePageShell title="My products">
        <p className="py-3">Loading…</p>
      </MarketplacePageShell>
    );
  }
  if (!me) return null;

  const items = data?.myDigitalPurchases ?? [];

  return (
    <MarketplacePageShell
      title="My products"
      description="Digital purchases you unlocked — download anytime."
    >
      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void refetch()}
        >
          Refresh
        </button>
        <Link href="/marketplace/digital" className="btn btn-accent btn-sm">
          Browse digital
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="alert alert-light border">
          <p className="mb-2">
            Digital purchases you unlock will show up here for download.
          </p>
          <Link href="/marketplace/digital" className="btn btn-accent btn-sm">
            Browse digital products
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {items.map((row) => {
            const title = row.listing?.title || "Digital product";
            const slug = row.listing?.slug;
            const status = (row.payment_status || "").toUpperCase();
            const unlocked = status === "CONFIRMED" || status === "FREE";
            return (
              <div className="col-md-6" key={row.id}>
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body d-flex gap-3">
                    {row.listing?.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.listing.cover_url}
                        alt=""
                        className="rounded"
                        style={{
                          width: 72,
                          height: 72,
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        className="rounded bg-light d-flex align-items-center justify-content-center"
                        style={{ width: 72, height: 72, flexShrink: 0 }}
                      >
                        <i className="bi bi-cloud-download" aria-hidden />
                      </div>
                    )}
                    <div className="flex-grow-1">
                      <h3 className="h6 mb-1">
                        {slug ? (
                          <Link href={`/marketplace/l/${slug}`}>{title}</Link>
                        ) : (
                          title
                        )}
                      </h3>
                      <p className="small text-muted mb-2">
                        {unlocked
                          ? status === "FREE"
                            ? "Free · Ready to download"
                            : "Paid · Ready to download"
                          : "Processing payment…"}
                        {" · "}
                        {row.amount} {row.currency}
                      </p>
                      {unlocked && row.digital_delivery_url ? (
                        <a
                          href={row.digital_delivery_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-accent btn-sm"
                        >
                          Download
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </MarketplacePageShell>
  );
}
