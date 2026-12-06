import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, ShieldCheck } from "lucide-react";
import type { ToolArticle } from "../../shared/tool-articles/types";

export function ToolArticleSection({ article }: { article: ToolArticle }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const tocItems = [
    ...article.sections.map((s) => ({ id: s.id, label: s.heading })),
    { id: "comparison", label: article.comparisonHeading },
    { id: "faq", label: "Frequently Asked Questions" },
  ];

  return (
    <section
      aria-label={`${article.h1} guide`}
      className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sticky TOC */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-8">
          <div className="bf-card p-5 space-y-3">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c4b5fd]">
              <BookOpen className="h-3.5 w-3.5" />
              On this page
            </p>
            <nav aria-label="Article table of contents" className="space-y-1.5">
              {tocItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block rounded-lg px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Glass Prose Article */}
        <article className="lg:col-span-9 bf-card max-w-3xl w-full p-6 sm:p-10 space-y-8 text-[15px] leading-[1.8] text-slate-200">
          <header className="space-y-3 border-b border-white/10 pb-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
              Technical Guide · {article.primaryKeyword}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {article.h1}
            </h2>
            <p className="text-base leading-relaxed text-slate-200">{article.intro}</p>
          </header>

          {article.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="space-y-3.5 scroll-mt-8">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-slate-200 leading-[1.8]">
                  {p}
                </p>
              ))}
              {sec.numberedSteps && sec.numberedSteps.length > 0 && (
                <ol className="list-decimal pl-5 space-y-2 text-slate-200">
                  {sec.numberedSteps.map((step, idx) => (
                    <li key={idx} className="pl-1 leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              )}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-2 text-slate-200">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx} className="pl-1 leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Comparison Table */}
          <section id="comparison" className="space-y-4 scroll-mt-8">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {article.comparisonHeading}
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03]">
              <table className="w-full min-w-[540px] text-left text-xs sm:text-[13px]">
                <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Approach</th>
                    <th className="px-4 py-3">Privacy</th>
                    <th className="px-4 py-3">Quality</th>
                    <th className="px-4 py-3">Speed</th>
                    <th className="px-4 py-3">Best For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {article.comparisonRows.map((row) => (
                    <tr key={row.method}>
                      <td className="px-4 py-3 font-semibold text-white">{row.method}</td>
                      <td className="px-4 py-3 text-slate-300">{row.privacy}</td>
                      <td className="px-4 py-3 text-slate-300">{row.quality}</td>
                      <td className="px-4 py-3 text-slate-300">{row.speed}</td>
                      <td className="px-4 py-3 text-slate-300">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQs */}
          <section id="faq" className="space-y-4 scroll-mt-8">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
              {article.faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-300 transition-transform ${
                          open ? "rotate-180 text-[#c4b5fd]" : ""
                        }`}
                      />
                    </button>
                    <p
                      className={`px-5 pb-4 text-xs sm:text-sm leading-relaxed text-slate-200 ${
                        open ? "block" : "hidden"
                      }`}
                    >
                      {faq.answer}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Responsible-Use Note */}
          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              <strong>Responsible use:</strong> Only process images and media you own or have legal
              permission to modify. Review our{" "}
              <Link to="/acceptable-use" className="text-[#c4b5fd] underline hover:text-white">
                Acceptable Use Policy
              </Link>
              .
            </p>
          </div>

          {/* Internal Links & CTA */}
          <footer className="space-y-5 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-400">Related tools:</span>
              {article.relatedTools.map((t) => (
                <Link
                  key={t.path}
                  to={t.path}
                  className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-slate-200 hover:border-[#a78bfa]/60 hover:text-white transition-colors"
                >
                  {t.label}
                </Link>
              ))}
            </div>
            {article.relatedPosts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-400">Further reading:</span>
                {article.relatedPosts.map((p) => (
                  <Link
                    key={p.path}
                    to={p.path}
                    className="text-[#c4b5fd] hover:text-white underline"
                  >
                    {p.title}
                  </Link>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn-gradient inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white"
              >
                Try this tool free
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/pricing"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                See pricing
              </Link>
            </div>
          </footer>
        </article>
      </div>
    </section>
  );
}
