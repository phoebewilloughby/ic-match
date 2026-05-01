import { AppShell } from '@/components/layout/AppShell';
import { LPsClient } from './LPsClient';
import lpsData from '@/data/lps.json';
import matchesData from '@/data/matches.json';
import type { LP, Match } from '@/types';

export default function LPsPage() {
  const lps = lpsData as unknown as LP[];
  const matches = matchesData as unknown as Match[];

  const strongCountByLp: Record<string, number> = {};
  for (const m of matches) {
    if (m.band === 'strong' && m.status === 'open') {
      strongCountByLp[m.lpId] = (strongCountByLp[m.lpId] || 0) + 1;
    }
  }

  return (
    <AppShell>
      <LPsClient lps={lps} strongCountByLp={strongCountByLp} />
    </AppShell>
  );
}
