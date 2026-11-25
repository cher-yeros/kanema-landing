"use client";

import { useApolloClient, useMutation } from "@apollo/client/react";
import { useEffect, useRef, useState } from "react";

import {
  REQUEST_VERIFICATION_OTP_MUTATION,
  VERIFY_OTP_MUTATION,
} from "@/lib/election-graphql";
import type {
  RequestVerificationOtpMutation,
  VerifyOtpMutation,
} from "@/types/election-apollo";
import { MY_PROFILE_QUERY } from "@/lib/graphql/profile";

type SmsVerifyFormProps = {
  phone: string;
  /** Prefer this when join/register already issued an OTP (non-prod). */
  initialDevCode?: string | null;
  /** When true and no initialDevCode, request a code on mount. */
  autoSendOnMount?: boolean;
  onVerified?: () => void;
  submitLabel?: string;
};

export function SmsVerifyForm({
  phone,
  initialDevCode,
  autoSendOnMount = true,
  onVerified,
  submitLabel = "Confirm code",
}: SmsVerifyFormProps) {
  const client = useApolloClient();
  const [code, setCode] = useState(initialDevCode?.trim() || "");
  const [codeSent, setCodeSent] = useState(Boolean(initialDevCode?.trim()));
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    initialDevCode?.trim()
      ? "Enter the SMS code we sent to verify your phone."
      : null,
  );
  const [devCode, setDevCode] = useState<string | null>(
    initialDevCode?.trim() || null,
  );
  const autoSent = useRef(false);

  const [requestOtp, { loading: requesting }] =
    useMutation<RequestVerificationOtpMutation>(
      REQUEST_VERIFICATION_OTP_MUTATION,
    );
  const [verifyOtp, { loading: verifying }] =
    useMutation<VerifyOtpMutation>(VERIFY_OTP_MUTATION);

  async function onSendCode() {
    setError(null);
    setInfo(null);
    setDevCode(null);
    try {
      const res = await requestOtp({
        variables: {
          input: { identifier: phone.trim(), channel: "PHONE" },
        },
      });
      const payload = res.data?.requestVerificationOtp;
      if (!payload?.success) {
        setError(
          payload?.message ??
            "Phone number not found. Check the number or register first.",
        );
        return;
      }
      setInfo(payload.message ?? "Verification code sent by SMS.");
      if (payload.dev_code) {
        setDevCode(payload.dev_code);
        setCode(payload.dev_code);
      }
      setCodeSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not send SMS code.");
    }
  }

  useEffect(() => {
    if (!autoSendOnMount || autoSent.current) return;
    if (!phone.trim()) return;
    if (initialDevCode?.trim()) {
      autoSent.current = true;
      return;
    }
    autoSent.current = true;
    void onSendCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send once on mount
  }, [phone, autoSendOnMount, initialDevCode]);

  async function onConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (code.trim().length < 4) {
      setError("Enter the SMS code you received.");
      return;
    }
    try {
      const res = await verifyOtp({
        variables: {
          input: {
            identifier: phone.trim(),
            channel: "PHONE",
            code: code.trim(),
          },
        },
      });
      const payload = res.data?.verifyOtp;
      if (!payload?.success) {
        setError(payload?.message ?? "Verification failed.");
        return;
      }
      setInfo(payload.message ?? "Your account is verified.");
      try {
        await client.refetchQueries({ include: [MY_PROFILE_QUERY] });
      } catch {
        /* public register may have no session */
      }
      onVerified?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    }
  }

  if (!phone.trim()) {
    return (
      <p className="text-muted small mb-0">
        A phone number is required for SMS verification.
      </p>
    );
  }

  return (
    <div>
      <p className="text-muted small mb-3">
        We’ll send a one-time SMS code to{" "}
        <strong className="text-body">{phone}</strong>.
      </p>

      {!codeSent ? (
        <button
          type="button"
          className="btn btn-accent btn-sm"
          disabled={requesting}
          onClick={() => void onSendCode()}
        >
          <i className="bi bi-phone me-1" aria-hidden />
          {requesting ? "Sending…" : "Send SMS code"}
        </button>
      ) : (
        <form className="php-email-form" onSubmit={(e) => void onConfirm(e)}>
          <div className="mb-3">
            <label htmlFor="sms-verify-code" className="form-label">
              SMS code
            </label>
            <input
              id="sms-verify-code"
              className="form-control"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={8}
              required
            />
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="submit"
              className="btn btn-accent btn-sm"
              disabled={verifying}
            >
              {verifying ? "Verifying…" : submitLabel}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={requesting}
              onClick={() => void onSendCode()}
            >
              {requesting ? "Sending…" : "Resend SMS"}
            </button>
          </div>
        </form>
      )}

      {info ? (
        <div className="alert alert-info mt-3 mb-0 py-2 small" role="status">
          {info}
        </div>
      ) : null}
      {devCode ? (
        <div className="alert alert-secondary mt-2 mb-0 py-2 small font-monospace">
          Dev code: <strong>{devCode}</strong>
        </div>
      ) : null}
      {error ? <div className="error-message d-block mt-3">{error}</div> : null}
    </div>
  );
}
