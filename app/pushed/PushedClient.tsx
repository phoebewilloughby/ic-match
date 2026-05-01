'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ScoreChip } from '@/components/match/ScoreChip';
import { relativeDate } from '@/lib/formatters';
import type { PushedMatch, LP, Fund, SideStatus } from '@/types';

interface PushedClientProps {
  pushed: PushedMatch[];
  lpMap: Record<string, LP>;
  fundMap: Record<string, Fund>;
}

type Filter = 'all' | SideStatus;

const STATUS_PILL: Record<string, string> = {
  pending: 'bg-[#F5F5F4] text-[#6B6B6B]',
  viewed: 'bg-blue-100 text-blue-700',
  reviewed: 'bg-purple-100 text-purple-700',
  accepted: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  stale: 'bg-gray-100 text-gray-500',
};

export function PushedClient({ pushed, lpMap, fundMap }: PushedClientProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return pushed;
    return pushed.filter(p => p.lpStatus === filter || p.fundStatus === filter);
  }, [pushed, filter]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0A0A0A]">Pushed Matches</h1>
        <p className="text-[#6B6B6B] text-sm mt-1">{pushed.length} introductions sent</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['all', 'pending', 'viewed', 'reviewed', 'accepted', 'declined', 'stale'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-full border capitalize transition-colors ${filter === f ? 'bg-[#6A2B7E] text-white border-[#6A2B7E]' : 'border-[#E5E5E5] text-[#6B6B6B] hover:border-[#6A2B7E]'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-[#E5E5E5] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAF9]">
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Counterparties</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Score</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden md:table-cell">Pushed</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden sm:table-cell">LP Status</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden sm:table-cell">Fund Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const lp = lpMap[p.lpId];
              const fund = fundMap[p.fundId];
              if (!lp || !fund) return null;
              return (
                <tr
                  key={p.id}
                  className="border-b border-[#E5E5E5] last:border-0 hover:bg-[#FAFAF9] cursor-pointer transition-colors"
                  onClick={() => window.location.href = `/pushed/${p.id}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2 shrink-0">
                        <div className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: lp.brandColor }}>
                          {lp.initials}
                        </div>
                        <div className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: fund.brandColor }}>
                          {fund.initials}
                        </div>
                      </div>
                      <div>
                        <Link href={`/pushed/${p.id}`} className="font-medium text-[#0A0A0A] hover:text-[#6A2B7E]">
                          {lp.name}
                        </Link>
                        <p className="text-xs text-[#9B9B9B]">↔ {fund.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ScoreChip score={p.score} size="sm" />
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-[#6B6B6B] text-xs">
                    {relativeDate(p.pushedAt)}
                  </td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_PILL[p.lpStatus] || ''}`}>
                      {p.lpStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_PILL[p.fundStatus] || ''}`}>
                      {p.fundStatus}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
