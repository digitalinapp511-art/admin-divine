import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/common/ToastContainer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import WallpapersListPage from './pages/WallpapersListPage';
import AddWallpaperPage from './pages/AddWallpaperPage';
import EditWallpaperPage from './pages/EditWallpaperPage';
import RingtonesListPage from './pages/RingtonesListPage';
import AddRingtonePage from './pages/AddRingtonePage';
import EditRingtonePage from './pages/EditRingtonePage';
import CategoriesPage from './pages/CategoriesPage';
import SubcategoriesPage from './pages/SubcategoriesPage';
import SlidersPage from './pages/SlidersPage';
import MantrasPage from './pages/MantrasPage';
import SettingsPage from './pages/SettingsPage';
import PostersAdminPage from './pages/PostersAdminPage';
import StatusReelsAdminPage from './pages/StatusReelsAdminPage';
import TemplesAdminPage from './pages/TemplesAdminPage';
import QuizAdminPage from './pages/QuizAdminPage';
import VratKathaAdminPage from './pages/VratKathaAdminPage';
import BalSanskarAdminPage from './pages/BalSanskarAdminPage';
import CommunityInsightsPage from './pages/CommunityInsightsPage';
import SupportDeskPage from './pages/SupportDeskPage';
import GitaLibraryAdminPage from './pages/GitaLibraryAdminPage';
import NotificationsAdminPage from './pages/NotificationsAdminPage';
import DigitalMandirAdminPage from './pages/DigitalMandirAdminPage';
import PrayerWallAdminPage from './pages/PrayerWallAdminPage';
import AiModerationAdminPage from './pages/AiModerationAdminPage';
import UsersAdminPage from './pages/UsersAdminPage';
import UserAnalyticsAdminPage from './pages/UserAnalyticsAdminPage';
import SubscriptionsAdminPage from './pages/SubscriptionsAdminPage';
import AppUpdateAdminPage from './pages/AppUpdateAdminPage';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <ToastContainer />
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="users" element={<UsersAdminPage />} />
              <Route path="analytics" element={<UserAnalyticsAdminPage />} />
              <Route path="subscriptions" element={<SubscriptionsAdminPage />} />
              <Route path="app-update" element={<AppUpdateAdminPage />} />

              <Route path="wallpapers" element={<WallpapersListPage />} />
              <Route path="wallpapers/add" element={<AddWallpaperPage />} />
              <Route path="wallpapers/edit/:id" element={<EditWallpaperPage />} />

              <Route path="ringtones" element={<RingtonesListPage />} />
              <Route path="ringtones/add" element={<AddRingtonePage />} />
              <Route path="ringtones/edit/:id" element={<EditRingtonePage />} />

              <Route path="categories" element={<CategoriesPage />} />
              <Route path="subcategories" element={<SubcategoriesPage />} />
              <Route path="sliders" element={<SlidersPage />} />
              <Route path="mantras" element={<MantrasPage />} />
              <Route path="posters" element={<PostersAdminPage />} />
              <Route path="status-reels" element={<StatusReelsAdminPage />} />
              <Route path="temples" element={<TemplesAdminPage />} />
              <Route path="digital-mandir" element={<DigitalMandirAdminPage />} />
              <Route path="prayers" element={<PrayerWallAdminPage />} />
              <Route path="ai-controls" element={<AiModerationAdminPage />} />
              <Route path="quiz" element={<QuizAdminPage />} />
              <Route path="vrat-katha" element={<VratKathaAdminPage />} />
              <Route path="gita-library" element={<GitaLibraryAdminPage />} />
              <Route path="bal-sanskar" element={<BalSanskarAdminPage />} />
              <Route path="insights" element={<CommunityInsightsPage />} />
              <Route path="notifications" element={<NotificationsAdminPage />} />
              <Route path="support" element={<SupportDeskPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
