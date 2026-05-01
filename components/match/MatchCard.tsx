'use client';

import Link from 'next/link';
import { Send, X, Eye } from 'lucide-react';
import type { Match, LP, Fund } from '@/types';
import { ScoreChip } from './ScoreChip';
import { ReasonRow } from './ReasonRow';

interface MatchCardProps {
  match: Match;
  lp: LP;
  fund: Fund;
  viewAs?: 'lp' | 'fund'; // which side is the "primary" being shown
  onPush?: (matchId: string) => void;
  onDismiss?: (matchId: string) => void;
}

const BAND_ACCENT: Record<string, string> = {
  strong: '#4A7C59',
  decent: '#C19A4A',
  weak: '#B5564E',
};

export function MatchCard({ match, lp, fund, viewAs = 'lp', onPush, onDismiss }: MatchCardProps) {
  const accentColor = BAND_ACCENT[match.band] ?? '#6A2B7E';

  // Show the counterparty relative to viewAs
  const primaryEntity = viewAs === 'lp' ? fund : lp;
  const primaryType = viewAs === 'lp' ? fund.strategy : lp.type;
  const primaryInitials = primaryEntity.initials;
  const primaryColor = primaryEntity.brandColor;

  const isDismissed = match.status === 'dismissed';

  return (
    <div
      className={`card-hover bg-white rounded-lg border border-[#E5E5E5] overflow-hidden flex ${isDismissed ? 'opacity-50' : ''}`}
    >
      {/* Left accent strip */}
      <div className="w-1 shrink-0" style={{ backgroundColor: accentColor }} />

      <div className="flex-1 p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              {primaryInitials}
            </div>
            <div>
              <p className="font-semibold text-[#0A0A0A] text-sm leading-tight">
                {primaryEntity.name}
              </p>
              <p className="text-xs text-[#6B6B6B] mt-0.5">
                {primaryType.replace(/([A-Z])/g, ' $1').trim()}
              </p>
            </div>
          </div>
          <ScoreChip score={match.score} size="sm" />
        </div>

        {/* Reasons */}
        <div className="space-y-1.5 mb-3">
          {match.reasons.slice(0, 2).map((r, i) => (
            <ReasonRow key={i} reason={r} />
          ))}
        </div>

        {/* Actions */}
        {!isDismissed && (
          <div className="flex items-center gap-2 pt-1">
            <Link
              href={`/matches/${match.id}`}
              className="flex items-center gap-1.5 text-xs text-[#6B6B6B] hover:text-[#6A2B7E] transition-colors"
            >
              <Eye size={13} />
              View
            </Link>
            {match.status !== 'pushed' && onPush && (
              <button
                onClick={() => onPush(match.id)}
                className="flex items-center gap-1.5 text-xs bg-[#6A2B7E] text-white px-2.5 py-1 rounded-md hover:bg-[#5a2268] transition-colors"
              >
                <Send size={11} />
                Push
              </button>
            )}
            {match.status === 'pushed' && (
              <span className="text-xs text-[#4A7C59] font-medium">Pushed</span>
            )}
            {onDismiss && match.status !== 'pushed' && (
              <button
                onClick={() => onDismiss(match.id)}
                className="flex items-center gap-1.5 text-xs text-[#6B6B6B] hover:text-[#B5564E] transition-colors"
              >
                <X size={13} />
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
