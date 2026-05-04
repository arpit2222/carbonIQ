import ipccFactors from '../data/ipccFactors.json';

export interface CarbonCalculationResult {
  landType: string;
  landTypeLabel: string;
  areaHectares: number;
  years: number;
  region: string;
  biomassGrowthFactor: number;
  carbonFraction: number;
  annualCredits: number;
  totalCredits: number;
  estimatedValueUSD: number;
  formulaBreakdown: string;
  ipccSource: string;
  confidenceLevel: 'High' | 'Medium' | 'Low';
}

const CURRENT_PRICE_PER_TONNE = 12.5;
const CO2_TO_C_RATIO = 44 / 12;

export function calculateCarbonCredits(
  landType: string,
  areaHectares: number,
  years: number,
  region: string
): CarbonCalculationResult {
  const factors = (ipccFactors as Record<string, any>)[landType];
  if (!factors) throw new Error('Unknown land type');

  const { biomassGrowthFactor, carbonFraction, label, source } = factors;
  const annualCredits = Number((areaHectares * biomassGrowthFactor * carbonFraction * CO2_TO_C_RATIO).toFixed(2));
  const totalCredits = Number((annualCredits * years).toFixed(2));
  const estimatedValueUSD = Number((totalCredits * CURRENT_PRICE_PER_TONNE).toFixed(2));
  const formulaBreakdown = `${areaHectares} ha × ${biomassGrowthFactor} (BGF) × ${carbonFraction} (CF) × 3.67 (CO₂/C) = ${annualCredits} tCO₂/year`;

  return {
    landType,
    landTypeLabel: label,
    areaHectares,
    years,
    region,
    biomassGrowthFactor,
    carbonFraction,
    annualCredits,
    totalCredits,
    estimatedValueUSD,
    formulaBreakdown,
    ipccSource: source,
    confidenceLevel: areaHectares > 5 ? 'High' : areaHectares > 1 ? 'Medium' : 'Low'
  };
}

export function getLandTypes(): Array<{ value: string; label: string }> {
  return Object.entries(ipccFactors as Record<string, any>).map(([value, val]) => ({
    value,
    label: val.label
  }));
}
