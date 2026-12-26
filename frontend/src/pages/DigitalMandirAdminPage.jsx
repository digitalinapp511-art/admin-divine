import React, { useEffect, useState } from 'react';
import {
  Bell,
  Edit3,
  Flame,
  Flower2,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { mandirService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';
import AudioUploadField from '../components/common/AudioUploadField';

const INITIAL_DEITY = {
  name: '',
  title: '',
  emoji: '🕉️',
  imageUrl: '',
  mantra: '',
  aartiAudioUrl: '',
  bellAudioUrl: '',
  order: 0,
  isActive: true,
};

const DigitalMandirAdminPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingDeity, setSavingDeity] = useState(false);
  const [uploadingDeityImg, setUploadingDeityImg] = useState(false);
  const [uploadingGlobalAudioCount, setUploadingGlobalAudioCount] = useState(0);
  const [uploadingDeityAudioCount, setUploadingDeityAudioCount] = useState(0);
  const [mandir, setMandir] = useState(null);

  const trackGlobalAudio = (busy) =>
    setUploadingGlobalAudioCount((c) => Math.max(0, c + (busy ? 1 : -1)));
  const trackDeityAudio = (busy) =>
    setUploadingDeityAudioCount((c) => Math.max(0, c + (busy ? 1 : -1)));

  const [settings, setSettings] = useState({
    headerTitle: 'डिजिटल मंदिर दर्शन एवं आरती 🪔',
    bellEnabled: true,
    shankhEnabled: true,
    flowerShowerEnabled: true,
    pujaThaliEnabled: true,
    aartiEnabled: true,
    defaultFlower: '🌹',
    defaultDiya: true,
    defaultAgarbatti: true,
    bellAudioUrl: '',
    shankhAudioUrl: '',
    aartiAudioUrl: '',
    flowers: [],
  });

  const [newFlower, setNewFlower] = useState({ emoji: '🌺', label: '' });
  const [editingDeityId, setEditingDeityId] = useState(null);
  const [deityForm, setDeityForm] = useState(INITIAL_DEITY);

  const syncFromConfig = (cfg) => {
    if (!cfg) return;
    setMandir(cfg);
    setSettings({
      headerTitle: cfg.headerTitle || 'डिजिटल मंदिर दर्शन एवं आरती 🪔',
      bellEnabled: cfg.bellEnabled !== false,
      shankhEnabled: cfg.shankhEnabled !== false,
      flowerShowerEnabled: cfg.flowerShowerEnabled !== false,
      pujaThaliEnabled: cfg.pujaThaliEnabled !== false,
      aartiEnabled: cfg.aartiEnabled !== false,
      defaultFlower: cfg.defaultFlower || '🌹',
      defaultDiya: cfg.defaultDiya !== false,
      defaultAgarbatti: cfg.defaultAgarbatti !== false,
      bellAudioUrl: cfg.bellAudioUrl || '',
      shankhAudioUrl: cfg.shankhAudioUrl || '',
      aartiAudioUrl: cfg.aartiAudioUrl || '',
      flowers: cfg.flowers || [],
    });
  };

  const loadConfig = async () => {
    setLoading(true);
    try {
      const cfg = await mandirService.getConfig();
      syncFromConfig(cfg);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load Digital Mandir settings'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await mandirService.updateSettings(settings);
      syncFromConfig(updated);
      toast.success('Digital Mandir controls updated live!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save mandir settings'));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddFlower = () => {
    if (!newFlower.label.trim() || !newFlower.emoji.trim()) {
      toast.error('Enter both flower emoji and label');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      flowers: [
        ...prev.flowers,
        { emoji: newFlower.emoji.trim(), label: newFlower.label.trim(), isEnabled: true },
      ],
    }));
    setNewFlower({ emoji: '🌺', label: '' });
  };

  const handleRemoveFlower = (idx) => {
    setSettings((prev) => ({
      ...prev,
      flowers: prev.flowers.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveDeity = async (e) => {
    e.preventDefault();
    if (!deityForm.name.trim() || !deityForm.title.trim()) {
      toast.error('Deity name and title are required');
      return;
    }
    setSavingDeity(true);
    try {
      const payload = { ...deityForm, order: Number(deityForm.order) || 0 };
      const updated = editingDeityId
        ? await mandirService.updateDeity(editingDeityId, payload)
        : await mandirService.addDeity(payload);
      syncFromConfig(updated);
      setEditingDeityId(null);
      setDeityForm(INITIAL_DEITY);
      toast.success(editingDeityId ? 'Deity updated!' : 'Deity added to Digital Mandir!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save deity'));
    } finally {
      setSavingDeity(false);
    }
  };

  const handleDeleteDeity = async (id) => {
    try {
      const updated = await mandirService.deleteDeity(id);
      syncFromConfig(updated);
      toast.success('Deity removed from Digital Mandir');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  const toggleItems = [
    { key: 'bellEnabled', label: 'घंटी बजाएं (Bell)' },
    { key: 'shankhEnabled', label: 'शंखनाद (Shankh)' },
    { key: 'flowerShowerEnabled', label: 'पुष्प वर्षा (Flower Shower)' },
    { key: 'pujaThaliEnabled', label: 'पूजा थाली (Thali Customizer)' },
    { key: 'aartiEnabled', label: 'आरती करें (Aarti Rotation)' },
    { key: 'defaultDiya', label: 'Default Diya ON' },
    { key: 'defaultAgarbatti', label: 'Default Agarbatti ON' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Flame className="h-6 w-6 text-[#E9A832]" />
            Digital Mandir Controls
          </h1>
            <p className="mt-1 text-sm text-[#C8B6D8]">
              Control every deity, offering flower, feature toggle, MP3 audio &amp; live prayer counter inside Flutter’s Digital Mandir.
            </p>
        </div>
        <button
          type="button"
          onClick={loadConfig}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Live Community Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Bell Rings', value: mandir?.totalBellRings || 0, icon: Bell, color: 'text-[#FEDB7A]' },
          { label: 'Shankh Plays', value: mandir?.totalShankhPlays || 0, icon: Sparkles, color: 'text-sky-300' },
          { label: 'Flower Offerings', value: mandir?.totalFlowerOfferings || 0, icon: Flower2, color: 'text-pink-300' },
          { label: 'Aartis Performed', value: mandir?.totalAartis || 0, icon: Flame, color: 'text-orange-300' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-4">
              <div className="flex items-center gap-2 text-xs text-[#C8B6D8]/75">
                <Icon className={`h-4 w-4 ${kpi.color}`} />
                {kpi.label}
              </div>
              <p className={`mt-1 text-2xl font-extrabold ${kpi.color}`}>
                {Number(kpi.value).toLocaleString('en-IN')}
              </p>
            </div>
          );
        })}
      </div>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading Digital Mandir config...</p>
      ) : (
        <>
          {/* Global Controls & Audio Form */}
          <form
            onSubmit={handleSaveSettings}
            className="space-y-5 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5"
          >
            <h2 className="text-base font-bold text-[#FEDB7A]">1. Global Feature Toggles &amp; Audio</h2>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {toggleItems.map((item) => (
                <label
                  key={item.key}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    settings[item.key]
                      ? 'border-[#E9A832]/50 bg-[#E9A832]/15 text-[#FEDB7A]'
                      : 'border-white/10 bg-black/20 text-[#C8B6D8]/70'
                  }`}
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(settings[item.key])}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#E9A832]"
                  />
                </label>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                placeholder="Header Subtitle"
                value={settings.headerTitle}
                onChange={(e) => setSettings({ ...settings, headerTitle: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Default Flower Emoji (e.g. 🌹)"
                value={settings.defaultFlower}
                onChange={(e) => setSettings({ ...settings, defaultFlower: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
              />
              <AudioUploadField
                label="Global Bell Sound (MP3)"
                value={settings.bellAudioUrl}
                onChange={(url) => setSettings((prev) => ({ ...prev, bellAudioUrl: url }))}
                onUploadingChange={trackGlobalAudio}
              />
              <AudioUploadField
                label="Global Shankh Sound (MP3)"
                value={settings.shankhAudioUrl}
                onChange={(url) => setSettings((prev) => ({ ...prev, shankhAudioUrl: url }))}
                onUploadingChange={trackGlobalAudio}
              />
              <AudioUploadField
                label="Global Aarti Audio (MP3)"
                value={settings.aartiAudioUrl}
                onChange={(url) => setSettings((prev) => ({ ...prev, aartiAudioUrl: url }))}
                onUploadingChange={trackGlobalAudio}
                className="md:col-span-2"
              />
            </div>

            {/* Flowers Manager */}
            <div className="space-y-2.5 rounded-xl bg-black/20 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FEDB7A]">
                Puja Thali Flower Options
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.flowers.map((f, idx) => (
                  <span
                    key={`${f.emoji}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E9A832]/35 bg-[#E9A832]/15 px-3 py-1 text-xs font-semibold text-white"
                  >
                    {f.emoji} {f.label}
                    <button
                      type="button"
                      onClick={() => handleRemoveFlower(idx)}
                      className="text-rose-300 hover:text-rose-100"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Emoji"
                  value={newFlower.emoji}
                  onChange={(e) => setNewFlower({ ...newFlower, emoji: e.target.value })}
                  className="w-16 rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-center text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Flower name (e.g. गुड़हल)"
                  value={newFlower.label}
                  onChange={(e) => setNewFlower({ ...newFlower, label: e.target.value })}
                  className="rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={handleAddFlower}
                  className="rounded-lg border border-[#E9A832]/40 bg-[#E9A832]/15 px-3 py-1.5 text-xs font-semibold text-[#FEDB7A]"
                >
                  + Add Flower
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings || uploadingGlobalAudioCount > 0}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingSettings
                  ? 'Saving...'
                  : uploadingGlobalAudioCount > 0
                    ? 'Uploading MP3...'
                    : 'Save Mandir Settings'}
              </button>
            </div>
          </form>

          {/* Add / Edit Deity Form */}
          <form
            onSubmit={handleSaveDeity}
            className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5 md:grid-cols-2"
          >
            <h2 className="text-base font-bold text-[#FEDB7A] md:col-span-2">
              2. {editingDeityId ? 'Edit Deity' : 'Add New Deity to Garbhagriha'}
            </h2>
            <input
              type="text"
              placeholder="Short Name (e.g. Shiva)"
              value={deityForm.name}
              onChange={(e) => setDeityForm({ ...deityForm, name: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Full Title (e.g. भगवान श्री शिव शंकर 🔱)"
              value={deityForm.title}
              onChange={(e) => setDeityForm({ ...deityForm, title: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Emoji (e.g. 🔱)"
              value={deityForm.emoji}
              onChange={(e) => setDeityForm({ ...deityForm, emoji: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Sacred Mantra (e.g. ॐ नमः शिवाय)"
              value={deityForm.mantra}
              onChange={(e) => setDeityForm({ ...deityForm, mantra: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
            <ImageUploadField
              label="Deity Murti / Garbhagriha Image"
              value={deityForm.imageUrl}
              onChange={(url) => setDeityForm((prev) => ({ ...prev, imageUrl: url }))}
              onUploadingChange={setUploadingDeityImg}
              className="md:col-span-2"
            />
            <AudioUploadField
              label="Custom Aarti Audio (MP3, optional)"
              value={deityForm.aartiAudioUrl}
              onChange={(url) => setDeityForm((prev) => ({ ...prev, aartiAudioUrl: url }))}
              onUploadingChange={trackDeityAudio}
            />
            <AudioUploadField
              label="Custom Bell Audio (MP3, optional)"
              value={deityForm.bellAudioUrl}
              onChange={(url) => setDeityForm((prev) => ({ ...prev, bellAudioUrl: url }))}
              onUploadingChange={trackDeityAudio}
            />
            <input
              type="number"
              placeholder="Display Order"
              value={deityForm.order}
              onChange={(e) => setDeityForm({ ...deityForm, order: Number(e.target.value) })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
            />
            <div className="flex justify-end gap-2 md:col-span-2">
              {editingDeityId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDeityId(null);
                    setDeityForm(INITIAL_DEITY);
                  }}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-[#C8B6D8]"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={savingDeity || uploadingDeityImg || uploadingDeityAudioCount > 0}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {savingDeity
                  ? 'Saving...'
                  : uploadingDeityImg || uploadingDeityAudioCount > 0
                    ? 'Uploading...'
                    : editingDeityId
                      ? 'Update Deity'
                      : 'Add Deity'}
              </button>
            </div>
          </form>

          {/* Existing Deities List */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(mandir?.deities || []).map((d) => (
              <div
                key={d._id}
                className="overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#230E34]"
              >
                {d.imageUrl && d.imageUrl.startsWith('http') ? (
                  <img src={d.imageUrl} alt={d.name} className="h-36 w-full object-cover" />
                ) : (
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-[#3E1858] to-[#1A0B26] text-5xl">
                    {d.emoji || '🕉️'}
                  </div>
                )}
                <div className="space-y-1.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#FEDB7A]">
                        {d.emoji} {d.name}
                      </h3>
                      <p className="text-xs text-white/80">{d.title}</p>
                    </div>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#C8B6D8]">
                      #{d.order || 0}
                    </span>
                  </div>
                  {d.mantra && (
                    <p className="text-xs text-emerald-300">मंत्र: {d.mantra}</p>
                  )}
                  {(d.aartiAudioUrl || d.bellAudioUrl) && (
                    <p className="text-[11px] text-[#FEDB7A]/80">
                      🎵 {[d.aartiAudioUrl && 'Aarti MP3', d.bellAudioUrl && 'Bell MP3'].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDeityId(d._id);
                        setDeityForm({
                          name: d.name || '',
                          title: d.title || '',
                          emoji: d.emoji || '🕉️',
                          imageUrl: d.imageUrl || '',
                          mantra: d.mantra || '',
                          aartiAudioUrl: d.aartiAudioUrl || '',
                          bellAudioUrl: d.bellAudioUrl || '',
                          order: d.order || 0,
                          isActive: d.isActive !== false,
                        });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#FEDB7A] hover:underline"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDeity(d._id)}
                      className="inline-flex items-center gap-1 text-xs text-rose-300 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DigitalMandirAdminPage;
