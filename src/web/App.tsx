import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { TOOL_LANDING_PATHS } from "../shared/seo";
import { Layout } from "./components/Layout";
import { BackgroundSnippet } from "./components/ui/tailwind-css-background-snippet";
import { AuthProvider } from "./lib/auth-context";
import { HomePage } from "./pages/HomePage";

// Route-level code splitting for faster mobile LCP & smaller initial bundle
const PricingPage = lazy(() =>
  import("./pages/PricingPage").then((m) => ({ default: m.PricingPage }))
);
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const ToolsIndexPage = lazy(() =>
  import("./pages/ToolsSuite").then((m) => ({ default: m.ToolsIndexPage }))
);
const ToolWorkspacePage = lazy(() =>
  import("./pages/ToolsSuite").then((m) => ({ default: m.ToolWorkspacePage }))
);
const ApiPage = lazy(() => import("./pages/ApiPage").then((m) => ({ default: m.ApiPage })));
const McpPage = lazy(() => import("./pages/McpPage").then((m) => ({ default: m.McpPage })));
const TextRewriterPage = lazy(() =>
  import("./components/TextRewriterTool").then((m) => ({ default: m.TextRewriterPage }))
);
const ToolLandingPage = lazy(() =>
  import("./pages/ToolLandingPage").then((m) => ({ default: m.ToolLandingPage }))
);
const BlogIndexPage = lazy(() =>
  import("./pages/BlogPage").then((m) => ({ default: m.BlogIndexPage }))
);
const BlogPostPage = lazy(() =>
  import("./pages/BlogPage").then((m) => ({ default: m.BlogPostPage }))
);
const TermsPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.TermsPage }))
);
const PrivacyPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.PrivacyPage }))
);
const RefundPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.RefundPage }))
);
const CancellationPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.CancellationPage }))
);
const FulfillmentPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.FulfillmentPage }))
);
const ContactPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.ContactPage }))
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage }))
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-transparent">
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
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/login" element={<LoginPage variant="login" />} />
              <Route path="/signup" element={<LoginPage variant="signup" />} />
              <Route path="/forgot-password" element={<LoginPage variant="forgot" />} />
              <Route path="/dashboard/*" element={<DashboardPage />} />
              <Route path="/tools" element={<ToolsIndexPage />} />
              <Route path="/tools/:slug" element={<ToolWorkspacePage />} />
              <Route path="/developers" element={<ApiPage />} />
              <Route path="/mcp" element={<McpPage />} />
              <Route path="/ai-text-rewriter" element={<TextRewriterPage />} />

              {TOOL_LANDING_PATHS.map((path) => (
                <Route key={path} path={path} element={<ToolLandingPage path={path} />} />
              ))}

              <Route path="/blog" element={<BlogIndexPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />

              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy-policy" element={<PrivacyPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/refund-policy" element={<RefundPage />} />
              <Route path="/refund" element={<RefundPage />} />
              <Route path="/cancellation-policy" element={<CancellationPage />} />
              <Route path="/fulfillment-policy" element={<FulfillmentPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/*" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
