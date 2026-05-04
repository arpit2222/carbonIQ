import type { CarbonCalculationResult } from '../utils/ipccFormula';
import { addResearchScore } from '../utils/contextEngine';
import { generateRetirementCertificate } from '../utils/certificateGenerator';

export function CarbonCertificate({
  calculation,
  walletAddress,
}: {
  calculation: CarbonCalculationResult;
  walletAddress: string;
}) {
  const certId = `CIQR-${Math.abs(calculation.totalCredits * 1000).toString(36).toUpperCase().slice(0, 8)}`;

  return (
    <div className="rounded-3xl border border-emerald-500/20 bg-[#132019] shadow-xl shadow-black/20">
      <div className="rounded-t-3xl bg-emerald-600 px-5 py-4 text-center">
        <div className="text-xs uppercase tracking-[0.25em] text-emerald-50/90">Certificate Preview</div>
        <div className="mt-1 text-2xl font-semibold text-white">CARBON OFFSET CERTIFICATE</div>
      </div>
      <div className="grid gap-3 p-5 text-sm text-slate-200 md:grid-cols-2">
        <div>
          <div className="text-slate-500">Certificate ID</div>
          <div className="font-medium">{certId}</div>
        </div>
        <div>
          <div className="text-slate-500">Region</div>
          <div className="font-medium">{calculation.region}</div>
        </div>
        <div>
          <div className="text-slate-500">Land Type</div>
          <div className="font-medium">{calculation.landTypeLabel}</div>
        </div>
        <div>
          <div className="text-slate-500">Project Duration</div>
          <div className="font-medium">{calculation.years} years</div>
        </div>
        <div>
          <div className="text-slate-500">Annual Credits</div>
          <div className="font-medium">{calculation.annualCredits} tCO2e/year</div>
        </div>
        <div>
          <div className="text-slate-500">Total Credits</div>
          <div className="font-medium">{calculation.totalCredits} tCO2e</div>
        </div>
        <div className="md:col-span-2 rounded-2xl bg-white/5 p-4">
          <div className="text-slate-500">Formula</div>
          <div className="font-medium">{calculation.formulaBreakdown}</div>
          <div className="mt-1 text-xs text-slate-400">{calculation.ipccSource}</div>
        </div>
      </div>
      <div className="px-5 pb-5">
        <button
          onClick={() => {
            generateRetirementCertificate(calculation, walletAddress);
            addResearchScore(walletAddress, 5);
          }}
          className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071009]"
        >
          ⬇ Download PDF Certificate
        </button>
      </div>
    </div>
  );
}
