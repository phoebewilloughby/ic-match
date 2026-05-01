import { AppShell } from '@/components/layout/AppShell';
import { MatchesClient } from './MatchesClient';
import matchesData from '@/data/matches.json';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import type { Match, LP, Fund } from '@/types';

export default function MatchesPage() {
  const matches = matchesData as unknown as Match[];
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];

  const lpMap = Object.fromEntries(lps.map(l => [l.id, l]));
  const fundMap = Object.fromEntries(funds.map(f => [f.id, f]));

  return (
    <AppShell strongMatchCount={matches.filter(m => m.band === 'strong' && m.status === 'open').length}>
      <MatchesClient matches={matches} lpMap={lpMap} fundMap={fundMap} />
    </AppShell>
  );
}
