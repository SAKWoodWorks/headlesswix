import { useEffect, useState } from "react";
import { fetchPostBySlug, fetchRelatedPosts } from "../../wix/blog/posts";
import { isNotFound } from "../../wix/blog/posts-core";
import type { PostDetail, PostSummary } from "../../wix/blog/types";

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Bangkok" }).format(date);
}

function postHref(post: PostSummary): string {
  return `/blog/read/?slug=${encodeURIComponent(post.slug)}`;
}

export default function LiveBlogPost({ initialSlug = "" }: { initialSlug?: string }) {
  const [slug, setSlug] = useState(initialSlug);
  const [post, setPost] = useState<PostDetail | null>(null);
  const [related, setRelated] = useState<PostSummary[]>([]);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!initialSlug) setSlug(new URLSearchParams(window.location.search).get("slug")?.trim() ?? "");
  }, [initialSlug]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setPost(null);
    setRelated([]);
    setError("");
    setNotFound(false);
    fetchPostBySlug(slug)
      .then((nextPost) => {
        if (cancelled) return;
        setPost(nextPost);
        document.title = `${nextPost.seoTitle || nextPost.title} | SAK WoodWorks`;
        const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (description) description.content = nextPost.seoDescription || nextPost.excerpt;
        return fetchRelatedPosts(nextPost).then((items) => { if (!cancelled) setRelated(items); });
      })
      .catch((reason) => {
        console.error("Live Wix Blog post failed to load", reason);
        if (cancelled) return;
        setNotFound(isNotFound(reason));
        setError("โหลดบทความจาก Wix ไม่สำเร็จ กรุณาลองอีกครั้ง");
      });
    return () => { cancelled = true; };
  }, [slug, attempt]);

  if (!slug) return <main className="article"><div className="article-narrow blog-live-error" role="alert">ไม่พบลิงก์บทความ กรุณากลับไปที่<a href="/blog/">หน้าบทความ</a></div></main>;
  if (!post) {
    return <main className="article"><div className="article-narrow blog-live-status" role={error ? "alert" : "status"}>
      {notFound ? "ไม่พบบทความนี้หรือบทความยังไม่ได้เผยแพร่" : error || "กำลังโหลดบทความล่าสุดจาก Wix…"}
      {error && !notFound && <button type="button" onClick={() => setAttempt((value) => value + 1)}>ลองอีกครั้ง</button>}
      <p><a href="/blog/">← กลับไปบทความทั้งหมด</a></p>
    </div></main>;
  }

  return (
    <>
      <main>
        <article id="article" className="article">
          <div className="article-head"><div className="article-narrow">
            <p className="article-breadcrumb"><a href="/">หน้าหลัก</a> / <a href="/blog/">บทความ</a></p>
            <p className="blog-kicker">SAK WOODWORKS JOURNAL</p>
            <h1 translate="no">{post.title}</h1>
            <div className="article-meta"><time dateTime={post.dateISO}>{formatDate(post.dateISO)}</time>{post.minutesToRead > 0 && <span>อ่าน {post.minutesToRead} นาที</span>}</div>
          </div></div>
          {post.coverUrl && <div className="article-cover"><img src={post.coverUrl} alt={post.coverAlt || post.title} translate="no" width="1200" height="675" fetchPriority="high" /></div>}
          <div className="article-narrow article-content">
            {post.bodyHtml ? <div translate="no" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} /> : post.paragraphs.map((paragraph, index) => <p translate="no" key={index}>{paragraph}</p>)}
            <aside className="article-note">บทความนี้มาจาก Wix Blog ข้อมูลและราคาที่กล่าวถึงอาจเปลี่ยนแปลงได้</aside>
            <a className="article-back" href="/blog/">← กลับไปบทความทั้งหมด</a>
          </div>
        </article>
        {related.length > 0 && <section className="blog-section related"><div className="blog-wrap">
          <p className="blog-kicker">KEEP READING</p><h2>อ่านเรื่องอื่นต่อ<span>.</span></h2>
          <div className="blog-grid">{related.map((item) => <article className="blog-card" key={item.id}>
            <a href={postHref(item)} className="blog-card-image" tabIndex={-1} aria-hidden="true">{item.coverUrl ? <img src={item.coverUrl} alt={item.coverAlt} translate="no" loading="lazy" /> : <span>SAK<br />WOODWORKS</span>}</a>
            <div className="blog-card-body"><h3><a href={postHref(item)}><span translate="no">{item.title}</span></a></h3><a className="blog-read" href={postHref(item)}>อ่านบทความ <span>↗</span></a></div>
          </article>)}</div>
        </div></section>}
      </main>
    </>
  );
}
