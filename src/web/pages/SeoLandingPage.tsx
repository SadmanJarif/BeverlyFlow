import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SEO_PAGES } from "../../shared/seo";
import { ImageCleanerTool } from "../components/ImageCleanerTool";
import { SeoHead } from "../components/SeoHead";
import { TextRewriterTool } from "../components/TextRewriterTool";
import { Card } from "../components/ui/card";

interface SeoLandingPageProps {
  path: string;
}

export function SeoLandingPage({ path }: SeoLandingPageProps) {
  const config = SEO_PAGES[path] ?? SEO_PAGES["/"];

  return (
    <div className="bf-hero-radial">
      <SeoHead
        title={config.title}
        description={config.description}
        path={config.path}
        seoConfig={config}
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-12">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {config.h1}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed">
            {config.subhead}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-300">
            {config.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-950/80 px-3 py-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3B82F6]" />
                {h}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8">
          {config.defaultToolTab === "text" ? (
            <TextRewriterTool />
          ) : (
            <ImageCleanerTool defaultTab={config.defaultToolTab} />
          )}
        </div>
      </section>

      {/* Page-specific FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-12 border-t border-white/[0.06]">
        <h2 className="text-2xl font-bold text-white mb-6">Frequently asked questions</h2>
        <div className="space-y-3">
          {config.faqs.map((faq) => (
            <Card key={faq.question} className="p-5">
              <h3 className="text-sm sm:text-base font-semibold text-white">{faq.question}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{faq.answer}</p>
            </Card>
          ))}
        </div>

        {/* Internal SEO links */}
        <div className="mt-10">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
            Related BeverlyFlow Tools
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {config.relatedLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-zinc-300 hover:border-blue-500/40 hover:text-white transition-colors"
              >
                <span>{link.label}</span>
                <ArrowRight className="h-4 w-4 text-blue-400" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
