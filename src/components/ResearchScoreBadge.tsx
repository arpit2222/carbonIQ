import { useMemo, useState } from 'react';
import { Zap } from 'lucide-react';
import { getContext } from '../utils/contextEngine';
import { useWallet } from '../context/WalletContext';

interface ResearchScoreBadgeProps {
  score?: number;
}

export function ResearchScoreBadge({ score: propScore }: ResearchScoreBadgeProps = {}) {
  const { walletAddress } = useWallet();
  const [open, setOpen] = useState(false);

  const score = propScore ?? useMemo(() => {
    if (!walletAddress) return 0;
    return getContext(walletAddress).researchScore;
  }, [walletAddress]);

  const tone =
    score > 50
      ? 'text-amber-300 bg-amber-400/10 border-amber-400/30'
      : score > 20
        ? 'text-slate-300 bg-slate-400/10 border-slate-400/30'
        : 'text-slate-400 bg-slate-500/10 border-slate-500/20';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold ${tone}`}
      >
        <Zap className="h-4 w-4" />
        <span>⚡ {score} pts</span>
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-20 w-64 rounded-2xl border border-emerald-500/20 bg-[#132019] p-3 text-xs text-slate-200 shadow-xl">
          Earn points by calculating credits (+10), contributing knowledge (+15), downloading certificate (+5)
        </div>
      )}
    </div>
  );
}
