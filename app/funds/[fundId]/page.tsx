import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { FundDetailClient } from './FundDetailClient';
import fundsData from '@/data/funds.json';
import lpsData from '@/data/lps.json';
import matchesData from '@/data/matches.json';
import type { Fund, LP, Match } from '@/types';

export default async function FundDetailPage({ params }: { params: Promise<{ fundId: string }> }) {
  const { fundId } = await params;
  const funds = fundsData as unknown as Fund[];
  const lps = lpsData as unknown as LP[];
  const matches = matchesData as unknown as Match[];

  const fund = funds.find(f => f.id === fundId);
  if (!fund) notFound();

  const fundMatches = matches
    .filter(m => m.fundId === fundId)
    .sort((a, b) => b.score - a.score);

  const lpMap = Object.fromEntries(lps.map(l => [l.id, l]));

  return (
    <AppShell>
      <Breadcrumb crumbs={[{ label: 'Funds', href: '/funds' }, { label: fund.name }]} />
      <FundDetailClient fund={fund} matches={fundMatches} lpMap={lpMap} />
    </AppShell>
  );
}
