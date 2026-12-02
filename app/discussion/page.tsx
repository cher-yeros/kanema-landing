import { ForumHomeBoard } from "@/components/forum/ForumHomeBoard";
import { parseForumFeedSort } from "@/lib/forum-board";
import { fetchForumCommunities, fetchTrendingFeed } from "@/lib/forum-public";

type Props = {
  searchParams: Promise<{ sort?: string; space?: string }>;
};

export default async function ForumHomePage({ searchParams }: Props) {
  const sp = await searchParams;
  const sort = parseForumFeedSort(sp.sort);
  const space = sp.space?.trim() || null;

  let communities: Awaited<ReturnType<typeof fetchForumCommunities>> = [];
  let threads: Awaited<ReturnType<typeof fetchTrendingFeed>> = [];
  try {
    [communities, threads] = await Promise.all([
      fetchForumCommunities(),
      fetchTrendingFeed(sort, 50),
    ]);
  } catch {
    /* backend may be offline */
  }

  // Unanswered on trendingFeed is order-only; narrow locally for the board UX.
  const feed =
    sort === "unanswered"
      ? threads.filter((t) => (t.reply_count ?? 0) === 0)
      : threads;

  return (
    <ForumHomeBoard
      communities={communities}
      threads={feed}
      sort={sort}
      space={space}
    />
  );
}
