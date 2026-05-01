import type { Match, PushedMatch, WeightConfig } from '@/types';
import type { MatchAdapter } from './match';
import matchesData from '@/data/matches.json';
import pushedData from '@/data/pushed.json';

const LS_MATCHES_KEY = 'icx-match-overrides';
const LS_PUSHED_KEY = 'icx-match-pushed';

function loadMatchOverrides(): Record<string, Partial<Match>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LS_MATCHES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveMatchOverrides(overrides: Record<string, Partial<Match>>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_MATCHES_KEY, JSON.stringify(overrides));
  } catch {}
}

function loadPushedOverrides(): Record<string, PushedMatch> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LS_PUSHED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePushedOverrides(overrides: Record<string, PushedMatch>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_PUSHED_KEY, JSON.stringify(overrides));
  } catch {}
}

function delay(ms: number): Promise<void> {
  return new Promise(res => setTimeout(res, ms));
}

export const mockMatch: MatchAdapter = {
  async listMatches(_weights?: WeightConfig) {
    await delay(150);
    const overrides = loadMatchOverrides();
    return (matchesData as unknown as Match[]).map(m => ({
      ...m,
      ...(overrides[m.id] ?? {}),
    }));
  },

  async getMatch(id: string) {
    await delay(100);
    const overrides = loadMatchOverrides();
    const base = (matchesData as unknown as Match[]).find(m => m.id === id);
    if (!base) return null;
    return { ...base, ...(overrides[id] ?? {}) };
  },

  async pushMatch(matchId: string, pushedBy: string) {
    await delay(200);
    const overrides = loadMatchOverrides();
    overrides[matchId] = { ...overrides[matchId], status: 'pushed' };
    saveMatchOverrides(overrides);

    const pushedOverrides = loadPushedOverrides();
    const base = (matchesData as unknown as Match[]).find(m => m.id === matchId);
    if (!base) throw new Error('Match not found');

    const existing = (pushedData as unknown as PushedMatch[]).find(p => p.id === matchId);
    const pushed: PushedMatch = existing
      ? { ...existing, ...overrides[matchId] }
      : {
          ...base,
          status: 'pushed',
          pushedAt: new Date().toISOString(),
          pushedBy,
          emailLog: [],
          lpStatus: 'pending',
          fundStatus: 'pending',
        };

    pushedOverrides[matchId] = pushed;
    savePushedOverrides(pushedOverrides);
    return pushed;
  },

  async dismissMatch(matchId: string) {
    await delay(100);
    const overrides = loadMatchOverrides();
    overrides[matchId] = { ...overrides[matchId], status: 'dismissed' };
    saveMatchOverrides(overrides);
    const base = (matchesData as unknown as Match[]).find(m => m.id === matchId)!;
    return { ...base, ...overrides[matchId] };
  },

  async starMatch(matchId: string) {
    await delay(100);
    const overrides = loadMatchOverrides();
    const currentStatus = overrides[matchId]?.status ?? (matchesData as unknown as Match[]).find(m => m.id === matchId)?.status ?? 'open';
    overrides[matchId] = { ...overrides[matchId], status: currentStatus === 'starred' ? 'open' : 'starred' };
    saveMatchOverrides(overrides);
    const base = (matchesData as unknown as Match[]).find(m => m.id === matchId)!;
    return { ...base, ...overrides[matchId] };
  },

  async listPushed() {
    await delay(150);
    const pushedOverrides = loadPushedOverrides();
    const seed = pushedData as unknown as PushedMatch[];
    const merged: PushedMatch[] = seed.map(p => ({ ...p, ...(pushedOverrides[p.id] ?? {}) }));
    // Add any newly pushed from overrides that aren't in seed
    for (const [id, pm] of Object.entries(pushedOverrides)) {
      if (!merged.find(m => m.id === id)) {
        merged.push(pm);
      }
    }
    return merged;
  },

  async getPushedMatch(matchId: string) {
    await delay(100);
    const pushedOverrides = loadPushedOverrides();
    const seed = (pushedData as unknown as PushedMatch[]).find(p => p.id === matchId);
    if (pushedOverrides[matchId]) return { ...(seed ?? {}), ...pushedOverrides[matchId] } as PushedMatch;
    return seed ?? null;
  },
};
