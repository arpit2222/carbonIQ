import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import marketplaces from '../data/marketplaces.json';
import { MarketplaceTable } from '../components/MarketplaceTable';
import { KnowledgeFeed } from '../components/KnowledgeFeed';
import { AIChat } from '../components/AIChat';
import { TradeJourneyCard } from '../components/TradeJourneyCard';
import { DealSummaryDrawer } from '../components/DealSummaryDrawer';
import { getLandTypes } from '../utils/ipccFormula';
import { getContext, updateContext } from '../utils/contextEngine';
import { useWallet } from '../context/WalletContext';
import { useUI } from '../context/UIContext';
import { loadDrafts, loadLatestDraft, saveDraft, type TradeDraft } from '../utils/tradeDrafts';

const journeySteps = [
  { id: 1, title: 'Project profile', description: 'Type, region, vintage, and volume.' },
  { id: 2, title: 'Readiness', description: 'Documentation and verification status.' },
  { id: 3, title: 'Match market', description: 'Sell route by scale and project type.' },
  { id: 4, title: 'Publish listing', description: 'Save a seller brief locally.' },
];

export function SellCredits() {
  const { walletAddress } = useWallet();
  const { compactMode } = useUI();
  const [step, setStep] = useState(1);
  const [published, setPublished] = useState<string>('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [drafts, setDrafts] = useState<TradeDraft<Record<string, unknown>>[]>([]);
  const [form, setForm] = useState({
    projectType: 'forest_restoration',
    landType: 'tropical_moist_forest',
    creditsAvailable: 850,
    vintage: '2024',
    region: 'India',
    documentationReady: 'partial',
    registryTarget: 'Verra VCS',
    coBenefits: 'Biodiversity and community livelihoods',
  });

  const landTypes = useMemo(() => getLandTypes(), []);

  const recommended = useMemo(() => {
    if (form.creditsAvailable < 100) return 'Gold Standard';
    if (form.creditsAvailable <= 500) return 'Verra VCS';
    return 'CBL Markets';
  }, [form.creditsAvailable]);

  const selectedMarket = useMemo(
    () => (marketplaces as any[]).find(m => m.name === recommended),
    [recommended]
  );

  useEffect(() => {
    if (!walletAddress) return;
    updateContext(walletAddress, {
      intent: 'sell',
    });
  }, [walletAddress]);

  useEffect(() => {
    setDrafts(loadDrafts('sell'));
    const latest = loadLatestDraft<{
      projectType: string;
      landType: string;
      creditsAvailable: number;
      vintage: string;
      region: string;
      documentationReady: string;
      registryTarget: string;
      coBenefits: string;
    }>('sell');
    if (latest) {
      setForm(prev => ({
        ...prev,
        projectType: String(latest.projectType ?? prev.projectType),
        landType: String(latest.landType ?? prev.landType),
        creditsAvailable: Number(latest.creditsAvailable ?? prev.creditsAvailable),
        vintage: String(latest.vintage ?? prev.vintage),
        region: String(latest.region ?? prev.region),
        documentationReady: String(latest.documentationReady ?? prev.documentationReady),
        registryTarget: String(latest.registryTarget ?? prev.registryTarget),
        coBenefits: String(latest.coBenefits ?? prev.coBenefits),
      }));
    }
  }, []);

  function publishListing() {
    if (!walletAddress) return;
    const ctx = getContext(walletAddress);
    const ticket = `LIST-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      ticket,
      mode: 'sell',
      createdAt: new Date().toISOString(),
      projectType: form.projectType,
      landType: form.landType,
      creditsAvailable: form.creditsAvailable,
      vintage: form.vintage,
      region: form.region,
      documentationReady: form.documentationReady,
      registryTarget: form.registryTarget,
      coBenefits: form.coBenefits,
      recommended,
    };
    updateContext(walletAddress, {
      tradeListings: [...(ctx.tradeListings || []), payload],
      viewedMarketplaces: Array.from(new Set([...ctx.viewedMarketplaces, recommended])),
      intent: 'sell',
    });
    setPublished(ticket);
    setStep(4);
  }

  function saveCurrentDraft() {
    const draft = saveDraft('sell', {
      title: `${form.projectType} | ${form.creditsAvailable} credits`,
      projectType: form.projectType,
      landType: form.landType,
      creditsAvailable: form.creditsAvailable,
      vintage: form.vintage,
      region: form.region,
      documentationReady: form.documentationReady,
      registryTarget: form.registryTarget,
      coBenefits: form.coBenefits,
      recommended,
    });
    setDrafts(prev => [draft as TradeDraft<Record<string, unknown>>, ...prev.filter(item => item.id !== draft.id)].slice(0, 5));
  }

  function restoreDraft(draft: TradeDraft<Record<string, unknown>>) {
    setForm(prev => ({
      ...prev,
      projectType: String(draft.projectType ?? prev.projectType),
      landType: String(draft.landType ?? prev.landType),
      creditsAvailable: Number(draft.creditsAvailable ?? prev.creditsAvailable),
      vintage: String(draft.vintage ?? prev.vintage),
      region: String(draft.region ?? prev.region),
      documentationReady: String(draft.documentationReady ?? prev.documentationReady),
      registryTarget: String(draft.registryTarget ?? prev.registryTarget),
      coBenefits: String(draft.coBenefits ?? prev.coBenefits),
    }));
    setStep(2);
  }

  const journeyStatus: Array<{ label: string; detail: string; status: 'done' | 'active' | 'todo' }> = [
    { label: 'Project profile', detail: 'Type, region, vintage, and volume.', status: step >= 1 ? 'done' : 'todo' as const },
    { label: 'Readiness', detail: 'Check documentation and verification.', status: step >= 2 ? 'done' : 'todo' as const },
    { label: 'Match market', detail: 'Route by scale and project type.', status: step >= 3 ? 'active' : 'todo' as const },
    { label: 'Publish listing', detail: 'Save the seller brief locally.', status: step >= 4 ? 'done' : 'todo' as const },
  ];

  const lineItems = [
    { label: 'Route', value: recommended },
    { label: 'Reference price', value: `$${selectedMarket?.pricePerTonne?.toFixed(2) ?? '0.00'}/tonne` },
    { label: 'Credits available', value: `${form.creditsAvailable}` },
    { label: 'Verification time', value: selectedMarket?.verificationMonths || 'n/a' },
    { label: 'Fee', value: selectedMarket?.fee || 'n/a' },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-[2rem] border border-emerald-500/15 bg-[#132019] p-5 shadow-xl shadow-black/20">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Leaf className="h-3.5 w-3.5" />
          Seller journey
        </div>
        <h1 className="mt-3 font-display text-4xl text-white">Sell credits through a guided project listing flow</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Define the project profile, confirm readiness, route to the right market, and publish a seller brief that resembles a real carbon platform workflow.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <TradeJourneyCard
          mode="sell"
          title="Prepare a market-ready listing"
          subtitle="This flow mirrors a seller workflow: define the project, confirm documentation, choose a route, then save a transaction-ready listing brief."
          tone="amber"
          step={step}
          setStep={setStep}
          steps={journeySteps}
        >
          <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Project type</div>
            <select
              value={form.projectType}
              onChange={e => setForm(prev => ({ ...prev, projectType: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option value="forest_restoration">Forest restoration</option>
              <option value="agroforestry">Agroforestry</option>
              <option value="renewable_energy">Renewable energy</option>
              <option value="soil_carbon">Soil carbon</option>
              <option value="mangrove">Mangrove / blue carbon</option>
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Land type</div>
            <select
              value={form.landType}
              onChange={e => setForm(prev => ({ ...prev, landType: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              {landTypes.map(item => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Credits available</div>
            <input
              type="number"
              min="1"
              value={form.creditsAvailable}
              onChange={e => setForm(prev => ({ ...prev, creditsAvailable: Number(e.target.value) }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            />
          </label>
          <label className="space-y-2">
            <div className="text-sm text-slate-300">Vintage</div>
            <input
              value={form.vintage}
              onChange={e => setForm(prev => ({ ...prev, vintage: e.target.value }))}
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
            <div className="text-sm text-slate-300">Registry target</div>
            <select
              value={form.registryTarget}
              onChange={e => setForm(prev => ({ ...prev, registryTarget: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option>Verra VCS</option>
              <option>Gold Standard</option>
              <option>Article 6 aligned</option>
              <option>Open market</option>
            </select>
          </label>
          <label className="space-y-2 md:col-span-2">
            <div className="text-sm text-slate-300">Documentation readiness</div>
            <select
              value={form.documentationReady}
              onChange={e => setForm(prev => ({ ...prev, documentationReady: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#132019] px-4 py-3 text-white outline-none"
            >
              <option value="partial">Partial</option>
              <option value="ready">Ready</option>
              <option value="pending_vvb">Pending VVB</option>
              <option value="published">Already registered</option>
            </select>
          </label>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
            <div className="flex items-center gap-2 text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-sm font-semibold">Seller route</span>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {[
                ['Recommended', recommended],
                ['Scale', `${form.creditsAvailable} credits`],
                ['Readiness', form.documentationReady],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-white/5 bg-white/5 p-3">
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{k}</div>
                  <div className="mt-1 text-sm font-semibold text-white">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/5 bg-[#0f1a13] p-4 text-sm text-slate-300">
              <div className="flex items-center gap-2 text-amber-300">
                <Sparkles className="h-4 w-4" />
                <span className="font-semibold">Seller logic</span>
              </div>
              <p className="mt-2 leading-6">
                Smaller projects are pushed toward community and premium verified pathways, while larger volumes are routed toward bulk registry and exchange-style channels.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Listing brief</div>
            <div className="mt-2 text-2xl font-semibold text-white">{published ? published : 'Draft not published'}</div>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li>Project type: {form.projectType}</li>
              <li>Credits available: {form.creditsAvailable}</li>
              <li>Vintage: {form.vintage}</li>
              <li>Registry: {form.registryTarget}</li>
              <li>Co-benefit: {form.coBenefits}</li>
            </ul>
            <button
              onClick={() => setReviewOpen(true)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-[#071009]"
            >
              Checkout / Review <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          </div>
        </TradeJourneyCard>

        <DealSummaryDrawer
          title="Listing drawer"
          subtitle="Review the listing, save drafts, and only then publish the seller brief."
          tone="amber"
          journeySteps={journeyStatus}
          summaryItems={[
            { label: 'Recommended route', value: recommended },
            { label: 'Credits available', value: `${form.creditsAvailable}` },
            { label: 'Vintage', value: form.vintage },
            { label: 'Region', value: form.region },
            { label: 'Documentation', value: form.documentationReady },
            { label: 'Registry target', value: form.registryTarget },
          ]}
          lineItems={lineItems}
          savedDrafts={drafts}
          onSaveDraft={saveCurrentDraft}
          onRestoreDraft={restoreDraft}
          onReview={() => setReviewOpen(true)}
          reviewLabel="Publish review"
          note="The review step protects against shipping an incomplete listing. It shows the project brief before it is finalized."
        />
      </div>

      <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Market intelligence</div>
            <div className="mt-1 text-2xl font-semibold text-white">Find the best selling venue for your project</div>
          </div>
          <div className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
            Listing saved locally
          </div>
        </div>
        <div className="mt-4">
          <MarketplaceTable intent="sell" walletAddress={walletAddress || ''} creditsVolume={form.creditsAvailable} />
        </div>
      </div>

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
          <div className="flex items-center gap-2 text-amber-300">
            <BadgeCheck className="h-4 w-4" />
            <span className="text-sm font-semibold">Seller journey notes</span>
          </div>
          <div className="space-y-3 text-sm text-slate-300">
            <p>This path is now closer to a real carbon platform: define a project, prove readiness, then publish a listing brief.</p>
            <p>The brief is saved to local context so you can reference it when switching between pages in the demo.</p>
          </div>
        </div>
      </div>

      <AIChat walletAddress={walletAddress || ''} initialContext="Ask about verification routes, buyer appetite, and how to position a project for sale." />

      {reviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-2xl rounded-[2rem] border border-amber-500/20 bg-[#132019] p-6 shadow-2xl">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Publish review</div>
            <h3 className="mt-2 font-display text-3xl text-white">Confirm seller listing</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[
                ['Route', recommended],
                ['Credits', `${form.creditsAvailable}`],
                ['Vintage', form.vintage],
                ['Registry', form.registryTarget],
                ['Region', form.region],
                ['Readiness', form.documentationReady],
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
                  publishListing();
                  setReviewOpen(false);
                }}
                className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-[#071009]"
              >
                Confirm listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
