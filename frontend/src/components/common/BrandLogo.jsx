import React from 'react';

const BrandLogo = ({ compact = false, className = '' }) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/40 bg-gradient-to-br from-[#3D1D56] via-[#27103B] to-[#1A0B26] shadow-gold">
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="divineGold" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEDB7A" />
              <stop offset="50%" stopColor="#E9A832" />
              <stop offset="100%" stopColor="#F6A23B" />
            </linearGradient>
          </defs>
          {/* Sacred Lotus Petals */}
          <path
            d="M20 7C22.8 11.5 24 15.2 24 19C24 22.8 22.2 25.5 20 27C17.8 25.5 16 22.8 16 19C16 15.2 17.2 11.5 20 7Z"
            fill="url(#divineGold)"
          />
          <path
            d="M15.6 25.2C12.2 23.6 9.5 20.5 8.5 16.2C12.4 16.5 15.4 18.8 16.6 22.6"
            stroke="url(#divineGold)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24.4 25.2C27.8 23.6 30.5 20.5 31.5 16.2C27.6 16.5 24.6 18.8 23.4 22.6"
            stroke="url(#divineGold)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Sacred Diya Base */}
          <path
            d="M10 29.5C13 32 16.5 33 20 33C23.5 33 27 32 30 29.5"
            stroke="url(#divineGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Aura Dot */}
          <circle cx="20" cy="4.5" r="1.5" fill="#FEDB7A" />
        </svg>
      </div>

      {!compact && (
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold tracking-wider bg-gradient-to-r from-[#FEDB7A] via-[#E9A832] to-[#F6A23B] bg-clip-text text-transparent">
            DIVINE BHAKTI
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C8B6D8]/75">
            Admin Studio
          </p>
        </div>
      )}
    </div>
  );
};

export default BrandLogo;
