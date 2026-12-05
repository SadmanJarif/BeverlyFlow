import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { BRAND } from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";

const BLOG_SLUG = "ai-info-labels-and-synthid-guide";

export function BlogIndexPage() {
  const seo = SEO_PAGES["/blog"];
  const post = SEO_PAGES[`/blog/${BLOG_SLUG}`];

  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead title={seo.title} description={seo.description} path="/blog" seoConfig={seo} />

      <section className="mx-auto max-w-[1040px] px-5 pt-14 pb-20">
        <div className="max-w-[640px]">
          <span className="bf-eyebrow">BeverlyFlow Blog</span>
          <h1 className="bf-display mt-3 text-left">Engineering notes &amp; guides</h1>
          <p className="bf-lead mt-4 text-left">
            Practical technical explainers on C2PA Content Credentials, XMP metadata, invisible pixel watermarks, and honest media workflows.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Link
            to={`/blog/${BLOG_SLUG}`}
            className="group flex flex-col justify-between rounded-[20px] border border-[#ebebeb] bg-white p-6 sm:p-7 shadow-hairline hover:border-[#6c47ff] transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#f2efff] text-[#6c47ff]">
                  <BookOpen className="h-5 w-5" />
                </span>
                <div className="flex items-center gap-3 text-[12px] text-[#8a8a93]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Dec 5, 2026
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> 5 min read
                  </span>
                </div>
              </div>
              <h2 className="mt-5 text-[22px] font-bold leading-[1.25] tracking-tight text-[#0d0d0d] group-hover:text-[#6c47ff] transition-colors">
                {post.h1}
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.68] text-[#6b6b73]">{post.description}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6c47ff]">
              Read article <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const path = `/blog/${slug || BLOG_SLUG}`;
  const seo = SEO_PAGES[path] ?? SEO_PAGES[`/blog/${BLOG_SLUG}`];

  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead title={seo.title} description={seo.description} path={seo.path} seoConfig={seo} />

      <article className="mx-auto max-w-[740px] px-5 pt-12 pb-20">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6b6b73] hover:text-[#6c47ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#8a8a93]">
            <span className="rounded-full bg-[#f2efff] px-2.5 py-0.5 font-semibold text-[#6c47ff]">
              Technical Guide
            </span>
            <span>December 5, 2026</span>
            <span>·</span>
            <span>5 min read</span>
          </div>
          <h1 className="bf-title mt-4 text-left">{seo.h1}</h1>
          <p className="mt-4 text-[17px] leading-[1.65] text-[#6b6b73]">{seo.description}</p>
        </header>

        <div className="mt-10 space-y-6 text-[15px] leading-[1.8] text-[#0d0d0d]">
          <h2 className="text-[20px] font-bold tracking-tight pt-2">
            1. Three distinct layers of AI provenance
          </h2>
          <p className="text-[#45454d]">
            When an image leaves a modern generator such as Gemini, Imagen, or GPT Image, it can carry up to three independent markers. Treating them as a single problem is why simple screenshot tricks or EXIF strippers often behave inconsistently:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-[#45454d]">
            <li>
              <strong className="text-[#0d0d0d]">Container metadata (C2PA, XMP, EXIF):</strong> Structured headers embedded alongside pixel data—such as PNG <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">caBX</code> / JUMBF boxes, JPEG <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">APP11</code> manifests, and <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">iTXt XML:com.adobe.xmp</code> packets. Social platforms inspect these headers directly when deciding whether to attach an &ldquo;AI Info&rdquo; badge.
            </li>
            <li>
              <strong className="text-[#0d0d0d]">Visible corner marks:</strong> Semi-transparent sparkles or badges composited in the bottom-right corner of preview exports.
            </li>
            <li>
              <strong className="text-[#0d0d0d]">Imperceptible pixel watermarks (SynthID-class):</strong> Statistical perturbations spread across frequency bands of the image pixels themselves. They survive cropping, JPEG re-compression, and EXIF stripping.
            </li>
          </ul>

          <h2 className="text-[20px] font-bold tracking-tight pt-2">
            2. Why strict C2PA &amp; XMP detection matters
          </h2>
          <p className="text-[#45454d]">
            Naive web scanners search a raw file buffer for the ASCII string &ldquo;c2pa&rdquo; or &ldquo;xmp&rdquo;, which triggers false positives on normal PNG <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">tEXt</code> comments or unrelated binary bytes. BeverlyFlow parses actual PNG chunk headers (<code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">caBX</code>, <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">jumb</code>, and <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">iTXt XML:com.adobe.xmp</code>) and JPEG APP segments locally in your browser before anything is uploaded.
          </p>

          <h2 className="text-[20px] font-bold tracking-tight pt-2">
            3. Honest limits of pixel-level watermark disruption
          </h2>
          <p className="text-[#45454d]">
            Re-encoding an image onto an HTML5 canvas cleanly removes container headers (C2PA, XMP, EXIF) with zero server round-trips. Disrupting pixel-level statistical watermarks requires re-synthesizing micro-textures via a low-strength diffusion pass.
          </p>
          <p className="text-[#45454d]">
            We are transparent about what that means in practice: {BRAND.honestDisclaimer} Because detector models evolve independently, no tool can honestly promise &ldquo;100% undetected&rdquo; or &ldquo;pixel-for-pixel identical&rdquo; results after a diffusion pass.
          </p>

          <h2 className="text-[20px] font-bold tracking-tight pt-2">
            4. Choosing the right pass for your workflow
          </h2>
          <p className="text-[#45454d]">
            If you only need to strip provenance headers from an edited asset you own, use BeverlyFlow&apos;s free browser-side metadata strip—it preserves PNG losslessly and never uploads your file. When you also need corner badge removal or a light diffusion regeneration pass, use our paid web tool, REST API (<code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">/api/v1</code>), or MCP server (<code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">/api/mcp</code>).
          </p>
        </div>

        <div className="mt-12 rounded-[20px] border border-[#e7e1ff] bg-[#faf9ff] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[16px] font-semibold text-[#0d0d0d]">
              Inspect an image in your browser right now
            </p>
            <p className="mt-1 text-[14px] text-[#6b6b73]">
              Free local C2PA/XMP scan. 3 free credits on signup, no card required.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors shrink-0"
          >
            Try BeverlyFlow <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </div>
  );
}
