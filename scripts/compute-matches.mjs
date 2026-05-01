// Standalone Node.js script to compute matches and write JSON files
// Run: node scripts/compute-matches.mjs

import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const lps = JSON.parse(readFileSync(join(root, 'data/lps.json'), 'utf8'));
const funds = JSON.parse(readFileSync(join(root, 'data/funds.json'), 'utf8'));
const signalsArr = JSON.parse(readFileSync(join(root, 'data/activity-signals.json'), 'utf8'));

const signals = {};
for (const s of signalsArr) signals[s.firmId] = s;

const DEFAULT_WEIGHTS = {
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

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function countryToRegion(c) {
  c = c.toLowerCase();
  if (['uk','united kingdom','england'].includes(c)) return 'UK';
  if (['germany','france','switzerland','austria','netherlands','belgium','sweden','norway','denmark','finland','spain','italy','portugal'].includes(c)) return 'Europe';
  if (c === 'japan') return 'Japan';
  if (['china','hong kong','taiwan'].includes(c)) return 'GreaterChina';
  if (['singapore','australia','south korea','india'].includes(c)) return 'AsiaPacific';
  if (['brazil','mexico','colombia','chile','argentina'].includes(c)) return 'LatinAmerica';
  if (['usa','us','united states','canada'].includes(c)) return 'NorthAmerica';
  return 'Global';
}

function passesHardFilters(lp, fund) {
  const p = lp.preferences;
  if (fund.status === 'Closed' || fund.capacityRemainingPct <= 0) return false;
  if (p.strategiesExcluded.includes(fund.strategy)) return false;
  if (!fund.targetLpTypes.includes(lp.type)) return false;
  if (fund.fundAum < p.fundAumRange[0] || fund.fundAum > p.fundAumRange[1]) return false;
  if (fund.firmAum < p.firmAumRange[0] || fund.firmAum > p.firmAumRange[1]) return false;
  const lpMin = p.ticketRange[0], lpMax = p.ticketRange[1];
  const fMin = fund.acceptedTicketRange[0], fMax = fund.acceptedTicketRange[1];
  if (lpMax < fMin || lpMin > fMax) return false;
  const region = countryToRegion(fund.hqCountry);
  if (region !== 'Global' && p.geographicExcluded.includes(region)) return false;
  const hasExposure = p.existingExposures.some(e => e.strategy === fund.strategy && (e.firmIds||[]).includes(fund.id));
  if (hasExposure) return false;
  return true;
}

function strategyAlignmentScore(lp, fund) {
  const m = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
  if (!m) return 0;
  return [100,80,60,40,20][m.priority-1] ?? 10;
}

function subStrategyAlignmentScore(lp, fund) {
  const m = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
  if (!m) return 30;
  const themes = m.themes || [];
  if (!themes.length) return 60;
  const overlap = themes.filter(t => fund.themes.some(ft => ft.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(ft.toLowerCase()))).length;
  if (overlap === 0) return 40;
  if (overlap === 1) return 70;
  return 100;
}

function ticketFitScore(lp, fund) {
  const lpMid = (lp.preferences.ticketRange[0] + lp.preferences.ticketRange[1]) / 2;
  const fMin = fund.acceptedTicketRange[0], fMax = fund.acceptedTicketRange[1];
  if (lpMid < fMin) return clamp(100 - ((fMin - lpMid) / fMin) * 200, 0, 100);
  if (lpMid > fMax) return clamp(100 - ((lpMid - fMax) / fMax) * 200, 0, 100);
  const deviation = Math.abs(lpMid - (fMin+fMax)/2) / ((fMax-fMin)/2);
  return clamp(100 - deviation * 30, 70, 100);
}

function aumFitScore(lp, fund) {
  const [rMin, rMax] = lp.preferences.fundAumRange;
  if (fund.fundAum < rMin || fund.fundAum > rMax) return 0;
  const deviation = Math.abs(fund.fundAum - (rMin+rMax)/2) / ((rMax-rMin)/2);
  return clamp(100 - deviation * 40, 60, 100);
}

function geographicFitScore(lp, fund) {
  const region = countryToRegion(fund.hqCountry);
  const focus = lp.preferences.geographicFocus;
  if (focus.includes('Global') || focus.includes(region)) return 100;
  if (fund.targetGeographies.includes('Global') || region === 'Global') return 60;
  return 20;
}

function lockupLiquidityScore(lp, fund) {
  const over = fund.lockupMonths - lp.preferences.lockupMaxMonths;
  if (over <= 0) return 100;
  return clamp(100 - over * 8, 0, 100);
}

function feeCompatibilityScore(lp, fund) {
  const mgmtOk = fund.managementFeePct <= lp.preferences.managementFeeMaxPct;
  const perfOk = fund.performanceFeePct <= lp.preferences.performanceFeeMaxPct;
  if (mgmtOk && perfOk) return 100;
  if (mgmtOk || perfOk) return 50;
  return 10;
}

function trackRecordScore(lp, fund) {
  const min = lp.preferences.trackRecordMinYears;
  const yrs = fund.yearsOperating >= min ? 100 : clamp((fund.yearsOperating / min) * 80, 0, 80);
  const irr = fund.trackRecordIRR != null
    ? clamp(fund.trackRecordIRR > 15 ? 100 : fund.trackRecordIRR > 10 ? 80 : fund.trackRecordIRR > 7 ? 60 : 40, 0, 100)
    : 50;
  return Math.round((yrs + irr) / 2);
}

function softSignalsScore(lpSignals) {
  if (!lpSignals) return 30;
  return Math.round(clamp(lpSignals.loginCountLast30d * 3, 0, 60) + clamp(lpSignals.introductionsLast30d * 10, 0, 40));
}

const STRATEGY_LABELS = {
  LongShortEquity:'Long/Short Equity',GlobalMacro:'Global Macro',Credit:'Credit',DistressedDebt:'Distressed Debt',
  EventDriven:'Event Driven',Quant:'Quantitative',VC:'Venture Capital',GrowthEquity:'Growth Equity',
  PrivateEquity:'Private Equity',RealEstate:'Real Estate',Infrastructure:'Infrastructure',
  DirectLending:'Direct Lending',Healthcare:'Healthcare',BioTech:'BioTech',
};
function stratLabel(s) { return STRATEGY_LABELS[s] || s; }
function priorityLabel(p) { return ['#1 stated interest','#2 priority strategy','#3 allocation target'][p-1] || 'a stated interest'; }
function fmt(n) {
  if (n >= 1e9) return `$${(n/1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${Math.round(n/1e6)}M`;
  return `$${Math.round(n/1e3)}K`;
}

function generateReasons(lp, fund, breakdown) {
  const reasons = [];
  const sorted = [...breakdown].sort((a,b) => b.weighted - a.weighted);
  for (const dim of sorted) {
    if (reasons.length >= 3) break;
    if (dim.subscore < 50) continue;
    if (dim.dimension === 'strategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      const prio = interest ? priorityLabel(interest.priority) : 'a stated interest';
      reasons.push({ text: `${stratLabel(fund.strategy)} is ${lp.name.split(' ')[0]}'s ${prio} this quarter`, icon: 'check', dimension: 'strategyAlignment' });
    } else if (dim.dimension === 'ticketFit') {
      reasons.push({ text: `Their ${fmt(lp.preferences.ticketRange[0])}–${fmt(lp.preferences.ticketRange[1])} ticket fits inside ${fund.name}'s ${fmt(fund.acceptedTicketRange[0])}–${fmt(fund.acceptedTicketRange[1])} range`, icon: 'target', dimension: 'ticketFit' });
    } else if (dim.dimension === 'geographicFit') {
      const region = countryToRegion(fund.hqCountry).replace(/([A-Z])/g,' $1').trim();
      reasons.push({ text: `Geographic alignment: both focused on ${region}`, icon: 'check', dimension: 'geographicFit' });
    } else if (dim.dimension === 'aumFit') {
      reasons.push({ text: `${fund.name}'s ${fund.fundAumLabel||fund.fundAumDisplay} fund AUM sits well within ${lp.name.split(' ')[0]}'s preferred range`, icon: 'target', dimension: 'aumFit' });
    } else if (dim.dimension === 'trackRecord') {
      reasons.push({ text: `${fund.yearsOperating}-year track record${fund.trackRecordIRR ? ` with ${fund.trackRecordIRR}% IRR` : ''}`, icon: 'sparkle', dimension: 'trackRecord' });
    } else if (dim.dimension === 'lockupLiquidity') {
      reasons.push({ text: `${fund.lockupMonths}-month lockup fits within ${lp.name.split(' ')[0]}'s ${lp.preferences.lockupMaxMonths}-month tolerance`, icon: 'check', dimension: 'lockupLiquidity' });
    } else if (dim.dimension === 'feeCompatibility') {
      reasons.push({ text: `${fund.managementFeePct}%/${fund.performanceFeePct}% fee structure within ${lp.name.split(' ')[0]}'s guidelines`, icon: 'check', dimension: 'feeCompatibility' });
    } else if (dim.dimension === 'subStrategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      const themes = interest?.themes||[];
      const overlap = themes.filter(t => fund.themes.some(ft => ft.toLowerCase().includes(t.toLowerCase())||t.toLowerCase().includes(ft.toLowerCase())));
      if (overlap.length > 0) {
        reasons.push({ text: `${fund.subStrategy} aligns with ${lp.name.split(' ')[0]}'s themes: ${overlap.slice(0,2).join(', ')}`, icon: 'sparkle', dimension: 'subStrategyAlignment' });
      }
    } else if (dim.dimension === 'softSignals') {
      reasons.push({ text: `Recent platform activity signals strong engagement with this strategy`, icon: 'sparkle', dimension: 'softSignals' });
    }
  }
  if (reasons.length === 0) {
    const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
    reasons.push({ text: `${stratLabel(fund.strategy)} is ${lp.name.split(' ')[0]}'s ${interest ? priorityLabel(interest.priority) : 'an allocation target'}`, icon: 'check', dimension: 'strategyAlignment' });
  }
  if (reasons.length < 2) {
    reasons.push({ text: `Their ${fmt(lp.preferences.ticketRange[0])}–${fmt(lp.preferences.ticketRange[1])} ticket overlaps ${fund.name}'s accepted range`, icon: 'target', dimension: 'ticketFit' });
  }
  return reasons.slice(0, 3);
}

function generateWatchOuts(lp, fund, breakdown) {
  const watchOuts = [];
  for (const dim of breakdown) {
    if (watchOuts.length >= 3) break;
    if (dim.subscore >= 70) continue;
    if (dim.dimension === 'lockupLiquidity') {
      const over = fund.lockupMonths - lp.preferences.lockupMaxMonths;
      if (over > 0) watchOuts.push({ text: `Lockup: ${fund.lockupMonths}-month lock is ${over} months over their ${lp.preferences.lockupMaxMonths}-month tolerance`, severity: over<=6?'low':'medium', dimension:'lockupLiquidity' });
    } else if (dim.dimension === 'feeCompatibility') {
      if (fund.managementFeePct > lp.preferences.managementFeeMaxPct) {
        watchOuts.push({ text: `Mgmt fee: ${fund.managementFeePct}% exceeds their ${lp.preferences.managementFeeMaxPct}% ceiling`, severity:'medium', dimension:'feeCompatibility' });
      } else if (fund.performanceFeePct > lp.preferences.performanceFeeMaxPct) {
        watchOuts.push({ text: `Perf fee: ${fund.performanceFeePct}% exceeds their preference`, severity:'low', dimension:'feeCompatibility' });
      }
    } else if (dim.dimension === 'aumFit') {
      const [rMin,rMax] = lp.preferences.fundAumRange;
      if (fund.fundAum < rMin*1.5) watchOuts.push({ text: `Fund AUM is toward the lower end of their preferred range`, severity:'low', dimension:'aumFit' });
      else if (fund.fundAum > rMax*0.8) watchOuts.push({ text: `Fund AUM is at the upper end of their preferred range`, severity:'low', dimension:'aumFit' });
    } else if (dim.dimension === 'trackRecord') {
      if (fund.yearsOperating < lp.preferences.trackRecordMinYears) {
        watchOuts.push({ text: `Track record: ${fund.yearsOperating} years falls short of their ${lp.preferences.trackRecordMinYears}-year minimum`, severity:'medium', dimension:'trackRecord' });
      }
    } else if (dim.dimension === 'strategyAlignment') {
      const interest = lp.preferences.strategiesInterested.find(i => i.strategy === fund.strategy);
      if (interest && interest.priority >= 4) watchOuts.push({ text: `Strategy is lower priority (#${interest.priority}) — confirm appetite`, severity:'low', dimension:'strategyAlignment' });
    } else if (dim.dimension === 'geographicFit') {
      watchOuts.push({ text: `Geographic fit: confirm appetite for ${fund.hqCountry}-domiciled managers`, severity:'low', dimension:'geographicFit' });
    } else if (dim.dimension === 'ticketFit') {
      const lpMid = (lp.preferences.ticketRange[0]+lp.preferences.ticketRange[1])/2;
      if (lpMid < fund.acceptedTicketRange[0]) watchOuts.push({ text: `Ticket: LP's typical check size may be below fund's preferred minimum`, severity:'medium', dimension:'ticketFit' });
      else if (lpMid > fund.acceptedTicketRange[1]) watchOuts.push({ text: `Ticket: LP may want a larger check than fund typically accepts`, severity:'low', dimension:'ticketFit' });
    }
  }
  return watchOuts;
}

const matches = [];
const now = new Date().toISOString();

for (const lp of lps) {
  for (const fund of funds) {
    if (!passesHardFilters(lp, fund)) continue;
    const lpSignals = signals[lp.id];

    const subscores = {
      strategyAlignment: strategyAlignmentScore(lp, fund),
      subStrategyAlignment: subStrategyAlignmentScore(lp, fund),
      ticketFit: ticketFitScore(lp, fund),
      aumFit: aumFitScore(lp, fund),
      geographicFit: geographicFitScore(lp, fund),
      lockupLiquidity: lockupLiquidityScore(lp, fund),
      feeCompatibility: feeCompatibilityScore(lp, fund),
      trackRecord: trackRecordScore(lp, fund),
      softSignals: softSignalsScore(lpSignals),
    };

    const breakdown = Object.entries(DEFAULT_WEIGHTS).map(([dim, weight]) => {
      const subscore = Math.round(subscores[dim] ?? 0);
      const weighted = Math.round((weight * subscore / 100) * 10) / 10;
      return { dimension: dim, weight, subscore, weighted };
    });

    const score = clamp(Math.round(breakdown.reduce((s,d) => s+d.weighted, 0)), 0, 100);
    const band = score >= 80 ? 'strong' : score >= 60 ? 'decent' : 'weak';

    matches.push({
      id: `match-${lp.id}-${fund.id}`,
      lpId: lp.id,
      fundId: fund.id,
      score,
      band,
      reasons: generateReasons(lp, fund, breakdown),
      watchOuts: generateWatchOuts(lp, fund, breakdown),
      scoreBreakdown: breakdown,
      computedAt: now,
      status: 'open',
    });
  }
}

matches.sort((a,b) => b.score - a.score);

console.log(`Total matches: ${matches.length}`);
console.log(`Strong (80+): ${matches.filter(m=>m.band==='strong').length}`);
console.log(`Decent (60-79): ${matches.filter(m=>m.band==='decent').length}`);
console.log(`Weak (<60): ${matches.filter(m=>m.band==='weak').length}`);

writeFileSync(join(root, 'data/matches.json'), JSON.stringify(matches, null, 2));
console.log('Written data/matches.json');

// Build pushed.json: top 10 matches with varied statuses
const topMatches = matches.filter(m => m.band === 'strong' || m.score >= 70).slice(0, 10);

const pushedStatuses = [
  { lpStatus: 'pending', fundStatus: 'pending', daysAgo: 0 },
  { lpStatus: 'pending', fundStatus: 'pending', daysAgo: 1 },
  { lpStatus: 'pending', fundStatus: 'pending', daysAgo: 1 },
  { lpStatus: 'viewed', fundStatus: 'pending', daysAgo: 3 },
  { lpStatus: 'reviewed', fundStatus: 'viewed', daysAgo: 5 },
  { lpStatus: 'viewed', fundStatus: 'reviewed', daysAgo: 7 },
  { lpStatus: 'reviewed', fundStatus: 'reviewed', daysAgo: 10 },
  { lpStatus: 'stale', fundStatus: 'stale', daysAgo: 30 },
  { lpStatus: 'accepted', fundStatus: 'accepted', daysAgo: 14 },
  { lpStatus: 'declined', fundStatus: 'reviewed', daysAgo: 20 },
];

function daysAgoISO(d) {
  const dt = new Date();
  dt.setDate(dt.getDate() - d);
  return dt.toISOString();
}

const pushed = topMatches.map((m, i) => {
  const st = pushedStatuses[i] || pushedStatuses[0];
  const pushedAt = daysAgoISO(st.daysAgo);
  const lp = lps.find(l => l.id === m.lpId);
  const fund = funds.find(f => f.id === m.fundId);
  return {
    ...m,
    status: 'pushed',
    pushedAt,
    pushedBy: 'csm-phoebe',
    lpStatus: st.lpStatus,
    fundStatus: st.fundStatus,
    emailLog: [
      {
        id: `email-${m.id}-lp`,
        side: 'lp',
        sentAt: pushedAt,
        draft: {
          from: 'pwilloughby@iconnections.io',
          to: lp?.primaryContact.email || '',
          subject: `Introduction to ${fund?.name} — ${fund?.strategy.replace(/([A-Z])/g,' $1').trim()} Strategy`,
          body: `Hi ${lp?.primaryContact.firstName},\n\nI wanted to introduce you to ${fund?.name}...\n\nBest,\nPhoebe`,
        },
      },
      {
        id: `email-${m.id}-fund`,
        side: 'fund',
        sentAt: pushedAt,
        draft: {
          from: 'pwilloughby@iconnections.io',
          to: fund?.primaryContact.email || '',
          subject: `Qualified Investor Introduction — ${lp?.name}`,
          body: `Hi ${fund?.primaryContact.firstName},\n\nI'd like to introduce you to ${lp?.name}...\n\nBest,\nPhoebe`,
        },
      },
    ],
  };
});

writeFileSync(join(root, 'data/pushed.json'), JSON.stringify(pushed, null, 2));
console.log('Written data/pushed.json');
