import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";

export function NotFoundPage() {
  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead
        title={`Page Not Found | ${BRAND.name}`}
        description="The page you requested could not be found on BeverlyFlow."
        path="/404"
      />
      <section className="mx-auto flex min-h-[64vh] max-w-[540px] flex-col items-center justify-center px-5 py-20 text-center">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#a78bfa]">404</span>
        <h1 className="bf-display mt-3 text-white">Page not found</h1>
        <p className="mt-4 text-[15px] leading-[1.7] text-slate-300">
          The URL you followed doesn&apos;t exist or may have moved. Head back to the main cleaner
          or explore our pricing and MCP docs.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="btn-gradient inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-[14px] font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center rounded-[10px] border border-white/15 bg-white/5 px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-white/10 transition-colors"
          >
            View Pricing
          </Link>
        </div>
      </section>
    </div>
  );
}
