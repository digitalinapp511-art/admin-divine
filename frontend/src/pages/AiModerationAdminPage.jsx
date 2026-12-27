import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flag, RefreshCw, Save, ShieldCheck, XCircle } from 'lucide-react';
import { aiSuiteService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const TOGGLE_ITEMS = [
  { key: 'voiceJaapEnabled', label: 'AI Voice Jaap Counter' },
  { key: 'pronunciationCoachEnabled', label: 'Mantra Pronunciation Coach' },
  { key: 'morningBriefingEnabled', label: 'Morning Puja Briefing (TTS)' },
  { key: 'aiStudioEnabled', label: 'AI Status & Wallpaper Studio' },
  { key: 'moodSearchEnabled', label: 'Mood Semantic Search' },
  { key: 'shlokaScannerEnabled', label: 'AI Shloka Scanner (OCR)' },
];

const AiModerationAdminPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({ open: 0, reviewed: 0, dismissed: 0 });
  const [stats, setStats] = useState(null);
  const [clearingCache, setClearingCache] = useState(false);
  const [keywordsText, setKeywordsText] = useState('');
  const [config, setConfig] = useState({
    voiceJaapEnabled: true,
    pronunciationCoachEnabled: true,
    morningBriefingEnabled: true,
    aiStudioEnabled: true,
    moodSearchEnabled: true,
    shlokaScannerEnabled: true,
    dailyStudioFreeLimit: 1,
    bhaktiPlusLabel: 'Bhakti Plus (₹49/माह) — असीमित HD AI कार्ड्स',
  });

  const loadAll = async (statusFilter = filter) => {
    setLoading(true);
    try {
      const [cfg, repData, advStats] = await Promise.all([
        aiSuiteService.getConfig(),
        aiSuiteService.getReports(statusFilter),
        aiSuiteService.getStats().catch(() => null),
      ]);
      if (cfg) {
        setConfig({
          voiceJaapEnabled: cfg.voiceJaapEnabled !== false,
          pronunciationCoachEnabled: cfg.pronunciationCoachEnabled !== false,
          morningBriefingEnabled: cfg.morningBriefingEnabled !== false,
          aiStudioEnabled: cfg.aiStudioEnabled !== false,
          moodSearchEnabled: cfg.moodSearchEnabled !== false,
          shlokaScannerEnabled: cfg.shlokaScannerEnabled !== false,
          dailyStudioFreeLimit: cfg.dailyStudioFreeLimit ?? 1,
          bhaktiPlusLabel:
            cfg.bhaktiPlusLabel || 'Bhakti Plus (₹49/माह) — असीमित HD AI कार्ड्स',
        });
        setKeywordsText((cfg.blockedKeywords || []).join(', '));
      }
      setReports(repData.reports);
      setCounts(repData.counts);
      if (advStats) setStats(advStats);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load AI controls'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(filter);
  }, [filter]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const blockedKeywords = keywordsText
        .split(',')
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean);
      const updated = await aiSuiteService.updateConfig({
        ...config,
        dailyStudioFreeLimit: Number(config.dailyStudioFreeLimit) || 0,
        blockedKeywords,
      });
      if (updated) {
        setKeywordsText((updated.blockedKeywords || []).join(', '));
      }
      toast.success('AI controls, quotas & safety filters updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save AI settings'));
    } finally {
      setSaving(false);
    }
  };

  const handleReportAction = async (id, status) => {
    try {
      await aiSuiteService.updateReport(id, { status });
      toast.success(`Report marked as ${status}`);
      await loadAll(filter);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Action failed'));
    }
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    try {
      const res = await aiSuiteService.clearCache();
      toast.success(res?.message || 'AI cache cleared!');
      await loadAll(filter);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not clear AI cache'));
    } finally {
      setClearingCache(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <ShieldCheck className="h-6 w-6 text-[#E9A832]" />
            AI Suite Controls &amp; Play Policy Moderation
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Manage feature toggles, daily free AI quotas, blocked safety keywords &amp; flagged AI outputs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadAll(filter)}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-amber-400/25 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Open Reports</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-300">{counts.open}</p>
        </div>
        <div className="rounded-2xl border border-emerald-400/25 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Reviewed</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-300">{counts.reviewed}</p>
        </div>
        <div className="rounded-2xl border border-white/15 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Dismissed</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C8B6D8]">{counts.dismissed}</p>
        </div>
        <div className="rounded-2xl border border-[#E9A832]/25 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Cached Briefings</p>
          <p className="mt-1 text-2xl font-extrabold text-[#FEDB7A]">{stats?.briefingCacheCount ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-sky-400/25 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Cached AI Tools</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-300">{stats?.advancedCacheCount ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-purple-400/25 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">RAG Books</p>
          <p className="mt-1 text-2xl font-extrabold text-purple-300">{stats?.booksCount ?? 0}</p>
        </div>
      </div>

      {stats && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8B6D8]">
            <span className="font-bold text-[#FEDB7A]">Cache Breakdown:</span>
            {(stats.byFeature || []).length === 0 ? (
              <span>No cached AI entries yet</span>
            ) : (
              (stats.byFeature || []).map((f) => (
                <span key={f._id} className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">
                  {f._id}: {f.count}
                </span>
              ))
            )}
          </div>
          <button
            type="button"
            disabled={clearingCache}
            onClick={handleClearCache}
            className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
          >
            {clearingCache ? 'Clearing...' : 'Clear AI Cache'}
          </button>
        </div>
      )}

      {/* AI Feature Controls & Safety Filters */}
      <form
        onSubmit={handleSaveConfig}
        className="space-y-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5"
      >
        <h2 className="text-base font-bold text-[#FEDB7A]">1. AI Module Toggles, Quota &amp; Safety Filter</h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOGGLE_ITEMS.map((item) => (
            <label
              key={item.key}
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                config[item.key]
                  ? 'border-[#E9A832]/50 bg-[#E9A832]/15 text-[#FEDB7A]'
                  : 'border-white/10 bg-black/20 text-[#C8B6D8]/70'
              }`}
            >
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(config[item.key])}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="h-4 w-4 accent-[#E9A832]"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#FEDB7A]/90">
              AI Status Studio Daily Free Limit (per user)
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={config.dailyStudioFreeLimit}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, dailyStudioFreeLimit: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#FEDB7A]/90">
              Bhakti Plus Upgrade Message
            </label>
            <input
              type="text"
              value={config.bhaktiPlusLabel}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, bhaktiPlusLabel: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#FEDB7A]/90">
            Blocked Input Keywords (comma-separated safety filter)
          </label>
          <textarea
            rows={2}
            value={keywordsText}
            onChange={(e) => setKeywordsText(e.target.value)}
            placeholder="suicide, porn, nsfw, abuse..."
            className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save AI Settings'}
          </button>
        </div>
      </form>

      {/* Flagged AI Outputs List */}
      <div className="space-y-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#FEDB7A]">
            <Flag className="h-4 w-4 text-rose-300" />
            2. Flagged AI Outputs (User Reports)
          </h2>
          <div className="flex gap-2">
            {['all', 'open', 'reviewed', 'dismissed'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                  filter === s
                    ? 'bg-[#E9A832] text-[#1A0B26]'
                    : 'border border-white/10 bg-white/5 text-[#C8B6D8]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[#C8B6D8]">Loading reports...</p>
        ) : reports.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-black/20 p-6 text-center text-sm text-[#C8B6D8]/75">
            No flagged AI reports found for &quot;{filter}&quot;.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r._id}
                className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E9A832]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#FEDB7A]">
                      {r.module}
                    </span>
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
                      {r.reason}
                    </span>
                    <span className="text-[11px] text-[#C8B6D8]/60">
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] capitalize text-white/80">
                    {r.status}
                  </span>
                </div>
                {r.prompt && (
                  <p className="text-xs text-[#C8B6D8]">
                    <strong className="text-white">Prompt:</strong> {r.prompt}
                  </p>
                )}
                {r.output && (
                  <p className="text-xs text-white/85 whitespace-pre-wrap">
                    <strong className="text-[#FEDB7A]">Output:</strong> {r.output}
                  </p>
                )}
                {r.details && (
                  <p className="text-xs text-amber-200">
                    <strong>User note:</strong> {r.details}
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleReportAction(r._id, 'reviewed')}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Reviewed
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReportAction(r._id, 'dismissed')}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[#C8B6D8] hover:bg-white/10"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AiModerationAdminPage;
