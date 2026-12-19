import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'gold', trendLabel }) => {
  const accentStyles =
    accent === 'orange'
      ? {
          iconBg: 'from-[#F6A23B]/25 to-[#E9A832]/10 border-[#F6A23B]/35 text-[#FEDB7A]',
          glow: 'hover:border-[#F6A23B]/45',
        }
      : accent === 'emerald'
      ? {
          iconBg: 'from-emerald-500/20 to-emerald-400/5 border-emerald-400/30 text-emerald-300',
          glow: 'hover:border-emerald-400/40',
        }
      : {
          iconBg: 'from-[#E9A832]/25 to-[#FEDB7A]/10 border-[#E9A832]/35 text-[#FEDB7A]',
          glow: 'hover:border-[#E9A832]/45',
        };

  return (
    <div className={`divine-card ${accentStyles.glow} p-5 hover:-translate-y-0.5 hover:shadow-gold`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#C8B6D8]/80">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-white">
            {value ?? 0}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${accentStyles.iconBg}`}
        >
          <Icon className="h-5.5 w-5.5" />
        </div>
      </div>

      {(subtitle || trendLabel) && (
        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
          <span className="text-[#C8B6D8]/75">{subtitle}</span>
          {trendLabel && (
            <span className="rounded-full bg-[#E9A832]/15 px-2 py-0.5 font-medium text-[#FEDB7A]">
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
