import { AppShell } from '@/components/layout/AppShell';
import { PushedClient } from './PushedClient';
import pushedData from '@/data/pushed.json';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import type { PushedMatch, LP, Fund } from '@/types';

export default function PushedPage() {
  const pushed = pushedData as unknown as PushedMatch[];
  const lps = lpsData as unknown as LP[];
  const funds = fundsData as unknown as Fund[];

  const lpMap = Object.fromEntries(lps.map(l => [l.id, l]));
  const fundMap = Object.fromEntries(funds.map(f => [f.id, f]));

  return (
    <AppShell>
      <PushedClient pushed={pushed} lpMap={lpMap} fundMap={fundMap} />
    </AppShell>
  );
}
