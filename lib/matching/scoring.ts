import type { LP, Fund, ActivitySignals, WeightConfig, ScoreDimension } from '@/types';
import { fundRegion } from './filters';

export const DEFAULT_WEIGHTS: WeightConfig = {
  strategyAlignment: 30,
  subStrategyAlignment: 10,
  ticketFit: 15,
  aumFit: 10,
  geographicFit: 10,
  lockupLiquidity: 5,
  feeCompatibility: 5,
  trackRecord: 10,
  softSignals: 5,
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function strategyAlignmentScore(lp: LP, fund: Fund): number {
  const interests = lp.preferences.strategiesInterested;
  const match = interests.find(i => i.strategy === fund.strategy);
  if (!match) return 0;
  switch (match.priority) {
    case 1: return 100;
    case 2: return 80;
    case 3: return 60;
    case 4: return 40;
    case 5: return 20;
    default: return 0;
  }
}

function subStrategyAlignmentScore(lp: LP, fund: Fund): number {
  const interests = lp.preferences.strategiesInterested;
  const match = interests.find(i => i.strategy === fund.strategy);
  if (!match) return 30;
  const themes = match.themes ?? [];
  if (themes.length === 0) return 60;
  const fundThemes = fund.themes;
  const overlap = themes.filter(t =>
    fundThemes.some(ft => ft.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(ft.toLowerCase()))
  ).length;
  if (overlap === 0) return 40;
  if (overlap === 1) return 70;
  return 100;
}

function ticketFitScore(lp: LP, fund: Fund): number {
  const lpMid = (lp.preferences.ticketRange[0] + lp.preferences.ticketRange[1]) / 2;
  const fMin = fund.acceptedTicketRange[0];
  const fMax = fund.acceptedTicketRange[1];
  // If midpoint outside range
  if (lpMid < fMin) {
    const distance = (fMin - lpMid) / fMin;
    return clamp(100 - distance * 200, 0, 100);
  }
  if (lpMid > fMax) {
    const distance = (lpMid - fMax) / fMax;
    return clamp(100 - distance * 200, 0, 100);
  }
  // Inside range — score based on how centered
  const fMid = (fMin + fMax) / 2;
  const halfRange = (fMax - fMin) / 2;
  const deviation = Math.abs(lpMid - fMid) / halfRange;
  return clamp(100 - deviation * 30, 70, 100);
}

function aumFitScore(lp: LP, fund: Fund): number {
  const [rMin, rMax] = lp.preferences.fundAumRange;
  const fAum = fund.fundAum;
  if (fAum < rMin || fAum > rMax) return 0;
  const mid = (rMin + rMax) / 2;
  const halfRange = (rMax - rMin) / 2;
  const deviation = Math.abs(fAum - mid) / halfRange;
  return clamp(100 - deviation * 40, 60, 100);
}

function geographicFitScore(lp: LP, fund: Fund): number {
  const region = fundRegion(fund);
  const focus = lp.preferences.geographicFocus;
  if (focus.includes('Global') || focus.includes(region)) return 100;
  if (fund.targetGeographies.includes('Global')) return 60;
  if (region === 'Global') return 60;
  return 20;
}

function lockupLiquidityScore(lp: LP, fund: Fund): number {
  const maxLockup = lp.preferences.lockupMaxMonths;
  const lockup = fund.lockupMonths;
  if (lockup <= maxLockup) return 100;
  const overage = lockup - maxLockup;
  return clamp(100 - overage * 8, 0, 100);
}

function feeCompatibilityScore(lp: LP, fund: Fund): number {
  const mgmtOk = fund.managementFeePct <= lp.preferences.managementFeeMaxPct;
  const perfOk = fund.performanceFeePct <= lp.preferences.performanceFeeMaxPct;
  if (mgmtOk && perfOk) return 100;
  if (mgmtOk || perfOk) return 50;
  return 10;
}

function trackRecordScore(lp: LP, fund: Fund): number {
  const minYears = lp.preferences.trackRecordMinYears;
  const yearsScore = fund.yearsOperating >= minYears
    ? 100
    : clamp((fund.yearsOperating / minYears) * 80, 0, 80);

  const irrScore = fund.trackRecordIRR != null
    ? clamp(fund.trackRecordIRR > 15 ? 100 : fund.trackRecordIRR > 10 ? 80 : fund.trackRecordIRR > 7 ? 60 : 40, 0, 100)
    : 50;

  return Math.round((yearsScore + irrScore) / 2);
}

function softSignalsScore(signals: ActivitySignals | undefined): number {
  if (!signals) return 30;
  const loginScore = clamp(signals.loginCountLast30d * 3, 0, 60);
  const introScore = clamp(signals.introductionsLast30d * 10, 0, 40);
  return Math.round(loginScore + introScore);
}

export function scoreMatch(
  lp: LP,
  fund: Fund,
  signals: ActivitySignals | undefined,
  weights?: WeightConfig
): { score: number; breakdown: ScoreDimension[] } {
  const w = { ...DEFAULT_WEIGHTS, ...weights };

  const subscores: Record<string, number> = {
    strategyAlignment: strategyAlignmentScore(lp, fund),
    subStrategyAlignment: subStrategyAlignmentScore(lp, fund),
    ticketFit: ticketFitScore(lp, fund),
    aumFit: aumFitScore(lp, fund),
    geographicFit: geographicFitScore(lp, fund),
    lockupLiquidity: lockupLiquidityScore(lp, fund),
    feeCompatibility: feeCompatibilityScore(lp, fund),
    trackRecord: trackRecordScore(lp, fund),
    softSignals: softSignalsScore(signals),
  };

  const breakdown: ScoreDimension[] = Object.entries(w).map(([dim, weight]) => {
    const subscore = subscores[dim] ?? 0;
    const weighted = Math.round((weight * subscore / 100) * 10) / 10;
    return { dimension: dim, weight, subscore: Math.round(subscore), weighted };
  });

  const score = Math.round(breakdown.reduce((sum, d) => sum + d.weighted, 0));

  return { score: clamp(score, 0, 100), breakdown };
}
