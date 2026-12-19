import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, FolderKanban, Image, Layers, Music, RefreshCw, Sparkles } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import QuickUploadPanel from '../components/dashboard/QuickUploadPanel';
import RecentItemsCard from '../components/dashboard/RecentItemsCard';
import QuickUploadModal from '../components/dashboard/QuickUploadModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { dashboardService } from '../services/dashboardService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const DashboardPage = () => {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickMode, setQuickMode] = useState(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await dashboardService.getStats();
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading Divine Bhakti analytics..." />;
  }

  const stats = data?.stats || {};
  const recentWallpapers = data?.recentWallpapers || [];
  const recentRingtones = data?.recentRingtones || [];
  const recentSliders = data?.recentSliders || [];
  const recentMantras = data?.recentMantras || [];
  const categoriesSummary = data?.categories || {};

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="divine-card relative overflow-hidden border-[#E9A832]/25 p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#E9A832]/12 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E9A832]/30 bg-[#E9A832]/10 px-3 py-1 text-xs font-semibold text-[#FEDB7A]">
              <Sparkles className="h-3.5 w-3.5" /> Divine Bhakti Content Studio
            </div>
            <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
              Sacred Media Control Center
            </h2>
            <p className="mt-1 text-sm text-[#C8B6D8]/85">
              Manage devotional wallpapers, bhajan ringtones, categories, subcategories, sliders &amp; mantras live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#E9A832]/20 bg-[#1A0B26]/70 px-3.5 py-2 text-xs text-[#C8B6D8]">
              <FolderKanban className="h-4 w-4 text-[#E9A832]" />
              <span>
                <strong className="text-white">{categoriesSummary.total || stats.totalCategories || 0}</strong> Categories
              </span>
            </div>
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="btn-secondary"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Wallpapers"
          value={stats.totalWallpapers ?? 0}
          icon={Image}
          accent="gold"
          subtitle="Cloudinary Gallery"
          trendLabel="Live"
        />
        <StatCard
          title="Total Ringtones"
          value={stats.totalRingtones ?? 0}
          icon={Music}
          accent="orange"
          subtitle="Audio + Cover Art"
          trendLabel="Live"
        />
        <StatCard
          title="Categories"
          value={stats.totalCategories ?? 0}
          icon={FolderKanban}
          accent="emerald"
          subtitle={`${stats.totalSubcategories ?? 0} subcategories`}
          trendLabel="Taxonomy"
        />
        <StatCard
          title="Sliders & Mantras"
          value={(stats.totalSliders ?? 0) + (stats.totalMantras ?? 0)}
          icon={BookOpen}
          accent="gold"
          subtitle={`${stats.totalSliders ?? 0} sliders • ${stats.totalMantras ?? 0} mantras`}
          trendLabel="Sacred"
        />
      </div>

      {/* Quick Upload Sections */}
      <QuickUploadPanel
        onQuickWallpaper={() => setQuickMode('wallpaper')}
        onQuickRingtone={() => setQuickMode('ringtone')}
      />

      {/* Recently Added Media */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecentItemsCard
          title="Recent Wallpapers"
          viewAllLink="/wallpapers"
          addLink="/wallpapers/add"
          type="wallpaper"
          items={recentWallpapers}
        />
        <RecentItemsCard
          title="Recent Ringtones"
          viewAllLink="/ringtones"
          addLink="/ringtones/add"
          type="ringtone"
          items={recentRingtones}
        />
        <RecentItemsCard
          title="Recent Sliders"
          viewAllLink="/sliders"
          type="slider"
          items={recentSliders}
        />
        <RecentItemsCard
          title="Recent Mantras"
          viewAllLink="/mantras"
          type="mantra"
          items={recentMantras}
        />
      </div>

      {/* Quick Upload Modal */}
      <QuickUploadModal
        mode={quickMode}
        onClose={() => setQuickMode(null)}
        onSuccess={() => loadDashboard(true)}
      />
    </div>
  );
};

export default DashboardPage;
