import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { MatchDetailClient } from './MatchDetailClient';
import matchesData from '@/data/matches.json';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import type { Match, LP, Fund } from '@/types';

export default async function MatchDetailPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const matches = matchesData as unknown as Match[];
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];

  const match = matches.find(m => m.id === matchId);
  if (!match) notFound();

  const lp = lps.find(l => l.id === match.lpId);
  const fund = funds.find(f => f.id === match.fundId);
  if (!lp || !fund) notFound();

  return (
    <AppShell>
      <Breadcrumb crumbs={[{ label: 'Matches', href: '/matches' }, { label: `${lp.name} ↔ ${fund.name}` }]} />
      <MatchDetailClient match={match} lp={lp} fund={fund} />
    </AppShell>
  );
}
