"use client";

import { useLazyQuery, useMutation } from "@apollo/client/react";
import { useEffect, useState } from "react";

import {
  INITIATE_MARKETPLACE_PAYMENT_MUTATION,
  MARKETPLACE_PRICING_PACKAGES_QUERY,
} from "@/lib/marketplace-graphql";

type PackageRow = {
  product_id: string;
  name: string;
  description: string | null;
  amount: string;
  currency: string;
  billing_period: string;
};

type MarketplacePayToPublishModalProps = {
  open: boolean;
  listingId: string;
  listingTitle?: string;
  onClose: () => void;
  onStarted?: () => void;
};

export function MarketplacePayToPublishModal({
  open,
  listingId,
  listingTitle,
  onClose,
  onStarted,
}: MarketplacePayToPublishModalProps) {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [loadPackages, { loading }] = useLazyQuery<{
    marketplacePricingPackages: PackageRow[];
  }>(MARKETPLACE_PRICING_PACKAGES_QUERY);

  const [initiatePayment, { loading: paying }] = useMutation(
    INITIATE_MARKETPLACE_PAYMENT_MUTATION,
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSelectedId(null);
    void (async () => {
      try {
        const res = await loadPackages({
          variables: { product_type: "STANDARD_LISTING" },
        });
        const rows = res.data?.marketplacePricingPackages ?? [];
        setPackages(rows);
        if (rows[0]) setSelectedId(rows[0].product_id);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load packages.",
        );
      }
    })();
  }, [open, loadPackages]);

  if (!open) return null;

  const selected = packages.find((p) => p.product_id === selectedId) ?? null;

  async function onPay() {
    if (!selected) return;
    setError(null);
    try {
      const { data } = await initiatePayment({
        variables: {
          input: {
            product_type: "STANDARD_LISTING",
            product_id: selected.product_id,
            billing_period: selected.billing_period || "ONE_TIME",
            listing_id: listingId,
          },
        },
      });
      const payload = (
        data as {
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
            <h5 className="modal-title">Pay to publish</h5>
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
              <p className="mb-0">Loading packages…</p>
            ) : packages.length === 0 ? (
              <p className="mb-0 text-muted">No publish packages available.</p>
            ) : (
              <div className="d-grid gap-2">
                {packages.map((p) => {
                  const selectedRow = p.product_id === selectedId;
                  return (
                    <button
                      key={p.product_id}
                      type="button"
                      className={`btn text-start ${
                        selectedRow ? "btn-accent" : "btn-ghost"
                      }`}
                      onClick={() => setSelectedId(p.product_id)}
                      disabled={paying}
                    >
                      <div className="fw-semibold">{p.name}</div>
                      <div className="small">
                        {p.amount} {p.currency}
                        {p.description ? ` · ${p.description}` : ""}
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
