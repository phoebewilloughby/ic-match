import type { LP, Fund, WatchOutLine, ScoreDimension } from '@/types';

export function generateWatchOuts(
  lp: LP,
  fund: Fund,
  breakdown: ScoreDimension[]
): WatchOutLine[] {
  const watchOuts: WatchOutLine[] = [];

  for (const dim of breakdown) {
    if (watchOuts.length >= 3) break;
    if (dim.subscore >= 70) continue;

    if (dim.dimension === 'lockupLiquidity') {
      const overage = fund.lockupMonths - lp.preferences.lockupMaxMonths;
      if (overage > 0) {
        watchOuts.push({
          text: `Lockup: ${fund.lockupMonths}-month lock is ${overage} months over their ${lp.preferences.lockupMaxMonths}-month tolerance`,
          severity: overage <= 6 ? 'low' : 'medium',
          dimension: 'lockupLiquidity',
        });
      } else {
        watchOuts.push({
          text: `Lockup: ${fund.lockupMonths}-month lock is at the upper edge of their ${lp.preferences.lockupMaxMonths}-month tolerance`,
          severity: 'low',
          dimension: 'lockupLiquidity',
        });
      }
    } else if (dim.dimension === 'feeCompatibility') {
      const mgmtOver = fund.managementFeePct > lp.preferences.managementFeeMaxPct;
      const perfOver = fund.performanceFeePct > lp.preferences.performanceFeeMaxPct;
      if (mgmtOver) {
        watchOuts.push({
          text: `Mgmt fee: ${fund.managementFeePct}% exceeds their ${lp.preferences.managementFeeMaxPct}% ceiling`,
          severity: 'medium',
          dimension: 'feeCompatibility',
        });
      } else if (perfOver) {
        watchOuts.push({
          text: `Perf fee: ${fund.performanceFeePct}% exceeds their ${lp.preferences.performanceFeeMaxPct}% preference`,
          severity: 'low',
          dimension: 'feeCompatibility',
        });
      }
    } else if (dim.dimension === 'aumFit') {
      const [rMin, rMax] = lp.preferences.fundAumRange;
      const fAum = fund.fundAum;
      if (fAum < rMin * 1.5) {
        watchOuts.push({
          text: `Fund AUM (${fund.fundAumLabel}) is toward the lower end of their preferred range`,
          severity: 'low',
          dimension: 'aumFit',
        });
      } else if (fAum > rMax * 0.8) {
        watchOuts.push({
          text: `Fund AUM (${fund.fundAumLabel}) is at the upper end of their preferred range`,
          severity: 'low',
          dimension: 'aumFit',
        });
      }
    } else if (dim.dimension === 'trackRecord') {
      if (fund.yearsOperating < lp.preferences.trackRecordMinYears) {
        watchOuts.push({
          text: `Track record: ${fund.yearsOperating} years falls short of their ${lp.preferences.trackRecordMinYears}-year minimum`,
          severity: 'medium',
          dimension: 'trackRecord',
        });
      }
    } else if (dim.dimension === 'strategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      if (interest && interest.priority >= 4) {
        watchOuts.push({
          text: `Strategy is a lower priority (#${interest.priority}) for this LP — confirm appetite before outreach`,
          severity: 'low',
          dimension: 'strategyAlignment',
        });
      }
    } else if (dim.dimension === 'geographicFit') {
      watchOuts.push({
        text: `Geographic focus: confirm ${lp.name.split(' ')[0]} has appetite for ${fund.hqCountry}-domiciled managers`,
        severity: 'low',
        dimension: 'geographicFit',
      });
    } else if (dim.dimension === 'ticketFit') {
      const lpMid = (lp.preferences.ticketRange[0] + lp.preferences.ticketRange[1]) / 2;
      const fMin = fund.acceptedTicketRange[0];
      const fMax = fund.acceptedTicketRange[1];
      if (lpMid < fMin) {
        watchOuts.push({
          text: `Ticket: LP's typical check size may be below fund's preferred minimum`,
          severity: 'medium',
          dimension: 'ticketFit',
        });
      } else if (lpMid > fMax) {
        watchOuts.push({
          text: `Ticket: LP may want to write a larger check than the fund typically accepts`,
          severity: 'low',
          dimension: 'ticketFit',
        });
      }
    }
  }

  return watchOuts;
}
