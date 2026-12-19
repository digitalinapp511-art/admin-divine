import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, totalPages, totalItems, limit, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalItems);

  const getPages = () => {
    const pages = [];
    const maxVisible = 5;
    let first = Math.max(1, page - 2);
    let last = Math.min(totalPages, first + maxVisible - 1);
    if (last - first < maxVisible - 1) {
      first = Math.max(1, last - maxVisible + 1);
    }
    for (let i = first; i <= last; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E9A832]/15 bg-[#230F33]/80 px-4 py-3 sm:flex-row">
      <p className="text-xs text-[#C8B6D8]">
        Showing <span className="font-semibold text-[#FEDB7A]">{start}</span>–
        <span className="font-semibold text-[#FEDB7A]">{end}</span> of{' '}
        <span className="font-semibold text-white">{totalItems}</span> items
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9A832]/20 bg-[#1A0B26]/80 text-[#C8B6D8] transition hover:border-[#E9A832]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {getPages().map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            onClick={() => onPageChange(pageNum)}
            className={`flex h-8 min-w-[2rem] items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
              pageNum === page
                ? 'bg-gradient-to-r from-[#E9A832] to-[#F6A23B] text-[#1A0B26] shadow-gold'
                : 'border border-[#E9A832]/15 bg-[#1A0B26]/60 text-[#C8B6D8] hover:border-[#E9A832]/40 hover:text-white'
            }`}
          >
            {pageNum}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9A832]/20 bg-[#1A0B26]/80 text-[#C8B6D8] transition hover:border-[#E9A832]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
