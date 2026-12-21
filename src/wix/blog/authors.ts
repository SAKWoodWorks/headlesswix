import { imgSrc } from "../media";
import { wixRequest } from "../request";
import { authorsQuery, indexAuthors, toAuthor, uniqueIds } from "./authors-core";
import type { Raw } from "./posts-core";
import type { BlogAuthor } from "./types";

/** A byline is optional decoration, so a denied member-profile read leaves it blank. */
export async function fetchAuthorsByIds(ids: readonly (string | null | undefined)[]): Promise<Record<string, BlogAuthor>> {
  const unique = uniqueIds(ids);
  if (!unique.length) return {};

  try {
    const response = await wixRequest<Raw>("/members/v1/members/query", {
      body: authorsQuery(unique),
    });
    return indexAuthors(((response?.members ?? []) as Raw[]).map((member) => toAuthor(member, imgSrc)));
  } catch {
    return {};
  }
}
