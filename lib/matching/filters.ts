import type { LP, Fund, Region } from '@/types';

export function countryToRegion(country: string): Region {
  const c = country.toLowerCase();
  if (c === 'uk' || c === 'united kingdom' || c === 'england' || c === 'great britain') return 'UK';
  if (['germany', 'france', 'switzerland', 'austria', 'netherlands', 'belgium', 'sweden', 'norway', 'denmark', 'finland', 'spain', 'italy', 'portugal'].includes(c)) return 'Europe';
  if (c === 'japan') return 'Japan';
  if (['china', 'hong kong', 'taiwan', 'greater china'].includes(c)) return 'GreaterChina';
  if (['singapore', 'australia', 'south korea', 'india', 'new zealand', 'thailand', 'malaysia', 'indonesia'].includes(c)) return 'AsiaPacific';
  if (['brazil', 'mexico', 'colombia', 'chile', 'argentina', 'peru'].includes(c)) return 'LatinAmerica';
  if (['usa', 'us', 'united states', 'canada'].includes(c)) return 'NorthAmerica';
  // US city/state abbreviations
  if (['ny', 'ca', 'ct', 'il', 'tx', 'ma', 'fl', 'ga', 'mn', 'co', 'wa', 'nj', 'pa', 'oh'].includes(c)) return 'NorthAmerica';
  return 'Global';
}

export function fundRegion(fund: Fund): Region {
  return countryToRegion(fund.hqCountry);
}

export function passesHardFilters(lp: LP, fund: Fund): boolean {
  const prefs = lp.preferences;

  // Fund must be open with remaining capacity
  if (fund.status === 'Closed' || fund.capacityRemainingPct <= 0) return false;

  // Strategy must not be excluded
  if (prefs.strategiesExcluded.includes(fund.strategy)) return false;

  // LP type must be in fund's target LP types
  if (!fund.targetLpTypes.includes(lp.type)) return false;

  // Fund AUM must be in LP's preferred range
  if (fund.fundAum < prefs.fundAumRange[0] || fund.fundAum > prefs.fundAumRange[1]) return false;

  // Firm AUM must be in LP's preferred range
  if (fund.firmAum < prefs.firmAumRange[0] || fund.firmAum > prefs.firmAumRange[1]) return false;

  // Ticket range overlap: LP min must be <= fund max AND LP max must be >= fund min
  const lpMin = prefs.ticketRange[0];
  const lpMax = prefs.ticketRange[1];
  const fundMin = fund.acceptedTicketRange[0];
  const fundMax = fund.acceptedTicketRange[1];
  if (lpMax < fundMin || lpMin > fundMax) return false;

  // Geographic exclusion
  const region = fundRegion(fund);
  if (region !== 'Global' && prefs.geographicExcluded.includes(region)) return false;

  // Existing exposure: if LP has exposure to THIS specific fund, drop it
  const hasExposureToFund = prefs.existingExposures.some(
    e => e.strategy === fund.strategy && (e.firmIds ?? []).includes(fund.id)
  );
  if (hasExposureToFund) return false;

  return true;
}
