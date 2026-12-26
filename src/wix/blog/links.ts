import { postPath } from "./posts-core";

export function blogPostHref(slug: string, staticSlugs: readonly string[]): string {
  return staticSlugs.includes(slug) ? postPath(slug) + "/" : `/blog/read/?slug=${encodeURIComponent(slug)}`;
}
