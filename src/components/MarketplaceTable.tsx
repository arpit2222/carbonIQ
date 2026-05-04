import { useMemo } from 'react';
import marketplaces from '../data/marketplaces.json';
import { updateContext, getContext } from '../utils/contextEngine';
import { ExternalLink, Globe2 } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

type Intent = 'buy' | 'sell' | 'both';

export function MarketplaceTable({
  intent,
  walletAddress,
  creditsVolume = 0,
}: {
  intent: Intent;
  walletAddress: string;
  creditsVolume?: number;
}) {
  const filtered = useMemo(() => {
    return (marketplaces as any[]).filter(m => m.type === intent || m.type === 'both');
  }, [intent]);
  const bestMatch = useMemo(() => {
    if (creditsVolume < 100) return 'ACX';
    if (creditsVolume <= 500) return 'Verra VCS';
    return 'CBL Markets';
  }, [creditsVolume]);

  function handleClick(name: string) {
    const ctx = getContext(walletAddress);
    updateContext(walletAddress, { viewedMarketplaces: Array.from(new Set([...ctx.viewedMarketplaces, name])) });
  }

  return (
    <div>
      <div className="grid gap-4 md:hidden">
        {filtered.map(market => {
          const highlight = market.name === bestMatch;
          return (
            <div
              key={market.name}
              onClick={() => handleClick(market.name)}
              className={`rounded-3xl border p-5 transition ${
                highlight
                  ? 'border-emerald-400/60 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(34,197,94,0.3),0_0_35px_rgba(16,185,129,0.12)]'
                  : 'border-white/5 bg-[#132019] hover:border-emerald-500/20'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-semibold text-white">{market.name}</h4>
                    {market.acceptsIndia && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">India Friendly ✓</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{market.fullName}</p>
                </div>
                <span className="rounded-full bg-white/5 px-2 py-1 text-xs text-slate-300">{market.verificationBadge}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                <div>
                  <div className="text-slate-500">Price / tonne</div>
                  <div className="font-semibold text-white">${market.pricePerTonne}</div>
                </div>
                <div>
                  <div className="text-slate-500">Min credits</div>
                  <div className="font-semibold text-white">{market.minCredits}</div>
                </div>
                <div>
                  <div className="text-slate-500">Verification</div>
                  <div className="font-semibold text-white">{market.verificationMonths}</div>
                </div>
                <div>
                  <div className="text-slate-500">Fee</div>
                  <div className="font-semibold text-white">{market.fee}</div>
                </div>
              </div>
              <div className="mt-4 rounded-2xl bg-white/5 p-3 text-sm text-slate-300">
                <span className="text-slate-500">Best for:</span> {market.bestFor}
              </div>
              {highlight && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Globe2 className="h-3.5 w-3.5" />
                  Best Match
                </div>
              )}
              <button
                onClick={() => window.open(market.url, '_blank', 'noopener,noreferrer')}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300"
              >
                Learn More <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-3xl border border-white/5 bg-[#132019] md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-white/5 text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Marketplace</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Min</th>
              <th className="px-4 py-3 font-medium">Verification</th>
              <th className="px-4 py-3 font-medium">Fee</th>
              <th className="px-4 py-3 font-medium">Best for</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(market => {
              const highlight = market.name === bestMatch;
              return (
                <tr
                  key={market.name}
                  onClick={() => handleClick(market.name)}
                  className={`border-t border-white/5 transition ${highlight ? 'bg-emerald-500/10' : 'hover:bg-white/5'}`}
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-white">{market.name}</div>
                      {market.acceptsIndia && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300">India Friendly ✓</span>}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{market.fullName}</div>
                    {highlight && <div className="mt-1 text-xs font-semibold text-emerald-300">Best Match</div>}
                  </td>
                  <td className="px-4 py-4 text-white">${market.pricePerTonne}</td>
                  <td className="px-4 py-4 text-white">{market.minCredits}</td>
                  <td className="px-4 py-4 text-slate-200">{market.verificationMonths}</td>
                  <td className="px-4 py-4 text-slate-200">{market.fee}</td>
                  <td className="px-4 py-4 text-slate-300">{market.bestFor}</td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => window.open(market.url, '_blank', 'noopener,noreferrer')}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300"
                    >
                      Learn More <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
