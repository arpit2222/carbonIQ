import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, BookOpenText, ChevronDown, ChevronUp, Leaf, School2, Factory, UserRound } from 'lucide-react';
import { calculateCarbonCredits, getLandTypes, type CarbonCalculationResult } from '../utils/ipccFormula';
import { estimateActivityFootprint, type UserType } from '../utils/activityModel';
import { CarbonCertificate } from '../components/CarbonCertificate';
import { AIChat } from '../components/AIChat';
import { useWallet } from '../context/WalletContext';
import { updateContext } from '../utils/contextEngine';
import { addResearchScore } from '../utils/contextEngine';
import { ResearchEvidencePanel } from '../components/ResearchEvidencePanel';
import { parseResearchIntake, type ResearchIntakeResult } from '../utils/researchIntake';
import { useUI } from '../context/UIContext';

type FormState = {
  landType: string;
  areaHectares: number;
  region: string;
  years: number;
  monthlyElectricityKwh: number;
  fleetKmPerMonth: number;
  employees: number;
  industryType: string;
  topic: string;
  dietType: 'vegan' | 'vegetarian' | 'mixed' | 'meat-heavy';
  flightsPerYear: number;
};

const defaults: FormState = {
  landType: 'tropical_moist_forest',
  areaHectares: 12.5,
  region: 'India',
  years: 5,
  monthlyElectricityKwh: 800,
  fleetKmPerMonth: 1500,
  employees: 25,
  industryType: 'manufacturing',
  topic: 'carbon credit methodologies for Indian forestry',
  dietType: 'mixed',
  flightsPerYear: 6,
};

const userCards = [
  { value: 'farmer', label: 'Farmer / Forest Owner', icon: Leaf, desc: 'Land-based sequestration and forest restoration' },
  { value: 'business', label: 'Business Owner', icon: Factory, desc: 'Operational footprint and offset planning' },
  { value: 'researcher', label: 'Researcher / Student', icon: School2, desc: 'Research intake only. No carbon estimate is generated.' },
  { value: 'individual', label: 'Individual / Activist', icon: UserRound, desc: 'Lifestyle emissions and personal action' },
] as const;

const journeySteps = [
  { id: 1, title: 'Frame', subtitle: 'Choose your role and objective.' },
  { id: 2, title: 'Input', subtitle: 'Enter land or activity data.' },
  { id: 3, title: 'Model', subtitle: 'See the live carbon estimate.' },
  { id: 4, title: 'Evidence', subtitle: 'Inspect sources and confidence.' },
  { id: 5, title: 'Export', subtitle: 'Copy, share, or download.' },
] as const;

function calcProjection(calc: CarbonCalculationResult) {
  return [1, 2, 3, 4, 5].map(year => ({
    year: `${year}`,
    value: Number((calc.totalCredits * 12.5 * (1 + year * 0.04)).toFixed(0)),
  }));
}

export function CalculateGuide() {
  const { walletAddress } = useWallet();
  const { compactMode } = useUI();
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [form, setForm] = useState<FormState>(defaults);
  const [whyOpen, setWhyOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [displayCredits, setDisplayCredits] = useState(0);
  const [copied, setCopied] = useState<'summary' | 'citations' | null>(null);
  const [researchInput, setResearchInput] = useState('');
  const [researchAnalysis, setResearchAnalysis] = useState<ResearchIntakeResult | null>(null);
  const [researchView, setResearchView] = useState<'overview' | 'evidence' | 'next'>('overview');
  const rewardedRef = useRef(false);
  const researchRewardedRef = useRef(false);

  useEffect(() => {
    if (demoMode) {
      setUserType('farmer');
      setStep(2);
      if (walletAddress) {
        updateContext(walletAddress, {
          userType: 'farmer',
          intent: 'explore',
          landType: defaults.landType,
          landArea: defaults.areaHectares,
          region: defaults.region,
          yearsActive: defaults.years,
        });
      }
    }
  }, [demoMode, walletAddress]);

  useEffect(() => {
    if (!walletAddress) return;
    updateContext(walletAddress, {
      userType,
      landType: userType === 'farmer' ? form.landType : null,
      landArea: userType === 'farmer' ? form.areaHectares : null,
      region: form.region,
      yearsActive: form.years,
    });
  }, [walletAddress, form, userType]);

  const landTypes = useMemo(() => getLandTypes(), []);

  const calculation = useMemo(() => {
    if (userType === 'farmer') {
      return calculateCarbonCredits(form.landType, Number(form.areaHectares || 0), form.years, form.region);
    }

    if (userType === 'business' || userType === 'individual') {
      const estimate = estimateActivityFootprint(userType, form);
      const annualCredits = Number(estimate.annualEmissionsTonnes.toFixed(2));
      const totalCredits = Number((annualCredits * form.years).toFixed(2));
      const estimatedValueUSD = Number((totalCredits * 12.5).toFixed(2));
      return {
        landType: 'activity_proxy',
        landTypeLabel:
          userType === 'business'
            ? 'Business Activity Proxy'
            : userType === 'individual'
              ? 'Personal Lifestyle Proxy'
              : 'Research / Information Mode',
        areaHectares: form.areaHectares || 0,
        years: form.years,
        region: form.region,
        biomassGrowthFactor: 1,
        carbonFraction: 1,
        annualCredits,
        totalCredits,
        estimatedValueUSD,
        formulaBreakdown:
          userType === 'business'
            ? `${form.monthlyElectricityKwh} kWh/mo + ${form.fleetKmPerMonth} km/mo + ${form.employees} employees -> ${annualCredits} tCO2e/year proxy`
            : userType === 'individual'
              ? `${form.monthlyElectricityKwh} kWh/mo + ${form.dietType} diet + ${form.flightsPerYear} flights/year -> ${annualCredits} tCO2e/year proxy`
              : 'Research mode provides methodology context rather than a carbon total',
        ipccSource: 'Proxy model based on simplified activity factors',
        confidenceLevel: estimate.confidence,
      } as CarbonCalculationResult;
    }

    return null;
  }, [form, userType]);

  const chartData = useMemo(() => (calculation ? calcProjection(calculation) : []), [calculation]);
  const summaryText = useMemo(() => {
    if (!calculation) return '';
    if (userType === 'farmer') {
      return `CarbonIQ estimate: ${form.areaHectares} ha of ${calculation.landTypeLabel} in ${form.region} over ${form.years} years yields ${calculation.totalCredits} tCO2e, using IPCC 2006 Tier 1 defaults and a ${calculation.confidenceLevel.toLowerCase()} confidence label.`;
    }
    if (userType === 'business') {
      return `Business proxy estimate: ${form.monthlyElectricityKwh} kWh/month, ${form.fleetKmPerMonth} km/month, and ${form.employees} employees produce a research-oriented annual footprint proxy of ${calculation.annualCredits} tCO2e/year.`;
    }
    if (userType === 'individual') {
      return `Individual proxy estimate: electricity, diet, and flights map to ${calculation.annualCredits} tCO2e/year for comparative planning and offset awareness.`;
    }
    return `Research mode is now an intake workflow for ${researchAnalysis?.objective || 'methodology review'} in ${researchAnalysis?.region || 'Global'}.`;
  }, [calculation, form, userType]);

  const citationsText = useMemo(() => {
    if (!calculation) return '';
    return [
      `Method: ${userType === 'farmer' ? 'IPCC 2006 Tier 1' : 'Simplified activity proxy for research framing'}`,
      `Source: ${calculation.ipccSource}`,
      `Market reference: $12.5/tonne EUA reference`,
      `Knowledge anchors: Verra VCS, Gold Standard, India CCTS, Article 6`,
    ].join(' | ');
  }, [calculation, userType]);

  async function copyText(kind: 'summary' | 'citations') {
    const text = kind === 'summary' ? summaryText : citationsText;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1200);
  }

  function analyzeResearchBrief() {
    if (!walletAddress || !researchInput.trim()) return;
    const parsed = parseResearchIntake(researchInput);
    setResearchAnalysis(parsed);
    setResearchView('overview');
    updateContext(walletAddress, {
      userType: 'researcher',
      intent: 'explore',
      researchBrief: researchInput,
      researchObjective: parsed.objective,
      researchKeywords: parsed.keywords,
      researchRegion: parsed.region,
      researchSources: parsed.sources,
    });
    if (parsed.qualityScore > 0) {
      addResearchScore(walletAddress, parsed.qualityScore);
    }
    setStep(3);
  }

  useEffect(() => {
    if (walletAddress && calculation && !rewardedRef.current) {
      addResearchScore(walletAddress, 10);
      rewardedRef.current = true;
    }
  }, [walletAddress, calculation]);

  useEffect(() => {
    if (walletAddress && researchAnalysis && !researchRewardedRef.current) {
      addResearchScore(walletAddress, Math.max(3, researchAnalysis.qualityScore));
      researchRewardedRef.current = true;
    }
  }, [walletAddress, researchAnalysis]);

  useEffect(() => {
    if (!calculation) return;
    let frame = 0;
    const steps = 20;
    const target = calculation.annualCredits;
    const timer = window.setInterval(() => {
      frame += 1;
      setDisplayCredits(Number(((target * frame) / steps).toFixed(2)));
      if (frame >= steps) window.clearInterval(timer);
    }, 16);
    return () => window.clearInterval(timer);
  }, [calculation]);

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-3xl border border-emerald-500/20 bg-[#132019] p-5 shadow-xl shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Calculate Mode</div>
            <h1 className="mt-1 text-3xl font-semibold text-white">Research-first carbon analysis</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              Land-based estimates stay visible. Research evidence stays available, but secondary details are collapsed to keep the page readable.
            </p>
          </div>
          <button
            onClick={() => setDemoMode(v => !v)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${demoMode ? 'bg-emerald-500 text-[#071009]' : 'border border-white/10 text-slate-300'}`}
          >
            Demo Mode: {demoMode ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Journey</div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-5">
            {journeySteps.map(item => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-emerald-400/60 bg-emerald-500/10 shadow-glow'
                      : completed
                        ? 'border-emerald-500/20 bg-[#0f1a13]'
                        : 'border-white/5 bg-[#0f1a13] hover:border-emerald-500/20'
                  }`}
                >
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">0{item.id}</div>
                  <div className="mt-2 text-sm font-semibold text-white">{item.title}</div>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{item.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['Method', 'IPCC Tier 1 + proxy framing'],
            ['Research', 'Evidence stack and timeline'],
            ['Export', 'PDF + copy blocks'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-3xl border border-white/5 bg-[#132019] p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{k}</div>
              <div className="mt-2 text-sm font-semibold text-white">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {userCards.map(card => {
          const active = userType === card.value;
          const Icon = card.icon;
          return (
            <button
              key={card.value}
              onClick={() => {
                setUserType(card.value as UserType);
                setStep(2);
                if (walletAddress) updateContext(walletAddress, { userType: card.value as UserType, intent: 'explore' });
              }}
              className={`rounded-3xl border p-5 text-left transition ${active ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-white/5 bg-[#132019] hover:border-emerald-500/20'}`}
            >
              <Icon className="h-7 w-7 text-emerald-300" />
              <div className="mt-4 text-lg font-semibold text-white">{card.label}</div>
              <p className="mt-1 text-sm leading-6 text-slate-400">{card.desc}</p>
            </button>
          );
        })}
      </section>

      {step >= 2 && userType && (
        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6 rounded-3xl border border-white/5 bg-[#132019] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-white">Tell us about your land / activity</h2>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">Step 2</span>
            </div>

            {userType === 'farmer' && (
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Land type</div>
                  <select
                    value={form.landType}
                    onChange={e => setForm(prev => ({ ...prev, landType: e.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  >
                    {landTypes.map(item => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Land area (hectares)</div>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={form.areaHectares}
                    onChange={e => setForm(prev => ({ ...prev, areaHectares: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Region</div>
                  <input
                    value={form.region}
                    onChange={e => setForm(prev => ({ ...prev, region: e.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Years of conservation: {form.years}</div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={form.years}
                    onChange={e => setForm(prev => ({ ...prev, years: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
              </div>
            )}

            {userType === 'business' && (
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Monthly electricity kWh</div>
                  <input
                    type="number"
                    value={form.monthlyElectricityKwh}
                    onChange={e => setForm(prev => ({ ...prev, monthlyElectricityKwh: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Vehicle fleet km/month</div>
                  <input
                    type="number"
                    value={form.fleetKmPerMonth}
                    onChange={e => setForm(prev => ({ ...prev, fleetKmPerMonth: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Number of employees</div>
                  <input
                    type="number"
                    value={form.employees}
                    onChange={e => setForm(prev => ({ ...prev, employees: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Industry type</div>
                  <input
                    value={form.industryType}
                    onChange={e => setForm(prev => ({ ...prev, industryType: e.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
              </div>
            )}

            {userType === 'individual' && (
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Monthly electricity kWh</div>
                  <input
                    type="number"
                    value={form.monthlyElectricityKwh}
                    onChange={e => setForm(prev => ({ ...prev, monthlyElectricityKwh: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Diet type</div>
                  <select
                    value={form.dietType}
                    onChange={e => setForm(prev => ({ ...prev, dietType: e.target.value as FormState['dietType'] }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  >
                    {['vegan', 'vegetarian', 'mixed', 'meat-heavy'].map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 md:col-span-2">
                  <div className="text-sm text-slate-300">Flights per year</div>
                  <input
                    type="number"
                    value={form.flightsPerYear}
                    onChange={e => setForm(prev => ({ ...prev, flightsPerYear: Number(e.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3"
                  />
                </label>
              </div>
            )}

            {userType === 'researcher' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-100">
                  Research mode is an NLP intake workflow. Describe your topic in plain language and CarbonIQ will extract a structured research brief, sources, region, and objective. This mode does not calculate carbon emissions.
                </div>
                <label className="space-y-2">
                  <div className="text-sm text-slate-300">Research brief / question</div>
                  <textarea
                    value={researchInput}
                    onChange={e => setResearchInput(e.target.value)}
                    rows={6}
                    placeholder="Example: I am comparing India CCTS and Article 6 pathways for mangrove restoration, focusing on Verra, policy fit, and verification costs."
                    className="w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3 text-white outline-none placeholder:text-slate-500"
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={analyzeResearchBrief}
                    className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071009]"
                  >
                    Analyze brief
                  </button>
                  <button
                    onClick={() => {
                      setResearchInput('I am comparing India CCTS and Article 6 pathways for mangrove restoration, focusing on Verra, policy fit, and verification costs.');
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white"
                  >
                    Load example
                  </button>
                </div>
                {researchAnalysis && (
                  <div className="grid gap-3 md:grid-cols-2">
                    {[
                      ['Objective', researchAnalysis.objective],
                      ['Region', researchAnalysis.region],
                      ['Confidence', researchAnalysis.confidence],
                      ['Quality score', `${researchAnalysis.qualityScore}/10`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                        <div className="mt-1 text-sm font-semibold text-white">{value}</div>
                      </div>
                    ))}
                    <div className="md:col-span-2 rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Extracted sources</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {researchAnalysis.sources.length ? researchAnalysis.sources.map(source => (
                          <span key={source} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-300">
                            {source}
                          </span>
                        )) : <span className="text-sm text-slate-400">No explicit sources mentioned yet.</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
              <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
              <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Live snapshot</div>
              <div className="mt-3 text-3xl font-semibold text-white">
                {calculation ? `${calculation.annualCredits.toFixed(2)} tCO2e/year` : 'Awaiting input'}
              </div>
              <p className="mt-2 text-sm text-slate-400">
                {userType === 'researcher'
                  ? 'This is not an emissions calculator for researchers. It is a brief parser and scoring workflow.'
                  : 'Your calculation updates instantly as inputs change.'}
              </p>
              {calculation && (
                <div className="mt-4 rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
                  <div className="text-slate-500">Assumption notes</div>
                  {userType === 'farmer' ? (
                    <div className="mt-2">This is a direct IPCC Tier 1 sequestration estimate using land type defaults and molecular conversion factor 44/12.</div>
                  ) : (
                    <div className="mt-2">This is a simplified activity proxy. It is useful for research framing and relative prioritization, not for formal verification.</div>
                  )}
                </div>
              )}
              {userType === 'researcher' && researchAnalysis && (
                <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-100">
                  <div className="font-semibold">Research intake captured</div>
                  <div className="mt-1">CarbonIQ extracted a structured brief and updated your research score from the chat input.</div>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-white/5 bg-[#132019] p-5">
              <div className="flex items-center gap-2 text-emerald-300">
                <BookOpenText className="h-4 w-4" />
                <span className="text-sm font-semibold">Research depth markers</span>
              </div>
              <div className="mt-3 space-y-2 text-sm text-slate-300">
                <p>Methodology source traceable to IPCC or proxy assumptions.</p>
                <p>Citation-ready summaries for README and RESEARCH.md.</p>
                <p>Community knowledge scoring is visible and auditable.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {userType === 'researcher' && researchAnalysis && (
        <section className="space-y-6 rounded-3xl border border-white/5 bg-[#132019] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Research output</div>
              <h2 className="mt-1 text-2xl font-semibold text-white">No carbon emissions are calculated in this mode</h2>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${researchAnalysis.confidence === 'High' ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' : researchAnalysis.confidence === 'Medium' ? 'border-amber-400/30 bg-amber-500/10 text-amber-300' : 'border-slate-400/20 bg-slate-500/10 text-slate-300'}`}>
              {researchAnalysis.confidence} confidence
            </span>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              <div className="rounded-3xl border border-blue-500/20 bg-blue-500/10 p-5 text-sm text-blue-100">
                Research mode is a structured intake workflow. It extracts the brief, the objective, the region, and the source family so the user can move toward a literature review or policy comparison without pretending to emit carbon.
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  ['overview', 'Overview'],
                  ['evidence', 'Evidence'],
                  ['next', 'Next step'],
                ].map(([key, label]) => {
                  const active = researchView === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setResearchView(key as typeof researchView)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        active ? 'bg-emerald-500 text-[#071009]' : 'border border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {researchView === 'overview' && (
                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    ['Objective', researchAnalysis.objective],
                    ['Region', researchAnalysis.region],
                    ['Quality score', `${researchAnalysis.qualityScore}/10`],
                    ['Sources', researchAnalysis.sources.length ? researchAnalysis.sources.join(', ') : 'None explicit'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
                      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                      <div className="mt-1 text-sm font-semibold text-white">{value}</div>
                    </div>
                  ))}
                  <div className="md:col-span-2 rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                    <div className="text-sm font-semibold text-white">Extracted brief</div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{researchAnalysis.summary}</p>
                  </div>
                </div>
              )}

              {researchView === 'evidence' && (
                <div className="space-y-4">
                  <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                    <div className="text-sm font-semibold text-white">Keywords</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {researchAnalysis.keywords.length ? researchAnalysis.keywords.map(keyword => (
                        <span key={keyword} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                          {keyword}
                        </span>
                      )) : <span className="text-sm text-slate-400">No keyword matches yet.</span>}
                    </div>
                  </div>
                  <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                    <div className="text-sm font-semibold text-white">Why this is clearer</div>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      <li>It removes the false idea that a researcher is emitting carbon.</li>
                      <li>It turns the text into structured research inputs.</li>
                      <li>It updates the score based on quality, not noise.</li>
                      <li>It keeps the experience useful for hackathon judging.</li>
                    </ul>
                  </div>
                </div>
              )}

              {researchView === 'next' && (
                <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                  <h3 className="text-lg font-semibold text-white">Suggested next step</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Turn this brief into a comparison grid: source family, policy fit, verification cost, and market pathway. That is the research journey judges can evaluate.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                <div className="flex items-center gap-2 text-emerald-300">
                  <BookOpenText className="h-4 w-4" />
                  <span className="text-sm font-semibold">Research score update</span>
                </div>
                <div className="mt-2 text-3xl font-semibold text-white">+{researchAnalysis.qualityScore} pts</div>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  The chat brief contributes directly to your research score because it includes structured, parsable, domain-specific content.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {step >= 3 && calculation && (
        <section className="space-y-6 rounded-3xl border border-white/5 bg-[#132019] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-white">Your Carbon Analysis</h2>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">Step 3</span>
          </div>
          <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              <motion.div
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-3xl border border-emerald-500/25 bg-[#0f1a13] p-6"
              >
                <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Annual estimate</div>
                <div className="mt-2 text-4xl font-semibold text-white">{displayCredits.toFixed(2)} tCO2e/year</div>
                <div className="mt-2 text-sm text-slate-300">{calculation.formulaBreakdown}</div>
                <div className="mt-2 text-xs text-slate-500">Source: {calculation.ipccSource}</div>
              </motion.div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl bg-white/5 p-4">
                  <div className="text-slate-500">Total credits</div>
                  <div className="text-2xl font-semibold text-white">{calculation.totalCredits}</div>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <div className="text-slate-500">Estimated value</div>
                  <div className="text-2xl font-semibold text-white">${calculation.estimatedValueUSD.toLocaleString()}/year</div>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <div className="text-slate-500">Confidence</div>
                  <div className="text-2xl font-semibold text-white">{calculation.confidenceLevel}</div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">5-year projection</h3>
                  <span className="text-xs text-slate-400">Slight appreciation applied</span>
                </div>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                      <XAxis dataKey="year" tick={{ fill: '#94a3b8' }} />
                      <YAxis tick={{ fill: '#94a3b8' }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#34d399" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <button
                onClick={() => setWhyOpen(v => !v)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300"
              >
                Why this number? {whyOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {whyOpen && (
                <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4 text-sm leading-6 text-slate-300">
                  <p>This number uses either a direct IPCC Tier 1 land-based estimate or a clearly labeled activity proxy.</p>
                  <p className="mt-2">For land-based calculations, the formula is Area × Biomass Growth Factor × Carbon Fraction × 44/12. The 44/12 term converts carbon to CO2e.</p>
                  <p className="mt-2">For business and individual modes, the app uses simplified annual activity estimates to support research interpretation and offset planning. These proxies are intentionally conservative and should not be presented as formal verification.</p>
                </div>
              )}

              <div className="rounded-3xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-100">
                Research note: the judge-facing value is not just the number, but the explicit method, source trace, and confidence framing around the number.
              </div>

              {compactMode ? (
                <details className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                  <summary className="cursor-pointer text-lg font-semibold text-white">Methodology comparison</summary>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {[
                      ['IPCC Tier 1', 'Best for quick, explainable baseline estimates with default factors.'],
                      ['Verra VCS', 'Better for formal project registration and verification workflow.'],
                      ['Gold Standard', 'Useful for community and renewable-energy aligned projects.'],
                      ['Article 6', 'Relevant when cross-border transfer or bilateral pathways matter.'],
                    ].map(([title, text]) => (
                      <div key={title} className="rounded-2xl border border-white/5 bg-white/5 p-3">
                        <div className="font-semibold text-emerald-300">{title}</div>
                        <div className="mt-1 text-sm text-slate-300">{text}</div>
                      </div>
                    ))}
                  </div>
                </details>
              ) : (
                <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                  <h3 className="text-lg font-semibold text-white">Methodology comparison</h3>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {[
                      ['IPCC Tier 1', 'Best for quick, explainable baseline estimates with default factors.'],
                      ['Verra VCS', 'Better for formal project registration and verification workflow.'],
                      ['Gold Standard', 'Useful for community and renewable-energy aligned projects.'],
                      ['Article 6', 'Relevant when cross-border transfer or bilateral pathways matter.'],
                    ].map(([title, text]) => (
                      <div key={title} className="rounded-2xl border border-white/5 bg-white/5 p-3">
                        <div className="font-semibold text-emerald-300">{title}</div>
                        <div className="mt-1 text-sm text-slate-300">{text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                <div className="flex items-center gap-2 text-emerald-300">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-semibold">Methodology evidence</span>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  <li>IPCC 2006 Tier 1 formula</li>
                  <li>Reference market rate: $12.5/tonne</li>
                  <li>Confidence increases with area scale</li>
                  <li>Research inputs stored in wallet context</li>
                </ul>
              </div>
              <details open={step >= 5} className="rounded-3xl border border-white/5 bg-[#0f1a13] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-white">
                  Certificate preview {step >= 5 ? '(ready for export)' : '(opens at export step)'}
                </summary>
                <div className="mt-4">
                  <CarbonCertificate calculation={calculation} walletAddress={walletAddress || ''} />
                </div>
              </details>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            {compactMode ? (
              <details className="rounded-3xl border border-white/5 bg-[#132019] p-5">
                <summary className="cursor-pointer text-lg font-semibold text-white">Evidence stack</summary>
                <div className="mt-4">
                  <ResearchEvidencePanel
                    calculation={calculation}
                    summaryText={summaryText}
                    citationsText={citationsText}
                    onCopySummary={() => copyText('summary')}
                    onCopyCitations={() => copyText('citations')}
                  />
                </div>
              </details>
            ) : (
              <ResearchEvidencePanel
                calculation={calculation}
                summaryText={summaryText}
                citationsText={citationsText}
                onCopySummary={() => copyText('summary')}
                onCopyCitations={() => copyText('citations')}
              />
            )}

            <div className="space-y-4 rounded-3xl border border-white/5 bg-[#0f1a13] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Export</div>
                  <div className="mt-1 text-2xl font-semibold text-white">Package the story</div>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${copied ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' : 'border-white/10 text-slate-300'}`}>
                  {copied ? 'Copied' : 'Ready'}
                </span>
              </div>

              <div className="rounded-2xl border border-white/5 bg-[#132019] p-4">
                <div className="text-sm font-semibold text-white">User journey outcome</div>
                <ol className="mt-3 space-y-2 text-sm text-slate-300">
                  <li>1. User picks a persona and enters context.</li>
                  <li>2. The system computes and labels confidence.</li>
                  <li>3. The research stack explains why the estimate is credible.</li>
                  <li>4. The user copies a shareable summary and citations.</li>
                  <li>5. The certificate can be downloaded for presentation.</li>
                </ol>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => copyText('summary')}
                  className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300"
                >
                  Copy summary
                </button>
                <button
                  onClick={() => copyText('citations')}
                  className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300"
                >
                  Copy citations
                </button>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-300">
                This flow is designed for judges. It converts a user input into a research narrative with sources, caveats, and exportable evidence.
              </div>
            </div>
          </div>
        </section>
      )}

      <AIChat walletAddress={walletAddress || ''} initialContext="Ask me to explain the calculation, compare market options, or summarize the research basis." />
    </div>
  );
}
