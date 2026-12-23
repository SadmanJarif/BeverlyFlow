import React, { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2, RefreshCw } from "lucide-react";
// Inlined (not imported from ../shared/seo) so the 48KB SSR SEO content
// module stays out of the initial client bundle.
const TOOL_LANDING_PATHS = [
  "/humanize-ai-image",
  "/remove-ai-info-from-instagram-post",
  "/remove-ai-info-from-instagram-story",
  "/remove-ai-info-from-instagram-reels",
  "/remove-ai-generated-content-from-tiktok",
] as const;
import { Layout } from "./components/Layout";
import { BackgroundSnippet } from "./components/ui/tailwind-css-background-snippet";
import { AuthProvider } from "./lib/auth-context";
import { HomePage } from "./pages/HomePage";

/**
 * Resilient lazy loader: if a hashed Vite chunk 404s right after a new deploy,
 * perform one clean reload so the browser fetches the fresh index.html manifest.
 */
function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (err) {
      const key = "bf_chunk_reload_once";
      const alreadyReloaded = sessionStorage.getItem(key) === "1";
      if (!alreadyReloaded) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      sessionStorage.removeItem(key);
      throw err;
    }
  });
}

class AppErrorBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "Something went wrong loading this view.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
          <div className="bf-card max-w-md w-full p-7 text-center space-y-4">
            <h1 className="text-xl font-bold text-white">Updating to the latest version</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              We just shipped an update or encountered a temporary view error. Refresh to load the
              latest page.
            </p>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem("bf_chunk_reload_once");
                window.location.reload();
              }}
              className="btn-gradient inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Route-level code splitting with automatic deploy-safe retry
const PricingPage = lazyWithRetry(() =>
  import("./pages/PricingPage").then((m) => ({ default: m.PricingPage }))
);
const LoginPage = lazyWithRetry(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazyWithRetry(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const ToolsIndexPage = lazyWithRetry(() =>
  import("./pages/ToolsSuite").then((m) => ({ default: m.ToolsIndexPage }))
);
const ToolWorkspacePage = lazyWithRetry(() =>
  import("./pages/ToolsSuite").then((m) => ({ default: m.ToolWorkspacePage }))
);
const ApiPage = lazyWithRetry(() => import("./pages/ApiPage").then((m) => ({ default: m.ApiPage })));
const McpPage = lazyWithRetry(() => import("./pages/McpPage").then((m) => ({ default: m.McpPage })));
const TextRewriterPage = lazyWithRetry(() =>
  import("./components/TextRewriterTool").then((m) => ({ default: m.TextRewriterPage }))
);
const ToolLandingPage = lazyWithRetry(() =>
  import("./pages/ToolLandingPage").then((m) => ({ default: m.ToolLandingPage }))
);
const BlogIndexPage = lazyWithRetry(() =>
  import("./pages/BlogPage").then((m) => ({ default: m.BlogIndexPage }))
);
const BlogPostPage = lazyWithRetry(() =>
  import("./pages/BlogPage").then((m) => ({ default: m.BlogPostPage }))
);
const TermsPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.TermsPage }))
);
const PrivacyPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.PrivacyPage }))
);
const PrivacyPolicyRedirect = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.PrivacyPolicyRedirect }))
);
const RefundPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.RefundPage }))
);
const RefundRedirect = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.RefundRedirect }))
);
const CancellationPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.CancellationPage }))
);
const FulfillmentPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.FulfillmentPage }))
);
const CookiePolicyPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.CookiePolicyPage }))
);
const AcceptableUsePage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.AcceptableUsePage }))
);
const DmcaPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.DmcaPage }))
);
const DisclaimerPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.DisclaimerPage }))
);
const ContactPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.ContactPage }))
);
const AboutPage = lazyWithRetry(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.AboutPage }))
);
const AdminPage = lazyWithRetry(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage }))
);
const NotFoundPage = lazyWithRetry(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-transparent">
      <Loader2 className="h-6 w-6 animate-spin text-[#a78bfa]" aria-label="Loading page" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BackgroundSnippet />
        <Layout>
          <AppErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/login" element={<LoginPage variant="login" />} />
                <Route path="/signup" element={<LoginPage variant="signup" />} />
                <Route path="/forgot-password" element={<LoginPage variant="forgot" />} />
                <Route path="/reset-password" element={<LoginPage variant="reset" />} />
                <Route path="/dashboard/*" element={<DashboardPage />} />
                <Route path="/tools" element={<ToolsIndexPage />} />
                <Route path="/tools/:slug" element={<ToolWorkspacePage />} />
                <Route path="/developers" element={<ApiPage />} />
                <Route path="/docs/api" element={<ApiPage />} />
                <Route path="/mcp" element={<McpPage />} />
                <Route path="/docs/mcp" element={<McpPage />} />
                <Route path="/ai-text-rewriter" element={<TextRewriterPage />} />

                {TOOL_LANDING_PATHS.map((path) => (
                  <Route key={path} path={path} element={<ToolLandingPage path={path} />} />
                ))}

                <Route path="/blog" element={<BlogIndexPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />

                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyRedirect />} />
                <Route path="/refund-policy" element={<RefundPage />} />
                <Route path="/refund" element={<RefundRedirect />} />
                <Route path="/cancellation-policy" element={<CancellationPage />} />
                <Route path="/fulfillment-policy" element={<FulfillmentPage />} />
                <Route path="/cookie-policy" element={<CookiePolicyPage />} />
                <Route path="/acceptable-use" element={<AcceptableUsePage />} />
                <Route path="/dmca" element={<DmcaPage />} />
                <Route path="/disclaimer" element={<DisclaimerPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />

                <Route path="/admin" element={<AdminPage />} />
                <Route path="/admin/*" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AppErrorBoundary>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
