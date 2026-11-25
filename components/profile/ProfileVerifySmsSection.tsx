"use client";

import { useState } from "react";

import { SmsVerifyForm } from "@/components/auth/SmsVerifyForm";

type ProfileVerifySmsSectionProps = {
  phone: string;
  isVerified: boolean;
};

export function ProfileVerifySmsSection({
  phone,
  isVerified,
}: ProfileVerifySmsSectionProps) {
  const [justVerified, setJustVerified] = useState(false);

  if (isVerified || justVerified) {
    return (
      <div className="profile-card">
        <div className="profile-card__head">
          <i className="bi bi-shield-check" aria-hidden />
          <h3 className="profile-card__title">Account verification</h3>
        </div>
        <p className="text-muted mb-0 small">
          Your account is verified by SMS. You can vote and use member features
          that require verification.
        </p>
      </div>
    );
  }

  if (!phone?.trim()) {
    return (
      <div className="profile-card">
        <div className="profile-card__head">
          <i className="bi bi-shield-exclamation" aria-hidden />
          <h3 className="profile-card__title">Verify your account</h3>
        </div>
        <p className="text-muted mb-0 small">
          Add a phone number to your account before you can verify via SMS.
        </p>
      </div>
    );
  }

  return (
    <div className="profile-card">
      <div className="profile-card__head">
        <i className="bi bi-shield-exclamation" aria-hidden />
        <h3 className="profile-card__title">Verify your account</h3>
      </div>
      <SmsVerifyForm
        phone={phone}
        autoSendOnMount={false}
        onVerified={() => setJustVerified(true)}
      />
    </div>
  );
}
