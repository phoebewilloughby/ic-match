'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MatchCard } from '@/components/match/MatchCard';
import { ScoreChip } from '@/components/match/ScoreChip';
import { PushModal } from '@/components/match/PushModal';
import { greetingTime } from '@/lib/formatters';
import { relativeDate } from '@/lib/formatters';
import type { Match, LP, Fund, PushedMatch } from '@/types';

interface DashboardClientProps {
  strongMatches: Match[];
  pendingPushed: PushedMatch[];
  lpMap: Record<string, LP>;
  fundMap: Record<string, Fund>;
  totalStrong: number;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-[#F5F5F4] text-[#6B6B6B]',
  viewed: 'bg-blue-100 text-blue-700',
  reviewed: 'bg-purple-100 text-purple-700',
  accepted: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  stale: 'bg-gray-100 text-gray-500',
};

export function DashboardClient({ strongMatches, pendingPushed, lpMap, fundMap, totalStrong }: DashboardClientProps) {
  const [pushModalMatch, setPushModalMatch] = useState<Match | null>(null);
  const [localMatches, setLocalMatches] = useState<Match[]>(strongMatches);

  const handleDismiss = (matchId: string) => {
    setLocalMatches(prev => prev.map(m => m.id === matchId ? { ...m, status: 'dismissed' } : m));
  };

  const handlePush = (matchId: string) => {
    const match = localMatches.find(m => m.id === matchId);
    if (match) setPushModalMatch(match);
  };

  const pushLp = pushModalMatch ? lpMap[pushModalMatch.lpId] : null;
  const pushFund = pushModalMatch ? fundMap[pushModalMatch.fundId] : null;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0A0A0A]">
          {greetingTime()}, Phoebe.
        </h1>
        <p className="text-[#6B6B6B] mt-1">
          {totalStrong} strong new match{totalStrong !== 1 ? 'es' : ''} surfaced this week.
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Surfaced', value: '184', sub: 'this quarter' },
          { label: 'Pushed', value: '47', sub: 'this quarter' },
          { label: 'Accepted', value: '19', sub: 'confirmed meetings' },
          { label: 'Conversion', value: '40.4%', sub: 'push → accept' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-lg border border-[#E5E5E5] p-4">
            <p className="text-xs text-[#6B6B6B] font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-[#0A0A0A] mt-1">{stat.value}</p>
            <p className="text-xs text-[#9B9B9B] mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Strong matches */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#0A0A0A]">Strong New Matches</h2>
            <Link href="/matches?band=strong" className="text-xs text-[#6A2B7E] hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {localMatches.map(match => {
              const lp = lpMap[match.lpId];
              const fund = fundMap[match.fundId];
              if (!lp || !fund) return null;
              return (
                <MatchCard
                  key={match.id}
                  match={match}
                  lp={lp}
                  fund={fund}
                  onPush={handlePush}
                  onDismiss={handleDismiss}
                />
              );
            })}
          </div>
        </div>

        {/* Right: Pending actions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#0A0A0A]">Pending Actions</h2>
            <Link href="/pushed" className="text-xs text-[#6A2B7E] hover:underline">
              View all →
            </Link>
          </div>
          <div className="bg-white rounded-lg border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
            {pendingPushed.length === 0 ? (
              <p className="px-4 py-6 text-sm text-[#9B9B9B] text-center">No pending actions</p>
            ) : (
              pendingPushed.map(p => {
                const lp = lpMap[p.lpId];
                const fund = fundMap[p.fundId];
                if (!lp || !fund) return null;
                return (
                  <Link
                    key={p.id}
                    href={`/pushed/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[#FAFAF9] transition-colors"
                  >
                    <div className="flex -space-x-2 shrink-0">
                      <div className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: lp.brandColor }}>
                        {lp.initials}
                      </div>
                      <div className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: fund.brandColor }}>
                        {fund.initials}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#0A0A0A] truncate">{lp.name} ↔ {fund.name}</p>
                      <p className="text-xs text-[#9B9B9B]">{relativeDate(p.pushedAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${STATUS_COLORS[p.lpStatus] || ''}`}>
                        {p.lpStatus}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Push modal */}
      {pushModalMatch && pushLp && pushFund && (
        <PushModal
          open={!!pushModalMatch}
          onClose={() => setPushModalMatch(null)}
          lp={pushLp}
          fund={pushFund}
          onSend={() => {
            setLocalMatches(prev => prev.map(m => m.id === pushModalMatch.id ? { ...m, status: 'pushed' } : m));
            setPushModalMatch(null);
          }}
        />
      )}
    </div>
  );
}
