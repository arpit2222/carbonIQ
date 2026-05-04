import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getKnowledgeBase } from '../utils/contextEngine';

const categoryTone: Record<string, string> = {
  policy: 'bg-blue-500/15 text-blue-300 border-blue-500/20',
  market: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
  technical: 'bg-purple-500/15 text-purple-300 border-purple-500/20',
  regional: 'bg-orange-500/15 text-orange-300 border-orange-500/20',
  personal: 'bg-slate-500/15 text-slate-300 border-slate-500/20',
};

export function KnowledgeFeed({ refreshSeed }: { refreshSeed?: string | number } = {}) {
  const [filter, setFilter] = useState<'All' | 'policy' | 'market' | 'technical' | 'regional'>('All');
  const [entries, setEntries] = useState<any[]>([]);

  useEffect(() => {
    setEntries(getKnowledgeBase());
    const onStorage = () => setEntries(getKnowledgeBase());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    setEntries(getKnowledgeBase());
  }, [refreshSeed]);

  const filtered = useMemo(() => {
    return entries
      .filter(e => (filter === 'All' ? true : e.category === filter))
      .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
  }, [entries, filter]);

  return (
    <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Verified Research Feed</div>
          <h3 className="mt-1 text-2xl font-semibold text-white">{entries.length || 0} verified insights in the knowledge base</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'policy', 'market', 'technical', 'regional'].map(item => (
            <button
              key={item}
              onClick={() => setFilter(item as any)}
              className={`rounded-full px-3 py-1 text-sm ${filter === item ? 'bg-emerald-500 text-[#071009]' : 'border border-white/10 text-slate-300'}`}
            >
              {item === 'All' ? item : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {filtered.map((entry, index) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.03 }}
            className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${categoryTone[entry.category] || categoryTone.personal}`}>{entry.category}</span>
              <span className="text-xs text-slate-500">{entry.region}</span>
              <span className="text-xs text-slate-500">Score {entry.score}/10</span>
            </div>
            <div className="mt-2 text-sm text-slate-200">{entry.summary}</div>
            <div className="mt-2 text-xs text-slate-500">{entry.source}</div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
              <span>{entry.contributorAnon}</span>
              <span>{new Date(entry.timestamp).toLocaleString()}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
