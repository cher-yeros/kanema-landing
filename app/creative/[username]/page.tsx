import { redirect } from "next/navigation";

import {
  fetchCommunityMember,
  fetchCommunityMemberBySlug,
} from "@/lib/public-graphql";
import { communityMemberPath, isUuid } from "@/lib/site-url";
import { normalizeUsername } from "@/lib/username";

export const dynamic = "force-dynamic";

/** Alias /creative/{username} → canonical /community/{username}. */
export default async function CreativeProfileAliasRedirect({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const member = isUuid(username)
    ? await fetchCommunityMember(username).catch(() => null)
    : await fetchCommunityMemberBySlug(normalizeUsername(username)).catch(
        () => null,
      );

  if (member?.username || member?.slug) {
    redirect(communityMemberPath(member.username || member.slug));
  }

  redirect(communityMemberPath(normalizeUsername(username) || username));
}
