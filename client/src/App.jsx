import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import MemberLayout from './components/layout/MemberLayout';
import AdminLayout from './components/layout/AdminLayout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

import DashboardPage from './pages/user/DashboardPage';
import CategoryPage from './pages/user/CategoryPage';
import WatchPage from './pages/user/WatchPage';
import AccountPage from './pages/user/AccountPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminVideosPage from './pages/admin/AdminVideosPage';
import AdminInstitutesPage from './pages/admin/AdminInstitutesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCommentsPage from './pages/admin/AdminCommentsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Visitors */}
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
  );
}
