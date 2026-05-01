import { AppShell } from '@/components/layout/AppShell';
import { FundsClient } from './FundsClient';
import fundsData from '@/data/funds.json';
import matchesData from '@/data/matches.json';
import type { Fund, Match } from '@/types';

export default function FundsPage() {
  const funds = fundsData as unknown as Fund[];
  const matches = matchesData as unknown as Match[];

  const strongCountByFund: Record<string, number> = {};
  for (const m of matches) {
    if (m.band === 'strong' && m.status === 'open') {
      strongCountByFund[m.fundId] = (strongCountByFund[m.fundId] || 0) + 1;
    }
  }

  return (
    <AppShell>
      <FundsClient funds={funds} strongCountByFund={strongCountByFund} />
    </AppShell>
  );
}
