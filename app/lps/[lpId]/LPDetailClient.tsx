'use client';

import { useState } from 'react';
import { RefreshCw, ExternalLink } from 'lucide-react';
import { MatchCard } from '@/components/match/MatchCard';
import { PushModal } from '@/components/match/PushModal';
import { relativeDate } from '@/lib/formatters';
import type { LP, Fund, Match } from '@/types';

interface LPDetailClientProps {
  lp: LP;
  matches: Match[];
  fundMap: Record<string, Fund>;
}

function formatStrategy(s: string) {
  return s.replace(/([A-Z])/g, ' $1').trim();
}

const PRIORITY_COLORS = ['bg-[#6A2B7E] text-white', 'bg-[#6A2B7E]/70 text-white', 'bg-[#6A2B7E]/40 text-white'];

export function LPDetailClient({ lp, matches, fundMap }: LPDetailClientProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [hideDismissed, setHideDismissed] = useState(true);
  const [onlyStrong, setOnlyStrong] = useState(false);
  const [localMatches, setLocalMatches] = useState<Match[]>(matches);
  const [pushModalMatch, setPushModalMatch] = useState<Match | null>(null);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const handleDismiss = (matchId: string) => {
    setLocalMatches(prev => prev.map(m => m.id === matchId ? { ...m, status: 'dismissed' } : m));
  };
  const handlePush = (matchId: string) => {
    const m = localMatches.find(x => x.id === matchId);
    if (m) setPushModalMatch(m);
  };

  let filtered = localMatches;
  if (hideDismissed) filtered = filtered.filter(m => m.status !== 'dismissed');
  if (onlyStrong) filtered = filtered.filter(m => m.band === 'strong');
  const displayed = showAll ? filtered : filtered.slice(0, 10);

  const p = lp.preferences;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6 flex flex-wrap items-start gap-4">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-bold shrink-0"
          style={{ backgroundColor: lp.brandColor }}
        >
          {lp.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-[#0A0A0A]">{lp.name}</h1>
            <span className="text-xs bg-[#F5F5F4] text-[#6B6B6B] px-2 py-0.5 rounded-full">
              {formatStrategy(lp.type)}
            </span>
          </div>
          <p className="text-sm text-[#6B6B6B]">
            {lp.aumLabel} AUM · {lp.hqCity}, {lp.hqCountry}
          </p>
          <p className="text-sm text-[#6B6B6B] mt-0.5">
            Contact: {lp.primaryContact.firstName} {lp.primaryContact.lastName} — {lp.primaryContact.title}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 text-sm text-[#6B6B6B] hover:text-[#6A2B7E] border border-[#E5E5E5] rounded-lg px-3 py-2 transition-colors"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh Matches
          </button>
          <button className="flex items-center gap-1.5 text-sm text-[#6B6B6B] hover:text-[#6A2B7E] border border-[#E5E5E5] rounded-lg px-3 py-2 transition-colors">
            <ExternalLink size={14} />
            View Brief
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preferences card */}
        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 lg:col-span-1 h-fit">
          <h2 className="font-semibold text-[#0A0A0A] mb-4">Investment Preferences</h2>

          <div className="space-y-4">
            {/* Strategies */}
            <div>
              <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-2">Strategies Interested</p>
              <div className="flex flex-wrap gap-1.5">
                {p.strategiesInterested.map((si, idx) => (
                  <span
                    key={si.strategy}
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[idx] || 'bg-[#F5F5F4] text-[#6B6B6B]'}`}
                  >
                    #{si.priority} {formatStrategy(si.strategy)}
                  </span>
                ))}
              </div>
            </div>

            {/* Excluded */}
            {p.strategiesExcluded.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-2">Excluded Strategies</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.strategiesExcluded.map(s => (
                    <span key={s} className="text-xs px-2 py-0.5 rounded-full border border-[#B5564E] text-[#B5564E] font-medium">
                      {formatStrategy(s)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Numbers */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#6B6B6B]">Ticket Range</p>
                <p className="text-sm font-medium mono">
                  ${(p.ticketRange[0]/1e6).toFixed(0)}M–${(p.ticketRange[1]/1e6).toFixed(0)}M
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Max Lockup</p>
                <p className="text-sm font-medium mono">{p.lockupMaxMonths}mo</p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Fund AUM</p>
                <p className="text-sm font-medium mono">
                  ${(p.fundAumRange[0]/1e9).toFixed(1)}B–${(p.fundAumRange[1]/1e9).toFixed(1)}B
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B]">Max Fees</p>
                <p className="text-sm font-medium mono">{p.managementFeeMaxPct}%/{p.performanceFeeMaxPct}%</p>
              </div>
            </div>

            {/* Geography */}
            <div>
              <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-2">Geographic Focus</p>
              <div className="flex flex-wrap gap-1">
                {p.geographicFocus.map(g => (
                  <span key={g} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{g.replace(/([A-Z])/g,' $1').trim()}</span>
                ))}
              </div>
            </div>

            {/* ESG */}
            {p.esgRequired && (
              <div>
                <span className="text-xs bg-[#4A7C59]/10 text-[#4A7C59] px-2 py-1 rounded-full font-medium">ESG Required</span>
              </div>
            )}

            {/* Notes */}
            {p.notes && (
              <div>
                <p className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wide mb-1">Notes</p>
                <p className="text-xs text-[#6B6B6B] leading-relaxed">{p.notes}</p>
              </div>
            )}

            <p className="text-xs text-[#9B9B9B]">
              Preferences updated {relativeDate(p.updatedAt)}
            </p>
          </div>
        </div>

        {/* Matches */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h2 className="font-semibold text-[#0A0A0A]">Top Fund Matches</h2>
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
              const fund = fundMap[match.fundId];
              if (!fund) return null;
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

          {!showAll && filtered.length > 10 && (
            <button
              onClick={() => setShowAll(true)}
              className="w-full mt-3 py-2 text-sm text-[#6A2B7E] hover:underline"
            >
              Show all {filtered.length} matches
            </button>
          )}
        </div>
      </div>

      {pushModalMatch && (
        <PushModal
          open={!!pushModalMatch}
          onClose={() => setPushModalMatch(null)}
          lp={lp}
          fund={fundMap[pushModalMatch.fundId]!}
          onSend={() => {
            setLocalMatches(prev => prev.map(m => m.id === pushModalMatch.id ? { ...m, status: 'pushed' } : m));
            setPushModalMatch(null);
          }}
        />
      )}
    </div>
  );
}
