export type LPType = 'PublicPension' | 'CorporatePension' | 'Endowment' | 'Foundation' | 'FamilyOffice' | 'Insurance' | 'FundOfFunds' | 'Sovereign';
export type Strategy = 'LongShortEquity' | 'GlobalMacro' | 'Credit' | 'DistressedDebt' | 'EventDriven' | 'Quant' | 'VC' | 'GrowthEquity' | 'PrivateEquity' | 'RealEstate' | 'Infrastructure' | 'DirectLending' | 'Healthcare' | 'BioTech';
export type Region = 'NorthAmerica' | 'Europe' | 'UK' | 'AsiaPacific' | 'Japan' | 'GreaterChina' | 'EmergingMarkets' | 'LatinAmerica' | 'Global';
export type SideStatus = 'pending' | 'viewed' | 'reviewed' | 'accepted' | 'declined' | 'stale';
export type MatchBand = 'strong' | 'decent' | 'weak';
export type MatchStatus = 'open' | 'pushed' | 'dismissed' | 'starred';

export interface CSM { id: string; name: string; email: string; role: string; initials: string; avatarColor: string; }
export interface ContactRef { id: string; firstName: string; lastName: string; title: string; email: string; }
export interface StrategyInterest { strategy: Strategy; priority: 1|2|3|4|5; themes?: string[]; }
export interface ExistingExposure { strategy: Strategy; firmIds?: string[]; }

export interface LPPreferences {
  strategiesInterested: StrategyInterest[];
  strategiesExcluded: Strategy[];
  fundAumRange: [number, number];
  firmAumRange: [number, number];
  ticketRange: [number, number];
  geographicFocus: Region[];
  geographicExcluded: Region[];
  lockupMaxMonths: number;
  managementFeeMaxPct: number;
  performanceFeeMaxPct: number;
  trackRecordMinYears: number;
  existingExposures: ExistingExposure[];
  esgRequired: boolean;
  notes?: string;
  updatedAt: string;
}

export interface LP {
  id: string; name: string; type: LPType; aum: number; aumLabel: string;
  hqCity: string; hqCountry: string; brandColor: string; initials: string;
  primaryContact: ContactRef; ownerCsmId: string; preferences: LPPreferences;
}

export interface Fund {
  id: string; name: string; fundFamilyName: string; strategy: Strategy; subStrategy: string;
  themes: string[]; firmAum: number; fundAum: number; firmAumLabel: string; fundAumLabel: string;
  hqCity: string; hqCountry: string; brandColor: string; initials: string;
  acceptedTicketRange: [number, number]; targetLpTypes: LPType[]; targetGeographies: Region[];
  lockupMonths: number; managementFeePct: number; performanceFeePct: number;
  yearsOperating: number; trackRecordIRR?: number; trackRecordBenchmark?: string;
  capacityRemainingPct: number; status: 'Open'|'Closing'|'Closed';
  primaryContact: ContactRef; ownerCsmId: string;
}

export interface ReasonLine { text: string; icon: 'check'|'target'|'sparkle'; dimension: string; }
export interface WatchOutLine { text: string; severity: 'low'|'medium'; dimension: string; }
export interface ScoreDimension { dimension: string; weight: number; subscore: number; weighted: number; }

export interface Match {
  id: string; lpId: string; fundId: string; score: number; band: MatchBand;
  reasons: ReasonLine[]; watchOuts: WatchOutLine[]; scoreBreakdown: ScoreDimension[];
  computedAt: string; status: MatchStatus;
}

export interface EmailDraft { from: string; to: string; subject: string; body: string; }
export interface EmailLogEntry { id: string; side: 'lp'|'fund'; sentAt: string; draft: EmailDraft; }

export interface PushedMatch extends Match {
  pushedAt: string; pushedBy: string;
  emailLog: EmailLogEntry[];
  lpStatus: SideStatus; fundStatus: SideStatus;
}

export interface ActivitySignals {
  firmId: string; similarFundsViewedLast30d: string[];
  introductionsLast30d: number; loginCountLast30d: number;
}

export interface WeightConfig { [dimension: string]: number; }
