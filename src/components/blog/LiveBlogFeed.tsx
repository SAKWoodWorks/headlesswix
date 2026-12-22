import { useEffect, useMemo, useState } from "react";
import { fetchPosts } from "../../wix/blog/posts";
import type { PostSummary } from "../../wix/blog/types";

const PAGE_SIZE = 18;

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" }).format(date);
}

function postHref(post: PostSummary): string {
  return `/blog/read/?slug=${encodeURIComponent(post.slug)}`;
}

export default function LiveBlogFeed() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setPosts(null);
    setCursor(null);
    setError("");
    fetchPosts({ limit: PAGE_SIZE })
      .then((page) => {
        if (cancelled) return;
        setPosts(page.posts);
        setCursor(page.nextCursor);
      })
      .catch((reason) => {
        console.error("Live Wix Blog feed failed to load", reason);
        if (cancelled) return;
        setPosts([]);
        setError("โหลดบทความจาก Wix ไม่สำเร็จ กรุณาลองอีกครั้ง");
      });
    return () => { cancelled = true; };
  }, [attempt]);

  const visiblePosts = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("th");
    if (!needle) return posts ?? [];
    return (posts ?? []).filter((post) => `${post.title} ${post.excerpt}`.toLocaleLowerCase("th").includes(needle));
  }, [posts, search]);

  async function loadMore() {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setError("");
    try {
      const page = await fetchPosts({ limit: PAGE_SIZE, cursor });
      setPosts((current) => [...(current ?? []), ...page.posts]);
      setCursor(page.nextCursor);
    } catch (reason) {
      console.error("More Wix Blog posts failed to load", reason);
      setError("โหลดบทความเพิ่มเติมไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <>
      <div className="blog-toolbar">
        <label htmlFor="blog-search">ค้นหาบทความ</label>
        <div className="blog-search"><span aria-hidden="true">⌕</span><input id="blog-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาหัวข้อหรือคำที่สนใจ" autoComplete="off" /></div>
        <span id="blog-count" aria-live="polite">{posts === null ? "กำลังโหลด…" : `${visiblePosts.length} บทความ`}</span>
      </div>

      {posts === null ? (
        <p className="blog-live-status" role="status">กำลังโหลดบทความล่าสุดจาก Wix…</p>
      ) : error && posts.length === 0 ? (
        <div className="blog-live-error" role="alert"><p>{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>ลองอีกครั้ง</button></div>
      ) : visiblePosts.length === 0 ? (
        <div className="blog-empty">{search ? "ไม่พบบทความที่ตรงกับคำค้น ลองค้นหาด้วยคำอื่น" : "ยังไม่มีบทความที่เผยแพร่"}</div>
      ) : (
        <div className="blog-grid" id="blog-grid">
          {visiblePosts.map((post, index) => (
            <article className="blog-card" key={post.id}>
              <a href={postHref(post)} className="blog-card-image" tabIndex={-1} aria-hidden="true">
                {post.coverUrl ? <img src={post.coverUrl} alt={post.coverAlt} translate="no" loading={index < 6 ? "eager" : "lazy"} /> : <span>SAK<br />WOODWORKS</span>}
              </a>
              <div className="blog-card-body">
                <div className="blog-card-meta"><time dateTime={post.dateISO}>{formatDate(post.dateISO)}</time><span>{post.minutesToRead > 0 ? `${post.minutesToRead} นาที` : "JOURNAL"}</span></div>
                <h3><a href={postHref(post)}><span translate="no">{post.title}</span></a></h3>
                <p translate="no">{post.excerpt}</p>
                <a className="blog-read" href={postHref(post)}>อ่านบทความ <span>↗</span></a>
              </div>
            </article>
          ))}
        </div>
      )}

      {error && posts !== null && posts.length > 0 && <p className="blog-live-error" role="alert">{error}</p>}
      {cursor && <div className="blog-more"><button type="button" id="blog-more" onClick={() => void loadMore()} disabled={loadingMore}>{loadingMore ? "กำลังโหลด…" : "แสดงบทความเพิ่มเติม"} <span>↓</span></button></div>}
    </>
  );
}
