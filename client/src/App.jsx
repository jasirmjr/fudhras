import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { PageLoader } from "./components/common/Spinner";
import ProtectedRoute from "./components/common/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";

// Member and admin screens load only when opened, so visitors download less.
const MemberLayout = lazy(() => import("./components/layout/MemberLayout"));
const AdminLayout = lazy(() => import("./components/layout/AdminLayout"));

const DashboardPage = lazy(() => import("./pages/user/DashboardPage"));
const CategoryPage = lazy(() => import("./pages/user/CategoryPage"));
const WatchPage = lazy(() => import("./pages/user/WatchPage"));
const AccountPage = lazy(() => import("./pages/user/AccountPage"));

const AdminOverviewPage = lazy(() => import("./pages/admin/AdminOverviewPage"));
const AdminCategoriesPage = lazy(
  () => import("./pages/admin/AdminCategoriesPage"),
);
const AdminVideosPage = lazy(() => import("./pages/admin/AdminVideosPage"));
const AdminInstitutesPage = lazy(
  () => import("./pages/admin/AdminInstitutesPage"),
);
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminOrdersPage = lazy(() => import("./pages/admin/AdminOrdersPage"));
const AdminCommentsPage = lazy(() => import("./pages/admin/AdminCommentsPage"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage"));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Visitors and members: categories with story rows; /story/:id opens the reel viewer */}
        <Route path="/" element={<HomePage />} />
        <Route path="/story/:id" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Members (purchased) */}
        <Route element={<ProtectedRoute role="member" />}>
          <Route path="/dashboard" element={<MemberLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="category/:slug" element={<CategoryPage />} />
            <Route path="watch/:id" element={<WatchPage />} />
            <Route path="account" element={<AccountPage />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="videos" element={<AdminVideosPage />} />
            <Route path="institutes" element={<AdminInstitutesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="comments" element={<AdminCommentsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
