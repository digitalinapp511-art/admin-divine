import React from 'react';
import { Globe, ShieldCheck, Smartphone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isMockApiEnabled } from '../services/api';

const SettingsPage = () => {
  const { admin } = useAuth();
  const apiBaseUrl =
    import.meta.env.VITE_API_URL || 'https://divinebhaktibackend.onrender.com/api';

  const endpoints = [
    { method: 'POST', path: '/admin/login' },
    { method: 'GET / POST / PUT / DELETE', path: '/categories' },
    { method: 'GET / POST / PUT / DELETE', path: '/subcategories' },
    { method: 'GET / POST / DELETE', path: '/sliders' },
    { method: 'GET / POST / PUT / DELETE', path: '/mantras' },
    { method: 'GET / POST / PUT / DELETE', path: '/wallpapers' },
    { method: 'GET / POST / PUT / DELETE', path: '/ringtones' },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Admin Session & API Connection */}
      <div className="space-y-6 lg:col-span-7">
        <div className="divine-card space-y-5 p-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9A832]/15 text-[#FEDB7A]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Administrator Session</h2>
              <p className="text-xs text-[#C8B6D8]/75">Authenticated Divine Bhakti admin identity</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Admin Email
              </label>
              <input
                type="email"
                value={admin?.email || ''}
                readOnly
                className="divine-input opacity-85"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Role
              </label>
              <input
                type="text"
                value={admin?.role || 'admin'}
                readOnly
                className="divine-input capitalize opacity-85"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Admin ID
              </label>
              <input
                type="text"
                value={admin?.id || admin?._id || '—'}
                readOnly
                className="divine-input font-mono text-xs opacity-85"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#C8B6D8]">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Authenticated via JWT Bearer token</span>
          </div>
        </div>

        <div className="divine-card space-y-4 p-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Live Backend Connection</h2>
              <p className="text-xs text-[#C8B6D8]/75">
                Mode: {isMockApiEnabled() ? 'Standalone UI Preview' : 'Live REST API'}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
              Base API URL
            </p>
            <p className="mt-1.5 break-all rounded-xl border border-[#E9A832]/25 bg-[#1A0B26]/80 px-3.5 py-2.5 font-mono text-xs text-[#FEDB7A]">
              {apiBaseUrl}
            </p>
          </div>
        </div>
      </div>

      {/* Right: Connected Endpoints & Policy */}
      <div className="space-y-6 lg:col-span-5">
        <div className="divine-card space-y-4 p-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9A832]/15 text-[#FEDB7A]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Connected Backend Routes</h2>
              <p className="text-xs text-[#C8B6D8]/75">Active Divine Bhakti REST API map</p>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono">
            {endpoints.map((ep) => (
              <div
                key={ep.path}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E9A832]/20 bg-[#1A0B26]/80 px-3.5 py-2.5"
              >
                <span className="font-bold text-emerald-400">{ep.method}</span>
                <span className="text-[#FEDB7A]">{ep.path}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="divine-card space-y-3 p-6">
          <h3 className="text-sm font-bold text-[#FEDB7A]">Upload &amp; Security Policy</h3>
          <ul className="space-y-2 text-xs text-[#C8B6D8]">
            <li>• Images (Wallpapers, Categories, Subcategories, Sliders, Covers): JPG, JPEG, PNG, WEBP (max 10 MB)</li>
            <li>• Devotional Audio (Ringtones): MP3, M4A, WAV (max 20 MB)</li>
            <li>• Cloudinary media uploads and deletions are handled server-side</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
