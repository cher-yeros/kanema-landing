"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import { useEffect, useMemo, useState } from "react";

import { MarketplacePageShell } from "@/components/marketplace/MarketplacePageShell";
import { ME_QUERY } from "@/lib/auth-graphql";
import type { MeQuery } from "@/types/auth-apollo";
import {
  DELETE_SELLER_PAYOUT_METHOD_MUTATION,
  MY_SELLER_DIGITAL_SALES_QUERY,
  MY_SELLER_SAVED_PAYOUT_METHODS_QUERY,
  MY_SELLER_WALLET_QUERY,
  CHAPA_BANKS_QUERY,
  REQUEST_SELLER_WITHDRAWAL_MUTATION,
  SAVE_SELLER_PAYOUT_METHOD_MUTATION,
} from "@/lib/marketplace-graphql";

type WalletData = {
  currency: string;
  balance: string;
  pending_balance: string;
  lifetime_earnings: string;
  total_withdrawn: string;
  transactions: {
    id: string;
    amount: string;
    type: string;
    description: string | null;
    status: string;
    created_at: string;
  }[];
};

type PayoutMethod = {
  id: string;
  account_name: string;
  account_number_masked: string;
  account_number: string;
  bank_code: number;
  bank_name: string | null;
};

export default function SellerWalletPage() {
  const router = useRouter();
  const { data: meData, loading: meLoading } = useQuery<MeQuery>(ME_QUERY);
  const me = meData?.me;

  const {
    data: walletData,
    loading: walletLoading,
    refetch: refetchWallet,
  } = useQuery<{ mySellerWallet: WalletData }>(MY_SELLER_WALLET_QUERY, {
    skip: !me,
    fetchPolicy: "network-only",
  });

  const { data: methodsData, refetch: refetchMethods } = useQuery<{
    mySellerSavedPayoutMethods: PayoutMethod[];
  }>(MY_SELLER_SAVED_PAYOUT_METHODS_QUERY, {
    skip: !me,
    fetchPolicy: "network-only",
  });

  const { data: salesData } = useQuery<{
    mySellerDigitalSales: {
      id: string;
      listing_title: string | null;
      listing_slug: string | null;
      seller_amount: string;
      commission_amount: string;
      currency: string;
      payment_status: string;
      created_at: string;
    }[];
  }>(MY_SELLER_DIGITAL_SALES_QUERY, { skip: !me });

  const { data: banksData } = useQuery<{
    chapaBanks: { name: string; code: number; account_length: number }[];
  }>(CHAPA_BANKS_QUERY, { skip: !me });

  const [requestWithdrawal, { loading: withdrawing }] = useMutation(
    REQUEST_SELLER_WITHDRAWAL_MUTATION,
  );
  const [saveMethod, { loading: savingMethod }] = useMutation(
    SAVE_SELLER_PAYOUT_METHOD_MUTATION,
  );
  const [deleteMethod] = useMutation(DELETE_SELLER_PAYOUT_METHOD_MUTATION);

  const [tab, setTab] = useState<"overview" | "sales" | "payouts">("overview");
  const [formOpen, setFormOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [selectedMethodId, setSelectedMethodId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [newBankCode, setNewBankCode] = useState<number | "">("");

  useEffect(() => {
    if (!meLoading && !me) {
      router.replace(
        `/login?next=${encodeURIComponent("/marketplace/wallet")}`,
      );
    }
  }, [me, meLoading, router]);

  const methods = methodsData?.mySellerSavedPayoutMethods ?? [];
  const wallet = walletData?.mySellerWallet;
  const banks = banksData?.chapaBanks ?? [];

  useEffect(() => {
    if (!selectedMethodId && methods[0]) {
      setSelectedMethodId(methods[0].id);
    }
  }, [methods, selectedMethodId]);

  const selectedMethod = useMemo(
    () => methods.find((m) => m.id === selectedMethodId) ?? null,
    [methods, selectedMethodId],
  );

  if (meLoading || walletLoading) {
    return (
      <MarketplacePageShell title="Canma wallet">
        <p className="py-3">Loading…</p>
      </MarketplacePageShell>
    );
  }
  if (!me) return null;

  async function onWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selectedMethod) {
      setError("Select a saved payout method.");
      return;
    }
    const value = Number.parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid withdrawal amount.");
      return;
    }
    try {
      await requestWithdrawal({
        variables: {
          input: {
            amount: String(value),
            account_name: selectedMethod.account_name,
            account_number: selectedMethod.account_number,
            bank_code: selectedMethod.bank_code,
          },
        },
      });
      setAmount("");
      setFormOpen(false);
      setSuccess("Withdrawal requested.");
      await refetchWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not request withdrawal.",
      );
    }
  }

  async function onSaveMethod(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!newName.trim() || !newNumber.trim() || newBankCode === "") {
      setError("Fill account name, number, and bank.");
      return;
    }
    try {
      await saveMethod({
        variables: {
          input: {
            account_name: newName.trim(),
            account_number: newNumber.trim(),
            bank_code: Number(newBankCode),
          },
        },
      });
      setNewName("");
      setNewNumber("");
      setNewBankCode("");
      setSuccess("Payout method saved.");
      await refetchMethods();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save method.");
    }
  }

  return (
    <MarketplacePageShell
      title="Canma wallet"
      description="Digital sales earnings and Chapa payouts."
    >
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-4">
        <div className="btn-group" role="group">
          {(
            [
              ["overview", "Overview"],
              ["sales", "Sales"],
              ["payouts", "Payouts"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${tab === key ? "btn-accent" : "btn-ghost"}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <Link href="/marketplace/mine" className="btn btn-ghost btn-sm">
          My listings
        </Link>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      {tab === "overview" && wallet ? (
        <>
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <p className="small text-muted mb-1">Available balance</p>
              <h2 className="h3 mb-2">
                {wallet.balance} {wallet.currency}
              </h2>
              <div className="row g-3 small">
                <div className="col-sm-4">
                  Lifetime: {wallet.lifetime_earnings} {wallet.currency}
                </div>
                <div className="col-sm-4">
                  Withdrawn: {wallet.total_withdrawn} {wallet.currency}
                </div>
                <div className="col-sm-4">
                  Pending: {wallet.pending_balance} {wallet.currency}
                </div>
              </div>
            </div>
          </div>

          {!formOpen ? (
            <button
              type="button"
              className="btn btn-accent mb-4"
              onClick={() => setFormOpen(true)}
            >
              Withdraw
            </button>
          ) : (
            <form
              onSubmit={onWithdraw}
              className="card border-0 shadow-sm mb-4"
            >
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="h6 mb-0">Withdraw</h3>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setFormOpen(false)}
                    disabled={withdrawing}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    Amount ({wallet.currency})
                  </label>
                  <input
                    className="form-control"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    disabled={withdrawing}
                  />
                </div>
                {methods.length === 0 ? (
                  <div>
                    <p className="small text-muted">
                      Add a payout method first, then withdraw here.
                    </p>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setTab("payouts")}
                    >
                      Add payout method
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="small fw-semibold mb-2">Payout method</p>
                    <div className="d-grid gap-2 mb-3">
                      {methods.map((m) => {
                        const selected = m.id === selectedMethodId;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            className={`btn text-start ${
                              selected ? "btn-accent" : "btn-ghost"
                            }`}
                            onClick={() => setSelectedMethodId(m.id)}
                            disabled={withdrawing}
                          >
                            <div className="fw-semibold">{m.account_name}</div>
                            <div className="small">
                              {m.bank_name || "Bank"} ·{" "}
                              {m.account_number_masked}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="submit"
                      className="btn btn-accent"
                      disabled={withdrawing}
                    >
                      {withdrawing ? "Requesting…" : "Request withdrawal"}
                    </button>
                  </>
                )}
              </div>
            </form>
          )}

          <h3 className="h6">Recent activity</h3>
          {(wallet.transactions ?? []).length === 0 ? (
            <p className="text-muted small">No wallet transactions yet.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {wallet.transactions.slice(0, 20).map((tx) => (
                <li
                  key={tx.id}
                  className="list-group-item px-0 d-flex justify-content-between"
                >
                  <div>
                    <div>{tx.description || tx.type}</div>
                    <div className="small text-muted">{tx.created_at}</div>
                  </div>
                  <div className="text-end">
                    <div>
                      {tx.amount} {wallet.currency}
                    </div>
                    <div className="small text-muted">{tx.status}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}

      {tab === "sales" ? (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Listing</th>
                <th>Seller net</th>
                <th>Canma cut</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(salesData?.mySellerDigitalSales ?? []).map((s) => (
                <tr key={s.id}>
                  <td>
                    {s.listing_slug ? (
                      <Link href={`/marketplace/l/${s.listing_slug}`}>
                        {s.listing_title || "Digital sale"}
                      </Link>
                    ) : (
                      s.listing_title || "Digital sale"
                    )}
                  </td>
                  <td>
                    {s.seller_amount} {s.currency}
                  </td>
                  <td>
                    {s.commission_amount} {s.currency}
                  </td>
                  <td>{s.payment_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(salesData?.mySellerDigitalSales ?? []).length === 0 ? (
            <p className="text-muted small">No digital sales yet.</p>
          ) : null}
        </div>
      ) : null}

      {tab === "payouts" ? (
        <div className="row g-4">
          <div className="col-lg-6">
            <h3 className="h6">Saved methods</h3>
            {methods.length === 0 ? (
              <p className="small text-muted">No saved payout methods yet.</p>
            ) : (
              <ul className="list-group mb-3">
                {methods.map((m) => (
                  <li
                    key={m.id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-semibold">{m.account_name}</div>
                      <div className="small text-muted">
                        {m.bank_name || "Bank"} · {m.account_number_masked}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() =>
                        void deleteMethod({ variables: { id: m.id } }).then(
                          () => refetchMethods(),
                        )
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="col-lg-6">
            <h3 className="h6">Add payout method</h3>
            <form onSubmit={onSaveMethod}>
              <div className="mb-3">
                <label className="form-label">Account name</label>
                <input
                  className="form-control"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  disabled={savingMethod}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Bank</label>
                <select
                  className="form-select"
                  value={newBankCode === "" ? "" : String(newBankCode)}
                  onChange={(e) =>
                    setNewBankCode(e.target.value ? Number(e.target.value) : "")
                  }
                  disabled={savingMethod}
                >
                  <option value="">Select bank</option>
                  {banks.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Account number</label>
                <input
                  className="form-control"
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                  disabled={savingMethod}
                />
              </div>
              <button
                type="submit"
                className="btn btn-accent"
                disabled={savingMethod}
              >
                {savingMethod ? "Saving…" : "Save payout method"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </MarketplacePageShell>
  );
}
