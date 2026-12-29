import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Baby,
  BarChart3,
  BellRing,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  ChevronDown,
  Clapperboard,
  Crown,
  Flame,
  FolderKanban,
  FolderTree,
  Globe,
  Headphones,
  HelpCircle,
  Image,
  Landmark,
  Layers,
  LayoutDashboard,
  ListMusic,
  LogOut,
  MessageSquareHeart,
  Music,
  Palette,
  PlusCircle,
  Rocket,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const Sidebar = ({ isOpen, onClose, onLogout }) => {
  const location = useLocation();
  const [wallpapersOpen, setWallpapersOpen] = useState(true);
  const [ringtonesOpen, setRingtonesOpen] = useState(true);

  const navLinkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'border border-[#E9A832]/35 bg-gradient-to-r from-[#E9A832]/20 via-[#F6A23B]/10 to-transparent text-[#FEDB7A] shadow-gold'
        : 'border border-transparent text-[#C8B6D8] hover:bg-white/5 hover:text-white'
    }`;

  const subLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#E9A832]/15 text-[#FEDB7A] border border-[#E9A832]/25'
        : 'text-[#C8B6D8]/80 hover:bg-white/5 hover:text-white border border-transparent'
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E9A832]/15 bg-gradient-to-b from-[#230E34] via-[#1D0C2B] to-[#1A0B26] transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#E9A832]/15 px-5">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5" aria-label="Sidebar Navigation">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8B6D8]/50">
            Sacred Studio
          </p>

          <NavLink to="/dashboard" onClick={onClose} className={navLinkClass}>
            <LayoutDashboard className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/users" onClick={onClose} className={navLinkClass}>
            <Users className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
            <span>Registered Users</span>
          </NavLink>
          <NavLink to="/analytics" onClick={onClose} className={navLinkClass}>
            <BarChart3 className="h-4.5 w-4.5 shrink-0 text-emerald-300" />
            <span>User Analytics</span>
          </NavLink>
          <NavLink to="/subscriptions" onClick={onClose} className={navLinkClass}>
            <Crown className="h-4.5 w-4.5 shrink-0 text-[#F6C24E]" />
            <span>Subscriptions &amp; Plans</span>
          </NavLink>
          <NavLink to="/app-update" onClick={onClose} className={navLinkClass}>
            <Rocket className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
            <span>App Update Popup</span>
          </NavLink>

          {/* Wallpapers Accordion */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setWallpapersOpen((prev) => !prev)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                location.pathname.startsWith('/wallpapers')
                  ? 'text-[#FEDB7A] bg-white/[0.04]'
                  : 'text-[#C8B6D8] hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Image className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Wallpapers</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#C8B6D8]/70 transition-transform duration-200 ${
                  wallpapersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {wallpapersOpen && (
              <div className="mt-1 ml-5 space-y-1 border-l border-[#E9A832]/20 pl-3">
                <NavLink to="/wallpapers" end onClick={onClose} className={subLinkClass}>
                  <Image className="h-3.5 w-3.5" />
                  <span>All Wallpapers</span>
                </NavLink>
                <NavLink to="/wallpapers/add" onClick={onClose} className={subLinkClass}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Add Wallpaper</span>
                </NavLink>
              </div>
            )}
          </div>

          {/* Ringtones Accordion */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setRingtonesOpen((prev) => !prev)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                location.pathname.startsWith('/ringtones')
                  ? 'text-[#FEDB7A] bg-white/[0.04]'
                  : 'text-[#C8B6D8] hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Music className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Ringtones</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#C8B6D8]/70 transition-transform duration-200 ${
                  ringtonesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {ringtonesOpen && (
              <div className="mt-1 ml-5 space-y-1 border-l border-[#E9A832]/20 pl-3">
                <NavLink to="/ringtones" end onClick={onClose} className={subLinkClass}>
                  <ListMusic className="h-3.5 w-3.5" />
                  <span>All Ringtones</span>
                </NavLink>
                <NavLink to="/ringtones/add" onClick={onClose} className={subLinkClass}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Add Ringtone</span>
                </NavLink>
              </div>
            )}
          </div>

          <div className="pt-2">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8B6D8]/50">
              Content &amp; Taxonomy
            </p>
            <div className="space-y-1">
              <NavLink to="/categories" onClick={onClose} className={navLinkClass}>
                <FolderKanban className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Categories</span>
              </NavLink>

              <NavLink to="/subcategories" onClick={onClose} className={navLinkClass}>
                <FolderTree className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Subcategories</span>
              </NavLink>

              <NavLink to="/sliders" onClick={onClose} className={navLinkClass}>
                <Layers className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Sliders</span>
              </NavLink>

              <NavLink to="/mantras" onClick={onClose} className={navLinkClass}>
                <BookOpen className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Mantras</span>
              </NavLink>
            </div>
          </div>

          <div className="pt-3">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8B6D8]/50">
              New App Features
            </p>
            <div className="space-y-1">
              <NavLink to="/posters" onClick={onClose} className={navLinkClass}>
                <Palette className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Poster Templates</span>
              </NavLink>
              <NavLink to="/status-reels" onClick={onClose} className={navLinkClass}>
                <Clapperboard className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Status Reels</span>
              </NavLink>
              <NavLink to="/temples" onClick={onClose} className={navLinkClass}>
                <Landmark className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Live Temples</span>
              </NavLink>
              <NavLink to="/digital-mandir" onClick={onClose} className={navLinkClass}>
                <Flame className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Digital Mandir</span>
              </NavLink>
              <NavLink to="/quiz" onClick={onClose} className={navLinkClass}>
                <HelpCircle className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Dharmik Quiz</span>
              </NavLink>
              <NavLink to="/vrat-katha" onClick={onClose} className={navLinkClass}>
                <BookMarked className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Vrat Katha</span>
              </NavLink>
              <NavLink to="/gita-library" onClick={onClose} className={navLinkClass}>
                <BookOpenCheck className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Gita &amp; Books (PDF)</span>
              </NavLink>
              <NavLink to="/bal-sanskar" onClick={onClose} className={navLinkClass}>
                <Baby className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Bal Sanskar</span>
              </NavLink>
              <NavLink to="/prayers" onClick={onClose} className={navLinkClass}>
                <MessageSquareHeart className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Prayer Wall</span>
              </NavLink>
              <NavLink to="/insights" onClick={onClose} className={navLinkClass}>
                <Globe className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>Global Jaap &amp; Panchang</span>
              </NavLink>
            </div>
          </div>

          <div className="pt-3">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8B6D8]/50">
              System
            </p>
            <div className="space-y-1">
              <NavLink to="/notifications" onClick={onClose} className={navLinkClass}>
                <BellRing className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Push Notifications</span>
              </NavLink>
              <NavLink to="/ai-controls" onClick={onClose} className={navLinkClass}>
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#F6A23B]" />
                <span>AI Safety &amp; Controls</span>
              </NavLink>
              <NavLink to="/support" onClick={onClose} className={navLinkClass}>
                <Headphones className="h-4.5 w-4.5 shrink-0 text-[#FEDB7A]" />
                <span>Support Desk</span>
              </NavLink>
              <NavLink to="/settings" onClick={onClose} className={navLinkClass}>
                <Settings className="h-4.5 w-4.5 shrink-0 text-[#E9A832]" />
                <span>Settings</span>
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="border-t border-[#E9A832]/15 p-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-200 transition hover:border-rose-400/45 hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
