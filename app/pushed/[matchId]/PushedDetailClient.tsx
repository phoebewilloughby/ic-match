'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';
import { ScoreChip } from '@/components/match/ScoreChip';
import { ReasonRow } from '@/components/match/ReasonRow';
import { shortDate } from '@/lib/formatters';
import type { PushedMatch, LP, Fund } from '@/types';

interface PushedDetailClientProps {
  match: PushedMatch;
  lp: LP;
  fund: Fund;
}

const STATUS_PILL: Record<string, string> = {
  pending: 'bg-[#F5F5F4] text-[#6B6B6B]',
  viewed: 'bg-blue-100 text-blue-700',
  reviewed: 'bg-purple-100 text-purple-700',
  accepted: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  stale: 'bg-gray-100 text-gray-500',
};

function formatStrategy(s: string) {
  return s.replace(/([A-Z])/g, ' $1').trim();
}

export function PushedDetailClient({ match, lp, fund }: PushedDetailClientProps) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Match summary */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-6 mb-6">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: lp.brandColor }}>
              {lp.initials}
            </div>
            <div>
              <Link href={`/lps/${lp.id}`} className="font-semibold text-[#0A0A0A] hover:text-[#6A2B7E]">{lp.name}</Link>
              <p className="text-xs text-[#6B6B6B]">{formatStrategy(lp.type)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mx-1">
            <ScoreChip score={match.score} size="md" />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: fund.brandColor }}>
              {fund.initials}
            </div>
            <div>
              <Link href={`/funds/${fund.id}`} className="font-semibold text-[#0A0A0A] hover:text-[#6A2B7E]">{fund.name}</Link>
              <p className="text-xs text-[#6B6B6B]">{formatStrategy(fund.strategy)}</p>
            </div>
          </div>
        </div>

        {/* Statuses */}
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B6B6B]">LP Status:</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_PILL[match.lpStatus] || ''}`}>
              {match.lpStatus}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B6B6B]">Fund Status:</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_PILL[match.fundStatus] || ''}`}>
              {match.fundStatus}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B6B6B]">Pushed by:</span>
            <span className="text-xs font-medium text-[#3A3A3A]">{match.pushedBy === 'csm-phoebe' ? 'Phoebe Willoughby' : match.pushedBy}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B6B6B]">Date:</span>
            <span className="text-xs font-medium text-[#3A3A3A]">{shortDate(match.pushedAt)}</span>
          </div>
        </div>
      </div>

      {/* Why it works */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6">
        <h2 className="font-semibold text-[#0A0A0A] mb-3">Match Summary</h2>
        <div className="space-y-2.5">
          {match.reasons.map((r, i) => (
            <ReasonRow key={i} reason={r} />
          ))}
        </div>
      </div>

      {/* Email log */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
        <h2 className="font-semibold text-[#0A0A0A] mb-4">Email History</h2>

        {match.emailLog.length === 0 ? (
          <p className="text-sm text-[#9B9B9B]">No emails sent yet.</p>
        ) : (
          <div className="space-y-4">
            {match.emailLog.map(entry => (
              <div key={entry.id} className="border border-[#E5E5E5] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Mail size={14} className="text-[#6B6B6B]" />
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${entry.side === 'lp' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {entry.side === 'lp' ? 'LP Introduction' : 'Fund Introduction'}
                  </span>
                  <span className="text-xs text-[#9B9B9B] ml-auto">{shortDate(entry.sentAt)}</span>
                </div>
                <p className="text-xs text-[#6B6B6B] mb-1">
                  <span className="font-medium">To:</span> {entry.draft.to}
                </p>
                <p className="text-xs text-[#6B6B6B] mb-2">
                  <span className="font-medium">Subject:</span> {entry.draft.subject}
                </p>
                <pre className="text-xs text-[#3A3A3A] whitespace-pre-wrap font-sans leading-relaxed bg-[#FAFAF9] rounded p-3">
                  {entry.draft.body}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
