export type UserType = 'farmer' | 'business' | 'researcher' | 'individual';

export type ActivityInputs = {
  monthlyElectricityKwh?: number;
  fleetKmPerMonth?: number;
  employees?: number;
  industryType?: string;
  dietType?: 'vegan' | 'vegetarian' | 'mixed' | 'meat-heavy';
  flightsPerYear?: number;
  topic?: string;
};

export type ActivityEstimate = {
  annualEmissionsTonnes: number;
  assumptions: string[];
  confidence: 'High' | 'Medium' | 'Low';
};

export function estimateActivityFootprint(userType: UserType, input: ActivityInputs): ActivityEstimate {
  const assumptions: string[] = [];
  let annualEmissionsTonnes = 0;

  if (userType === 'business') {
    const electricity = (input.monthlyElectricityKwh || 0) * 12 * 0.000708;
    const fleet = (input.fleetKmPerMonth || 0) * 12 * 0.00018;
    const employeeFactor = (input.employees || 0) * 0.35;
    annualEmissionsTonnes = electricity + fleet + employeeFactor;
    assumptions.push('Electricity uses a grid-average proxy factor');
    assumptions.push('Fleet emissions use a conservative km-based proxy');
    assumptions.push('Employee factor approximates shared overhead emissions');
  } else if (userType === 'individual') {
    const electricity = (input.monthlyElectricityKwh || 0) * 12 * 0.000708;
    const diet = { vegan: 0.8, vegetarian: 1.4, mixed: 2.2, 'meat-heavy': 3.6 }[input.dietType || 'mixed'];
    const flights = (input.flightsPerYear || 0) * 0.25;
    annualEmissionsTonnes = electricity + diet + flights;
    assumptions.push('Electricity uses a grid-average proxy factor');
    assumptions.push('Diet model is a simplified annual lifestyle proxy');
    assumptions.push('Flights use a coarse per-flight estimate');
  } else if (userType === 'researcher') {
    annualEmissionsTonnes = 0;
    assumptions.push('Researcher mode is informational and does not calculate emissions');
  } else {
    annualEmissionsTonnes = 0;
  }

  const confidence = annualEmissionsTonnes > 10 ? 'High' : annualEmissionsTonnes > 3 ? 'Medium' : 'Low';
  return { annualEmissionsTonnes: Number(annualEmissionsTonnes.toFixed(2)), assumptions, confidence };
}
