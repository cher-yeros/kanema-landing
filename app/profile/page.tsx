"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApolloClient, useQuery } from "@apollo/client/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { absoluteSiteUrl, communityMemberPath } from "@/lib/site-url";
import { ProfileEditorSection } from "@/components/forum/ProfileEditorSection";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileIdentityEditor } from "@/components/profile/ProfileIdentityEditor";
import { ProfileVerifySmsSection } from "@/components/profile/ProfileVerifySmsSection";
import { communityRoleLabel } from "@/lib/community-member-labels";
import { communityHeroCoverClass } from "@/lib/community-hero-gradient";
import {
  COMMUNITY_JOIN_INTERESTS_QUERY,
  communityJoinInterestLabelMap,
  type CommunityJoinInterestsQuery,
} from "@/lib/graphql/community-join-interests";
import { resolveCanmaMediaUrl } from "@/lib/graphql-env";
import { MY_PROFILE_QUERY } from "@/lib/graphql/profile";
import { memberImageSrc } from "@/lib/member-image";
import { formatUsernameHandle } from "@/lib/username";
import {
  selectAuthToken,
  selectIsAuthenticated,
} from "@/lib/store/auth-selectors";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { logoutCanmaSession } from "@/lib/store/imperative-auth";
import type { GqlUser } from "@/types/auth-apollo";

type CommunityJoinProfile = {
  id: string;
  slug: string;
  username: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  interests: string[];
  portfolio_url: string | null;
  message: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  is_featured: boolean;
  createdAt: string;
  updatedAt: string;
};

type ProfileUser = GqlUser & {
  createdAt: string;
  updatedAt: string;
};

type MyProfileQuery = {
  me: ProfileUser | null;
  myCommunityJoin: CommunityJoinProfile | null;
};

const QUICK_LINKS = [
  { href: "/jobs/mine", label: "My Jobs", icon: "bi-briefcase" },
  { href: "/events", label: "Events", icon: "bi-calendar-event" },
  { href: "/discussion", label: "Discussion", icon: "bi-chat-dots" },
  { href: "/community", label: "Community", icon: "bi-people" },
] as const;

function communityStatusLabel(status: CommunityJoinProfile["status"]): string {
  switch (status) {
    case "APPROVED":
      return "Approved member";
    case "PENDING":
      return "Application pending";
    case "REJECTED":
      return "Application declined";
    default:
      return status;
  }
}

function communityStatusClass(status: CommunityJoinProfile["status"]): string {
  switch (status) {
    case "APPROVED":
      return "profile-badge profile-badge--success";
    case "PENDING":
      return "profile-badge profile-badge--pending";
    case "REJECTED":
      return "profile-badge profile-badge--danger";
    default:
      return "profile-badge";
  }
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function ProfileField({
  label,
  value,
  children,
}: {
  label: string;
  value?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <div className="profile-field">
      <dt>{label}</dt>
      <dd>{children ?? (value?.trim() ? value : "—")}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const apolloClient = useApolloClient();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const token = useAppSelector(selectAuthToken);
  const { data, loading, error, refetch } = useQuery<MyProfileQuery>(
    MY_PROFILE_QUERY,
    {
      skip: !token,
    },
  );
  const { data: interestsData } = useQuery<CommunityJoinInterestsQuery>(
    COMMUNITY_JOIN_INTERESTS_QUERY,
    {
      variables: { activeOnly: false },
    },
  );
  const interestLabels = useMemo(
    () => communityJoinInterestLabelMap(interestsData?.communityJoinInterests),
    [interestsData],
  );
  const me = data?.me;
  const communityJoin = data?.myCommunityJoin;
  const profileUnavailable = Boolean(token) && !loading && !me;
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const communityMemberSlug =
    communityJoin?.status === "APPROVED"
      ? communityJoin.username || communityJoin.slug
      : null;
  const publicProfileUrl = communityMemberSlug
    ? absoluteSiteUrl(communityMemberPath(communityMemberSlug))
    : "";

  // Only unauthenticated visitors go to join. Never bounce authenticated users
  // there when `me` is missing — join immediately sends them back to /profile
  // and that pair loops forever (nav flickers Community ↔ profile).
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace(
        `/community/join?mode=signin&next=${encodeURIComponent("/profile")}`,
      );
    }
  }, [isAuthenticated, router]);

  // Drop a dead session so "Sign in" is reachable (join redirects if token still set).
  useEffect(() => {
    if (!profileUnavailable || error) return;
    void logoutCanmaSession({ dispatch, apolloClient });
  }, [apolloClient, dispatch, error, profileUnavailable]);

  useEffect(() => {
    if (!copyNote) return;
    const timer = window.setTimeout(() => setCopyNote(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copyNote]);

  const copyPublicProfileLink = useCallback(async () => {
    if (!publicProfileUrl || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard?.writeText(publicProfileUrl);
      setCopyNote("Profile link copied");
    } catch {
      setCopyNote("Could not copy link");
    }
  }, [publicProfileUrl]);

  if (!isAuthenticated || (Boolean(token) && loading && !me)) {
    return (
      <section className="profile-section profile-section--loading">
        <div className="container text-center py-5">
          <p className="text-muted mb-0">Loading your profile…</p>
        </div>
      </section>
    );
  }

  if (!me) {
    return (
      <section className="profile-section profile-section--loading">
        <div className="container text-center py-5">
          <p className="text-muted mb-3">
            {error
              ? "We couldn’t load your profile. Please try again."
              : "Your session couldn’t load a profile. Sign in again to continue."}
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            {error ? (
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => void refetch()}
              >
                Retry
              </button>
            ) : null}
            <Link
              className="btn btn-ghost btn-sm"
              href={`/community/join?mode=signin&next=${encodeURIComponent("/profile")}`}
            >
              Sign in
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/community">
              Back to community
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const avatarSrc = memberImageSrc(communityJoin?.avatar_url);
  const coverSrc = resolveCanmaMediaUrl(communityJoin?.cover_url);
  const displayRole = communityJoin
    ? communityRoleLabel(communityJoin.role)
    : me.role === "admin"
      ? "Administrator"
      : "Canma member";
  const usernameHandle = formatUsernameHandle(
    communityJoin?.username || communityJoin?.slug,
  );
  const coverClass = communityHeroCoverClass(communityJoin?.role);

  return (
    <section className="profile-section">
      <div className="container profile-section__header" data-aos="fade-up">
        <p className="profile-section__eyebrow">Member dashboard</p>
        <h1>My profile</h1>
        <p className="profile-section__lede">
          Manage your personal information, community presence, and public
          showcase.
        </p>
      </div>

      <div className="container pb-5">
        <div className="profile-hero" data-aos="fade-up" data-aos-delay="50">
          <div className="profile-hero__stage">
            <div className={`profile-hero__cover ${coverClass}`}>
              {coverSrc ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverSrc} alt="" />
                  <div className="profile-hero__cover-shade" aria-hidden />
                </>
              ) : null}
            </div>
            <div className="profile-hero__avatar-row">
              <div className="profile-hero__avatar-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarSrc}
                  alt=""
                  width={112}
                  height={112}
                  className="profile-hero__avatar"
                />
              </div>
            </div>
          </div>
          <div className="profile-hero__inner">
            <div className="profile-hero__intro">
              <h2 className="profile-hero__name">{me.full_name}</h2>
              {usernameHandle ? (
                <p className="profile-hero__username">{usernameHandle}</p>
              ) : null}
              <p className="profile-hero__role">{displayRole}</p>
              <div className="profile-hero__badges">
                {me.is_verified ? (
                  <span className="profile-badge profile-badge--success">
                    <i className="bi bi-patch-check" aria-hidden />
                    Verified
                  </span>
                ) : (
                  <span className="profile-badge profile-badge--pending">
                    <i className="bi bi-shield-exclamation" aria-hidden />
                    Not verified — use SMS below
                  </span>
                )}
                {communityJoin ? (
                  <span className={communityStatusClass(communityJoin.status)}>
                    {communityStatusLabel(communityJoin.status)}
                  </span>
                ) : null}
                {me.role === "admin" ? (
                  <span className="profile-badge profile-badge--accent">
                    Admin
                  </span>
                ) : null}
                {communityJoin?.is_featured ? (
                  <span className="profile-badge profile-badge--featured">
                    <i className="bi bi-stars" aria-hidden />
                    Featured
                  </span>
                ) : null}
              </div>
            </div>

            {communityMemberSlug ? (
              <div className="profile-hero__cta">
                <Link
                  className="btn btn-accent"
                  href={communityMemberPath(communityMemberSlug)}
                >
                  <i className="bi bi-box-arrow-up-right" aria-hidden />
                  View public profile
                </Link>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    void copyPublicProfileLink();
                  }}
                >
                  Copy link
                </button>
                {copyNote ? (
                  <span className="profile-hero__copy-note" aria-live="polite">
                    {copyNote}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="row profile-layout g-4">
          <aside
            className="col-lg-4 profile-sidebar"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            <div className="profile-card">
              <div className="profile-card__head">
                <i className="bi bi-person-vcard" aria-hidden />
                <h3 className="profile-card__title">Account</h3>
              </div>
              <dl className="profile-fields">
                <ProfileField label="Full name" value={me.full_name} />
                <ProfileField label="Phone" value={me.phone} />
                <ProfileField
                  label="Member since"
                  value={formatDate(me.createdAt)}
                />
              </dl>
            </div>

            <ProfileVerifySmsSection
              phone={me.phone ?? ""}
              isVerified={Boolean(me.is_verified)}
            />

            <div className="profile-card">
              <div className="profile-card__head">
                <i className="bi bi-people" aria-hidden />
                <h3 className="profile-card__title">Community</h3>
              </div>
              {communityJoin ? (
                <dl className="profile-fields">
                  <ProfileField label="City" value={communityJoin.city} />
                  <ProfileField
                    label="Role"
                    value={communityRoleLabel(communityJoin.role)}
                  />
                  <ProfileField label="Portfolio">
                    {communityJoin.portfolio_url ? (
                      <a
                        href={communityJoin.portfolio_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {communityJoin.portfolio_url}
                      </a>
                    ) : (
                      "—"
                    )}
                  </ProfileField>
                  <ProfileField
                    label="Applied"
                    value={formatDate(communityJoin.createdAt)}
                  />
                  <ProfileField label="About">
                    {communityJoin.message?.trim()
                      ? communityJoin.message
                      : "—"}
                  </ProfileField>
                  <ProfileField label="Interests">
                    {communityJoin.interests.length > 0 ? (
                      <ul className="profile-interest-list">
                        {communityJoin.interests.map((interest) => (
                          <li key={interest}>
                            {interestLabels.get(interest) ?? interest}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "—"
                    )}
                  </ProfileField>
                </dl>
              ) : (
                <div className="profile-empty">
                  <p className="text-muted mb-3">
                    Join the network to appear on the community page and unlock
                    member features.
                  </p>
                  <Link
                    className="btn btn-accent btn-sm"
                    href="/community/join"
                  >
                    Join the community
                  </Link>
                </div>
              )}
            </div>

            <nav
              className="profile-card profile-quick-nav"
              aria-label="Quick links"
            >
              <div className="profile-card__head">
                <i className="bi bi-grid" aria-hidden />
                <h3 className="profile-card__title">Quick links</h3>
              </div>
              <ul className="profile-quick-nav__list">
                {QUICK_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="profile-quick-nav__link">
                      <i className={`bi ${link.icon}`} aria-hidden />
                      <span>{link.label}</span>
                      <i
                        className="bi bi-chevron-right profile-quick-nav__chevron"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
                {communityMemberSlug ? (
                  <li>
                    <Link
                      href={communityMemberPath(communityMemberSlug)}
                      className="profile-quick-nav__link"
                    >
                      <i className="bi bi-easel" aria-hidden />
                      <span>Public showcase</span>
                      <i
                        className="bi bi-chevron-right profile-quick-nav__chevron"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ) : null}
                <li>
                  <Link
                    href={`/discussion/u/${me.id}`}
                    className="profile-quick-nav__link"
                  >
                    <i className="bi bi-chat-square-text" aria-hidden />
                    <span>Discussion profile</span>
                    <i
                      className="bi bi-chevron-right profile-quick-nav__chevron"
                      aria-hidden
                    />
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>

          <div
            className="col-lg-8 profile-main"
            data-aos="fade-up"
            data-aos-delay="150"
          >
            <div className="profile-editor-stack">
              <ProfileIdentityEditor
                me={me}
                communityJoin={communityJoin ?? null}
              />
              <div className="form-panel">
                <ChangePasswordForm />
              </div>
              <ProfileEditorSection communityMemberSlug={communityMemberSlug} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
