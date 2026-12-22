import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Music, Plus, Search } from 'lucide-react';
import RingtoneTable from '../components/ringtones/RingtoneTable';
import AudioPlayerBar from '../components/ringtones/AudioPlayerBar';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import { ringtoneService } from '../services/ringtoneService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const RingtonesListPage = () => {
  const { toast } = useToast();
  const requestSeqRef = useRef(0);

  const [ringtones, setRingtones] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });

  // Audio player state
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Action states
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchRingtones = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    try {
      const res = await ringtoneService.getAll({
        page,
        limit: 10,
        search: debouncedSearch.trim(),
      });
      if (requestSeqRef.current !== seq) return;
      setRingtones(res.ringtones || res.data || []);
      const resolvedPage = res.pagination?.page;
      if (resolvedPage && resolvedPage !== page) {
        setPage(resolvedPage);
      }
      setPagination({
        total: res.pagination?.total ?? res.total ?? 0,
        totalPages: res.pagination?.totalPages ?? res.totalPages ?? 1,
        limit: res.pagination?.limit ?? 10,
      });
    } catch (err) {
      if (requestSeqRef.current !== seq) return;
      toast.error(extractErrorMessage(err, 'Failed to fetch ringtones.'));
    } finally {
      if (requestSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, toast]);

  useEffect(() => {
    fetchRingtones();
  }, [fetchRingtones]);

  const handlePlayToggle = (item) => {
    if (currentTrack?._id === item._id) {
      setIsPlaying((prev) => !prev);
    } else {
      setCurrentTrack(item);
      setIsPlaying(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await ringtoneService.remove(deleteTarget._id);
      if (currentTrack?._id === deleteTarget._id) {
        setCurrentTrack(null);
        setIsPlaying(false);
      }
      toast.success(`"${deleteTarget.title}" deleted successfully.`);
      setDeleteTarget(null);
      fetchRingtones();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete ringtone.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={`space-y-6 ${currentTrack ? 'pb-24' : ''}`}>
      {/* Toolbar */}
      <div className="divine-card flex flex-col gap-4 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">All Ringtones</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {pagination.total} devotional {pagination.total === 1 ? 'ringtone' : 'ringtones'} in library
            </p>
          </div>

          <Link to="/ringtones/add" className="btn-gold">
            <Plus className="h-4 w-4" />
            Add Ringtone
          </Link>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ringtones by title..."
            className="divine-input pl-10"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Fetching ringtones..." />
      ) : ringtones.length === 0 ? (
        <EmptyState
          icon={Music}
          title="No ringtones found"
          description={
            debouncedSearch
              ? 'No ringtones match your search query.'
              : 'Upload your first devotional ringtone to play and publish it to Divine Bhakti.'
          }
          action={
            <Link to="/ringtones/add" className="btn-gold">
              <Plus className="h-4 w-4" />
              Add Ringtone
            </Link>
          }
        />
      ) : (
        <RingtoneTable
          ringtones={ringtones}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayToggle={handlePlayToggle}
          onDelete={setDeleteTarget}
        />
      )}

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        limit={pagination.limit}
        onPageChange={setPage}
      />

      {/* Sticky Audio Player */}
      <AudioPlayerBar
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={setIsPlaying}
        onClose={() => {
          setIsPlaying(false);
          setCurrentTrack(null);
        }}
      />

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Ringtone"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will permanently remove its audio file and cover image from Cloudinary.`}
        confirmLabel="Delete Ringtone"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default RingtonesListPage;
