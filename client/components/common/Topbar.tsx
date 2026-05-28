'use client';

import React from 'react';

export const Topbar: React.FC = () => {
  return (
    <header className="bg-white border-b border-[#E6E8EC] px-6 py-2.5 flex items-center justify-end gap-3 flex-shrink-0">
      {/* Notification */}
      <button
        aria-label="Notifikasi"
        className="relative w-8 h-8 rounded-lg border border-[#E6E8EC] flex items-center justify-center hover:bg-[#F4F6F8] transition-colors"
      >
        <svg className="w-4 h-4 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full" />
      </button>

      {/* Divider */}
      <div className="w-px h-5 bg-[#E6E8EC]" />

      {/* User */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-[#E6E8EC] flex items-center justify-center text-xs font-semibold text-[#6B7280]">
          AP
        </div>
        <span className="text-sm font-medium text-[#1F2937]">Andi P.</span>
      </div>
    </header>
  );
};