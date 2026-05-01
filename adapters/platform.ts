import type { LP, Fund, ActivitySignals } from '@/types';

export interface PlatformAdapter {
  listLPs(): Promise<LP[]>;
  getLP(id: string): Promise<LP | null>;
  listFunds(): Promise<Fund[]>;
  getFund(id: string): Promise<Fund | null>;
  getActivitySignals(firmId: string): Promise<ActivitySignals | null>;
}
