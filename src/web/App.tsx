import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SEO_LANDING_PATHS } from "../shared/seo";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./lib/auth-context";
import { AdminPage } from "./pages/AdminPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import {
  AcceptableUsePage,
  ContactPage,
  DevelopersPage,
  PrivacyPage,
  RefundPage,
  TermsPage,
} from "./pages/LegalPages";
import { LoginPage } from "./pages/LoginPage";
import { PricingPage } from "./pages/PricingPage";
import { SeoLandingPage } from "./pages/SeoLandingPage";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {SEO_LANDING_PATHS.map((path) => (
              <Route key={path} path={path} element={<SeoLandingPage path={path} />} />
            ))}
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/dashboard/*" element={<DashboardPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/developers" element={<DevelopersPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/refund" element={<RefundPage />} />
            <Route path="/acceptable-use" element={<AcceptableUsePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
