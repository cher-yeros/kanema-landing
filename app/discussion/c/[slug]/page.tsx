import Link from "next/link";
import { notFound } from "next/navigation";
import { FORUM_FEED_SORTS, parseForumFeedSort } from "@/lib/forum-board";
import { fetchForumCommunity, fetchForumThreads } from "@/lib/forum-public";
import { JoinForumCommunityButton } from "@/components/forum/JoinForumCommunityButton";
import { ThreadList } from "@/components/forum/ThreadCard";
import { ForumPageShell } from "@/components/forum/ForumPageShell";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
};

export default async function CommunityPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const sort = parseForumFeedSort(sp.sort);
  let community: Awaited<ReturnType<typeof fetchForumCommunity>> = null;
  let threads = {
    threads: [] as Awaited<ReturnType<typeof fetchForumThreads>>["threads"],
    total: 0,
  };

  try {
    community = await fetchForumCommunity(slug);
    if (community) {
      threads = await fetchForumThreads({
        community_slug: slug,
        sort,
        limit: 40,
      });
    }
  } catch {
    /* ignore */
  }

  if (!community) notFound();

  return (
    <ForumPageShell
      backHref="/discussion#discussion-communities"
      backLabel="All spaces"
    >
      <div className="offering-block p-4 mb-4">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <div className="d-flex align-items-start gap-3 flex-grow-1 min-w-0">
            <span className="fs-1">{community.icon_url ?? "💬"}</span>
            <div className="flex-grow-1 min-w-0">
              <h1 className="h3 mb-1">{community.name}</h1>
              <p className="text-muted mb-2">{community.description}</p>
              <span className="small text-muted d-block">
                {community.member_count.toLocaleString()} members · public feed
              </span>
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-start">
            <JoinForumCommunityButton
              communityId={community.id}
              slug={slug}
              initialMemberCount={community.member_count}
            />
            <Link
              href={`/discussion/c/${slug}/new`}
              className="btn btn-accent flex-shrink-0"
            >
              <i className="bi bi-plus-circle" />
              New thread
            </Link>
          </div>
        </div>
        <p className="small text-muted mb-0 mt-3">
          Everyone can read this topic as a feed. Join to get notified when
          people post here.
        </p>
        {community.rules_md ? (
          <details className="mt-3">
            <summary className="small fw-semibold">Community rules</summary>
            <p className="small text-muted mb-0 mt-2">{community.rules_md}</p>
          </details>
        ) : null}
      </div>

      {community.categories.length > 0 ? (
        <div className="d-flex flex-wrap gap-2 mb-4">
          {community.categories.map((cat) => (
            <span key={cat.id} className="badge forum-tag-badge">
              {cat.name}
            </span>
          ))}
        </div>
      ) : null}

      <div className="d-flex flex-wrap gap-2 mb-3">
        {FORUM_FEED_SORTS.filter((s) =>
          ["trending", "newest", "popular", "unanswered"].includes(s.value),
        ).map((s) => (
          <Link
            key={s.value}
            href={
              s.value === "trending"
                ? `/discussion/c/${slug}`
                : `/discussion/c/${slug}?sort=${s.value}`
            }
            className={`btn btn-sm ${sort === s.value ? "btn-accent" : "btn-ghost"}`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <ThreadList threads={threads.threads} />
    </ForumPageShell>
  );
}
