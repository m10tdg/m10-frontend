import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import type { BlogPost, BlogPostSummary } from "@/entities/blog";
import { getPublishedBlog, listPublishedBlogs } from "@/features/blog/api";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { blogTranslations } from "@/shared/config/translations/blog";
import { useLangStore } from "@/shared/stores/langStore";
import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { cssVars } from "@/shared/lib/motion";
import { PageHero } from "@/shared/ui/MarketingBlocks";

function formatDate(value: string, lang: string) {
  const locale = lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US";
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(value));
}

/** Thin scroll-linked bar under the navbar showing how far through the article you are. */
function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const progress = max > 0 ? Math.min(1, el.scrollTop / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div aria-hidden className="fixed inset-x-0 top-16 z-40 h-0.5">
      <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
    </div>
  );
}

export function BlogPage() {
  const { lang } = useLangStore();
  const tx = blogTranslations[lang];
  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    listPublishedBlogs()
      .then((items) => {
        if (active) setPosts(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main className="min-h-[60vh]">
        <PageHero eyebrow="M10 Blog" title={tx.title} subtitle={tx.subtitle} />

        <div className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {failed ? (
              <p
                role="alert"
                className="rounded-xl border border-[color-mix(in_oklab,var(--signal-fail)_30%,transparent)] bg-[color-mix(in_oklab,var(--signal-fail)_8%,transparent)] p-4 text-sm text-fail"
              >
                {blogTranslations[lang].owner.requestFailed}
              </p>
            ) : loading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="panel animate-pulse p-7">
                    <div className="h-3 w-28 rounded bg-surface-3" />
                    <div className="mt-6 h-5 w-4/5 rounded bg-surface-3" />
                    <div className="mt-3 h-5 w-3/5 rounded bg-surface-3" />
                    <div className="mt-6 space-y-2">
                      <div className="h-3 rounded bg-surface-2" />
                      <div className="h-3 rounded bg-surface-2" />
                      <div className="h-3 w-2/3 rounded bg-surface-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong px-6 py-20 text-center" data-reveal>
                <BookOpen className="mx-auto h-9 w-9 text-ink-4" strokeWidth={1.5} />
                <p className="mt-4 text-[15px] text-ink-3">{tx.empty}</p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post, i) => (
                  <article
                    key={post.id}
                    data-reveal
                    style={cssVars({ "--d": i % 3 })}
                    className="panel panel-hover spot group relative flex flex-col p-7"
                  >
                    <div className="flex items-center justify-between">
                      <time dateTime={post.published_at} className="font-mono text-[12px] text-ink-4">
                        {formatDate(post.published_at, lang)}
                      </time>
                      <span className="num text-xs text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h2 className="mt-6 font-display text-[1.4rem] font-semibold leading-[1.25] tracking-[-0.02em] text-ink-1">
                      {post.title}
                    </h2>
                    <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-wrap text-[14.5px] leading-[1.7] text-ink-3">
                      {post.excerpt}
                    </p>
                    <Link
                      to={`/blog/${encodeURIComponent(post.slug)}`}
                      className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-medium text-accent-ink after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
                    >
                      {tx.readMore}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <FooterWidget />
    </div>
  );
}

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const { lang } = useLangStore();
  const tx = blogTranslations[lang];
  const [result, setResult] = useState<{
    slug: string;
    post: BlogPost | null;
    notFound: boolean;
    failed: boolean;
  } | null>(null);
  const loading = result?.slug !== slug;
  const post = result?.slug === slug ? result.post : null;
  const notFound = result?.slug === slug && result.notFound;
  const failed = result?.slug === slug && result.failed;

  useEffect(() => {
    let active = true;
    getPublishedBlog(slug)
      .then((item) => {
        if (active) setResult({ slug, post: item, notFound: false, failed: false });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setResult({
          slug,
          post: null,
          notFound: getApiErrorStatus(error) === 404,
          failed: getApiErrorStatus(error) !== 404,
        });
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const readingMinutes = post
    ? Math.max(1, Math.ceil(post.content.trim().split(/\s+/).length / 200))
    : 0;

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      {post && <ReadingProgress />}
      <main className="min-h-[60vh] px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <Link
            to="/blog"
            className="group mb-12 inline-flex items-center gap-2 text-sm text-ink-3 transition-colors hover:text-ink-1"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            {tx.back}
          </Link>
          {loading ? (
            <div role="status" className="animate-pulse space-y-4">
              <span className="sr-only">{tx.title}...</span>
              <div className="h-3 w-24 rounded bg-surface-3" />
              <div className="h-10 w-4/5 rounded bg-surface-3" />
              <div className="h-10 w-3/5 rounded bg-surface-3" />
              <div className="h-4 w-full rounded bg-surface-2" />
            </div>
          ) : failed ? (
            <p
              role="alert"
              className="rounded-xl border border-[color-mix(in_oklab,var(--signal-fail)_30%,transparent)] bg-[color-mix(in_oklab,var(--signal-fail)_8%,transparent)] p-4 text-sm text-fail"
            >
              {tx.owner.requestFailed}
            </p>
          ) : notFound || !post ? (
            <p role="status" className="panel p-8 text-[15px] text-ink-3">{tx.notFound}</p>
          ) : (
            <div data-reveal="mask">
              <p className="kicker">
                <b>—</b>
                M10 Blog
              </p>
              <h1 className="mt-6 text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.06] tracking-[-0.03em] text-ink-1">
                {post.title}
              </h1>
              <p className="mt-6 text-[19px] leading-[1.65] text-ink-3">{post.excerpt}</p>
              <div className="mt-8 flex flex-wrap items-center gap-5 border-y border-line py-4 font-mono text-[12.5px] text-ink-3">
                <time dateTime={post.published_at ?? post.created_at}>
                  {formatDate(post.published_at ?? post.created_at, lang)}
                </time>
                <span className="h-3 w-px bg-line-strong" />
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" />
                  {readingMinutes} {tx.readingTime}
                </span>
              </div>
              <div
                className="mt-10 whitespace-pre-wrap break-words text-[17.5px] leading-[1.85] text-ink-2"
                data-reveal
                style={cssVars({ "--d": 2 })}
              >
                {post.content}
              </div>
            </div>
          )}
        </article>
      </main>
      <FooterWidget />
    </div>
  );
}
