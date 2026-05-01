import type { LP, Fund, ReasonLine, ScoreDimension } from '@/types';
import { fundRegion } from './filters';

function fmt(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `$${Math.round(n / 1_000_000)}M`;
  return `$${Math.round(n / 1_000)}K`;
}

function strategyLabel(s: string): string {
  const map: Record<string, string> = {
    LongShortEquity: 'Long/Short Equity',
    GlobalMacro: 'Global Macro',
    Credit: 'Credit',
    DistressedDebt: 'Distressed Debt',
    EventDriven: 'Event Driven',
    Quant: 'Quantitative',
    VC: 'Venture Capital',
    GrowthEquity: 'Growth Equity',
    PrivateEquity: 'Private Equity',
    RealEstate: 'Real Estate',
    Infrastructure: 'Infrastructure',
    DirectLending: 'Direct Lending',
    Healthcare: 'Healthcare',
    BioTech: 'BioTech',
  };
  return map[s] ?? s;
}

function priorityLabel(p: number): string {
  switch (p) {
    case 1: return '#1 stated interest';
    case 2: return '#2 priority strategy';
    case 3: return '#3 allocation target';
    default: return 'a stated interest';
  }
}

export function generateReasons(
  lp: LP,
  fund: Fund,
  breakdown: ScoreDimension[]
): ReasonLine[] {
  const reasons: ReasonLine[] = [];

  // Sort by weighted contribution descending
  const sorted = [...breakdown].sort((a, b) => b.weighted - a.weighted);

  const dimSet = new Set<string>();

  for (const dim of sorted) {
    if (reasons.length >= 3) break;
    if (dim.subscore < 50) continue;
    if (dimSet.has(dim.dimension)) continue;
    dimSet.add(dim.dimension);

    if (dim.dimension === 'strategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      const prioLabel = interest ? priorityLabel(interest.priority) : 'a stated interest';
      reasons.push({
        text: `${strategyLabel(fund.strategy)} is ${lp.name.split(' ')[0]}'s ${prioLabel} this quarter`,
        icon: 'check',
        dimension: 'strategyAlignment',
      });
    } else if (dim.dimension === 'ticketFit') {
      const lpMin = fmt(lp.preferences.ticketRange[0]);
      const lpMax = fmt(lp.preferences.ticketRange[1]);
      const fMin = fmt(fund.acceptedTicketRange[0]);
      const fMax = fmt(fund.acceptedTicketRange[1]);
      reasons.push({
        text: `Their ${lpMin}–${lpMax} ticket fits comfortably inside ${fund.name}'s ${fMin}–${fMax} range`,
        icon: 'target',
        dimension: 'ticketFit',
      });
    } else if (dim.dimension === 'geographicFit') {
      const region = fundRegion(fund);
      reasons.push({
        text: `Geographic alignment: both focused on ${region.replace(/([A-Z])/g, ' $1').trim()}`,
        icon: 'check',
        dimension: 'geographicFit',
      });
    } else if (dim.dimension === 'aumFit') {
      reasons.push({
        text: `${fund.name}'s ${fund.fundAumLabel} fund AUM sits well within ${lp.name.split(' ')[0]}'s preferred range`,
        icon: 'target',
        dimension: 'aumFit',
      });
    } else if (dim.dimension === 'trackRecord') {
      if (fund.trackRecordIRR != null && fund.trackRecordBenchmark) {
        reasons.push({
          text: `${fund.yearsOperating}-year track record with ${fund.trackRecordIRR}% IRR vs ${fund.trackRecordBenchmark}`,
          icon: 'sparkle',
          dimension: 'trackRecord',
        });
      } else {
        reasons.push({
          text: `${fund.yearsOperating}-year operating history exceeds ${lp.name.split(' ')[0]}'s ${lp.preferences.trackRecordMinYears}-year minimum`,
          icon: 'sparkle',
          dimension: 'trackRecord',
        });
      }
    } else if (dim.dimension === 'lockupLiquidity') {
      reasons.push({
        text: `${fund.lockupMonths}-month lockup fits within ${lp.name.split(' ')[0]}'s ${lp.preferences.lockupMaxMonths}-month tolerance`,
        icon: 'check',
        dimension: 'lockupLiquidity',
      });
    } else if (dim.dimension === 'feeCompatibility') {
      reasons.push({
        text: `${fund.managementFeePct}%/${fund.performanceFeePct}% fee structure is within ${lp.name.split(' ')[0]}'s guidelines`,
        icon: 'check',
        dimension: 'feeCompatibility',
      });
    } else if (dim.dimension === 'subStrategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      const themes = interest?.themes ?? [];
      const overlap = themes.filter(t =>
        fund.themes.some(ft => ft.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(ft.toLowerCase()))
      );
      if (overlap.length > 0) {
        reasons.push({
          text: `${fund.subStrategy} sub-strategy aligns with ${lp.name.split(' ')[0]}'s stated themes: ${overlap.slice(0, 2).join(', ')}`,
          icon: 'sparkle',
          dimension: 'subStrategyAlignment',
        });
      }
    } else if (dim.dimension === 'softSignals') {
      reasons.push({
        text: `Recent platform activity signals strong engagement with this strategy`,
        icon: 'sparkle',
        dimension: 'softSignals',
      });
    }
  }

  // Ensure at least 2 reasons
  if (reasons.length === 0) {
    const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
    const prioLabel = interest ? priorityLabel(interest.priority) : 'an allocation target';
    reasons.push({
      text: `${strategyLabel(fund.strategy)} is ${lp.name.split(' ')[0]}'s ${prioLabel}`,
      icon: 'check',
      dimension: 'strategyAlignment',
    });
  }

  if (reasons.length < 2) {
    const lpMin = fmt(lp.preferences.ticketRange[0]);
    const lpMax = fmt(lp.preferences.ticketRange[1]);
    const fMin = fmt(fund.acceptedTicketRange[0]);
    const fMax = fmt(fund.acceptedTicketRange[1]);
    reasons.push({
      text: `Their ${lpMin}–${lpMax} ticket overlaps ${fund.name}'s ${fMin}–${fMax} accepted range`,
      icon: 'target',
      dimension: 'ticketFit',
    });
  }

  return reasons.slice(0, 3);
}
