import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isMockApiEnabled } from '../../services/api';

const routeMeta = [
  { prefix: '/dashboard', title: 'Dashboard Overview', subtitle: 'Monitor your devotional wallpapers & ringtones' },
  { prefix: '/users', title: 'Registered Users', subtitle: 'View all app signups, devotional stats & manage access' },
  { prefix: '/analytics', title: 'User Analytics', subtitle: 'Track what devotees watch, like, share & enjoy most' },
  { prefix: '/wallpapers/add', title: 'Add New Wallpaper', subtitle: 'Upload high-resolution sacred artwork to Cloudinary' },
  { prefix: '/wallpapers/edit', title: 'Edit Wallpaper', subtitle: 'Update wallpaper metadata, tags & visibility' },
  { prefix: '/wallpapers', title: 'Wallpaper Library', subtitle: 'Manage all Divine Bhakti mobile wallpapers' },
  { prefix: '/ringtones/add', title: 'Add New Ringtone', subtitle: 'Upload devotional audio tracks & cover art' },
  { prefix: '/ringtones/edit', title: 'Edit Ringtone', subtitle: 'Update ringtone details, duration & status' },
  { prefix: '/ringtones', title: 'Ringtone Library', subtitle: 'Manage sacred bhajans, mantras & aarti ringtones' },
  { prefix: '/categories', title: 'Category Management', subtitle: 'Manage main Divine Bhakti categories and artwork' },
  { prefix: '/subcategories', title: 'Subcategory Management', subtitle: 'Organize subcategories linked to main categories' },
  { prefix: '/sliders', title: 'Home Sliders', subtitle: 'Manage promotional banners and featured darshan sliders' },
  { prefix: '/mantras', title: 'Sacred Mantras', subtitle: 'Create, read and update devotional mantras' },
  { prefix: '/posters', title: 'Poster Templates', subtitle: 'Manage Suvichar & festival templates for Flutter Poster Maker' },
  { prefix: '/status-reels', title: 'Status Reels', subtitle: 'Publish vertical devotional WhatsApp status cards' },
  { prefix: '/temples', title: 'Live Darshan Temples', subtitle: 'Manage temple timings, aarti schedules & live stream links' },
  { prefix: '/digital-mandir', title: 'Digital Mandir Controls', subtitle: 'Control deities, flowers, toggles, audio & live prayer counters' },
  { prefix: '/prayers', title: 'Prayer / Arzi Wall', subtitle: 'Moderate community prayers and तथास्तु / ॐ reactions' },
  { prefix: '/ai-controls', title: 'AI Safety & Controls', subtitle: 'Manage AI quotas, safety filters & flagged output reports' },
  { prefix: '/quiz', title: 'Dharmik Quiz', subtitle: 'Manage quiz questions and view devotee leaderboard' },
  { prefix: '/vrat-katha', title: 'Vrat Katha & Puja Vidhi', subtitle: 'Manage vrat stories, vidhi steps & samagri checklists' },
  { prefix: '/gita-library', title: 'Gita & Books Library', subtitle: 'Upload scripture PDFs and publish readable text books for Flutter' },
  { prefix: '/bal-sanskar', title: 'Bal Sanskar Corner', subtitle: 'Manage Sanskrit shlokas and moral stories for kids' },
  { prefix: '/insights', title: 'Global Jaap & Panchang', subtitle: 'Community counter, Choghadiya, Muhurats & Kundli API' },
  { prefix: '/notifications', title: 'Push Notifications (FCM)', subtitle: 'Send daily shloka, aarti, Ekadashi & festival broadcasts' },
  { prefix: '/support', title: 'Support Desk', subtitle: 'Manage devotee help tickets, feedback & replies' },
  { prefix: '/settings', title: 'Admin Settings', subtitle: 'Session status & Divine Bhakti live API connection' },
];

const Header = ({ onOpenSidebar }) => {
  const { admin } = useAuth();
  const location = useLocation();

  const currentMeta =
    routeMeta.find((item) => location.pathname.startsWith(item.prefix)) || routeMeta[0];

  const initials = (admin?.name || 'Admin')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E9A832]/15 bg-[#1A0B26]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-[#311646]/70 text-[#FEDB7A] transition hover:border-[#E9A832]/60 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
            {currentMeta.title}
          </h1>
          <p className="hidden truncate text-xs text-[#C8B6D8]/75 sm:block">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isMockApiEnabled() && (
          <span className="hidden rounded-full border border-[#E9A832]/35 bg-[#E9A832]/15 px-3 py-1 text-[11px] font-semibold text-[#FEDB7A] sm:inline-flex">
            UI Preview Mode
          </span>
        )}
        <Link
          to="/wallpapers/add"
          className="hidden items-center gap-1.5 rounded-xl border border-[#E9A832]/30 bg-[#311646]/70 px-3 py-2 text-xs font-semibold text-[#FEDB7A] transition hover:border-[#E9A832]/60 hover:bg-[#3D1D56] md:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" />
          Wallpaper
        </Link>
        <Link
          to="/ringtones/add"
          className="hidden items-center gap-1.5 rounded-xl border border-[#F6A23B]/30 bg-[#311646]/70 px-3 py-2 text-xs font-semibold text-[#FEDB7A] transition hover:border-[#F6A23B]/60 hover:bg-[#3D1D56] md:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" />
          Ringtone
        </Link>

        {/* Admin Profile Chip */}
        <Link
          to="/settings"
          className="flex items-center gap-2.5 rounded-xl border border-[#E9A832]/20 bg-[#311646]/65 py-1.5 pl-2 pr-3 transition hover:border-[#E9A832]/45"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#E9A832] to-[#F6A23B] text-xs font-bold text-[#1A0B26] shadow-gold">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-white leading-tight">
              {admin?.name || 'Administrator'}
            </p>
            <p className="flex items-center gap-1 text-[10px] text-[#FEDB7A]/80">
              <ShieldCheck className="h-3 w-3 text-[#E9A832]" />
              <span className="capitalize">{admin?.role || 'admin'}</span>
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Header;
