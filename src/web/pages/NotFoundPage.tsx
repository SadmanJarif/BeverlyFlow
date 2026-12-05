import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";

export function NotFoundPage() {
  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead
        title={`Page Not Found | ${BRAND.name}`}
        description="The page you requested could not be found on BeverlyFlow."
        path="/404"
      />
      <section className="mx-auto flex min-h-[64vh] max-w-[540px] flex-col items-center justify-center px-5 py-20 text-center">
        <span className="bf-eyebrow">404</span>
        <h1 className="bf-display mt-3">Page not found</h1>
        <p className="mt-4 text-[15px] leading-[1.7] text-[#6b6b73]">
          The URL you followed doesn&apos;t exist or may have moved. Head back to the main cleaner or explore our pricing and MCP docs.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center rounded-[10px] border border-[#e7e1ff] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors"
          >
            View Pricing
          </Link>
        </div>
      </section>
    </div>
  );
}
