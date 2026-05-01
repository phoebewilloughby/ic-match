import { AppShell } from '@/components/layout/AppShell';
import { DashboardClient } from './DashboardClient';
import matchesData from '@/data/matches.json';
import pushedData from '@/data/pushed.json';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import type { Match, LP, Fund, PushedMatch } from '@/types';

export default function DashboardPage() {
  const matches = matchesData as unknown as Match[];
  const pushed = pushedData as unknown as PushedMatch[];
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];

  const strongMatches = matches.filter(m => m.band === 'strong' && m.status === 'open');
  const pendingPushed = pushed.filter(p => p.lpStatus === 'pending' || p.fundStatus === 'pending').slice(0, 5);

  const lpMap = Object.fromEntries(lps.map(l => [l.id, l]));
  const fundMap = Object.fromEntries(funds.map(f => [f.id, f]));

  return (
    <AppShell strongMatchCount={strongMatches.length}>
      <DashboardClient
        strongMatches={strongMatches.slice(0, 10)}
        pendingPushed={pendingPushed}
        lpMap={lpMap}
        fundMap={fundMap}
        totalStrong={strongMatches.length}
      />
    </AppShell>
  );
}
