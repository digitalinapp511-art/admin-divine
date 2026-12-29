import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  Rocket,
  Save,
  Smartphone,
} from 'lucide-react';
import { appConfigService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const AppUpdateAdminPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    latestVersion: '1.0.8',
    latestBuildNumber: 9,
    minBuildNumber: 1,
    isUpdateApproved: false,
    forceUpdate: false,
    updateTitle: 'नया अपडेट उपलब्ध है! ✨',
    updateMessage:
      'बेहतर अनुभव, नए फीचर्स और सुधारों के लिए कृपया Divine Bhakti ऐप का नया संस्करण Google Play Store से अपडेट करें।',
    releaseNotes: '',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=in.digitalinapp.divinebhakti&hl=en_IN',
    aiRequiresSubscription: true,
    dailyFreeAiLimit: 0,
    referralThreshold: 5,
    referralRewardDays: 7,
  });

  const loadConfig = async () => {
    setLoading(true);
    try {
      const cfg = await appConfigService.get();
      if (cfg) {
        setForm({
          latestVersion: cfg.latestVersion || '1.0.8',
          latestBuildNumber: Number(cfg.latestBuildNumber || 9),
          minBuildNumber: Number(cfg.minBuildNumber || 1),
          isUpdateApproved: Boolean(cfg.isUpdateApproved),
          forceUpdate: Boolean(cfg.forceUpdate),
          updateTitle: cfg.updateTitle || '',
          updateMessage: cfg.updateMessage || '',
          releaseNotes: cfg.releaseNotes || '',
          playStoreUrl: cfg.playStoreUrl || '',
          aiRequiresSubscription:
            cfg.aiRequiresSubscription === undefined
              ? true
              : Boolean(cfg.aiRequiresSubscription),
          dailyFreeAiLimit: Number.isInteger(cfg.dailyFreeAiLimit)
            ? cfg.dailyFreeAiLimit
            : 0,
          referralThreshold: Number.isInteger(cfg.referralThreshold)
            ? cfg.referralThreshold
            : 5,
          referralRewardDays: Number.isInteger(cfg.referralRewardDays)
            ? cfg.referralRewardDays
            : 7,
        });
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load app update config'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await appConfigService.update({
        ...form,
        latestBuildNumber: Number(form.latestBuildNumber),
        minBuildNumber: Number(form.minBuildNumber),
        dailyFreeAiLimit: Number(form.dailyFreeAiLimit),
        referralThreshold: Number(form.referralThreshold),
        referralRewardDays: Number(form.referralRewardDays),
      });
      toast.success(res?.message || 'App update configuration saved!');
      await loadConfig();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save app update config'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Rocket className="h-6 w-6 text-[#E9A832]" />
            App Update &amp; AI Paywall Control
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Google Play Store par naya update live hone ke baad yahan se approve karein — app mein turant Update Popup aa jayega.
          </p>
        </div>
        <button
          type="button"
          onClick={loadConfig}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-3.5 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-[#E9A832]/25 bg-[#231033]/90 p-5 lg:col-span-2"
        >
          {/* Main Approve Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4">
            <div>
              <p className="flex items-center gap-2 font-bold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Approve &amp; Publish Play Store Update Popup
              </p>
              <p className="mt-0.5 text-xs text-emerald-100/75">
                Enable ONLY after Google Play approves the new build. Users with lower build number will see the popup.
              </p>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={form.isUpdateApproved}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isUpdateApproved: e.target.checked }))
                }
              />
              <div className="h-7 w-12 rounded-full bg-white/20 transition peer-checked:bg-emerald-500 after:absolute after:top-0.5 after:left-0.5 after:h-6 after:w-6 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Latest Version Name
              </label>
              <input
                required
                value={form.latestVersion}
                onChange={(e) => setForm((p) => ({ ...p, latestVersion: e.target.value }))}
                placeholder="1.0.9"
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Latest Build Number
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.latestBuildNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, latestBuildNumber: e.target.value }))
                }
                placeholder="10"
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Min Required Build
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.minBuildNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, minBuildNumber: e.target.value }))
                }
                placeholder="1"
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1A0B26] px-3.5 py-3 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={form.forceUpdate}
                onChange={(e) => setForm((p) => ({ ...p, forceUpdate: e.target.checked }))}
              />
              <span>Force Update (hide &quot;Later&quot; button)</span>
            </label>

            <label className="flex items-center gap-2.5 rounded-xl border border-[#E9A832]/30 bg-[#E9A832]/10 px-3.5 py-3 text-sm text-[#FEDB7A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.aiRequiresSubscription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, aiRequiresSubscription: e.target.checked }))
                }
              />
              <span className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                Lock AI Features (Subscription Required)
              </span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Daily Free AI Queries
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.dailyFreeAiLimit}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dailyFreeAiLimit: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Referrals for Free Pass
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={form.referralThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, referralThreshold: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Free Pass Reward (Days)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={form.referralRewardDays}
                onChange={(e) =>
                  setForm((p) => ({ ...p, referralRewardDays: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">Popup Title</label>
            <input
              value={form.updateTitle}
              onChange={(e) => setForm((p) => ({ ...p, updateTitle: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">Popup Message</label>
            <textarea
              rows={3}
              value={form.updateMessage}
              onChange={(e) => setForm((p) => ({ ...p, updateMessage: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">
              Release Notes / What&apos;s New (optional, one per line)
            </label>
            <textarea
              rows={3}
              value={form.releaseNotes}
              onChange={(e) => setForm((p) => ({ ...p, releaseNotes: e.target.value }))}
              placeholder={'• New PayU Checkout\n• Improved Voice Jaap\n• Bug fixes'}
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">
              Google Play Store URL
            </label>
            <input
              type="url"
              required
              value={form.playStoreUrl}
              onChange={(e) => setForm((p) => ({ ...p, playStoreUrl: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] px-6 py-2.5 text-sm font-bold text-[#1A0B26] hover:opacity-90 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save & Apply'}
          </button>
        </form>

        {/* Live Popup Preview */}
        <div className="space-y-3 rounded-2xl border border-[#E9A832]/25 bg-[#231033]/80 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-[#FEDB7A]">
            <Smartphone className="h-4 w-4" /> Mobile Popup Preview
          </p>
          <div className="rounded-3xl border border-[#E9A832]/35 bg-gradient-to-b from-[#2F1545] to-[#1A0B26] p-5 text-center shadow-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E9A832]/20 text-[#FEDB7A]">
              <Rocket className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-[#FEDB7A]">
              {form.updateTitle || 'नया अपडेट उपलब्ध है!'}
            </h3>
            <p className="mt-1 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              v{form.latestVersion} (Build {form.latestBuildNumber})
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#E5DBF0]">
              {form.updateMessage}
            </p>
            {form.releaseNotes && (
              <div className="mt-3 rounded-xl bg-black/25 p-2.5 text-left text-[11px] whitespace-pre-line text-[#FEDB7A]/90">
                {form.releaseNotes}
              </div>
            )}
            <div className="mt-4 space-y-2">
              <div className="rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] py-2 text-xs font-extrabold text-[#1A0B26]">
                अभी अपडेट करें (Play Store)
              </div>
              {!form.forceUpdate && (
                <div className="rounded-xl border border-white/15 py-1.5 text-xs text-[#C8B6D8]">
                  बाद में
                </div>
              )}
            </div>
          </div>
          <p className="text-center text-[11px] text-[#C8B6D8]/75">
            Status:{' '}
            <strong className={form.isUpdateApproved ? 'text-emerald-300' : 'text-amber-300'}>
              {form.isUpdateApproved ? 'LIVE (Popup Approved)' : 'DRAFT (Popup Paused)'}
            </strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AppUpdateAdminPage;
