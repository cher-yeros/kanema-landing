"use client";

import { useLazyQuery, useMutation } from "@apollo/client/react";
import { useEffect, useState } from "react";

import {
  ACCEPT_DIGITAL_LISTING_TERMS_MUTATION,
  MARKETPLACE_DIGITAL_COMMISSION_PERCENT_QUERY,
} from "@/lib/marketplace-graphql";

type MarketplaceDigitalTermsModalProps = {
  open: boolean;
  listingId: string;
  listingTitle?: string;
  onClose: () => void;
  onAccepted: () => void;
};

export function MarketplaceDigitalTermsModal({
  open,
  listingId,
  listingTitle,
  onClose,
  onAccepted,
}: MarketplaceDigitalTermsModalProps) {
  const [percent, setPercent] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const [loadPercent, { loading }] = useLazyQuery<{
    marketplaceDigitalCommissionPercent: number;
  }>(MARKETPLACE_DIGITAL_COMMISSION_PERCENT_QUERY);

  const [acceptTerms, { loading: accepting }] = useMutation(
    ACCEPT_DIGITAL_LISTING_TERMS_MUTATION,
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    void (async () => {
      try {
        const res = await loadPercent();
        const raw = res.data?.marketplaceDigitalCommissionPercent;
        if (typeof raw === "number" && Number.isFinite(raw)) setPercent(raw);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load commission rate.",
        );
      }
    })();
  }, [open, loadPercent]);

  if (!open) return null;

  async function onAccept() {
    setError(null);
    try {
      await acceptTerms({ variables: { id: listingId } });
      onAccepted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not accept terms.");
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
            <h5 className="modal-title">Commission terms</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
              disabled={accepting}
            />
          </div>
          <div className="modal-body">
            {listingTitle ? (
              <p className="small text-muted mb-2">{listingTitle}</p>
            ) : null}
            {error ? (
              <div className="alert alert-danger py-2">{error}</div>
            ) : null}
            {loading ? (
              <p className="mb-0">Loading…</p>
            ) : (
              <>
                <p>
                  Listing a digital product is free. Canma takes{" "}
                  <strong>{percent}%</strong> of each paid sale. The rest is
                  credited to your Canma wallet for withdrawal.
                </p>
                <p className="small text-muted mb-0">
                  Accepting these terms publishes your listing live.
                </p>
              </>
            )}
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={accepting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => void onAccept()}
              disabled={accepting || loading}
            >
              {accepting ? "Publishing…" : "Accept & publish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
