"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { FORUM_SEARCH_QUERY, TRENDING_FEED_QUERY } from "@/lib/forum-graphql";
import { FORUM_FEED_SORTS, parseForumFeedSort } from "@/lib/forum-board";
import { ThreadList } from "@/components/forum/ThreadCard";
import { ForumPageShell } from "@/components/forum/ForumPageShell";

export function ForumSearchClient({
  initialQuery = "",
  initialSort = "",
}: {
  initialQuery?: string;
  initialSort?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery.trim());
  const [sort, setSort] = useState(
    parseForumFeedSort(initialSort || "trending"),
  );

  const browsing = !submitted;
  const searchSort = useMemo(() => {
    if (sort === "trending" || sort === "discussed" || sort === "featured") {
      return "relevance";
    }
    return sort;
  }, [sort]);

  const { data: searchData, loading: searchLoading } = useQuery(
    FORUM_SEARCH_QUERY,
    {
      variables: { query: submitted, sort: searchSort, limit: 30 },
      skip: browsing,
    },
  );

  const { data: feedData, loading: feedLoading } = useQuery(
    TRENDING_FEED_QUERY,
    {
      variables: { sort, limit: 50 },
      skip: !browsing,
    },
  );

  const result = searchData as {
    forumSearch?: {
      threads: Parameters<typeof ThreadList>[0]["threads"];
      wiki_articles: Array<{ id: string; slug: string; title: string }>;
      threads_total: number;
      wiki_total: number;
    };
  };

  const feedThreads = (
    feedData as {
      trendingFeed?: Parameters<typeof ThreadList>[0]["threads"];
    }
  )?.trendingFeed;

  function search(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(query.trim());
  }

  const loading = browsing ? feedLoading : searchLoading;

  return (
    <ForumPageShell
      title="Search discussions"
      description="Find threads and wiki articles, or browse the live feed by sort."
      backHref="/discussion"
      backLabel="Back to discussion"
    >
      <div className="form-panel form-panel--compact mb-4">
        <form className="php-email-form" onSubmit={search}>
          <div className="row g-3 align-items-end">
            <div className="col-md-7">
              <label htmlFor="forum-search-query" className="form-label">
                Search
              </label>
              <input
                id="forum-search-query"
                className="form-control"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search threads, tags, gear, software…"
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="forum-search-sort" className="form-label">
                Sort by
              </label>
              <select
                id="forum-search-sort"
                className="form-select"
                value={sort}
                onChange={(e) => setSort(parseForumFeedSort(e.target.value))}
              >
                {FORUM_FEED_SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-accent w-100">
                <i className="bi bi-search" />
                Search
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading ? <p className="text-muted">Loading…</p> : null}

      {browsing && !loading ? (
        <>
          <p className="small text-muted mb-3">
            Browsing feed · enter a search term for full-text results
          </p>
          <ThreadList threads={feedThreads ?? []} />
        </>
      ) : null}

      {!browsing && result?.forumSearch ? (
        <>
          <p className="small text-muted mb-3">
            {result.forumSearch.threads_total} threads ·{" "}
            {result.forumSearch.wiki_total} wiki articles
            {" · "}
            <button
              type="button"
              className="btn btn-link btn-sm p-0 align-baseline"
              onClick={() => {
                setQuery("");
                setSubmitted("");
              }}
            >
              Clear search
            </button>
          </p>
          {result.forumSearch.wiki_articles.length > 0 ? (
            <div className="mb-4">
              <h2 className="h6">Wiki articles</h2>
              <ul className="list-unstyled">
                {result.forumSearch.wiki_articles.map((a) => (
                  <li key={a.id} className="mb-2">
                    <Link href={`/discussion/wiki/${a.slug}`}>{a.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <ThreadList threads={result.forumSearch.threads} />
        </>
      ) : null}
    </ForumPageShell>
  );
}
