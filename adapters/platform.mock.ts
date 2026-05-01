import type { LP, Fund, ActivitySignals } from '@/types';
import type { PlatformAdapter } from './platform';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';
import signalsData from '@/data/activity-signals.json';

function delay(ms: number): Promise<void> {
  return new Promise(res => setTimeout(res, ms));
}

function randomDelay(): Promise<void> {
  return delay(200 + Math.random() * 300);
}

// Build signal lookup keyed by firmId
const signalsMap: Record<string, ActivitySignals> = {};
for (const s of signalsData as ActivitySignals[]) {
  signalsMap[s.firmId] = s;
}

export const mockPlatform: PlatformAdapter = {
  async listLPs() {
    await randomDelay();
    return lpsData as unknown as LP[];
  },
  async getLP(id: string) {
    await randomDelay();
    return (lpsData as unknown as LP[]).find(lp => lp.id === id) ?? null;
  },
  async listFunds() {
    await randomDelay();
    return fundsData as unknown as Fund[];
  },
  async getFund(id: string) {
    await randomDelay();
    return (fundsData as unknown as Fund[]).find(f => f.id === id) ?? null;
  },
  async getActivitySignals(firmId: string) {
    await randomDelay();
    return signalsMap[firmId] ?? null;
  },
};
