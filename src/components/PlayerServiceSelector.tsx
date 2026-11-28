'use client';

import React, { useState } from 'react';

interface Props {
  activeTab: 'book-court' | 'rent-equipment' | 'assemble-players';
  onTabChange?: (tab: 'book-court' | 'rent-equipment' | 'assemble-players') => void;
}

export default function PlayerServiceSelector({ activeTab = 'book-court', onTabChange }: Props) {
  const [current, setCurrent] = useState<'book-court' | 'rent-equipment' | 'assemble-players'>(activeTab);

  const handleSelect = (tab: 'book-court' | 'rent-equipment' | 'assemble-players') => {
    setCurrent(tab);
    if (onTabChange) onTabChange(tab);
  };

  return (
    <div className="bg-slate-100 p-1.5 rounded-xl flex items-center gap-1 border border-slate-200">
      {/* 1. Rent Equipment */}
      <button
        type="button"
        onClick={() => handleSelect('rent-equipment')}
        className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all min-h-[44px] ${
          current === 'rent-equipment'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
        }`}
      >
        <span>Rent Gear</span>
        <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
          Soon
        </span>
      </button>

      {/* 2. Book Court */}
      <button
        type="button"
        onClick={() => handleSelect('book-court')}
        className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all min-h-[44px] ${
          current === 'book-court'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
        }`}
      >
        <span>Book Court</span>
        <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-emerald-500 text-white">
          Active
        </span>
      </button>

      {/* 3. Assemble Players */}
      <button
        type="button"
        onClick={() => handleSelect('assemble-players')}
        className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all min-h-[44px] ${
          current === 'assemble-players'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
        }`}
      >
        <span>Assemble</span>
        <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
          Soon
        </span>
      </button>
    </div>
  );
}
