'use client';

import { useState, useMemo } from 'react';
import { MatchCard } from '@/components/match/MatchCard';
import { PushModal } from '@/components/match/PushModal';
import type { Match, LP, Fund } from '@/types';

interface MatchesClientProps {
  matches: Match[];
  lpMap: Record<string, LP>;
  fundMap: Record<string, Fund>;
}

type BandFilter = 'all' | 'strong' | 'decent' | 'weak';
type StatusFilter = 'all' | 'open' | 'pushed' | 'dismissed' | 'starred';

export function MatchesClient({ matches, lpMap, fundMap }: MatchesClientProps) {
  const [band, setBand] = useState<BandFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('open');
  const [localMatches, setLocalMatches] = useState<Match[]>(matches);
  const [pushModalMatch, setPushModalMatch] = useState<Match | null>(null);

  const filtered = useMemo(() => {
    let result = [...localMatches];
    if (band !== 'all') result = result.filter(m => m.band === band);
    if (status !== 'all') result = result.filter(m => m.status === status);
    return result;
  }, [localMatches, band, status]);

  const handleDismiss = (id: string) => {
    setLocalMatches(prev => prev.map(m => m.id === id ? { ...m, status: 'dismissed' } : m));
  };
  const handlePush = (id: string) => {
    const m = localMatches.find(x => x.id === id);
    if (m) setPushModalMatch(m);
  };

  const bandCounts = {
    strong: localMatches.filter(m => m.band === 'strong').length,
    decent: localMatches.filter(m => m.band === 'decent').length,
    weak: localMatches.filter(m => m.band === 'weak').length,
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0A0A0A]">Matches Inbox</h1>
        <p className="text-[#6B6B6B] text-sm mt-1">{localMatches.length} total matches across your book</p>
      </div>

      {/* Band filter chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {([
          { key: 'all', label: `All (${localMatches.length})` },
          { key: 'strong', label: `Strong (${bandCounts.strong})`, color: 'text-[#4A7C59]' },
          { key: 'decent', label: `Decent (${bandCounts.decent})`, color: 'text-[#C19A4A]' },
          { key: 'weak', label: `Weak (${bandCounts.weak})`, color: 'text-[#B5564E]' },
        ] as const).map(opt => (
          <button
            key={opt.key}
            onClick={() => setBand(opt.key)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors font-medium ${band === opt.key ? 'bg-[#6A2B7E] text-white border-[#6A2B7E]' : `border-[#E5E5E5] text-[#6B6B6B] hover:border-[#6A2B7E]`}`}
          >
            {opt.label}
          </button>
        ))}

        <div className="w-px bg-[#E5E5E5] mx-1" />

        {(['all', 'open', 'pushed', 'starred', 'dismissed'] as StatusFilter[]).map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border capitalize transition-colors ${status === s ? 'bg-[#3D1849] text-white border-[#3D1849]' : 'border-[#E5E5E5] text-[#6B6B6B] hover:border-[#3D1849]'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <p className="text-xs text-[#9B9B9B] mb-4">{filtered.length} matches shown</p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(match => {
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

      {pushModalMatch && (
        <PushModal
          open={!!pushModalMatch}
          onClose={() => setPushModalMatch(null)}
          lp={lpMap[pushModalMatch.lpId]!}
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
