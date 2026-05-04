import seedKnowledgeBase from '../data/knowledgeBase.json';

export interface UserContext {
  walletAddress: string;
  intent: 'buy' | 'sell' | 'explore' | null;
  landType: string | null;
  landArea: number | null;
  region: string | null;
  yearsActive: number | null;
  calculatedCredits: number | null;
  estimatedValue: number | null;
  footprintTonnes: number | null;
  viewedMarketplaces: string[];
  researchScore: number;
  sessionCount: number;
  lastActive: string;
  contributionsApproved: number;
  reportGenerated: boolean;
  userType?: string | null;
  tradeRequests?: Array<Record<string, unknown>>;
  tradeListings?: Array<Record<string, unknown>>;
  researchBrief?: string | null;
  researchObjective?: string | null;
  researchKeywords?: string[];
  researchRegion?: string | null;
  researchSources?: string[];
}

const DEFAULT_CONTEXT = (walletAddress: string): UserContext => ({
  walletAddress,
  intent: null,
  landType: null,
  landArea: null,
  region: null,
  yearsActive: null,
  calculatedCredits: null,
  estimatedValue: null,
  footprintTonnes: null,
  viewedMarketplaces: [],
  researchScore: 0,
  sessionCount: 1,
  lastActive: new Date().toISOString(),
  contributionsApproved: 0,
  reportGenerated: false,
  userType: null,
  tradeRequests: [],
  tradeListings: [],
  researchBrief: null,
  researchObjective: null,
  researchKeywords: [],
  researchRegion: null,
  researchSources: [],
});

export function getContext(walletAddress: string): UserContext {
  const key = `carboniq_ctx_${walletAddress}`;
  const existing = localStorage.getItem(key);
  if (existing) {
    try {
      return JSON.parse(existing);
    } catch {
      return DEFAULT_CONTEXT(walletAddress);
    }
  }
  return DEFAULT_CONTEXT(walletAddress);
}

export function updateContext(walletAddress: string, updates: Partial<UserContext>): void {
  const current = getContext(walletAddress);
  const updated = { ...current, ...updates, lastActive: new Date().toISOString() };
  localStorage.setItem(`carboniq_ctx_${walletAddress}`, JSON.stringify(updated));
}

export function addResearchScore(walletAddress: string, points: number): void {
  const ctx = getContext(walletAddress);
  updateContext(walletAddress, { researchScore: ctx.researchScore + points });
}

export function getKnowledgeBase(): any[] {
  const seeded = localStorage.getItem('carboniq_kb_seeded') === 'true';
  if (!seeded) {
    localStorage.setItem('carboniq_kb', JSON.stringify(seedKnowledgeBase));
    localStorage.setItem('carboniq_kb_seeded', 'true');
  }
  try {
    return JSON.parse(localStorage.getItem('carboniq_kb') || '[]');
  } catch {
    return [];
  }
}

export function addToKnowledgeBase(entry: any): void {
  const kb = getKnowledgeBase();
  kb.push(entry);
  localStorage.setItem('carboniq_kb', JSON.stringify(kb));
}
