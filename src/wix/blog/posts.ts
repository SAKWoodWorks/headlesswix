import { imgSrc } from "../media";
import { wixRequest } from "../request";
import { fetchAuthorsByIds } from "./authors";
import {
  CARD_FIELDSETS,
  DETAIL_FIELDSETS,
  RELATED_LIMIT,
  byIdsQuery,
  feedQuery,
  pickCurated,
  recentRelatedQuery,
  toDetail,
  toMetrics,
  toSummary,
  withAuthors,
  type FetchPostsOptions,
  type Raw,
} from "./posts-core";
import type { PostDetail, PostMetrics, PostPage, PostSummary } from "./types";

const POSTS_QUERY = "/blog/v3/posts/query";

async function withPageAuthors<T extends PostSummary>(items: T[]): Promise<T[]> {
  return withAuthors(items, await fetchAuthorsByIds(items.map((post) => post.authorId)));
}

/** A cursor-paged feed of published Wix Blog posts, newest first with pinned posts first. */
export async function fetchPosts({ limit = 20, cursor, categoryId, tagId }: FetchPostsOptions = {}): Promise<PostPage> {
  const response = await wixRequest<Raw>(POSTS_QUERY, {
    body: {
      fieldsets: CARD_FIELDSETS,
      query: feedQuery({ limit, cursor, categoryId, tagId }),
    },
  });
  const paging = response?.pagingMetadata ?? {};
  return {
    posts: await withPageAuthors(((response?.posts ?? []) as Raw[]).map((post) => toSummary(post, imgSrc))),
    nextCursor: paging.hasNext ? paging.cursors?.next ?? null : null,
  };
}

/** A published post by its Wix URL slug, including its rich body and SEO fields. */
export async function fetchPostBySlug(slug: string): Promise<PostDetail> {
  const response = await wixRequest<Raw>(`/blog/v3/posts/slugs/${encodeURIComponent(slug)}`, {
    method: "GET",
    query: { fieldsets: DETAIL_FIELDSETS },
  });
  const [detail] = await withPageAuthors([toDetail(response.post as Raw, imgSrc)]);
  return detail;
}

/** Cards for curated post ids, restored to the order selected by the Wix author. */
export async function fetchPostsByIds(ids: string[]): Promise<PostSummary[]> {
  if (!ids.length) return [];
  try {
    const response = await wixRequest<Raw>(POSTS_QUERY, {
      body: { fieldsets: CARD_FIELDSETS, query: byIdsQuery(ids) },
    });
    return withPageAuthors(((response?.posts ?? []) as Raw[]).map((post) => toSummary(post, imgSrc)));
  } catch {
    return [];
  }
}

/** Curated related posts first; otherwise recent posts from the same category. */
export async function fetchRelatedPosts(
  post: Pick<PostDetail, "id" | "categoryIds" | "relatedPostIds">,
  limit = RELATED_LIMIT,
): Promise<PostSummary[]> {
  try {
    if (post.relatedPostIds.length) {
      const curated = pickCurated(post.relatedPostIds, await fetchPostsByIds(post.relatedPostIds), post.id, limit);
      if (curated.length) return curated;
    }
    const response = await wixRequest<Raw>(POSTS_QUERY, {
      body: { fieldsets: CARD_FIELDSETS, query: recentRelatedQuery(post, limit) },
    });
    return withPageAuthors(((response?.posts ?? []) as Raw[]).map((item) => toSummary(item, imgSrc)));
  } catch {
    return [];
  }
}

export async function fetchPostMetrics(postId: string): Promise<PostMetrics | null> {
  try {
    const response = await wixRequest<Raw>(`/blog/v3/posts/${encodeURIComponent(postId)}/metrics`, { method: "GET" });
    return toMetrics(response?.metrics);
  } catch {
    return null;
  }
}
