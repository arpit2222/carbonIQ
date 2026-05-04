import { useMemo, type ReactNode } from 'react';
import { ArrowRight, BadgeCheck, Clock3, ShieldCheck, Sparkles } from 'lucide-react';

type TradeMode = 'buy' | 'sell';

type Props = {
  mode: TradeMode;
  title: string;
  subtitle: string;
  tone: 'emerald' | 'amber';
  step: number;
  setStep: (step: number) => void;
  steps: Array<{ id: number; title: string; description: string }>;
  children: ReactNode;
};

export function TradeJourneyCard({ mode, title, subtitle, tone, step, setStep, steps, children }: Props) {
  const badgeText = useMemo(
    () => (mode === 'buy' ? 'Buyer journey' : 'Seller journey'),
    [mode]
  );
  const badgeClasses =
    tone === 'emerald'
      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
      : 'border-amber-500/20 bg-amber-500/10 text-amber-300';

  return (
    <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-6 shadow-xl shadow-black/20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses}`}>
            <Sparkles className="h-3.5 w-3.5" />
            {badgeText}
          </div>
          <h2 className="mt-3 font-display text-3xl text-white">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{subtitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            ['Traceable', 'Source-linked'],
            ['Practical', 'Market-fit'],
            ['Fast', 'Frontend-only'],
          ].map(([a, b]) => (
            <div key={a} className="rounded-2xl border border-white/5 bg-[#0f1a13] px-3 py-2">
              <div className="text-xs uppercase tracking-[0.18em] text-slate-500">{a}</div>
              <div className="text-sm font-medium text-slate-100">{b}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Workflow</div>
              <div className="mt-1 text-lg font-semibold text-white">Complete {mode} journey</div>
            </div>
            <div className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
              Step {step} of {steps.length}
            </div>
          </div>
          <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {steps.map(item => {
              const active = item.id === step;
              const done = item.id < step;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    active
                      ? tone === 'emerald'
                        ? 'border-emerald-400/60 bg-emerald-500/10'
                        : 'border-amber-400/60 bg-amber-500/10'
                      : done
                        ? 'border-emerald-500/20 bg-white/5'
                        : 'border-white/5 bg-[#132019] hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-500">0{item.id}</div>
                    {done ? <BadgeCheck className="h-4 w-4 text-emerald-300" /> : <ArrowRight className="h-4 w-4 text-slate-500" />}
                  </div>
                  <div className="mt-2 text-sm font-semibold text-white">{item.title}</div>
                  <div className="mt-1 text-xs leading-5 text-slate-400">{item.description}</div>
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-300">
            <div className="flex items-center gap-2 text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span className="font-semibold">Why this matters</span>
            </div>
            <p className="mt-2 leading-6">
              A complete workflow improves trust: users choose a route, validate the economics, see the assumptions, and produce a transaction-ready summary rather than a loose estimate.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Fast facts</div>
              <div className="mt-1 text-lg font-semibold text-white">Platform snapshot</div>
            </div>
            <Clock3 className="h-5 w-5 text-emerald-300" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['Routing', 'Marketplace fit by volume and region'],
              ['Execution', 'Quote or listing brief'],
              ['Evidence', 'Method + citations + confidence'],
              ['Outcome', 'Saved local intent for demo'],
            ].map(([a, b]) => (
              <div key={a} className="rounded-2xl border border-white/5 bg-[#132019] p-3">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{a}</div>
                <div className="mt-1 text-sm font-medium text-slate-100">{b}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
