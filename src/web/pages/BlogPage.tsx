import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Sparkles } from "lucide-react";
import {
  BLOG_POSTS,
  getBlogPostBySlug,
  renderInlineMarkdownHtml,
} from "../../shared/blog";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";

function InlineMd({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderInlineMarkdownHtml(text) }}
    />
  );
}

export function BlogIndexPage() {
  const seo = SEO_PAGES["/blog"];

  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={seo.title} description={seo.description} path="/blog" seoConfig={seo} />

      <section className="mx-auto max-w-[1040px] px-5 pt-14 pb-20">
        <div className="max-w-[680px]">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
            BeverlyFlow Blog
          </span>
          <h1 className="bf-display mt-3 text-left text-white">{seo.h1}</h1>
          <p className="mt-4 text-left text-base leading-relaxed text-slate-300">
            {seo.subhead}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={post.path}
              className="group bf-card flex flex-col justify-between overflow-hidden"
            >
              <div>
                {post.heroImage ? (
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-black/30">
                    <img
                      src={post.heroImage.src}
                      alt={post.heroImage.alt}
                      width={post.heroImage.width}
                      height={post.heroImage.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : null}
                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    {!post.heroImage ? (
                      <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                        <BookOpen className="h-5 w-5" />
                      </span>
                    ) : (
                      <span className="rounded-full border border-[#a78bfa]/35 bg-[#6c47ff]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#e9d5ff]">
                        {post.category}
                      </span>
                    )}
                    <div className="flex items-center gap-3 text-[12px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {post.publishedLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {post.readTime}
                      </span>
                    </div>
                  </div>
                  <h2 className="mt-4 text-[20px] sm:text-[22px] font-bold leading-[1.25] tracking-tight text-white group-hover:text-[#c4b5fd] transition-colors">
                    {post.h1}
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-[1.68] text-slate-300">
                    {post.description}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 sm:px-7 sm:pb-7">
                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#c4b5fd]">
                  Read article <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = (slug ? getBlogPostBySlug(slug) : undefined) ?? BLOG_POSTS[0];
  const seo = SEO_PAGES[post.path] ?? SEO_PAGES[BLOG_POSTS[0].path];
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="bg-transparent text-[#edf0f5] overflow-x-clip">
      <SeoHead title={seo.title} description={seo.description} path={seo.path} seoConfig={seo} />

      <article className="mx-auto max-w-[820px] px-4 sm:px-5 pt-10 sm:pt-12 pb-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12.5px] text-slate-400">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Blog
          </Link>
          <span>/</span>
          <span className="text-slate-200 truncate max-w-[220px] sm:max-w-none">{post.category}</span>
        </nav>

        <header className="mt-5">
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-400">
            <span className="rounded-full bg-[#6c47ff]/25 border border-[#a78bfa]/40 px-2.5 py-0.5 font-semibold text-[#e9d5ff]">
              {post.category}
            </span>
            <span>{post.publishedLabel}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="bf-title mt-4 text-left text-white">{post.h1}</h1>
          <p className="mt-4 text-[16.5px] sm:text-[17px] leading-[1.65] text-slate-300">
            {post.description}
          </p>
        </header>

        {/* Hero Image */}
        {post.heroImage && (
          <figure className="mt-7 overflow-hidden rounded-2xl border border-white/12 bg-black/30">
            <img
              src={post.heroImage.src}
              alt={post.heroImage.alt}
              width={post.heroImage.width}
              height={post.heroImage.height}
              loading="eager"
              fetchPriority="high"
              className="block max-w-full w-full h-auto"
            />
            {post.heroImage.caption && (
              <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-slate-400">
                {post.heroImage.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* TL;DR Box */}
        {post.tldr && (
          <div className="mt-7 rounded-2xl border border-[#a78bfa]/35 bg-[#6c47ff]/12 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#c4b5fd] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              TL;DR
            </div>
            <p className="text-[14.5px] leading-[1.7] text-slate-100">
              <InlineMd text={post.tldr} />
            </p>
          </div>
        )}

        {/* Main Content Blocks */}
        <div className="bf-card mt-8 p-5 sm:p-9 space-y-5 text-[15px] leading-[1.8] text-slate-200">
          {post.blocks.map((block, idx) => {
            if (block.type === "h2") {
              return (
                <h2
                  key={idx}
                  className="text-[20px] sm:text-[22px] font-bold tracking-tight text-white pt-3"
                >
                  <InlineMd text={block.text} />
                </h2>
              );
            }
            if (block.type === "h3") {
              return (
                <h3 key={idx} className="text-[17px] font-semibold text-white pt-1.5">
                  <InlineMd text={block.text} />
                </h3>
              );
            }
            if (block.type === "p") {
              return (
                <p key={idx}>
                  <InlineMd text={block.text} />
                </p>
              );
            }
            if (block.type === "ul") {
              return (
                <ul key={idx} className="list-disc pl-6 space-y-2 text-slate-200">
                  {block.items.map((item, i) => (
                    <li key={i}>
                      <InlineMd text={item} />
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.type === "ol") {
              return (
                <ol key={idx} className="list-decimal pl-6 space-y-2 text-slate-200">
                  {block.items.map((item, i) => (
                    <li key={i}>
                      <InlineMd text={item} />
                    </li>
                  ))}
                </ol>
              );
            }
            if (block.type === "table") {
              return (
                <div
                  key={idx}
                  className="my-4 w-full overflow-x-auto rounded-xl border border-white/12 bg-black/30"
                >
                  <table className="w-full min-w-[520px] border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-white/12 bg-white/[0.04]">
                        {block.header.map((h, i) => (
                          <th key={i} className="px-4 py-3 font-semibold text-white">
                            <InlineMd text={h} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.02]">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-3 text-slate-200 align-top">
                              <InlineMd text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            if (block.type === "image") {
              return (
                <figure
                  key={idx}
                  className="my-5 overflow-hidden rounded-xl border border-white/12 bg-black/30"
                >
                  <img
                    src={block.src}
                    alt={block.alt}
                    width={block.width || 1200}
                    height={block.height || 900}
                    loading="lazy"
                    decoding="async"
                    className="block max-w-full w-full h-auto"
                  />
                  {block.caption && (
                    <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-slate-400">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }
            if (block.type === "cta") {
              return (
                <div
                  key={idx}
                  className="my-5 rounded-xl border border-[#a78bfa]/40 bg-gradient-to-r from-[#6c47ff]/20 via-fuchsia-500/15 to-[#6c47ff]/20 p-4 sm:p-5 text-[14.5px] text-slate-100"
                >
                  <InlineMd text={block.text} />
                </div>
              );
            }
            return null;
          })}
        </div>

        {/* Visible FAQ Section */}
        {post.faqs.length > 0 && (
          <section className="bf-card mt-8 p-5 sm:p-8 space-y-5">
            <h2 className="text-[20px] sm:text-[22px] font-bold tracking-tight text-white">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-white/10">
              {post.faqs.map((faq, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="text-[15.5px] font-semibold text-white">{faq.question}</h3>
                  <p className="text-[14px] leading-relaxed text-slate-300">
                    <InlineMd text={faq.answer} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Guides */}
        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[18px] font-bold text-white mb-4">Related guides</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={r.path}
                  className="bf-card p-4 flex flex-col justify-between gap-2 hover:border-[#a78bfa]/45"
                >
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#a78bfa]">
                    {r.category}
                  </span>
                  <span className="text-[14px] font-semibold text-white leading-snug">
                    {r.h1}
                  </span>
                  <span className="text-xs text-[#c4b5fd] inline-flex items-center gap-1 pt-1">
                    Read <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Final CTA */}
        <div className="bf-card mt-8 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[16px] font-semibold text-white">
              Inspect or clean an image right now
            </p>
            <p className="mt-1 text-[14px] text-slate-300">
              Free local C2PA/XMP inspection. 3 free credits on signup, no card required.
            </p>
          </div>
          <Link
            to="/tools"
            className="btn-gradient inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-[14px] font-semibold text-white shrink-0"
          >
            Explore All Tools <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </div>
  );
}
