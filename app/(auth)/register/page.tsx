"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { SmsVerifyForm } from "@/components/auth/SmsVerifyForm";
import { EthiopiaPhoneInput } from "@/components/community/EthiopiaPhoneInput";
import {
  formatEthiopiaPhoneForApi,
  isValidEthiopiaLocalPhone,
} from "@/lib/ethiopia-phone";
import { REGISTER_MUTATION } from "@/lib/auth-graphql";
import type { RegisterMutation } from "@/types/auth-apollo";

export default function RegisterPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "">("");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"register" | "verify" | "done">("register");
  const [verifyPhone, setVerifyPhone] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);

  const [register, { loading }] =
    useMutation<RegisterMutation>(REGISTER_MUTATION);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidEthiopiaLocalPhone(phone)) {
      setError("Enter a valid 9-digit mobile number starting with 9 or 7.");
      return;
    }
    if (gender !== "MALE" && gender !== "FEMALE") {
      setError("Please select Male or Female.");
      return;
    }
    const apiPhone = formatEthiopiaPhoneForApi(phone);
    try {
      const res = await register({
        variables: {
          input: {
            phone: apiPhone,
            password,
            gender,
            ...(fullName.trim() ? { full_name: fullName.trim() } : {}),
          },
        },
      });
      const payload = res.data?.register;
      if (!payload?.success) {
        setError(payload?.message ?? "Registration failed.");
        return;
      }
      setVerifyPhone(apiPhone);
      setDevCode(payload.dev_code ?? null);
      setStep("verify");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  }

  return (
    <section className="contact section">
      <div className="container section-title" data-aos="fade-up">
        <h1>Create your member account</h1>
        <p>
          Your phone number is your unique identity. We’ll send an SMS code to
          verify it before you use member features.
        </p>
      </div>

      <div className="container" data-aos="fade-up" data-aos-delay="100">
        <div className="row g-0 form-info-wrapper">
          <div className="col-lg-5">
            <div className="info-panel">
              <div className="panel-content">
                <h3>Three quick steps</h3>
                <ol className="ps-3 mb-0 small">
                  <li className="mb-2">Register with phone and password.</li>
                  <li className="mb-2">Confirm the SMS code we send.</li>
                  <li>Sign in and explore jobs, marketplace, and community.</li>
                </ol>
                <div className="d-flex flex-wrap gap-2 mt-4">
                  <Link href="/login" className="btn btn-accent">
                    <i className="bi bi-box-arrow-in-right me-2" />
                    Already a member? Sign in
                  </Link>
                  <Link href="/" className="btn btn-ghost">
                    <i className="bi bi-arrow-left-circle me-2" />
                    Back home
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="form-panel">
              <div className="form-intro">
                <i className="bi bi-person-plus" />
                <h3>
                  {step === "verify"
                    ? "Verify your phone"
                    : step === "done"
                      ? "You’re ready"
                      : "Register"}
                </h3>
                <p>
                  {step === "verify"
                    ? "Enter the SMS code to verify your account."
                    : step === "done"
                      ? "Your phone is verified. Sign in to continue."
                      : "Password must be at least 8 characters."}
                </p>
              </div>

              {step === "done" ? (
                <div className="alert alert-success" role="status">
                  <strong>Verified.</strong> Sign in with your phone and
                  password to continue.
                  <div className="mt-3">
                    <Link href="/login" className="btn btn-accent btn-sm">
                      Go to sign in
                    </Link>
                  </div>
                </div>
              ) : step === "verify" ? (
                <SmsVerifyForm
                  phone={verifyPhone}
                  initialDevCode={devCode}
                  autoSendOnMount={!devCode}
                  submitLabel="Confirm verification"
                  onVerified={() => setStep("done")}
                />
              ) : (
                <form
                  className="php-email-form"
                  onSubmit={(e) => void onSubmit(e)}
                >
                  <div className="row g-3">
                    <div className="col-12">
                      <label htmlFor="register-phone" className="form-label">
                        Mobile phone
                      </label>
                      <EthiopiaPhoneInput
                        id="register-phone"
                        value={phone}
                        onChange={setPhone}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">
                        Display name{" "}
                        <span className="text-muted">(optional)</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="How you want your name to appear"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        autoComplete="name"
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="register-gender" className="form-label">
                        Gender
                      </label>
                      <select
                        id="register-gender"
                        className="form-select"
                        value={gender}
                        onChange={(e) =>
                          setGender(
                            e.target.value === "MALE" ||
                              e.target.value === "FEMALE"
                              ? e.target.value
                              : "",
                          )
                        }
                        required
                      >
                        <option value="">Select…</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                      </select>
                    </div>
                  </div>

                  {error ? (
                    <div className="error-message d-block mt-3">{error}</div>
                  ) : null}

                  <button
                    type="submit"
                    className="dispatch-btn mt-4"
                    disabled={loading}
                  >
                    <i className="bi bi-check2-circle" />
                    <span>
                      {loading ? "Creating account…" : "Create account"}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
