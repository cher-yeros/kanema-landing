"use client";

import { useLazyQuery, useMutation } from "@apollo/client/react";
import { useEffect, useState } from "react";

import {
  ACCEPT_MARKETPLACE_SELLER_TERMS_MUTATION,
  MARKETPLACE_SELLER_TERMS_QUERY,
} from "@/lib/marketplace-graphql";
import type { MarketplaceListingType } from "@/lib/marketplace-config";

type Terms = {
  listing_type: string;
  version: string;
  title: string;
  body: string;
  accepted: boolean;
};

export async function ensureLandingSellerTermsAccepted(options: {
  listingType: MarketplaceListingType;
  loadTerms: () => Promise<Terms | null>;
  openModal: (terms: Terms) => Promise<boolean>;
}): Promise<boolean> {
  const terms = await options.loadTerms();
  if (!terms) return false;
  if (terms.accepted) return true;
  return options.openModal(terms);
}

type MarketplaceSellerTermsModalProps = {
  open: boolean;
  listingType: MarketplaceListingType;
  continueLabel?: string;
  onClose: () => void;
  onAccepted: () => void;
};

export function MarketplaceSellerTermsModal({
  open,
  listingType,
  continueLabel = "Agree & submit for review",
  onClose,
  onAccepted,
}: MarketplaceSellerTermsModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [terms, setTerms] = useState<Terms | null>(null);

  const [loadTerms, { loading: loadingTerms }] = useLazyQuery<{
    marketplaceSellerTerms: Terms;
  }>(MARKETPLACE_SELLER_TERMS_QUERY);

  const [acceptTerms, { loading: accepting }] = useMutation(
    ACCEPT_MARKETPLACE_SELLER_TERMS_MUTATION,
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    void (async () => {
      try {
        const res = await loadTerms({
          variables: { listing_type: listingType },
        });
        setTerms(res.data?.marketplaceSellerTerms ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load terms.");
      }
    })();
  }, [open, listingType, loadTerms]);

  if (!open) return null;

  async function onAgree() {
    setError(null);
    try {
      await acceptTerms({ variables: { listing_type: listingType } });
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
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{terms?.title || "Seller terms"}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
              disabled={accepting}
            />
          </div>
          <div className="modal-body">
            {error ? (
              <div className="alert alert-danger py-2">{error}</div>
            ) : null}
            {loadingTerms ? (
              <p className="mb-0">Loading terms…</p>
            ) : (
              <div
                className="small"
                style={{
                  whiteSpace: "pre-wrap",
                  maxHeight: 360,
                  overflow: "auto",
                }}
              >
                {terms?.body || "No terms available."}
              </div>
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
              onClick={() => void onAgree()}
              disabled={accepting || loadingTerms || !terms}
            >
              {accepting ? "Saving…" : continueLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
