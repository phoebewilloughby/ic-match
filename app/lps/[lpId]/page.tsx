import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { LPDetailClient } from './LPDetailClient';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import matchesData from '@/data/matches.json';
import type { LP, Fund, Match } from '@/types';

export default async function LPDetailPage({ params }: { params: Promise<{ lpId: string }> }) {
  const { lpId } = await params;
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];
  const matches = matchesData as unknown as Match[];

  const lp = lps.find(l => l.id === lpId);
  if (!lp) notFound();

  const lpMatches = matches
    .filter(m => m.lpId === lpId)
    .sort((a, b) => b.score - a.score);

  const fundMap = Object.fromEntries(funds.map(f => [f.id, f]));

  return (
    <AppShell>
      <Breadcrumb crumbs={[{ label: 'LPs', href: '/lps' }, { label: lp.name }]} />
      <LPDetailClient lp={lp} matches={lpMatches} fundMap={fundMap} />
    </AppShell>
  );
}
