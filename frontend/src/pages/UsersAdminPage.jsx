import React, { useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { adminUserService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const csvEscape = (value) => {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const UsersAdminPage = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    todaySignups: 0,
    weekSignups: 0,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    limit: 20,
  });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [exporting, setExporting] = useState(false);

  const loadUsers = async (targetPage = page, targetSearch = searchQuery, targetStatus = statusFilter) => {
    setLoading(true);
    try {
      const res = await adminUserService.getAll({
        page: targetPage,
        limit: 20,
        search: targetSearch,
        status: targetStatus,
      });
      setUsers(res.users);
      setStats(res.statistics);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load registered users'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(page, searchQuery, statusFilter);
  }, [page, searchQuery, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleToggleBlock = async (user) => {
    setActionId(user._id);
    try {
      if (user.isBlocked) {
        await adminUserService.unblock(user._id);
        toast.success(`${user.name} unblocked`);
      } else {
        await adminUserService.block(user._id);
        toast.success(`${user.name} blocked`);
      }
      await loadUsers(page, searchQuery, statusFilter);
      if (selectedUser && selectedUser._id === user._id) {
        setSelectedUser((prev) => (prev ? { ...prev, isBlocked: !user.isBlocked } : null));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update user status'));
    } finally {
      setActionId(null);
    }
  };

  const handleOpenDetail = async (user) => {
    setSelectedUser(user);
    try {
      const full = await adminUserService.getById(user._id);
      if (full) setSelectedUser(full);
    } catch {
      // Keep summary data if detail request fails
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await adminUserService.getAll({
        page: 1,
        limit: 100,
        search: searchQuery,
        status: statusFilter,
      });
      const header = [
        'Name',
        'Email',
        'Status',
        'Signup Date',
        'Last Login',
        'Ishta Devta',
        'Jaap Total',
        'Jaap Streak',
        'Punya Points',
        'Referral Code',
        'Referrals',
        'Quiz High Score',
      ];
      const rows = (res.users || []).map((u) => [
        u.name || '',
        u.email || '',
        u.isBlocked ? 'Blocked' : 'Active',
        formatDate(u.createdAt),
        formatDate(u.lastLoginAt),
        u.progress?.ishtaDevtaName || '',
        u.progress?.jaapTotal ?? 0,
        u.progress?.jaapStreak ?? 0,
        u.progress?.punyaPoints ?? 0,
        u.progress?.referralCode || '',
        u.progress?.referralCount ?? 0,
        u.progress?.quizHighScore ?? 0,
      ]);
      const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `divine-bhakti-users-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${rows.length} users to CSV`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'CSV export failed'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Users className="h-6 w-6 text-[#E9A832]" />
            Registered Users (Signups)
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            View every signed-up devotee, signup date, Jaap/Punya progress, referrals &amp; manage access.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-xl border border-[#E9A832]/35 bg-[#E9A832]/15 px-4 py-2 text-sm font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            onClick={() => loadUsers(page, searchQuery, statusFilter)}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#C8B6D8] hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E9A832]/25 bg-[#230E34]/85 p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#C8B6D8]/75">
            <Users className="h-3.5 w-3.5 text-[#E9A832]" /> Total Signups
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#FEDB7A]">{stats.totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-emerald-400/25 bg-[#230E34]/85 p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#C8B6D8]/75">
            <UserPlus className="h-3.5 w-3.5 text-emerald-300" /> Today&apos;s Signups
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-300">{stats.todaySignups || 0}</p>
        </div>
        <div className="rounded-2xl border border-sky-400/25 bg-[#230E34]/85 p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#C8B6D8]/75">
            <UserCheck className="h-3.5 w-3.5 text-sky-300" /> Last 7 Days
          </p>
          <p className="mt-1 text-2xl font-extrabold text-sky-300">{stats.weekSignups || 0}</p>
        </div>
        <div className="rounded-2xl border border-white/15 bg-[#230E34]/85 p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#C8B6D8]/75">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Active
          </p>
          <p className="mt-1 text-2xl font-extrabold text-white">{stats.activeUsers}</p>
        </div>
        <div className="rounded-2xl border border-rose-400/25 bg-[#230E34]/85 p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#C8B6D8]/75">
            <Ban className="h-3.5 w-3.5 text-rose-300" /> Blocked
          </p>
          <p className="mt-1 text-2xl font-extrabold text-rose-300">{stats.blockedUsers}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 min-w-[240px] gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8B6D8]/60" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-white/10 bg-black/25 py-2 pl-9 pr-3 text-sm text-white focus:border-[#E9A832] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#E9A832] px-4 py-2 text-sm font-semibold text-[#1A0B26]"
          >
            Search
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSearchQuery('');
                setPage(1);
              }}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#C8B6D8]"
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'blocked', label: 'Blocked' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                statusFilter === tab.key
                  ? 'bg-[#E9A832] text-[#1A0B26]'
                  : 'border border-white/15 bg-white/5 text-[#C8B6D8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85">
        {loading ? (
          <p className="p-8 text-center text-sm text-[#C8B6D8]">Loading registered users...</p>
        ) : users.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#C8B6D8]/75">
            No users found matching your filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-white/10 bg-black/25 text-xs uppercase tracking-wider text-[#FEDB7A]/85">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Signup Date</th>
                  <th className="px-4 py-3">Ishta Devta</th>
                  <th className="px-4 py-3">Jaap / Punya</th>
                  <th className="px-4 py-3">Referral</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/90">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#FEDB7A]">{u.name || 'Devotee'}</p>
                      <p className="text-xs text-[#C8B6D8]/80">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#C8B6D8]">
                      <p>{formatDate(u.createdAt)}</p>
                      {u.lastLoginAt && (
                        <p className="text-[11px] text-white/50">Last: {formatDate(u.lastLoginAt)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-white/85">
                      {u.progress?.ishtaDevtaName || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-amber-200">
                        📿 {u.progress?.jaapTotal ?? 0} Jaap
                      </p>
                      <p className="text-[11px] text-emerald-300">
                        ✨ {u.progress?.punyaPoints ?? 0} Punya • 🔥 {u.progress?.jaapStreak ?? 1}d
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {u.progress?.referralCode ? (
                        <>
                          <p className="font-mono text-[#FEDB7A]">{u.progress.referralCode}</p>
                          <p className="text-[11px] text-[#C8B6D8]/70">
                            {u.progress.referralCount || 0} invites
                          </p>
                        </>
                      ) : (
                        <span className="text-white/40">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.isBlocked
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                            : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                        }`}
                      >
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(u)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[#FEDB7A] hover:bg-white/10"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          disabled={actionId === u._id}
                          onClick={() => handleToggleBlock(u)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold disabled:opacity-50 ${
                            u.isBlocked
                              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                              : 'border-rose-400/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                          }`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-[#C8B6D8]">
            <span>
              Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalUsers} users)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1 disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#E9A832]/35 bg-[#230E34] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#FEDB7A]">{selectedUser.name}</h2>
                <p className="text-sm text-[#C8B6D8]">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Signup Date</p>
                <p className="mt-0.5 font-semibold text-white">{formatDate(selectedUser.createdAt)}</p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Last Login</p>
                <p className="mt-0.5 font-semibold text-white">{formatDate(selectedUser.lastLoginAt)}</p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Ishta Devta</p>
                <p className="mt-0.5 font-semibold text-[#FEDB7A]">{selectedUser.progress?.ishtaDevtaName || '—'}</p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Jaap Total / Today</p>
                <p className="mt-0.5 font-semibold text-amber-200">
                  {selectedUser.progress?.jaapTotal ?? 0} / {selectedUser.progress?.jaapToday ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Punya Points / Streak</p>
                <p className="mt-0.5 font-semibold text-emerald-300">
                  {selectedUser.progress?.punyaPoints ?? 0} • {selectedUser.progress?.jaapStreak ?? 1} days
                </p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Quiz High Score / Lekhan</p>
                <p className="mt-0.5 font-semibold text-sky-300">
                  {selectedUser.progress?.quizHighScore ?? 0} / {selectedUser.progress?.likhitTotal ?? 0}
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-black/25 p-3">
                <p className="text-[#C8B6D8]/70">Referral Code &amp; Invites</p>
                <p className="mt-0.5 font-mono font-semibold text-[#FEDB7A]">
                  {selectedUser.progress?.referralCode || 'Not generated yet'} ({selectedUser.progress?.referralCount || 0} invites)
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleToggleBlock(selectedUser)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                  selectedUser.isBlocked
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {selectedUser.isBlocked ? 'Unblock User' : 'Block User'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#C8B6D8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersAdminPage;
