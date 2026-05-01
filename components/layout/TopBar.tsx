'use client';

import { Bell, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface TopBarProps {
  onToggleSidebar: () => void;
  strongMatchCount?: number;
}

export function TopBar({ onToggleSidebar, strongMatchCount = 0 }: TopBarProps) {
  const router = useRouter();

  return (
    <header className="glass-nav h-14 flex items-center px-4 gap-3 shrink-0 z-30 sticky top-0">
      {/* Hamburger */}
      <button
        onClick={onToggleSidebar}
        className="p-1.5 rounded-md hover:bg-black/5 transition-colors text-[#3A3A3A]"
        aria-label="Toggle sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Logo / monogram */}
      <Link
        href="/dashboard"
        className="flex items-center gap-2 mr-2"
        title="Match — iConnections"
      >
        <div className="w-7 h-7 rounded-md bg-[#6A2B7E] flex items-center justify-center text-white text-sm font-bold">
          M
        </div>
        <span className="text-sm font-semibold text-[#3D1849] hidden sm:block">Match</span>
      </Link>

      {/* Search */}
      <div className="flex-1 max-w-sm">
        <button
          onClick={() => {}}
          className="w-full flex items-center gap-2 bg-[#F5F5F4] hover:bg-[#EFEFED] border border-[#E5E5E5] rounded-lg px-3 py-1.5 text-sm text-[#6B6B6B] transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <span className="flex-1 text-left">Search LPs, funds, matches…</span>
          <kbd className="text-xs bg-white border border-[#E5E5E5] rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
        </button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Bell */}
        <Link href="/matches" className="relative p-1.5 rounded-md hover:bg-black/5 transition-colors text-[#3A3A3A]">
          <Bell size={18} />
          {strongMatchCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#B5564E] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {strongMatchCount > 9 ? '9+' : strongMatchCount}
            </span>
          )}
        </Link>

        {/* Avatar */}
        <Link href="/settings" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#6A2B7E] flex items-center justify-center text-white text-xs font-bold">
            PW
          </div>
        </Link>
      </div>
    </header>
  );
}
