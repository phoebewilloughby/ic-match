import type { Match, PushedMatch, WeightConfig } from '@/types';

export interface MatchAdapter {
  listMatches(weights?: WeightConfig): Promise<Match[]>;
  getMatch(id: string): Promise<Match | null>;
  pushMatch(matchId: string, pushedBy: string): Promise<PushedMatch>;
  dismissMatch(matchId: string): Promise<Match>;
  starMatch(matchId: string): Promise<Match>;
  listPushed(): Promise<PushedMatch[]>;
  getPushedMatch(matchId: string): Promise<PushedMatch | null>;
}
