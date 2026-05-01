import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { PushedDetailClient } from './PushedDetailClient';
import pushedData from '@/data/pushed.json';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import type { PushedMatch, LP, Fund } from '@/types';

export default async function PushedDetailPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const pushed = pushedData as unknown as PushedMatch[];
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];

  const match = pushed.find(p => p.id === matchId);
  if (!match) notFound();

  const lp = lps.find(l => l.id === match.lpId);
  const fund = funds.find(f => f.id === match.fundId);
  if (!lp || !fund) notFound();

  return (
    <AppShell>
      <Breadcrumb crumbs={[{ label: 'Pushed', href: '/pushed' }, { label: `${lp.name} ↔ ${fund.name}` }]} />
      <PushedDetailClient match={match} lp={lp} fund={fund} />
    </AppShell>
  );
}
