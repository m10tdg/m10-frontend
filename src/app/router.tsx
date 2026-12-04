// src/app/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "@/app/RootLayout";
import Home from "@/pages/home/home";
import { LoginPage } from "@/pages/auth/Login";
import { RegisterPage } from "@/pages/auth/Register";
import { SetPasswordPage } from "@/pages/auth/SetPassword";
import { AdminDashboard } from "@/pages/adminDashboard/AdminDashboard";
import { ProfilePage } from "@/pages/profile/Profile";
import { UserManagement } from "@/pages/adminUserManagement/UserManagement";
import { LicenseManagement } from "@/pages/license/License";
import { LogsReports } from "@/pages/logsReports/LogsReports";
import { SystemSettings } from "@/pages/systemSettings.tsx/systemSettings";
import { TestEnvironments } from "@/pages/testEnvironments/TestEnvironments";
import { LiveSessionPage } from "@/pages/testEnvironments/LiveSessionPage";
import { ComparePage } from "@/pages/testEnvironments/ComparePage";
import { VisualRunPage } from "@/pages/testEnvironments/VisualRunPage";
import { AnalyticsReportPage } from "@/pages/testEnvironments/AnalyticsReportPage";
import { RecorderTestPage } from "@/pages/testEnvironments/RecorderTestPage";
import { TestRunPage } from "@/pages/testEnvironments/TestRunPage";
import { MyTester } from "@/pages/myTester/MyTester";
import { OwnerLoginPage } from "@/pages/owner/OwnerLogin";
import { OwnerLayout } from "@/pages/owner/OwnerLayout";
import { OwnerOverviewPage } from "@/pages/owner/OwnerOverview";
import { OwnerOwnersPage } from "@/pages/owner/OwnerOwners";
import { OwnerTenantsPage } from "@/pages/owner/OwnerTenants";
import { OwnerPlansPage } from "@/pages/owner/OwnerPlans";
import { OwnerLicensesPage } from "@/pages/owner/OwnerLicenses";
import { OwnerMessagesPage } from "@/pages/owner/OwnerMessages";
import { ContactPage } from "@/pages/contact/ContactPage";
import { BlogPage, BlogPostPage } from "@/pages/blog/BlogPages";
import { AboutPage } from "@/pages/about/AboutPage";
import { HelpCenterPage } from "@/pages/help/HelpCenterPage";
import { DocsPage } from "@/pages/docs/DocsPage";
import { OwnerBlogsPage } from "@/pages/owner/OwnerBlogs";
import { PrivacyPage, SecurityPage } from "@/pages/legal/LegalPages";
import { FeaturesPage } from "@/pages/marketing/FeaturesPage";
import { PricingPage } from "@/pages/marketing/PricingPage";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { RequireOwner } from "@/features/owner/RequireOwner";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/help", element: <HelpCenterPage /> },
      { path: "/docs", element: <DocsPage /> },
      { path: "/features", element: <FeaturesPage /> },
      { path: "/pricing", element: <PricingPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/security", element: <SecurityPage /> },
      { path: "/blog", element: <BlogPage /> },
      { path: "/blog/:slug", element: <BlogPostPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      // Reached from invitation emails (tenant admins and platform owners)
      { path: "/set-password", element: <SetPasswordPage /> },

      // Tenant users (signed in through /login)
      {
        element: <RequireAuth />,
        children: [
          { path: "/admin", element: <AdminDashboard /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "/admin/users", element: <UserManagement /> },
          { path: "/admin/licenses", element: <LicenseManagement /> },
          { path: "/admin/logs-reports", element: <LogsReports /> },
          { path: "/admin/settings", element: <SystemSettings /> },
          { path: "/admin/test-environments", element: <TestEnvironments /> },
          {
            path: "/admin/test-environments/live/:id",
            element: <LiveSessionPage />,
          },
          {
            path: "/admin/test-environments/compare/:id",
            element: <ComparePage />,
          },
          {
            path: "/admin/test-environments/visual/:id",
            element: <VisualRunPage />,
          },
          {
            path: "/admin/test-environments/analytics/:id",
            element: <AnalyticsReportPage />,
          },
          {
            path: "/admin/test-environments/recorder/:id",
            element: <RecorderTestPage />,
          },
          {
            path: "/admin/test-environments/runs/:id",
            element: <TestRunPage />,
          },
          { path: "/admin/my-tester", element: <MyTester /> },
        ],
      },

      // M10 platform owners
      { path: "/owner/login", element: <OwnerLoginPage /> },
      {
        element: <RequireOwner />,
        children: [
          {
            element: <OwnerLayout />,
            children: [
              { path: "/owner", element: <OwnerOverviewPage /> },
              { path: "/owner/tenants", element: <OwnerTenantsPage /> },
              { path: "/owner/plans", element: <OwnerPlansPage /> },
              { path: "/owner/licenses", element: <OwnerLicensesPage /> },
              { path: "/owner/owners", element: <OwnerOwnersPage /> },
              { path: "/owner/messages", element: <OwnerMessagesPage /> },
              { path: "/owner/blogs", element: <OwnerBlogsPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
