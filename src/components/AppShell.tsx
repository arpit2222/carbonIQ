import { Leaf } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { WalletLogin } from './WalletLogin';
import { ResearchScoreBadge } from './ResearchScoreBadge';
import { useMemo } from 'react';
import { getContext } from '../utils/contextEngine';
import { useWallet } from '../context/WalletContext';
import { useUI } from '../context/UIContext';

const tabs = [
  { to: '/buy', label: '🛒 Buy Credits' },
  { to: '/sell', label: '💰 Sell Credits' },
  { to: '/calculate', label: '🧮 Calculate' },
  { to: '/contribute', label: '🧠 Contribute' },
  { to: '/research', label: '📚 Research' },
];

export function AppShell() {
  const { walletAddress } = useWallet();
  const { compactMode, setCompactMode, demoPreview, setDemoPreview } = useUI();
  const location = useLocation();
  const ctx = useMemo(() => (walletAddress ? getContext(walletAddress) : null), [walletAddress, location.pathname]);
  const routeLabel =
    location.pathname === '/buy'
      ? 'Buyer route'
      : location.pathname === '/sell'
        ? 'Seller route'
        : location.pathname === '/contribute'
          ? 'Research contribution'
          : location.pathname === '/research'
            ? 'Research hub'
            : 'Carbon modeling';

  return (
    <div className="min-h-screen bg-[#0f1a13] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_20%)]" />
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#0f1a13]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <Leaf className="h-6 w-6" />
            <span className="font-display text-xl tracking-wide">CarbonIQ</span>
          </div>
          <nav className="scrollbar-hide ml-2 flex flex-1 gap-2 overflow-x-auto">
            {tabs.map(tab => {
              const active = location.pathname === tab.to;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    active ? 'bg-emerald-500 text-white shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </NavLink>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <WalletLogin />
            <ResearchScoreBadge />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-4">
        <div className="grid gap-3 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl border border-emerald-500/15 bg-[#132019]/90 p-4 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-slate-500">Research-first carbon workflow</div>
                <h1 className="mt-2 font-display text-3xl text-white md:text-[2.6rem]">Turn carbon data into a judged, auditable narrative.</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompactMode(!compactMode)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300"
                >
                  {compactMode ? 'Compact on' : 'Compact off'}
                </button>
                <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">
                  {routeLabel}
                </div>
                {demoPreview && !walletAddress && (
                  <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-emerald-300">
                    Demo preview
                  </div>
                )}
              </div>
            </div>
            <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-300">
              Model land or activity emissions, compare market paths, inspect methodology evidence, and export a presentation-ready summary without leaving the app.
            </p>
            {!compactMode && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  ['Formula', 'IPCC Tier 1 + labeled proxies'],
                  ['Proof', 'Evidence stack and citations'],
                  ['Outcome', 'PDF certificate and shareable brief'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                    <div className="mt-1 text-sm font-medium text-slate-100">{value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ['Research score', ctx ? `${ctx.researchScore} pts` : '0 pts'],
              ['Sessions', ctx ? `${ctx.sessionCount}` : '1'],
              ['Approved', ctx ? `${ctx.contributionsApproved}` : '0'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl border border-white/5 bg-[#132019]/90 p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {!walletAddress && !demoPreview && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="max-w-2xl rounded-3xl border border-emerald-500/20 bg-[#132019] p-8 text-center shadow-2xl shadow-emerald-950/20">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-emerald-500/10 p-4 text-emerald-400">
                <Leaf className="h-10 w-10" />
              </div>
            </div>
            <h1 className="font-display text-4xl text-white">Connect Wallet to Continue</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              CarbonIQ combines IPCC-based carbon estimation, market intelligence, and community-verified research. Connect a wallet to save context, track research points, and unlock guided analysis.
            </p>
            <div className="mt-6 grid gap-3 text-left md:grid-cols-3">
              {[
                ['1', 'Choose a role', 'Farmer, business, researcher, or individual'],
                ['2', 'Enter context', 'Land, activity, or research data'],
                ['3', 'Export evidence', 'Summary, citations, and certificate'],
              ].map(([n, title, text]) => (
                <div key={n} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                  <div className="text-xs uppercase tracking-[0.2em] text-emerald-300">{n}</div>
                  <div className="mt-1 font-semibold text-white">{title}</div>
                  <div className="mt-1 text-xs leading-5 text-slate-400">{text}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <WalletLogin />
            </div>
            <button
              type="button"
              onClick={() => setDemoPreview(true)}
              className="mt-4 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300"
            >
              Continue in demo preview
            </button>
          </div>
        </div>
      )}

      {demoPreview && !walletAddress && (
        <div className="fixed bottom-4 right-4 z-40 rounded-full border border-emerald-400/30 bg-[#132019] px-4 py-3 shadow-2xl shadow-black/30">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
              Demo preview
            </div>
            <button
              type="button"
              onClick={() => setDemoPreview(false)}
              className="text-xs font-semibold text-slate-300"
            >
              Exit preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
