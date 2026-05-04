import { useMemo } from 'react';
import { History, RefreshCw, ShieldCheck, Save, Sparkles } from 'lucide-react';

type DraftItem = {
  id: string;
  title: string;
  createdAt: string;
  [key: string]: unknown;
};

type Props = {
  title: string;
  subtitle: string;
  tone: 'emerald' | 'amber';
  summaryItems: Array<{ label: string; value: string }>;
  lineItems?: Array<{ label: string; value: string }>;
  savedDrafts: DraftItem[];
  onSaveDraft: () => void;
  onReview: () => void;
  onRestoreDraft?: (draft: DraftItem) => void;
  reviewLabel: string;
  note: string;
  journeySteps?: Array<{ label: string; detail: string; status: 'done' | 'active' | 'todo' }>;
};

export function DealSummaryDrawer({
  title,
  subtitle,
  tone,
  summaryItems,
  lineItems,
  savedDrafts,
  onSaveDraft,
  onReview,
  onRestoreDraft,
  reviewLabel,
  note,
  journeySteps,
}: Props) {
  const accent = tone === 'emerald'
    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
    : 'border-amber-500/20 bg-amber-500/10 text-amber-300';

  const draftCount = useMemo(() => savedDrafts.length, [savedDrafts.length]);

  return (
    <aside className="rounded-[2rem] border border-white/5 bg-[#132019] p-5 shadow-xl shadow-black/20 lg:sticky lg:top-24">
      <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${accent}`}>
        <Sparkles className="h-3.5 w-3.5" />
        Right-side drawer
      </div>
      <div className="mt-3 text-2xl font-semibold text-white">{title}</div>
      <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>

      {journeySteps && journeySteps.length > 0 && (
        <div className="mt-4 rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Step-by-step</div>
          <div className="mt-3 space-y-3">
            {journeySteps.map(step => (
              <div key={step.label} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                    step.status === 'done'
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                      : step.status === 'active'
                        ? 'border-white/10 bg-white/10 text-white'
                        : 'border-white/10 bg-white/5 text-slate-500'
                  }`}
                >
                  {step.status === 'done' ? '✓' : step.status === 'active' ? '•' : '·'}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{step.label}</div>
                  <div className="text-xs leading-5 text-slate-400">{step.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {summaryItems.map(item => (
          <div key={item.label} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.label}</div>
            <div className="mt-1 text-sm font-medium text-white">{item.value}</div>
          </div>
        ))}
      </div>

      {lineItems && lineItems.length > 0 && (
        <div className="mt-4 rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Quote summary</div>
          <div className="mt-3 space-y-2">
            {lineItems.map(item => (
              <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/5 px-3 py-2">
                <div className="text-sm text-slate-300">{item.label}</div>
                <div className="text-sm font-semibold text-white">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4">
        <div className="flex items-center gap-2 text-emerald-300">
          <Save className="h-4 w-4" />
          <span className="text-sm font-semibold">Saved drafts</span>
        </div>
        <div className="mt-2 text-sm font-semibold text-white">{draftCount} stored</div>
        <div className="mt-3 space-y-2">
          {savedDrafts.length ? savedDrafts.map(draft => (
            <div key={draft.id} className="rounded-xl border border-white/5 bg-[#132019] p-3">
              <div className="text-sm font-medium text-slate-100">{draft.title}</div>
              <div className="mt-1 text-xs text-slate-500">{new Date(draft.createdAt).toLocaleString()}</div>
              {onRestoreDraft && (
                <button
                  onClick={() => onRestoreDraft(draft)}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Restore draft
                </button>
              )}
            </div>
          )) : (
            <div className="text-sm text-slate-400">No saved drafts yet. Save one before review.</div>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/5 bg-[#0f1a13] p-4 text-sm text-slate-300">
        <div className="flex items-center gap-2 text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          <span className="font-semibold">Review step</span>
        </div>
        <p className="mt-2 leading-6">{note}</p>
      </div>

      <div className="mt-4 grid gap-2">
        <button onClick={onSaveDraft} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
          Save draft
        </button>
        <button onClick={onReview} className={`rounded-2xl px-4 py-3 text-sm font-semibold ${tone === 'emerald' ? 'bg-emerald-500 text-[#071009]' : 'bg-amber-500 text-[#071009]'}`}>
          {reviewLabel}
        </button>
      </div>
    </aside>
  );
}
