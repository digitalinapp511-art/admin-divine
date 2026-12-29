import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Download,
  Flame,
  Heart,
  RefreshCw,
  Share2,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { analyticsService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const formatTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const eventBadgeColor = (type) => {
  switch (type) {
    case 'favorite':
    case 'reel_like':
      return 'bg-rose-500/20 text-rose-200 border-rose-400/30';
    case 'share':
      return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30';
    case 'download':
      return 'bg-sky-500/20 text-sky-200 border-sky-400/30';
    case 'ai_use':
      return 'bg-purple-500/20 text-purple-200 border-purple-400/30';
    case 'mandir_action':
      return 'bg-orange-500/20 text-orange-200 border-orange-400/30';
    default:
      return 'bg-[#E9A832]/15 text-[#FEDB7A] border-[#E9A832]/30';
  }
};

const BarList = ({ title, icon: Icon, items, labelKey = 'name', countKey = 'count', color = 'from-[#E9A832] to-[#F67C2B]', emptyText = 'No activity data yet.' }) => {
  const max = Math.max(1, ...(items || []).map((i) => Number(i[countKey]) || 0));
  return (
    <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
        <Icon className="h-4 w-4 text-[#E9A832]" />
        {title}
      </h2>
      {!items || items.length === 0 ? (
        <p className="text-xs text-[#C8B6D8]/70">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const val = Number(item[countKey]) || 0;
            const pct = Math.max(6, Math.round((val / max) * 100));
            return (
              <div key={`${item[labelKey]}-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-white/90">{item[labelKey]}</span>
                  <span className="shrink-0 font-bold text-[#FEDB7A]">{val}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const UserAnalyticsAdminPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await analyticsService.getDashboard();
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load user analytics'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const kpis = data?.kpis || {};
  const mandir = data?.mandirStats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <BarChart3 className="h-6 w-6 text-[#E9A832]" />
            User Activity &amp; Engagement Analytics
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            See what devotees are viewing, liking, downloading, sharing &amp; which AI tools they love most.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Activity', value: kpis.totalEvents || 0, color: 'text-[#FEDB7A]' },
          { label: "Today's Activity", value: kpis.todayEvents || 0, color: 'text-emerald-300' },
          { label: 'Last 7 Days', value: kpis.weekEvents || 0, color: 'text-sky-300' },
          { label: 'Total Favorites', value: kpis.totalFavorites || 0, color: 'text-rose-300' },
          { label: 'Total Downloads', value: kpis.totalDownloads || 0, color: 'text-indigo-300' },
          { label: 'AI Cached Uses', value: kpis.aiCachedInteractions || 0, color: 'text-amber-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-4">
            <p className="text-[11px] text-[#C8B6D8]/75">{kpi.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${kpi.color}`}>
              {Number(kpi.value).toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading analytics dashboard...</p>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="grid gap-4 lg:grid-cols-2">
            <BarList
              title="Most Viewed Screens (Users Kya Dekh Rahe Hain)"
              icon={Activity}
              items={data?.topScreens}
              emptyText="New app version (v1.0.8+) se screen tracking events yahan dikhengi."
            />
            <BarList
              title="Top Liked / Used AI Features"
              icon={Sparkles}
              items={data?.topAiTools}
              color="from-purple-400 to-fuchsia-500"
              emptyText="AI tool clicks yahan automatically track honge."
            />
            <BarList
              title="Top Downloaded Items (Offline Saved)"
              icon={Download}
              items={data?.topDownloads}
              labelKey="title"
              color="from-sky-400 to-blue-500"
              emptyText="Abhi tak koi synced download record nahi hai."
            />
            <BarList
              title="Most Shared on WhatsApp"
              icon={Share2}
              items={data?.topSharedItems}
              labelKey="title"
              color="from-emerald-400 to-green-500"
              emptyText="WhatsApp share events yahan automatically dikhengi."
            />
            <BarList
              title="Favourite Ishta Devta (Across Users)"
              icon={Flame}
              items={data?.topIshtaDevta}
              color="from-orange-400 to-amber-500"
            />
            <BarList
              title="Most Liked Bhakti Status Reels"
              icon={Heart}
              items={data?.likedReels}
              labelKey="title"
              countKey="likes"
              color="from-rose-400 to-pink-500"
            />
          </div>

          {/* Digital Mandir Counters */}
          <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
              <Flame className="h-4 w-4 text-orange-300" />
              Digital Mandir Engagement
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Bell Rings', val: mandir.totalBellRings || 0 },
                { label: 'Shankh Plays', val: mandir.totalShankhPlays || 0 },
                { label: 'Flower Offerings', val: mandir.totalFlowerOfferings || 0 },
                { label: 'Aartis Performed', val: mandir.totalAartis || 0 },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-black/25 p-3">
                  <p className="text-xs text-[#C8B6D8]/75">{m.label}</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#FEDB7A]">{m.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Top Devotees & Blessed Prayers */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
                <Trophy className="h-4 w-4 text-[#E9A832]" />
                Top Active Devotees
              </h2>
              {!data?.topDevotees?.length ? (
                <p className="text-xs text-[#C8B6D8]/70">No active progress records yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.topDevotees.map((u, idx) => (
                    <div key={`${u.email}-${idx}`} className="flex items-center justify-between rounded-xl bg-black/25 px-3 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{idx + 1}. {u.name}</p>
                        <p className="text-[11px] text-[#C8B6D8]/70">{u.ishtaDevta} • Quiz: {u.quizHighScore}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-amber-200">{u.jaapTotal} Jaap</p>
                        <p className="text-[11px] text-emerald-300">{u.punyaPoints} Punya</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
                <Heart className="h-4 w-4 text-rose-300" />
                Most Blessed Prayers
              </h2>
              {!data?.blessedPrayers?.length ? (
                <p className="text-xs text-[#C8B6D8]/70">No prayers yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.blessedPrayers.map((p) => (
                    <div key={p.id} className="rounded-xl bg-black/25 px-3 py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#FEDB7A]">{p.name}</span>
                        <span className="font-bold text-rose-300">🙏 {p.likes}</span>
                      </div>
                      <p className="mt-0.5 text-white/80 line-clamp-2">{p.prayer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Recent Activity Feed */}
          <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
              <Activity className="h-4 w-4 text-emerald-300" />
              Recent User Activity Feed (Live)
            </h2>
            {!data?.recentActivity?.length ? (
              <p className="rounded-xl bg-black/20 p-5 text-center text-xs text-[#C8B6D8]/70">
                No live event logs yet — events will automatically stream here once users open the updated app.
              </p>
            ) : (
              <div className="space-y-2">
                {data.recentActivity.map((ev, i) => (
                  <div
                    key={ev._id || i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/25 px-3.5 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${eventBadgeColor(ev.eventType)}`}>
                        {ev.eventType}
                      </span>
                      <span className="font-semibold text-white">{ev.userName || 'Guest'}</span>
                      <span className="text-[#C8B6D8]">
                        {ev.itemTitle || ev.screen || '—'}
                      </span>
                    </div>
                    <span className="text-[11px] text-white/50">{formatTime(ev.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default UserAnalyticsAdminPage;
