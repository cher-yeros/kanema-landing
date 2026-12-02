"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  FORUM_COMMUNITY_QUERY,
  JOIN_COMMUNITY_MUTATION,
  LEAVE_COMMUNITY_MUTATION,
} from "@/lib/forum-graphql";
import { ME_QUERY } from "@/lib/auth-graphql";
import type { MeQuery } from "@/types/auth-apollo";
import { selectAuthToken } from "@/lib/store/auth-selectors";
import { useAppSelector } from "@/lib/store/hooks";
import { useForumToast } from "@/components/forum/ForumToast";

type JoinForumCommunityButtonProps = {
  communityId: string;
  slug: string;
  initialMemberCount: number;
  initialIsMember?: boolean;
  showHint?: boolean;
};

export function JoinForumCommunityButton({
  communityId,
  slug,
  initialMemberCount,
  initialIsMember = false,
  showHint = true,
}: JoinForumCommunityButtonProps) {
  const token = useAppSelector(selectAuthToken);
  const { showApolloError, showSuccess } = useForumToast();
  const [memberCount, setMemberCount] = useState(initialMemberCount);
  const [isMember, setIsMember] = useState(initialIsMember);

  const { data: meData } = useQuery<MeQuery>(ME_QUERY, {
    skip: !token,
    fetchPolicy: "cache-first",
  });

  const { data: communityData } = useQuery(FORUM_COMMUNITY_QUERY, {
    variables: { slug },
    skip: !token,
    fetchPolicy: "cache-and-network",
  });

  const community = (
    communityData as {
      forumCommunity?: {
        member_count?: number;
        viewer_is_member?: boolean;
      } | null;
    }
  )?.forumCommunity;

  const joined = community?.viewer_is_member ?? isMember;
  const count = community?.member_count ?? memberCount;

  const [join, { loading: joining }] = useMutation(JOIN_COMMUNITY_MUTATION);
  const [leave, { loading: leaving }] = useMutation(LEAVE_COMMUNITY_MUTATION);
  const busy = joining || leaving;

  if (!token || !meData?.me) {
    return (
      <div className="d-flex flex-column align-items-stretch align-items-sm-end gap-1">
        <Link
          href={`/community/join?mode=signin&next=${encodeURIComponent(`/discussion/c/${slug}`)}`}
          className="btn btn-ghost flex-shrink-0"
        >
          <i className="bi bi-bell" />
          Join for alerts
        </Link>
        {showHint ? (
          <span className="small text-muted">
            Anyone can browse. Join to get notified about new posts.
          </span>
        ) : null}
      </div>
    );
  }

  async function toggle() {
    try {
      if (joined) {
        await leave({ variables: { community_id: communityId } });
        setIsMember(false);
        setMemberCount((c) => Math.max(0, c - 1));
        showSuccess("Left this topic. You won’t get new post alerts.");
      } else {
        const { data } = await join({
          variables: { community_id: communityId },
        });
        const next = (
          data as {
            joinForumCommunity?: {
              member_count: number;
              viewer_is_member: boolean;
            };
          }
        )?.joinForumCommunity;
        if (next) {
          setIsMember(Boolean(next.viewer_is_member));
          setMemberCount(next.member_count);
        } else {
          setIsMember(true);
          setMemberCount((c) => c + 1);
        }
        showSuccess("Joined. You’ll get alerts for new posts here.");
      }
    } catch (e) {
      showApolloError(
        e,
        joined ? "Could not leave topic." : "Could not join topic.",
      );
    }
  }

  return (
    <div className="d-flex flex-column align-items-stretch align-items-sm-end gap-1">
      <button
        type="button"
        className={`btn flex-shrink-0 ${joined ? "btn-ghost" : "btn-accent"}`}
        disabled={busy}
        onClick={() => void toggle()}
        aria-pressed={joined}
      >
        <i className={`bi ${joined ? "bi-bell-fill" : "bi-bell"}`} />
        {busy
          ? "Saving…"
          : joined
            ? `Alerts on · ${count.toLocaleString()}`
            : "Join for alerts"}
      </button>
      {showHint ? (
        <span className="small text-muted">
          {joined
            ? "Feed stays public. Leave anytime to mute topic alerts."
            : "Browse freely. Join only if you want notifications."}
        </span>
      ) : null}
    </div>
  );
}
