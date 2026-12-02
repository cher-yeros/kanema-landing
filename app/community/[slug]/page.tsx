import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import {
  LandingProvidersClient,
  SiteFooter,
  SiteHeader,
} from "@/components/landing";
import { ScrollTop } from "@/components/landing/ScrollTop";
import { CommunityMemberProfileClient } from "@/components/community/CommunityMemberProfileClient";
import { communityRoleLabel } from "@/lib/community-member-labels";
import { memberImageSrc } from "@/lib/member-image";
import {
  fetchCommunityMember,
  fetchCommunityMemberBySlug,
  fetchPublicUserProfile,
  fetchUserPortfolioProjects,
  type PublicCommunityMember,
} from "@/lib/public-graphql";
import {
  absoluteMediaUrl,
  absoluteSiteUrl,
  communityMemberPath,
  isUuid,
} from "@/lib/site-url";
import { formatUsernameHandle, normalizeUsername } from "@/lib/username";

import "../community-member.css";

export const dynamic = "force-dynamic";

async function resolveCommunityMember(
  usernameOrId: string,
): Promise<PublicCommunityMember | null> {
  if (isUuid(usernameOrId)) {
    return fetchCommunityMember(usernameOrId).catch(() => null);
  }
  return fetchCommunityMemberBySlug(normalizeUsername(usernameOrId)).catch(
    () => null,
  );
}

function memberDescription(member: PublicCommunityMember): string {
  const handle = formatUsernameHandle(member.username || member.slug);
  const trimmedMessage = member.message?.trim();
  if (trimmedMessage) {
    return handle ? `${handle} · ${trimmedMessage}` : trimmedMessage;
  }

  const role = communityRoleLabel(member.role);
  const location = member.city?.trim();
  const base = location
    ? `${member.full_name} — ${role} in ${location} on Canma.`
    : `${member.full_name} — ${role} on Canma.`;
  return handle ? `${handle} · ${base}` : base;
}

function memberOgImage(member: PublicCommunityMember): string {
  const cover = member.cover_url?.trim();
  if (cover) return absoluteMediaUrl(cover);
  return absoluteMediaUrl(memberImageSrc(member.avatar_url));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await resolveCommunityMember(slug);
  if (!member) {
    return { title: "Creative not found — Canma" };
  }

  const canonicalUsername = member.username || member.slug;
  const handle = formatUsernameHandle(canonicalUsername);
  const title = handle
    ? `${member.full_name} (${handle}) — Canma`
    : `${member.full_name} — Canma`;
  const description = memberDescription(member);
  const ogImage = memberOgImage(member);
  const profileUrl = absoluteSiteUrl(communityMemberPath(canonicalUsername));

  return {
    title,
    description,
    alternates: { canonical: profileUrl },
    openGraph: {
      title,
      description,
      url: profileUrl,
      type: "profile",
      images: [
        {
          url: ogImage,
          alt: `${member.full_name} profile`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CommunityMemberPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await resolveCommunityMember(slug);
  if (!member) notFound();

  const canonicalUsername = member.username || member.slug;
  const requested = normalizeUsername(slug);
  if (
    canonicalUsername &&
    (isUuid(slug) || requested !== normalizeUsername(canonicalUsername))
  ) {
    redirect(communityMemberPath(canonicalUsername));
  }

  const projects = member.user_id
    ? await fetchUserPortfolioProjects(member.user_id).catch(() => [])
    : [];

  const forumProfile = member.user_id
    ? await fetchPublicUserProfile(member.user_id).catch(() => null)
    : null;

  return (
    <>
      <LandingProvidersClient />
      <SiteHeader />
      <main className="main community-member-page">
        <CommunityMemberProfileClient
          member={member}
          projects={projects}
          forumProfile={forumProfile}
        />
      </main>
      <SiteFooter />
      <ScrollTop />
    </>
  );
}
