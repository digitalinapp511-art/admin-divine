import React from 'react';
import { Star } from 'lucide-react';

export const StatusBadge = ({ isActive }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
          : 'border border-slate-400/25 bg-slate-500/15 text-slate-300'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-400'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
};

export const FeaturedBadge = ({ isFeatured }) => {
  if (!isFeatured) {
    return (
      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[#C8B6D8]/70">
        No
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#E9A832]/40 bg-[#E9A832]/15 px-2.5 py-1 text-xs font-semibold text-[#FEDB7A]">
      <Star className="h-3 w-3 fill-[#FEDB7A] text-[#FEDB7A]" />
      Featured
    </span>
  );
};
