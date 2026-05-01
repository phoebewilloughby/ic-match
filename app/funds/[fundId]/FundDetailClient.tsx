'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { MatchCard } from '@/components/match/MatchCard';
import { PushModal } from '@/components/match/PushModal';
import type { Fund, LP, Match } from '@/types';

interface FundDetailClientProps {
  fund: Fund;
  matches: Match[];
  lpMap: Record<string, LP>;
}

function formatStrategy(s: string) {
  return s.replace(/([A-Z])/g, ' $1').trim();
}

export function FundDetailClient({ fund, matches, lpMap }: FundDetailClientProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [hideDismissed, setHideDismissed] = useState(true);
  const [onlyStrong, setOnlyStrong] = useState(false);
  const [localMatches, setLocalMatches] = useState<Match[]>(matches);
  const [pushModalMatch, setPushModalMatch] = useState<Match | null>(null);

  const handleDismiss = (id: string) => {
    setLocalMatches(prev => prev.map(m => m.id === id ? { ...m, status: 'dismissed' } : m));
  };
  const handlePush = (id: string) => {
    const m = localMatches.find(x => x.id === id);
    if (m) setPushModalMatch(m);
  };

  let filtered = localMatches;
  if (hideDismissed) filtered = filtered.filter(m => m.status !== 'dismissed');
  if (onlyStrong) filtered = filtered.filter(m => m.band === 'strong');
  const displayed = showAll ? filtered : filtered.slice(0, 10);

  const statusColor = fund.status === 'Open' ? 'text-[#4A7C59]' : fund.status === 'Closing' ? 'text-[#C19A4A]' : 'text-[#B5564E]';

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6 flex flex-wrap items-start gap-4">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-bold shrink-0"
          style={{ backgroundColor: fund.brandColor }}
        >
          {fund.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-[#0A0A0A]">{fund.name}</h1>
            <span className="text-xs bg-[#F5F5F4] text-[#6B6B6B] px-2 py-0.5 rounded-full">
              {formatStrategy(fund.strategy)}
            </span>
            <span className={`text-xs font-medium ${statusColor}`}>{fund.status}</span>
          </div>
          <p className="text-sm text-[#6B6B6B]">{fund.subStrategy} · {fund.hqCity}, {fund.hqCountry}</p>
          <p className="text-sm text-[#6B6B6B] mt-0.5">
            IR: {fund.primaryContact.firstName} {fund.primaryContact.lastName} — {fund.primaryContact.title}
          </p>
        </div>
        <button
          onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1200); }}
          className="flex items-center gap-1.5 text-sm text-[#6B6B6B] hover:text-[#6A2B7E] border border-[#E5E5E5] rounded-lg px-3 py-2"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fund profile */}
        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 lg:col-span-1 h-fit">
          <h2 className="font-semibold text-[#0A0A0A] mb-4">Fund Profile</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#6B6B6B]">Firm AUM</p>
                <p className="text-sm font-medium mono">{fund.firmAumLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Fund AUM</p>
                <p className="text-sm font-medium mono">{fund.fundAumLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Ticket Range</p>
                <p className="text-sm font-medium mono">
                  ${(fund.acceptedTicketRange[0]/1e6).toFixed(0)}M–${(fund.acceptedTicketRange[1]/1e6).toFixed(0)}M
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Lockup</p>
                <p className="text-sm font-medium mono">{fund.lockupMonths}mo</p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Fees</p>
                <p className="text-sm font-medium mono">{fund.managementFeePct}%/{fund.performanceFeePct}%</p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Track Record</p>
                <p className="text-sm font-medium mono">{fund.yearsOperating}yr</p>
              </div>
              {fund.trackRecordIRR != null && (
                <div>
                  <p className="text-xs text-[#6B6B6B]">IRR</p>
                  <p className="text-sm font-medium mono text-[#4A7C59]">{fund.trackRecordIRR}%</p>
                </div>
              )}
            </div>

            {/* Themes */}
            <div>
              <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-2">Themes</p>
              <div className="flex flex-wrap gap-1">
                {fund.themes.map(t => (
                  <span key={t} className="text-xs bg-[#F5F5F4] text-[#6B6B6B] px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </div>

            {/* Capacity bar */}
            <div>
              <div className="flex justify-between text-xs text-[#6B6B6B] mb-1">
                <span>Capacity Remaining</span>
                <span className="font-medium">{fund.capacityRemainingPct}%</span>
              </div>
              <div className="h-2 bg-[#E5E5E5] rounded-full">
                <div
                  className={`h-full rounded-full ${fund.capacityRemainingPct > 50 ? 'bg-[#4A7C59]' : fund.capacityRemainingPct > 25 ? 'bg-[#C19A4A]' : 'bg-[#B5564E]'}`}
                  style={{ width: `${fund.capacityRemainingPct}%` }}
                />
              </div>
            </div>

            {/* Target LP types */}
            <div>
              <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-2">Target LP Types</p>
              <div className="flex flex-wrap gap-1">
                {fund.targetLpTypes.map(t => (
                  <span key={t} className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                    {t.replace(/([A-Z])/g,' $1').trim()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Matches */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h2 className="font-semibold text-[#0A0A0A]">Top LP Matches</h2>
            <span className="text-xs text-[#9B9B9B]">{filtered.length} results</span>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setHideDismissed(v => !v)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${hideDismissed ? 'bg-[#6A2B7E] text-white border-[#6A2B7E]' : 'border-[#E5E5E5] text-[#6B6B6B]'}`}
              >
                Hide dismissed
              </button>
              <button
                onClick={() => setOnlyStrong(v => !v)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${onlyStrong ? 'bg-[#4A7C59] text-white border-[#4A7C59]' : 'border-[#E5E5E5] text-[#6B6B6B]'}`}
              >
                Strong only
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayed.map(match => {
              const lp = lpMap[match.lpId];
              if (!lp) return null;
              return (
                <MatchCard
                  key={match.id}
                  match={match}
                  lp={lp}
                  fund={fund}
                  viewAs="fund"
                  onPush={handlePush}
                  onDismiss={handleDismiss}
                />
              );
            })}
          </div>

          {!showAll && filtered.length > 10 && (
            <button onClick={() => setShowAll(true)} className="w-full mt-3 py-2 text-sm text-[#6A2B7E] hover:underline">
              Show all {filtered.length} matches
            </button>
          )}
        </div>
      </div>

      {pushModalMatch && (
        <PushModal
          open={!!pushModalMatch}
          onClose={() => setPushModalMatch(null)}
          lp={lpMap[pushModalMatch.lpId]!}
          fund={fund}
          onSend={() => {
            setLocalMatches(prev => prev.map(m => m.id === pushModalMatch.id ? { ...m, status: 'pushed' } : m));
            setPushModalMatch(null);
          }}
        />
      )}
    </div>
  );
}
