import Link from "next/link";
import {
  FORUM_FEED_SORTS,
  forumDiscussionHref,
  parseForumFeedSort,
} from "@/lib/forum-board";
import type {
  ForumCommunityPublic,
  ForumThreadPublic,
} from "@/lib/forum-public";
import { ThreadList } from "@/components/forum/ThreadCard";

type ForumHomeBoardProps = {
  communities: ForumCommunityPublic[];
  threads: ForumThreadPublic[];
  sort: string;
  space: string | null;
};

export function ForumHomeBoard({
  communities,
  threads,
  sort,
  space,
}: ForumHomeBoardProps) {
  const activeSort = parseForumFeedSort(sort);
  const activeSpace = space?.trim() || null;
  const filtered =
    activeSpace == null
      ? threads
      : threads.filter((t) => t.community.slug === activeSpace);

  const sortLabel =
    FORUM_FEED_SORTS.find((s) => s.value === activeSort)?.label ?? "Trending";

  return (
    <>
      <section id="discussion-feed" className="services section">
        <div className="container" data-aos="fade-up" data-aos-delay="100">
          <form
            className="form-panel form-panel--compact mb-4"
            action="/discussion/search"
            method="get"
            role="search"
          >
            <div className="row g-3 align-items-end">
              <div className="col-md-9">
                <label htmlFor="forum-home-search" className="form-label">
                  Search discussions
                </label>
                <input
                  id="forum-home-search"
                  name="q"
                  className="form-control"
                  placeholder="Search title, tags, spaces, people…"
                />
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-accent w-100">
                  <i className="bi bi-search" />
                  Search
                </button>
              </div>
            </div>
          </form>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <Link
              href={forumDiscussionHref({ sort: activeSort })}
              className={`btn btn-sm ${activeSpace == null ? "btn-accent" : "btn-ghost"}`}
            >
              All spaces
            </Link>
            {communities.map((c) => {
              const selected = activeSpace === c.slug;
              return (
                <Link
                  key={c.id}
                  href={forumDiscussionHref({
                    sort: activeSort,
                    space: selected ? null : c.slug,
                  })}
                  className={`btn btn-sm ${selected ? "btn-accent" : "btn-ghost"}`}
                >
                  {c.icon_url ? (
                    <span className="me-1">{c.icon_url}</span>
                  ) : null}
                  {c.name}
                </Link>
              );
            })}
          </div>

          <div className="row g-4">
            <div className="col-lg-8">
              <div className="d-flex justify-content-between align-items-center mb-3 gap-2 flex-wrap">
                <h2 className="h4 mb-0">{sortLabel}</h2>
                <span className="small text-muted">
                  {filtered.length} post{filtered.length === 1 ? "" : "s"}
                  {activeSpace ? " in this space" : ""}
                </span>
              </div>
              <ThreadList threads={filtered} />
            </div>
            <div className="col-lg-4">
              <h2 className="h5 mb-3">Sort feed</h2>
              <div className="d-flex flex-column gap-2 mb-4">
                {FORUM_FEED_SORTS.map((f) => (
                  <Link
                    key={f.value}
                    href={forumDiscussionHref({
                      sort: f.value,
                      space: activeSpace,
                    })}
                    className={`offering-block p-2 px-3 text-decoration-none small forum-feed-link${
                      activeSort === f.value ? " is-active" : ""
                    }`}
                    aria-current={activeSort === f.value ? "page" : undefined}
                  >
                    {f.label}
                  </Link>
                ))}
              </div>
              <p className="small text-muted mb-0">
                Sort uses the live feed ranking. Text search opens the full
                discussion search.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="discussion-communities" className="section light-background">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap">
            <h2 className="h4 mb-0">Spaces</h2>
            <Link href="/discussion/search" className="small">
              Advanced search
            </Link>
          </div>
          <div className="row g-3">
            {communities.map((c) => (
              <div key={c.id} className="col-md-6 col-lg-4">
                <Link
                  href={`/discussion/c/${c.slug}`}
                  className="offering-block p-3 text-decoration-none d-block h-100 forum-community-card"
                >
                  <div className="d-flex align-items-start gap-3">
                    <span className="fs-2" aria-hidden>
                      {c.icon_url ?? "💬"}
                    </span>
                    <div>
                      <h3 className="h6 mb-1">{c.name}</h3>
                      <p className="small text-muted mb-2 line-clamp-2">
                        {c.description ?? "Browse the feed — join for alerts"}
                      </p>
                      <span className="small text-muted">
                        {c.member_count.toLocaleString()} members · public
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
