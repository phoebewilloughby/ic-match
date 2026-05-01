'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Zap,
  Users,
  Building2,
  Send,
  Settings,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import { cn } from '@/lib/utils';

const PHOEBE_CSM_ID = 'csm-phoebe';

const phoebesLps = (lpsData as { id: string; name: string; ownerCsmId: string }[]).filter(
  lp => lp.ownerCsmId === PHOEBE_CSM_ID
);
const phoebesFunds = (fundsData as { id: string; name: string; ownerCsmId: string }[]).filter(
  f => f.ownerCsmId === PHOEBE_CSM_ID
);

interface NavItemProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  active?: boolean;
  indent?: boolean;
}

function NavItem({ href, icon, label, badge, active, indent }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2.5 px-4 py-2 text-sm transition-colors relative group',
        indent ? 'pl-9' : '',
        active
          ? 'bg-white/10 text-white border-l-2 border-[#6A2B7E]'
          : 'text-white/70 hover:text-white hover:bg-white/5'
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {badge}
    </Link>
  );
}

interface SidebarProps {
  collapsed: boolean;
}

export function Sidebar({ collapsed }: SidebarProps) {
  const pathname = usePathname();
  const [lpsOpen, setLpsOpen] = useState(
    pathname.startsWith('/lps')
  );
  const [fundsOpen, setFundsOpen] = useState(
    pathname.startsWith('/funds')
  );

  if (collapsed) return null;

  const isActive = (prefix: string) => pathname === prefix || pathname.startsWith(prefix + '/');

  return (
    <aside
      className="w-56 shrink-0 flex flex-col h-full"
      style={{ backgroundColor: '#3D1849' }}
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#6A2B7E] flex items-center justify-center text-white text-sm font-bold">
            M
          </div>
          <span className="text-white font-semibold text-sm">Match</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto">
        <NavItem
          href="/dashboard"
          icon={<LayoutDashboard size={15} />}
          label="Dashboard"
          active={pathname === '/dashboard'}
        />

        <NavItem
          href="/matches"
          icon={<Zap size={15} />}
          label="Matches Inbox"
          active={isActive('/matches')}
          badge={
            <span className="w-2 h-2 rounded-full bg-[#B5564E]" />
          }
        />

        {/* LPs expandable */}
        <div>
          <button
            onClick={() => setLpsOpen(v => !v)}
            className={cn(
              'w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors',
              isActive('/lps')
                ? 'bg-white/10 text-white border-l-2 border-[#6A2B7E]'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            )}
          >
            <Users size={15} />
            <span className="flex-1 text-left">LPs</span>
            {lpsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>
          {lpsOpen && (
            <div>
              <NavItem
                href="/lps"
                icon={<span className="w-3" />}
                label="All LPs"
                active={pathname === '/lps'}
                indent
              />
              {phoebesLps.map(lp => (
                <NavItem
                  key={lp.id}
                  href={`/lps/${lp.id}`}
                  icon={<span className="w-3" />}
                  label={lp.name.split(' ').slice(0, 2).join(' ')}
                  active={pathname === `/lps/${lp.id}`}
                  indent
                />
              ))}
            </div>
          )}
        </div>

        {/* Funds expandable */}
        <div>
          <button
            onClick={() => setFundsOpen(v => !v)}
            className={cn(
              'w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors',
              isActive('/funds')
                ? 'bg-white/10 text-white border-l-2 border-[#6A2B7E]'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            )}
          >
            <Building2 size={15} />
            <span className="flex-1 text-left">Funds</span>
            {fundsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>
          {fundsOpen && (
            <div>
              <NavItem
                href="/funds"
                icon={<span className="w-3" />}
                label="All Funds"
                active={pathname === '/funds'}
                indent
              />
              {phoebesFunds.map(f => (
                <NavItem
                  key={f.id}
                  href={`/funds/${f.id}`}
                  icon={<span className="w-3" />}
                  label={f.name.split(' ').slice(0, 2).join(' ')}
                  active={pathname === `/funds/${f.id}`}
                  indent
                />
              ))}
            </div>
          )}
        </div>

        <NavItem
          href="/pushed"
          icon={<Send size={15} />}
          label="Pushed"
          active={isActive('/pushed')}
        />
      </nav>

      {/* Bottom: Settings + user identity */}
      <div className="border-t border-white/10">
        <NavItem
          href="/settings"
          icon={<Settings size={15} />}
          label="Settings"
          active={pathname === '/settings'}
        />
        <div className="flex items-center gap-2.5 px-4 py-3">
          <div className="w-7 h-7 rounded-full bg-[#6A2B7E] flex items-center justify-center text-white text-xs font-bold shrink-0">
            PW
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-xs font-medium truncate">Phoebe Willoughby</p>
            <p className="text-white/50 text-xs truncate">Senior CSM</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
