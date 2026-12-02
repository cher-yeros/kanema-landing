"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useMemo, useState } from "react";

import {
  INITIATE_MARKETPLACE_PAYMENT_MUTATION,
  MARKETPLACE_PRICING_PACKAGES_QUERY,
} from "@/lib/marketplace-graphql";
import {
  MARKETPLACE_BOOST_ADDONS,
  MARKETPLACE_PRICING_CURRENCY,
} from "@/lib/marketplace-pricing-config";

type PackageRow = {
  product_id: string;
  name: string;
  amount: string;
  currency: string;
  billing_period: string;
};

type MarketplaceBoostModalProps = {
  open: boolean;
  listingId: string;
  listingTitle?: string;
  existingBoostIds?: string[];
  onClose: () => void;
  onStarted?: () => void;
};

export function MarketplaceBoostModal({
  open,
  listingId,
  listingTitle,
  existingBoostIds = [],
  onClose,
  onStarted,
}: MarketplaceBoostModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, loading } = useQuery<{
    marketplacePricingPackages: PackageRow[];
  }>(MARKETPLACE_PRICING_PACKAGES_QUERY, {
    variables: { product_type: "BOOST" },
    skip: !open,
  });

  const [initiatePayment, { loading: paying }] = useMutation(
    INITIATE_MARKETPLACE_PAYMENT_MUTATION,
  );

  const packages = useMemo(() => {
    const fromApi = data?.marketplacePricingPackages ?? [];
    if (fromApi.length > 0) return fromApi;
    return MARKETPLACE_BOOST_ADDONS.map((addon) => ({
      product_id: addon.id,
      name: addon.name,
      amount: String(addon.price),
      currency: MARKETPLACE_PRICING_CURRENCY,
      billing_period: "ONE_TIME",
    }));
  }, [data]);

  const available = packages.filter(
    (p) => !existingBoostIds.includes(p.product_id),
  );

  if (!open) return null;

  const selected =
    available.find((p) => p.product_id === selectedId) ?? available[0] ?? null;

  async function onPay() {
    if (!selected) return;
    setError(null);
    try {
      const { data: payData } = await initiatePayment({
        variables: {
          input: {
            product_type: "BOOST",
            product_id: selected.product_id,
            billing_period: selected.billing_period || "ONE_TIME",
            listing_id: listingId,
          },
        },
      });
      const payload = (
        payData as {
          initiateMarketplacePayment?: {
            checkout_url?: string | null;
            message?: string;
          };
        }
      )?.initiateMarketplacePayment;
      const url = payload?.checkout_url?.trim();
      if (!url) {
        throw new Error(payload?.message || "Could not start checkout.");
      }
      onStarted?.();
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment.");
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      style={{ background: "rgba(0,0,0,.45)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Boost listing</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
              disabled={paying}
            />
          </div>
          <div className="modal-body">
            {listingTitle ? (
              <p className="small text-muted">{listingTitle}</p>
            ) : null}
            {error ? (
              <div className="alert alert-danger py-2">{error}</div>
            ) : null}
            {loading ? (
              <p className="mb-0">Loading boosts…</p>
            ) : available.length === 0 ? (
              <p className="mb-0 text-muted">
                This listing already has every available boost.
              </p>
            ) : (
              <div className="d-grid gap-2">
                {available.map((p) => {
                  const active =
                    (selectedId ?? available[0]?.product_id) === p.product_id;
                  return (
                    <button
                      key={p.product_id}
                      type="button"
                      className={`btn text-start ${
                        active ? "btn-accent" : "btn-ghost"
                      }`}
                      onClick={() => setSelectedId(p.product_id)}
                      disabled={paying}
                    >
                      <div className="fw-semibold">{p.name}</div>
                      <div className="small">
                        {p.amount} {p.currency}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={paying}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => void onPay()}
              disabled={paying || !selected}
            >
              {paying ? "Starting…" : "Pay with Chapa"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
