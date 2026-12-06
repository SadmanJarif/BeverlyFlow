import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { BLOG_POSTS, getBlogPostBySlug } from "../../shared/blog";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";

export function BlogIndexPage() {
  const seo = SEO_PAGES["/blog"];

  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={seo.title} description={seo.description} path="/blog" seoConfig={seo} />

      <section className="mx-auto max-w-[1040px] px-5 pt-14 pb-20">
        <div className="max-w-[640px]">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
            BeverlyFlow Blog
          </span>
          <h1 className="bf-display mt-3 text-left text-white">Engineering notes &amp; guides</h1>
          <p className="mt-4 text-left text-base leading-relaxed text-slate-300">
            Practical technical explainers on C2PA Content Credentials, XMP metadata, invisible
            pixel watermarks, and honest media workflows.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={post.path}
              className="group bf-card flex flex-col justify-between p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div className="flex items-center gap-3 text-[12px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {post.publishedLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {post.readTime}
                    </span>
                  </div>
                </div>
                <h2 className="mt-5 text-[22px] font-bold leading-[1.25] tracking-tight text-white group-hover:text-[#c4b5fd] transition-colors">
                  {post.h1}
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.68] text-slate-300">
                  {post.description}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#c4b5fd]">
                Read article <ArrowRight className="h-4 w-4" />
              </span>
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

  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={seo.title} description={seo.description} path={seo.path} seoConfig={seo} />

      <article className="mx-auto max-w-[780px] px-5 pt-12 pb-20">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-400">
            <span className="rounded-full bg-[#6c47ff]/25 border border-[#a78bfa]/40 px-2.5 py-0.5 font-semibold text-[#e9d5ff]">
              {post.category}
            </span>
            <span>{post.publishedLabel}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="bf-title mt-4 text-left text-white">{post.h1}</h1>
          <p className="mt-4 text-[17px] leading-[1.65] text-slate-300">{post.description}</p>
        </header>

        <div className="bf-card mt-10 p-6 sm:p-9 space-y-6 text-[15px] leading-[1.8] text-slate-200">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-[20px] font-bold tracking-tight text-white pt-1">
                {section.heading}
              </h2>
              {section.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2 text-slate-300">
                  {section.bullets.map((b) => (
                    <li key={b.lead}>
                      <strong className="text-white">{b.lead}</strong> {b.text}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Related tools cross-links */}
        <div className="bf-card mt-8 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[16px] font-semibold text-white">
              Inspect an image in your browser right now
            </p>
            <p className="mt-1 text-[14px] text-slate-300">
              Free local C2PA/XMP confidence scan. 3 free credits on signup, no card required.
            </p>
          </div>
          <Link
            to="/"
            className="btn-gradient inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-[14px] font-semibold text-white shrink-0"
          >
            Try BeverlyFlow <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </div>
  );
}
