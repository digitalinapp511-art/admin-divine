import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import WallpaperTable from '../components/wallpapers/WallpaperTable';
import WallpaperPreviewModal from '../components/wallpapers/WallpaperPreviewModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { wallpaperService } from '../services/wallpaperService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';
import { safeMediaUrl } from '../utils/security';

const WallpapersListPage = () => {
  const { toast } = useToast();
  const requestSeqRef = useRef(0);

  const [wallpapers, setWallpapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'table' | 'grid'

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 12 });

  // Actions state
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchWallpapers = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    try {
      const res = await wallpaperService.getAll({
        page,
        limit: 12,
        search: debouncedSearch.trim(),
      });
      if (requestSeqRef.current !== seq) return;
      setWallpapers(res.wallpapers || res.data || []);
      const resolvedPage = res.pagination?.page;
      if (resolvedPage && resolvedPage !== page) {
        setPage(resolvedPage);
      }
      setPagination({
        total: res.pagination?.total ?? res.total ?? 0,
        totalPages: res.pagination?.totalPages ?? res.totalPages ?? 1,
        limit: res.pagination?.limit ?? 12,
      });
    } catch (err) {
      if (requestSeqRef.current !== seq) return;
      toast.error(extractErrorMessage(err, 'Failed to fetch wallpapers.'));
    } finally {
      if (requestSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, toast]);

  useEffect(() => {
    fetchWallpapers();
  }, [fetchWallpapers]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await wallpaperService.remove(deleteTarget._id);
      toast.success(`"${deleteTarget.title}" deleted successfully.`);
      setDeleteTarget(null);
      fetchWallpapers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete wallpaper.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="divine-card flex flex-col gap-4 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">All Wallpapers</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {pagination.total} devotional {pagination.total === 1 ? 'wallpaper' : 'wallpapers'} in library
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex rounded-xl border border-[#E9A832]/20 bg-[#1A0B26]/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-[#E9A832]/20 text-[#FEDB7A]'
                    : 'text-[#C8B6D8] hover:text-white'
                }`}
                title="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'grid'
                    ? 'bg-[#E9A832]/20 text-[#FEDB7A]'
                    : 'text-[#C8B6D8] hover:text-white'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>

            <Link to="/wallpapers/add" className="btn-gold">
              <Plus className="h-4 w-4" />
              Add Wallpaper
            </Link>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wallpapers by title..."
            className="divine-input pl-10"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Fetching wallpapers..." />
      ) : wallpapers.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No wallpapers found"
          description={
            debouncedSearch
              ? 'No wallpapers match your current search query.'
              : 'Upload your first devotional wallpaper to display it in the Divine Bhakti app.'
          }
          action={
            <Link to="/wallpapers/add" className="btn-gold">
              <Plus className="h-4 w-4" />
              Add Wallpaper
            </Link>
          }
        />
      ) : viewMode === 'table' ? (
        <WallpaperTable
          wallpapers={wallpapers}
          onView={setPreviewItem}
          onDelete={setDeleteTarget}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wallpapers.map((item) => {
            const safeImg = safeMediaUrl(item.thumbnailUrl || item.imageUrl);
            return (
              <div key={item._id} className="divine-card-hover overflow-hidden flex flex-col">
                <div
                  onClick={() => setPreviewItem(item)}
                  className="group relative aspect-[3/4] cursor-pointer overflow-hidden bg-[#12071B]"
                >
                  {safeImg ? (
                    <img
                      src={safeImg}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#C8B6D8]/40">
                      <ImageIcon className="h-10 w-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A0B26] via-transparent to-transparent opacity-80" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="truncate font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#C8B6D8]/70">{formatDate(item.createdAt)}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-[#FEDB7A]"
                      title="View"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <Link
                      to={`/wallpapers/edit/${encodeURIComponent(item._id)}`}
                      className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-[#FEDB7A]"
                      title="Edit"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/15"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        limit={pagination.limit}
        onPageChange={setPage}
      />

      <WallpaperPreviewModal
        wallpaper={previewItem}
        onClose={() => setPreviewItem(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Wallpaper"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will also remove the image from Cloudinary storage.`}
        confirmLabel="Delete Wallpaper"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default WallpapersListPage;
