import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Coins, Filter, ShieldCheck, Sparkles } from 'lucide-react';
import marketplaces from '../data/marketplaces.json';
import { PriceChart } from '../components/PriceChart';
import { MarketplaceTable } from '../components/MarketplaceTable';
import { KnowledgeFeed } from '../components/KnowledgeFeed';
import { AIChat } from '../components/AIChat';
import { TradeJourneyCard } from '../components/TradeJourneyCard';
import { getContext, updateContext } from '../utils/contextEngine';
import { useWallet } from '../context/WalletContext';
import { useUI } from '../context/UIContext';
import { DealSummaryDrawer } from '../components/DealSummaryDrawer';
import { loadDrafts, loadLatestDraft, saveDraft, type TradeDraft } from '../utils/tradeDrafts';

const journeySteps = [
  { id: 1, title: 'Define need', description: 'Volume, budget, region, and use case.' },
  { id: 2, title: 'Match route', description: 'Buy side marketplaces by size and speed.' },
  { id: 3, title: 'Review quote', description: 'See the recommended route and estimate.' },
  { id: 4, title: 'Submit RFQ', description: 'Save a transaction brief locally.' },
];

function pickMarket(creditsVolume: number) {
  if (creditsVolume < 100) return 'ACX';
  if (creditsVolume <= 500) return 'Verra VCS';
  return 'CBL Markets';
}

export function BuyCredits() {
  const { walletAddress } = useWallet();
  const { compactMode } = useUI();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState<string>('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [drafts, setDrafts] = useState<TradeDraft<Record<string, unknown>>[]>([]);
  const [form, setForm] = useState({
    creditsVolume: 120,
    budgetUsd: 1800,
    region: 'India',
    useCase: 'voluntary_offset',
    delivery: 'spot',
    standard: 'Any',
  });

  const recommended = useMemo(() => pickMarket(form.creditsVolume), [form.creditsVolume]);
  const selectedMarket = useMemo(
    () => (marketplaces as any[]).find(m => m.name === recommended),
    [recommended]
  );

  const estimatedCost = useMemo(() => {
    if (!selectedMarket) return 0;
    return Number((selectedMarket.pricePerTonne * form.creditsVolume).toFixed(2));
  }, [form.creditsVolume, selectedMarket]);

  useEffect(() => {
    setDrafts(loadDrafts('buy'));
    const latest = loadLatestDraft<{
      creditsVolume: number;
      budgetUsd: number;
      region: string;
      useCase: string;
      delivery: string;
      standard: string;
    }>('buy');
    if (latest) {
      setForm(prev => ({
        ...prev,
        creditsVolume: Number(latest.creditsVolume ?? prev.creditsVolume),
        budgetUsd: Number(latest.budgetUsd ?? prev.budgetUsd),
        region: String(latest.region ?? prev.region),
        useCase: String(latest.useCase ?? prev.useCase),
        delivery: String(latest.delivery ?? prev.delivery),
        standard: String(latest.standard ?? prev.standard),
      }));
    }
  }, []);

  useEffect(() => {
    if (!walletAddress) return;
    updateContext(walletAddress, {
      intent: 'buy',
      estimatedValue: estimatedCost,
    });
  }, [walletAddress, estimatedCost]);

  function createRFQ() {
    if (!walletAddress || !selectedMarket) return;
    const ctx = getContext(walletAddress);
    const ticket = `RFQ-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      ticket,
      mode: 'buy',
      createdAt: new Date().toISOString(),
      marketplace: selectedMarket.name,
      volume: form.creditsVolume,
      budgetUsd: form.budgetUsd,
      region: form.region,
      useCase: form.useCase,
      delivery: form.delivery,
      standard: form.standard,
      estimatedCost,
    };
    updateContext(walletAddress, {
      tradeRequests: [...(ctx.tradeRequests || []), payload],
      viewedMarketplaces: Array.from(new Set([...ctx.viewedMarketplaces, selectedMarket.name])),
      intent: 'buy',
    });
    setSubmitted(ticket);
    setStep(4);
  }

  function saveCurrentDraft() {
    const draft = saveDraft('buy', {
      title: `${form.creditsVolume} credits | ${form.region}`,
      creditsVolume: form.creditsVolume,
      budgetUsd: form.budgetUsd,
      region: form.region,
      useCase: form.useCase,
      delivery: form.delivery,
      standard: form.standard,
      recommended,
      estimatedCost,
    });
    setDrafts(prev => [draft as TradeDraft<Record<string, unknown>>, ...prev.filter(item => item.id !== draft.id)].slice(0, 5));
  }

  function restoreDraft(draft: TradeDraft<Record<string, unknown>>) {
    setForm(prev => ({
      ...prev,
      creditsVolume: Number(draft.creditsVolume ?? prev.creditsVolume),
      budgetUsd: Number(draft.budgetUsd ?? prev.budgetUsd),
      region: String(draft.region ?? prev.region),
      useCase: String(draft.useCase ?? prev.useCase),
      delivery: String(draft.delivery ?? prev.delivery),
      standard: String(draft.standard ?? prev.standard),
    }));
    setStep(2);
  }

  const journeyStatus: Array<{ label: string; detail: string; status: 'done' | 'active' | 'todo' }> = [
    { label: 'Define need', detail: 'Set volume, budget, region, and use case.', status: step >= 1 ? 'done' : 'todo' as const },
    { label: 'Match route', detail: 'Route by market size and delivery speed.', status: step >= 2 ? 'done' : 'todo' as const },
    { label: 'Review quote', detail: 'Inspect budget fit and recommended marketplace.', status: step >= 3 ? 'active' : 'todo' as const },
    { label: 'Submit RFQ', detail: 'Confirm and save the request brief.', status: step >= 4 ? 'done' : 'todo' as const },
  ];

  const lineItems = [
    { label: 'Route', value: recommended },
    { label: 'Spot price', value: `$${selectedMarket?.pricePerTonne?.toFixed(2) ?? '0.00'}/tonne` },
    { label: 'Volume', value: `${form.creditsVolume} credits` },
    { label: 'Estimated cost', value: `$${estimatedCost.toLocaleString()}` },
    { label: 'Budget fit', value: estimatedCost <= form.budgetUsd ? 'Within budget' : 'Above budget' },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-[2rem] border border-emerald-500/15 bg-[#132019] p-5 shadow-xl shadow-black/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Coins className="h-3.5 w-3.5" />
              Buyer journey
            </div>
            <h1 className="mt-3 font-display text-4xl text-white">Buy credits with a guided RFQ workflow</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
              Define what you need, compare the right market path, validate the price, and generate a transaction brief you can reuse in the demo.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/5 bg-[#0f1a13] px-4 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Recommended</div>
              <div className="mt-1 text-lg font-semibold text-white">{recommended}</div>
            </div>
            <div className="rounded-2xl border border-white/5 bg-[#0f1a13] px-4 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Estimate</div>
              <div className="mt-1 text-lg font-semibold text-white">${estimatedCost.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <TradeJourneyCard
          mode="buy"
          title="Build your procurement brief"
          subtitle="This flow mirrors a real buyer workflow: set volume, compare market route, review expected cost, then submit a request for quote."
          tone="emerald"
          step={step}
          setStep={setStep}
          steps={journeySteps}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <div className="text-sm text-slate-300">Credits volume</div>
            <input
              type="number"
              min="1"
              value={form.creditsVolume}
              onChange={e => setForm(prev => ({ ...prev, creditsVolume: Number(e.target.value) }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            />
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Budget (USD)</div>
            <input
              type="number"
              min="1"
              value={form.budgetUsd}
              onChange={e => setForm(prev => ({ ...prev, budgetUsd: Number(e.target.value) }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            />
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Region</div>
            <input
              value={form.region}
              onChange={e => setForm(prev => ({ ...prev, region: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            />
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Use case</div>
            <select
              value={form.useCase}
              onChange={e => setForm(prev => ({ ...prev, useCase: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option value="voluntary_offset">Voluntary offset</option>
              <option value="compliance_preparation">Compliance preparation</option>
              <option value="scope3_planning">Scope 3 planning</option>
              <option value="portfolio_balance">Portfolio balancing</option>
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Delivery speed</div>
            <select
              value={form.delivery}
              onChange={e => setForm(prev => ({ ...prev, delivery: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option value="spot">Spot / instant</option>
              <option value="30d">30 days</option>
              <option value="60d">60 days</option>
              <option value="long_term">Long-term supply</option>
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Preferred standard</div>
            <select
              value={form.standard}
              onChange={e => setForm(prev => ({ ...prev, standard: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option>Any</option>
              <option>Verra VCS</option>
              <option>Gold Standard</option>
              <option>Article 6 aligned</option>
            </select>
          </label>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
            <div className="flex items-center gap-2 text-emerald-300">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-semibold">Market routing</span>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {[
                ['Route', recommended],
                ['Est. cost', `$${estimatedCost.toLocaleString()}`],
                ['Budget fit', estimatedCost <= form.budgetUsd ? 'Within budget' : 'Above budget'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-white/5 bg-white/5 p-3">
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{k}</div>
                  <div className="mt-1 text-sm font-semibold text-white">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/5 bg-[#0f1a13] p-4 text-sm text-slate-300">
              <div className="flex items-center gap-2 text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                <span className="font-semibold">Buyer logic</span>
              </div>
              <p className="mt-2 leading-6">
                Small buyers are routed to instant spot supply, mid-volume buyers to verified registry-backed flows, and larger buyers to bulk institutional routes.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">RFQ brief</div>
            <div className="mt-2 text-2xl font-semibold text-white">{submitted ? submitted : 'Draft not submitted'}</div>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li>Need: {form.creditsVolume} credits</li>
              <li>Region: {form.region}</li>
              <li>Delivery: {form.delivery}</li>
              <li>Standard: {form.standard}</li>
              <li>Use case: {form.useCase}</li>
            </ul>
            <button
              onClick={() => setReviewOpen(true)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071009]"
            >
              Checkout / Review <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          </div>
        </TradeJourneyCard>

        <DealSummaryDrawer
          title="Deal summary"
          subtitle="Review the procurement brief, save drafts, then finalize the RFQ only after checking the route and budget fit."
          tone="emerald"
          journeySteps={journeyStatus}
          summaryItems={[
            { label: 'Selected route', value: recommended },
            { label: 'Volume', value: `${form.creditsVolume} credits` },
            { label: 'Estimated cost', value: `$${estimatedCost.toLocaleString()}` },
            { label: 'Budget', value: `$${form.budgetUsd.toLocaleString()}` },
            { label: 'Delivery', value: form.delivery },
            { label: 'Standard', value: form.standard },
          ]}
          lineItems={lineItems}
          savedDrafts={drafts}
          onSaveDraft={saveCurrentDraft}
          onRestoreDraft={restoreDraft}
          onReview={() => setReviewOpen(true)}
          reviewLabel="Checkout / review"
          note="The review step lets you inspect the order before creating the RFQ ticket. That makes the workflow feel like a real platform."
        />
      </div>

      <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Marketplace comparison</div>
            <div className="mt-1 text-2xl font-semibold text-white">Choose the route that matches your volume</div>
          </div>
          <div className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
            Saved intent updates locally
          </div>
        </div>
        <div className="mt-4">
          <MarketplaceTable intent="buy" walletAddress={walletAddress || ''} creditsVolume={form.creditsVolume} />
        </div>
      </div>

      {compactMode ? (
        <details className="rounded-[2rem] border border-white/5 bg-[#132019] p-5">
          <summary className="cursor-pointer text-sm font-semibold text-white">Price chart</summary>
          <div className="mt-4">
            <PriceChart />
          </div>
        </details>
      ) : (
        <PriceChart />
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {compactMode ? (
          <details className="rounded-[2rem] border border-white/5 bg-[#132019] p-5">
            <summary className="cursor-pointer text-sm font-semibold text-white">Knowledge feed</summary>
            <div className="mt-4">
              <KnowledgeFeed />
            </div>
          </details>
        ) : (
          <KnowledgeFeed />
        )}
        <div className="space-y-4 rounded-[2rem] border border-white/5 bg-[#132019] p-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-semibold">Buyer journey notes</span>
          </div>
          <div className="space-y-3 text-sm text-slate-300">
            <p>This page now behaves like a real procurement workflow: volume first, route second, RFQ third.</p>
            <p>The transaction brief is saved to local context so the demo can show continuity across steps.</p>
          </div>
        </div>
      </div>

      <AIChat walletAddress={walletAddress || ''} initialContext="Ask about buyer-side market routes, verification speed, or market fit." />

      {reviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-2xl rounded-[2rem] border border-emerald-500/20 bg-[#132019] p-6 shadow-2xl">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Checkout review</div>
            <h3 className="mt-2 font-display text-3xl text-white">Confirm procurement brief</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[
                ['Route', recommended],
                ['Credits', `${form.creditsVolume}`],
                ['Estimated cost', `$${estimatedCost.toLocaleString()}`],
                ['Budget', `$${form.budgetUsd.toLocaleString()}`],
                ['Region', form.region],
                ['Use case', form.useCase],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{k}</div>
                  <div className="mt-1 text-sm font-semibold text-white">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => setReviewOpen(false)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white"
              >
                Back
              </button>
              <button
                onClick={() => {
                  saveCurrentDraft();
                  createRFQ();
                  setReviewOpen(false);
                }}
                className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071009]"
              >
                Confirm RFQ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
