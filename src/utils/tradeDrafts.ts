export type TradeDraft<T extends Record<string, unknown>> = T & {
  id: string;
  title: string;
  createdAt: string;
};

function keyFor(kind: 'buy' | 'sell') {
  return `carboniq_${kind}_drafts`;
}

export function loadDrafts<T extends Record<string, unknown>>(kind: 'buy' | 'sell'): TradeDraft<T>[] {
  try {
    return JSON.parse(localStorage.getItem(keyFor(kind)) || '[]');
  } catch {
    return [];
  }
}

export function saveDraft<T extends Record<string, unknown>>(kind: 'buy' | 'sell', draft: T & { title: string }) {
  const drafts = loadDrafts<T>(kind);
  const next = [
    {
      ...draft,
      id: `DRAFT-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    },
    ...drafts,
  ].slice(0, 5);
  localStorage.setItem(keyFor(kind), JSON.stringify(next));
  return next[0];
}

export function loadLatestDraft<T extends Record<string, unknown>>(kind: 'buy' | 'sell'): TradeDraft<T> | null {
  return loadDrafts<T>(kind)[0] || null;
}
