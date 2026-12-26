import snapshot from "./blog.json";
import { toSummary } from "../wix/blog/posts-core";
import { imgSrc } from "../wix/media";
import { escapeHtml, richContentToHtml } from "../wix/rich-content";

type SnapshotPost = (typeof snapshot.posts)[number];
type Block = SnapshotPost["blocks"][number];

export const blogPosts = snapshot.posts;
export const blogCategories = snapshot.categories;
export const staticBlogSlugs = blogPosts.map(({ slug }) => slug).filter(Boolean);
export const BLOG_PAGE_SIZE = 18;

export function blogCards(categoryId?: string) {
  return blogPosts
    .filter((post) => post.slug && (!categoryId || post.categoryIds?.includes(categoryId)))
    .sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true))
    .slice(0, BLOG_PAGE_SIZE)
    .map(blogCard);
}

export function blogCard(post: SnapshotPost) {
  return {
    ...toSummary({ ...post, firstPublishedDate: post.date, minutesToRead: post.minutes }, imgSrc),
    coverUrl: post.cover,
    coverAlt: post.cover ? post.title : "",
  };
}

function blockHtml(block: Block): string {
  if (block.type === "IMAGE") {
    const source = imgSrc(block.image, 1200, 800);
    if (!/^https?:\/\//i.test(source)) return "";
    const anchor = block.image?.id ? ` id="photo-${escapeHtml(block.image.id)}"` : "";
    return `<figure${anchor}><img src="${escapeHtml(source)}" alt="${escapeHtml(block.alt ?? "")}" loading="lazy" decoding="async"></figure>`;
  }
  if (block.type === "VIDEO") {
    const url = block.video?.url;
    if (!url || !/^https?:\/\//i.test(url)) return "";
    return `<p><a class="article-video" href="${escapeHtml(url)}" rel="noopener noreferrer" target="_blank">ดูวิดีโอ</a></p>`;
  }
  if (!block.text.trim()) return "";
  const text = escapeHtml(block.text).replace(/\r?\n/g, "<br>");
  if (block.type === "HEADING") {
    const level = Math.max(2, Math.min(6, Math.trunc(block.level ?? 2)));
    return `<h${level}>${text}</h${level}>`;
  }
  if (block.type === "BLOCKQUOTE") return `<blockquote>${text}</blockquote>`;
  if (block.type === "CODE_BLOCK") return `<pre><code>${escapeHtml(block.text)}</code></pre>`;
  return `<p>${text}</p>`;
}

export function blogArticleHtml(post: SnapshotPost): string {
  if ("richContent" in post) return richContentToHtml(post.richContent, imgSrc);
  return post.blocks.map(blockHtml).join("");
}
