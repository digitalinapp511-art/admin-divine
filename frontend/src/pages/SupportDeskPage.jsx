import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import { supportService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const STATUS_META = {
  open: { label: 'Open', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/35' },
  in_progress: { label: 'In Progress', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/35' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35' },
  closed: { label: 'Closed', cls: 'bg-white/10 text-[#C8B6D8] border-white/20' },
};

const PRIORITY_META = {
  high: 'bg-rose-500/20 text-rose-200',
  medium: 'bg-amber-500/20 text-amber-200',
  low: 'bg-emerald-500/20 text-emerald-200',
};

const CATEGORY_LABELS = {
  technical: 'Technical',
  payment: 'Payment / Plan',
  content: 'Content',
  account: 'Account',
  suggestion: 'Suggestion',
  other: 'Other',
};

const STATUS_FILTERS = ['all', 'open', 'in_progress', 'resolved', 'closed'];

const formatDateTime = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

const SupportDeskPage = () => {
  const { toast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedTicket = tickets.find((t) => t._id === selectedId) || null;

  const loadTickets = async (opts = {}) => {
    setLoading(true);
    try {
      const nextStatus = opts.status ?? statusFilter;
      const nextSearch = opts.search ?? search;
      const res = await supportService.getAll({ status: nextStatus, search: nextSearch });
      setTickets(res.tickets);
      setStats(res.stats);
      setSelectedId((prev) => {
        if (prev && res.tickets.some((t) => t._id === prev)) return prev;
        return res.tickets[0]?._id || null;
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load support tickets'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets({ status: statusFilter });
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTickets({ status: statusFilter, search });
  };

  const handleUpdate = async (id, payload, successMsg) => {
    setSaving(true);
    try {
      const res = await supportService.update(id, payload);
      const updated = res?.ticket;
      if (updated) {
        setTickets((prev) => prev.map((t) => (t._id === id ? updated : t)));
      }
      if (successMsg) toast.success(successMsg);
      await loadTickets({ status: statusFilter, search });
      return true;
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update ticket'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSendReply = async (resolveAfter = false) => {
    if (!selectedTicket) return;
    const trimmed = replyText.trim();
    if (!trimmed) {
      toast.error('Please write a reply message');
      return;
    }
    const payload = {
      adminReply: trimmed,
      ...(resolveAfter ? { status: 'resolved' } : {}),
    };
    const ok = await handleUpdate(
      selectedTicket._id,
      payload,
      resolveAfter ? 'Reply sent & ticket resolved!' : 'Reply sent to devotee!'
    );
    if (ok) setReplyText('');
  };

  const handleDelete = async (id) => {
    try {
      await supportService.remove(id);
      toast.success('Support ticket deleted');
      setSelectedId(null);
      await loadTickets({ status: statusFilter, search });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Headphones className="h-6 w-6 text-[#E9A832]" />
            Devotee Support Desk
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Manage user help requests, payment queries, suggestions &amp; send direct replies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadTickets({ status: statusFilter, search })}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Tickets', value: stats.total, color: 'text-[#FEDB7A]' },
          { label: 'Open', value: stats.open, color: 'text-amber-300' },
          { label: 'In Progress', value: stats.in_progress, color: 'text-sky-300' },
          { label: 'Resolved', value: stats.resolved, color: 'text-emerald-300' },
          { label: 'Closed', value: stats.closed, color: 'text-[#C8B6D8]' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-4"
          >
            <p className="text-xs text-[#C8B6D8]/75">{kpi.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-[#E9A832] text-[#1A0B26]'
                  : 'border border-white/15 bg-white/5 text-[#C8B6D8] hover:bg-white/10'
              }`}
            >
              {st === 'in_progress' ? 'In Progress' : st}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#C8B6D8]/60" />
            <input
              type="text"
              placeholder="Search ID, name, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/25 py-2 pl-9 pr-3 text-sm text-white placeholder-[#C8B6D8]/50 focus:border-[#E9A832] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl border border-[#E9A832]/30 bg-[#E9A832]/15 px-4 py-2 text-xs font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25"
          >
            Search
          </button>
        </form>
      </div>

      {/* Split Workspace */}
      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading support tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-10 text-center text-sm text-[#C8B6D8]">
          No support tickets found. Tickets submitted from the Flutter app will appear here!
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Ticket List */}
          <div className="space-y-2.5 lg:col-span-5">
            {tickets.map((t) => {
              const sm = STATUS_META[t.status] || STATUS_META.open;
              const active = t._id === selectedId;
              return (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => setSelectedId(t._id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-[#E9A832] bg-[#311646]/90 shadow-gold'
                      : 'border-white/10 bg-[#230E34]/75 hover:border-[#E9A832]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#E9A832]">
                      {t.ticketId}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${sm.cls}`}>
                      {sm.label}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-semibold text-white">{t.subject}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#C8B6D8]/80">{t.message}</p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#C8B6D8]/70">
                    <span>{t.name} • {CATEGORY_LABELS[t.category] || t.category}</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {(t.replies || []).length}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ticket Detail & Reply Panel */}
          <div className="lg:col-span-7">
            {selectedTicket ? (
              <div className="space-y-4 rounded-2xl border border-[#E9A832]/25 bg-[#230E34] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#E9A832]">{selectedTicket.ticketId}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_META[selectedTicket.priority] || PRIORITY_META.medium}`}>
                        {selectedTicket.priority}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#FEDB7A]">
                        {CATEGORY_LABELS[selectedTicket.category] || selectedTicket.category}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-white">{selectedTicket.subject}</h2>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#C8B6D8]">
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-[#E9A832]" /> {selectedTicket.name}</span>
                      {selectedTicket.email && (
                        <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-[#E9A832]" /> {selectedTicket.email}</span>
                      )}
                      {selectedTicket.phone && (
                        <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-[#E9A832]" /> {selectedTicket.phone}</span>
                      )}
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#E9A832]" /> {formatDateTime(selectedTicket.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedTicket._id)}
                    className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/20"
                    title="Delete ticket"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Status / Priority Controls */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#C8B6D8]/70">
                      Status
                    </label>
                    <select
                      disabled={saving}
                      value={selectedTicket.status}
                      onChange={(e) =>
                        handleUpdate(selectedTicket._id, { status: e.target.value }, 'Ticket status updated')
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#1B0B28] px-3 py-2 text-sm text-white focus:border-[#E9A832] focus:outline-none"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#C8B6D8]/70">
                      Priority
                    </label>
                    <select
                      disabled={saving}
                      value={selectedTicket.priority}
                      onChange={(e) =>
                        handleUpdate(selectedTicket._id, { priority: e.target.value }, 'Priority updated')
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#1B0B28] px-3 py-2 text-sm text-white focus:border-[#E9A832] focus:outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                {/* Thread */}
                <div className="max-h-80 space-y-3 overflow-y-auto rounded-xl bg-black/20 p-4">
                  <div className="rounded-xl border border-white/10 bg-[#2C1340] p-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#C8B6D8]/75">
                      <span className="font-semibold text-[#FEDB7A]">{selectedTicket.name} (Original Message)</span>
                      <span>{formatDateTime(selectedTicket.createdAt)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-white/90">{selectedTicket.message}</p>
                    {selectedTicket.screenshotUrl && (
                      <a
                        href={selectedTicket.screenshotUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block overflow-hidden rounded-lg border border-[#E9A832]/30"
                      >
                        <img
                          src={selectedTicket.screenshotUrl}
                          alt="Ticket attachment"
                          className="h-32 w-auto object-cover"
                        />
                      </a>
                    )}
                  </div>

                  {(selectedTicket.replies || []).map((r, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border p-3.5 ${
                        r.sender === 'admin'
                          ? 'ml-6 border-[#E9A832]/35 bg-[#E9A832]/15'
                          : 'mr-6 border-white/10 bg-[#2C1340]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={`font-semibold ${r.sender === 'admin' ? 'text-[#FEDB7A]' : 'text-sky-200'}`}>
                          {r.sender === 'admin' ? `${r.senderName || 'Support Team'} (Admin)` : `${r.senderName || selectedTicket.name} (User)`}
                        </span>
                        <span className="text-[#C8B6D8]/65">{formatDateTime(r.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-sm text-white/90">{r.message}</p>
                    </div>
                  ))}
                </div>

                {/* Reply Composer */}
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    placeholder="Write your reply to the devotee..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3 text-sm text-white placeholder-[#C8B6D8]/50 focus:border-[#E9A832] focus:outline-none"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSendReply(false)}
                      className="flex items-center gap-2 rounded-xl border border-[#E9A832]/40 bg-[#E9A832]/15 px-4 py-2 text-sm font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" /> Send Reply
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSendReply(true)}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-4 py-2 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Reply &amp; Resolve
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportDeskPage;
