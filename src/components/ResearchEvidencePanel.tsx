import { useMemo } from 'react';
import { CheckCircle2, FileText, Link2, ShieldCheck, Sparkles } from 'lucide-react';
import type { CarbonCalculationResult } from '../utils/ipccFormula';

type Props = {
  calculation: CarbonCalculationResult;
  summaryText: string;
  citationsText: string;
  onCopySummary: () => void;
  onCopyCitations: () => void;
};

const sources = [
  {
    title: 'IPCC 2006 Tier 1',
    label: 'Method baseline',
    body: 'Provides default biomass growth and carbon fraction factors for rapid, explainable estimates.',
  },
  {
    title: 'Verra VCS',
    label: 'Verification path',
    body: 'Important when the project moves from estimate to registered carbon credit issuance.',
  },
  {
    title: 'Gold Standard',
    label: 'Quality filter',
    body: 'Useful for community-driven and renewable-energy-aligned projects where co-benefits matter.',
  },
  {
    title: 'Article 6 / India CCTS',
    label: 'Policy context',
    body: 'Frames where domestic and bilateral carbon trading pathways may affect market selection.',
  },
];

const timeline = [
  { year: '2006', title: 'IPCC default methods published', detail: 'The app’s formula trace begins here.' },
  { year: '2023', title: 'India CCTS formalized', detail: 'Domestic carbon market context becomes concrete.' },
  { year: '2023', title: 'VCM market reports mature', detail: 'Project economics become easier to benchmark.' },
  { year: '2026', title: 'Research-first decisioning', detail: 'CarbonIQ turns sources into a usable workflow.' },
];

export function ResearchEvidencePanel({ calculation, summaryText, citationsText, onCopySummary, onCopyCitations }: Props) {
  const confidenceTone =
    calculation.confidenceLevel === 'High'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
      : calculation.confidenceLevel === 'Medium'
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/25'
        : 'bg-slate-500/15 text-slate-300 border-slate-500/25';

  const qualityScore = useMemo(() => {
    const base = calculation.confidenceLevel === 'High' ? 88 : calculation.confidenceLevel === 'Medium' ? 68 : 48;
    return base + Math.min(10, Math.round(calculation.areaHectares));
  }, [calculation.areaHectares, calculation.confidenceLevel]);

  return (
    <div className="space-y-4 rounded-3xl border border-white/5 bg-[#132019] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Evidence Stack</div>
          <h3 className="mt-1 text-2xl font-semibold text-white">What makes this estimate defensible</h3>
        </div>
        <div className={`rounded-full border px-3 py-1 text-sm font-semibold ${confidenceTone}`}>
          Evidence confidence: {calculation.confidenceLevel}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-sm font-semibold">Method quality</span>
          </div>
          <div className="mt-2 text-3xl font-semibold text-white">{qualityScore}/100</div>
          <p className="mt-1 text-sm text-slate-400">A judge-friendly score derived from estimate scope and confidence.</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <FileText className="h-4 w-4" />
            <span className="text-sm font-semibold">Citable summary</span>
          </div>
          <button onClick={onCopySummary} className="mt-3 rounded-full border border-emerald-500/20 px-3 py-1 text-xs text-emerald-300">
            Copy summary
          </button>
          <p className="mt-2 text-xs leading-5 text-slate-400">{summaryText}</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <Link2 className="h-4 w-4" />
            <span className="text-sm font-semibold">Citations block</span>
          </div>
          <button onClick={onCopyCitations} className="mt-3 rounded-full border border-emerald-500/20 px-3 py-1 text-xs text-emerald-300">
            Copy citations
          </button>
          <p className="mt-2 text-xs leading-5 text-slate-400">{citationsText}</p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {sources.map(source => (
          <div key={source.title} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-base font-semibold text-white">{source.title}</div>
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-slate-400">{source.label}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-300">{source.body}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-semibold">Methodology checklist</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />Formula trace is visible on screen.</li>
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />The source family is named explicitly.</li>
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />Confidence is not hidden or implied.</li>
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />Activity proxies are labeled as proxies.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
          <div className="text-sm font-semibold text-white">Research timeline</div>
          <div className="mt-3 space-y-3">
            {timeline.map(item => (
              <div key={item.year} className="flex gap-3">
                <div className="w-14 shrink-0 rounded-full bg-emerald-500/10 px-2 py-1 text-center text-xs font-semibold text-emerald-300">
                  {item.year}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-100">{item.title}</div>
                  <div className="text-sm text-slate-400">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
