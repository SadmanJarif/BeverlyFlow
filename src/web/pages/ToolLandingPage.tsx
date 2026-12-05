import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ChevronDown, ShieldCheck } from "lucide-react";
import { BRAND } from "../../shared/config";
import { SEO_PAGES, TOOL_LANDING_LINKS } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";
import { ToolCard } from "../components/ToolCard";

interface ToolLandingPageProps {
  path: string;
}

const STEPS = [
  {
    n: "01",
    title: "Scan locally in your browser",
    body: "Drop up to 10 files. BeverlyFlow inspects real C2PA JUMBF boxes, XMP packets, EXIF fields, and corner badges on your device before anything is uploaded.",
  },
  {
    n: "02",
    title: "Strip headers or run pixel pass",
    body: "Strip C2PA/XMP/EXIF metadata instantly for free in your browser, or run a low-strength Workers AI diffusion pass to disrupt invisible pixel signals.",
  },
  {
    n: "03",
    title: "Compare & download PNG or JPG",
    body: "Inspect the before/after slider at original resolution, download individual files (PNG preserved for PNG inputs), or export the batch as a ZIP.",
  },
];

export function ToolLandingPage({ path }: ToolLandingPageProps) {
  const seo = SEO_PAGES[path] ?? SEO_PAGES["/humanize-ai-image"];
  const isHumanize = path === "/humanize-ai-image";
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const related = seo.relatedLinks.length > 0 ? seo.relatedLinks : TOOL_LANDING_LINKS;

  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead title={seo.title} description={seo.description} path={seo.path} seoConfig={seo} />

      {/* Hero */}
      <section className="mx-auto max-w-[920px] px-5 pt-14 pb-8 text-center">
        {seo.eyebrow && <span className="bf-eyebrow">{seo.eyebrow}</span>}
        <h1 className="bf-display mt-3 text-balance text-[#0d0d0d]">
          {isHumanize ? (
            <>
              Humanize{" "}
              <span className="relative inline-block text-[#6c47ff]">
                AI images
                <svg
                  viewBox="0 0 220 14"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 w-full h-3 text-[#9e7aff]"
                >
                  <path
                    d="M3 10C42 2 84 12 126 5C162 -1 192 9 217 4"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              before you publish
            </>
          ) : (
            seo.h1
          )}
        </h1>
        <p className="bf-lead mx-auto mt-4 max-w-[660px]">{seo.subhead}</p>
      </section>

      {/* Interactive Tool */}
      <section className="mx-auto max-w-[880px] px-5 pb-12">
        <ToolCard
          mediaTabs={seo.mediaTabs ?? ["image"]}
          c2paFirst={Boolean(seo.c2paFirst)}
          bareDropzone={isHumanize}
        />
        <p className="mt-4 text-center text-[12px] text-[#8a8a93]">
          {BRAND.honestDisclaimer}
        </p>
      </section>

      {/* 3-step explanation */}
      <section className="mx-auto max-w-[1000px] px-5 py-12">
        <div className="text-center">
          <span className="bf-eyebrow">How it works</span>
          <h2 className="bf-title mt-2">Clean metadata &amp; pixel signals in three steps</h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="rounded-[16px] border border-[#ebebeb] bg-white p-6 shadow-[0_1px_2px_rgba(13,13,13,0.04)]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#f2efff] font-mono text-[12px] font-bold text-[#6c47ff]">
                {s.n}
              </span>
              <h3 className="mt-4 text-[17px] font-semibold text-[#0d0d0d]">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-[#6b6b73]">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Honest technical scope */}
      <section className="mx-auto max-w-[920px] px-5 py-10">
        <div className="rounded-[24px] border border-[#e7e1ff] bg-[#faf9ff] p-7 sm:p-9">
          <div className="flex items-center gap-2 text-[#6c47ff]">
            <ShieldCheck className="h-5 w-5" />
            <span className="bf-eyebrow">What BeverlyFlow actually changes</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Real C2PA, XMP & EXIF removal",
                desc: "Strips PNG caBX/jumb chunks, JPEG APP11 JUMBF manifests, XMP XML packets, and AI generator tags locally in your browser.",
              },
              {
                title: "Mask-respecting corner logo fix",
                desc: "Cleans visible bottom-right generator badges inside the selected mask region without distorting the rest of your frame.",
              },
              {
                title: "Diffusion texture regeneration",
                desc: "Runs a low-strength Workers AI pass to disrupt invisible pixel-frequency watermarks while preserving framing and palette.",
              },
              {
                title: "Private storage & 24h purge",
                desc: "Initial scan runs offline in your browser. Paid jobs use private storage with signed URLs and auto-delete after 24 hours.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6c47ff]" />
                <div>
                  <p className="text-[14px] font-semibold text-[#0d0d0d]">{item.title}</p>
                  <p className="mt-1 text-[13px] leading-[1.6] text-[#6b6b73]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      {seo.faqs.length > 0 && (
        <section className="mx-auto max-w-[760px] px-5 py-12">
          <div className="text-center">
            <span className="bf-eyebrow">FAQ</span>
            <h2 className="bf-title mt-2">Frequently asked questions</h2>
          </div>
          <div className="mt-8 divide-y divide-[#ebebeb] rounded-[16px] border border-[#ebebeb] bg-white">
            {seo.faqs.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={f.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#0d0d0d] cursor-pointer"
                  >
                    <span>{f.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6b6b73] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="px-5 pb-4 text-[14px] leading-[1.7] text-[#6b6b73]">{f.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Before & After signal table */}
      <section className="mx-auto max-w-[920px] px-5 py-10">
        <div className="text-center mb-6">
          <span className="bf-eyebrow">Before &amp; After</span>
          <h2 className="bf-title mt-2">What changes between original and export</h2>
        </div>
        <div className="overflow-hidden rounded-[18px] border border-[#ebebeb] bg-white shadow-hairline">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-[#ebebeb] bg-[#faf9ff] text-[11.5px] uppercase tracking-wider text-[#6b6b73]">
              <tr>
                <th className="py-3 px-5">Signal</th>
                <th className="py-3 px-5">Original export</th>
                <th className="py-3 px-5">After BeverlyFlow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb]">
              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0d0d0d]">C2PA Content Credentials</td>
                <td className="py-3.5 px-5 text-[#b91c1c]">Signed JUMBF present</td>
                <td className="py-3.5 px-5 font-semibold text-[#15803d]">✓ Removed in browser</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0d0d0d]">XMP / EXIF / PNG chunks</td>
                <td className="py-3.5 px-5 text-[#b91c1c]">Generator tags present</td>
                <td className="py-3.5 px-5 font-semibold text-[#15803d]">✓ Stripped cleanly</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0d0d0d]">Visible corner badge</td>
                <td className="py-3.5 px-5 text-[#b91c1c]">Visible in bottom-right</td>
                <td className="py-3.5 px-5 font-semibold text-[#15803d]">✓ Mask-composited fix</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0d0d0d]">SynthID-class pixel signal</td>
                <td className="py-3.5 px-5 text-[#b91c1c]">Embedded in pixels</td>
                <td className="py-3.5 px-5 font-semibold text-[#15803d]">✓ Disrupted via diffusion*</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Related tools (balanced 2x2 grid) */}
      <section className="mx-auto max-w-[920px] px-5 pt-6 pb-20">
        <div className="text-center">
          <span className="bf-eyebrow">More tools</span>
          <h2 className="bf-title mt-2">Explore related BeverlyFlow workflows</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {related
            .filter((r) => r.path !== seo.path)
            .slice(0, 4)
            .map((r) => (
              <Link
                key={r.path}
                to={r.path}
                className="group rounded-[16px] border border-[#ebebeb] bg-white p-5 hover:border-[#6c47ff] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold text-[#0d0d0d] group-hover:text-[#6c47ff]">
                    {r.label}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-[#8a8a93] group-hover:text-[#6c47ff] transition-colors" />
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#6b6b73]">{r.desc}</p>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
