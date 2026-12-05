import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TOOL_LANDING_PATHS } from "../shared/seo";
import { Layout } from "./components/Layout";
import { TextRewriterPage } from "./components/TextRewriterTool";
import { BackgroundSnippet } from "./components/ui/tailwind-css-background-snippet";
import { AuthProvider } from "./lib/auth-context";
import { AdminPage } from "./pages/AdminPage";
import { ApiPage } from "./pages/ApiPage";
import { BlogIndexPage, BlogPostPage } from "./pages/BlogPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import {
  CancellationPage,
  ContactPage,
  FulfillmentPage,
  PrivacyPage,
  RefundPage,
  TermsPage,
} from "./pages/LegalPages";
import { LoginPage } from "./pages/LoginPage";
import { McpPage } from "./pages/McpPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PricingPage } from "./pages/PricingPage";
import { ToolLandingPage } from "./pages/ToolLandingPage";
import { ToolsIndexPage, ToolWorkspacePage } from "./pages/ToolsSuite";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BackgroundSnippet />
        <Layout>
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
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
