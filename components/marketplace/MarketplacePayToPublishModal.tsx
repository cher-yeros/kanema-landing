"use client";

import { useLazyQuery, useMutation } from "@apollo/client/react";
import { useEffect, useMemo, useState } from "react";

import {
  INITIATE_MARKETPLACE_PAYMENT_MUTATION,
  MARKETPLACE_PRICING_PACKAGES_QUERY,
} from "@/lib/marketplace-graphql";
import {
  MARKETPLACE_BOOST_ADDONS,
  formatMarketplacePrice,
} from "@/lib/marketplace-pricing-config";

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
  const [boostPriceById, setBoostPriceById] = useState<Record<string, number>>(
    {},
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedBoosts, setSelectedBoosts] = useState<string[]>([]);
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
    setSelectedBoosts([]);
    setBoostPriceById({});
    void (async () => {
      try {
        // Sequential: same lazy query cannot safely run in parallel.
        const listingRes = await loadPackages({
          variables: { product_type: "STANDARD_LISTING" },
        });
        const rows = listingRes.data?.marketplacePricingPackages ?? [];
        setPackages(rows);
        if (rows[0]) setSelectedId(rows[0].product_id);

        const boostRes = await loadPackages({
          variables: { product_type: "BOOST" },
        });
        const boostRows = boostRes.data?.marketplacePricingPackages ?? [];
        const prices: Record<string, number> = {};
        for (const row of boostRows) {
          const amount = Number.parseFloat(String(row.amount));
          if (Number.isFinite(amount)) {
            prices[row.product_id] = amount;
          }
        }
        setBoostPriceById(prices);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load packages.",
        );
      }
    })();
  }, [open, loadPackages]);

  const selected = packages.find((p) => p.product_id === selectedId) ?? null;

  const availableBoosts = useMemo(
    () =>
      MARKETPLACE_BOOST_ADDONS.map((addon) => ({
        ...addon,
        price: boostPriceById[addon.id] ?? addon.price,
      })),
    [boostPriceById],
  );

  const packageAmount = selected
    ? Number.parseFloat(String(selected.amount)) || 0
    : 0;
  const boostTotal = selectedBoosts.reduce((sum, id) => {
    const addon = availableBoosts.find((a) => a.id === id);
    return sum + (addon?.price ?? 0);
  }, 0);
  const total = packageAmount + boostTotal;

  function toggleBoost(id: string) {
    setSelectedBoosts((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  if (!open) return null;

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
            ...(selectedBoosts.length > 0 ? { boost_ids: selectedBoosts } : {}),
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
      <div className="modal-dialog modal-dialog-centered modal-lg">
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
            {loading && packages.length === 0 ? (
              <p className="mb-0">Loading packages…</p>
            ) : packages.length === 0 ? (
              <p className="mb-0 text-muted">No publish packages available.</p>
            ) : (
              <>
                <h3 className="h6 mb-2">Posting package</h3>
                <div className="d-grid gap-2 mb-3">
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
                        <div className="small text-muted">
                          {p.product_id === "featured-publish"
                            ? "One listing · featured for 7 days"
                            : p.product_id === "standard"
                              ? "One listing · standard visibility"
                              : `${p.amount} ${p.currency}`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <h3 className="h6 mb-2">Optional boosts</h3>
                <p className="small text-muted mb-2">
                  Add visibility add-ons to this checkout before publishing.
                </p>
                <div className="d-flex flex-column gap-2 mb-3">
                  {availableBoosts.map((addon) => {
                    const checked = selectedBoosts.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="d-flex align-items-start gap-2 small mb-0"
                      >
                        <input
                          type="checkbox"
                          className="form-check-input mt-1"
                          checked={checked}
                          disabled={paying}
                          onChange={() => toggleBoost(addon.id)}
                        />
                        <span>
                          <strong>{addon.name}</strong>
                          <span className="text-muted">
                            {" "}
                            — {formatMarketplacePrice(addon.price)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                <p className="small mb-0">
                  Checkout total:{" "}
                  <strong>
                    {!selected
                      ? "Select a package"
                      : formatMarketplacePrice(total)}
                  </strong>
                  {selected && boostTotal > 0 ? (
                    <span className="text-muted">
                      {" "}
                      (package {formatMarketplacePrice(packageAmount)} + boosts{" "}
                      {formatMarketplacePrice(boostTotal)})
                    </span>
                  ) : null}
                </p>
              </>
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
