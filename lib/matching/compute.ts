import type { LP, Fund, ActivitySignals, Match, MatchBand, WeightConfig } from '@/types';
import { passesHardFilters } from './filters';
import { scoreMatch } from './scoring';
import { generateReasons } from './reasons';
import { generateWatchOuts } from './watchouts';

export function computeAllMatches(
  lps: LP[],
  funds: Fund[],
  signals: Record<string, ActivitySignals>,
  weights?: WeightConfig
): Match[] {
  const matches: Match[] = [];

  for (const lp of lps) {
    for (const fund of funds) {
      if (!passesHardFilters(lp, fund)) continue;

      const lpSignals = signals[lp.id];
      const { score, breakdown } = scoreMatch(lp, fund, lpSignals, weights);
      const reasons = generateReasons(lp, fund, breakdown);
      const watchOuts = generateWatchOuts(lp, fund, breakdown);

      const band: MatchBand = score >= 80 ? 'strong' : score >= 60 ? 'decent' : 'weak';

      matches.push({
        id: `match-${lp.id}-${fund.id}`,
        lpId: lp.id,
        fundId: fund.id,
        score,
        band,
        reasons,
        watchOuts,
        scoreBreakdown: breakdown,
        computedAt: new Date().toISOString(),
        status: 'open',
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
