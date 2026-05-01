'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send, X, Star, ArrowRight } from 'lucide-react';
import { ScoreChip } from '@/components/match/ScoreChip';
import { ReasonRow } from '@/components/match/ReasonRow';
import { WatchOutRow } from '@/components/match/WatchOutRow';
import { ScoreBreakdown } from '@/components/match/ScoreBreakdown';
import { PushModal } from '@/components/match/PushModal';
import type { Match, LP, Fund } from '@/types';

interface MatchDetailClientProps {
  match: Match;
  lp: LP;
  fund: Fund;
}

function formatStrategy(s: string) {
  return s.replace(/([A-Z])/g, ' $1').trim();
}

export function MatchDetailClient({ match: initialMatch, lp, fund }: MatchDetailClientProps) {
  const [match, setMatch] = useState(initialMatch);
  const [pushModalOpen, setPushModalOpen] = useState(false);

  const handleDismiss = () => setMatch(m => ({ ...m, status: 'dismissed' }));
  const handleStar = () => setMatch(m => ({ ...m, status: m.status === 'starred' ? 'open' : 'starred' }));
  const handlePush = () => setMatch(m => ({ ...m, status: 'pushed' }));

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-6 mb-6">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          {/* LP avatar */}
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: lp.brandColor }}
            >
              {lp.initials}
            </div>
            <div>
              <Link href={`/lps/${lp.id}`} className="font-semibold text-[#0A0A0A] hover:text-[#6A2B7E]">
                {lp.name}
              </Link>
              <p className="text-xs text-[#6B6B6B]">{formatStrategy(lp.type)} · {lp.aumLabel}</p>
            </div>
          </div>

          {/* Arrow + score */}
          <div className="flex items-center gap-3 mx-2">
            <ArrowRight size={20} className="text-[#9B9B9B]" />
            <ScoreChip score={match.score} size="lg" />
            <ArrowRight size={20} className="text-[#9B9B9B] rotate-180" />
          </div>

          {/* Fund avatar */}
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: fund.brandColor }}
            >
              {fund.initials}
            </div>
            <div>
              <Link href={`/funds/${fund.id}`} className="font-semibold text-[#0A0A0A] hover:text-[#6A2B7E]">
                {fund.name}
              </Link>
              <p className="text-xs text-[#6B6B6B]">{formatStrategy(fund.strategy)} · {fund.fundAumLabel}</p>
            </div>
          </div>
        </div>

        {/* Status + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {match.status === 'pushed' && (
            <span className="text-xs bg-[#4A7C59]/10 text-[#4A7C59] px-2 py-0.5 rounded-full font-medium">
              Pushed
            </span>
          )}
          {match.status === 'dismissed' && (
            <span className="text-xs bg-[#B5564E]/10 text-[#B5564E] px-2 py-0.5 rounded-full font-medium">
              Dismissed
            </span>
          )}
          {match.status === 'starred' && (
            <span className="text-xs bg-[#C19A4A]/10 text-[#C19A4A] px-2 py-0.5 rounded-full font-medium">
              Starred
            </span>
          )}

          {match.status !== 'pushed' && match.status !== 'dismissed' && (
            <button
              onClick={() => setPushModalOpen(true)}
              className="flex items-center gap-1.5 text-sm bg-[#6A2B7E] text-white px-3 py-1.5 rounded-lg hover:bg-[#5a2268] transition-colors"
            >
              <Send size={13} />
              Push Match
            </button>
          )}
          <button
            onClick={handleStar}
            className={`flex items-center gap-1.5 text-sm border rounded-lg px-3 py-1.5 transition-colors ${match.status === 'starred' ? 'border-[#C19A4A] text-[#C19A4A]' : 'border-[#E5E5E5] text-[#6B6B6B] hover:border-[#C19A4A]'}`}
          >
            <Star size={13} />
            {match.status === 'starred' ? 'Unstar' : 'Star'}
          </button>
          {match.status !== 'dismissed' && (
            <button
              onClick={handleDismiss}
              className="flex items-center gap-1.5 text-sm border border-[#E5E5E5] text-[#6B6B6B] rounded-lg px-3 py-1.5 hover:border-[#B5564E] hover:text-[#B5564E] transition-colors"
            >
              <X size={13} />
              Dismiss
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Why this works */}
        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
          <h2 className="font-semibold text-[#0A0A0A] mb-4">Why This Works</h2>
          <div className="space-y-3">
            {match.reasons.map((r, i) => (
              <ReasonRow key={i} reason={r} />
            ))}
          </div>
        </div>

        {/* Things to flag */}
        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
          <h2 className="font-semibold text-[#0A0A0A] mb-4">Things to Flag</h2>
          {match.watchOuts.length === 0 ? (
            <p className="text-sm text-[#4A7C59]">Nothing flagged — clean fit.</p>
          ) : (
            <div className="space-y-3">
              {match.watchOuts.map((w, i) => (
                <WatchOutRow key={i} watchOut={w} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Score breakdown */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6">
        <h2 className="font-semibold text-[#0A0A0A] mb-4">Score Breakdown</h2>
        <ScoreBreakdown breakdown={match.scoreBreakdown} />
      </div>

      {/* LP + Fund snapshots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#0A0A0A]">LP Snapshot</h2>
            <Link href={`/lps/${lp.id}`} className="text-xs text-[#6A2B7E] hover:underline">
              Open full profile →
            </Link>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Type</span>
              <span className="font-medium">{formatStrategy(lp.type)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">AUM</span>
              <span className="font-medium mono">{lp.aumLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Ticket</span>
              <span className="font-medium mono">
                ${(lp.preferences.ticketRange[0]/1e6).toFixed(0)}M–${(lp.preferences.ticketRange[1]/1e6).toFixed(0)}M
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Max Lockup</span>
              <span className="font-medium mono">{lp.preferences.lockupMaxMonths}mo</span>
            </div>
            {lp.preferences.esgRequired && (
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">ESG</span>
                <span className="text-[#4A7C59] font-medium text-xs">Required</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#0A0A0A]">Fund Snapshot</h2>
            <Link href={`/funds/${fund.id}`} className="text-xs text-[#6A2B7E] hover:underline">
              Open full profile →
            </Link>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Strategy</span>
              <span className="font-medium">{formatStrategy(fund.strategy)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Fund AUM</span>
              <span className="font-medium mono">{fund.fundAumLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Ticket</span>
              <span className="font-medium mono">
                ${(fund.acceptedTicketRange[0]/1e6).toFixed(0)}M–${(fund.acceptedTicketRange[1]/1e6).toFixed(0)}M
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Lockup</span>
              <span className="font-medium mono">{fund.lockupMonths}mo</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Fees</span>
              <span className="font-medium mono">{fund.managementFeePct}%/{fund.performanceFeePct}%</span>
            </div>
          </div>
        </div>
      </div>

      {pushModalOpen && (
        <PushModal
          open={pushModalOpen}
          onClose={() => setPushModalOpen(false)}
          lp={lp}
          fund={fund}
          onSend={() => { handlePush(); setPushModalOpen(false); }}
        />
      )}
    </div>
  );
}
