import { getContext, getKnowledgeBase } from './contextEngine';

export function buildSmartPrompt(walletAddress: string): string {
  const ctx = getContext(walletAddress);
  const kb = getKnowledgeBase();
  const relevantKB = kb.slice(-10);

  return `You are CarbonIQ, an expert carbon credit advisor with deep knowledge of IPCC methodologies, Verra VCS, Gold Standard, and Indian carbon policy.

USER PROFILE:
- Intent: ${ctx.intent || 'exploring'}
- Land Type: ${ctx.landType || 'not specified'}
- Land Area: ${ctx.landArea ? ctx.landArea + ' hectares' : 'not specified'}
- Region: ${ctx.region || 'not specified'}
- Calculated Credits: ${ctx.calculatedCredits ? ctx.calculatedCredits + ' tCO2/year' : 'not calculated yet'}
- Estimated Portfolio Value: ${ctx.estimatedValue ? '$' + ctx.estimatedValue + ' USD' : 'not calculated'}
- Carbon Footprint (if buyer): ${ctx.footprintTonnes ? ctx.footprintTonnes + ' tonnes/year' : 'not specified'}
- Marketplaces reviewed: ${ctx.viewedMarketplaces.join(', ') || 'none yet'}
- Research Score: ${ctx.researchScore} points

COMMUNITY KNOWLEDGE BASE (verified real-world insights):
${relevantKB.map((e: any) => `- [${e.category?.toUpperCase()}][${e.region}] ${e.summary}`).join('\n')}

CORE METHODOLOGY: Use IPCC 2006 Tier 1 Guidelines, Verra VCS v4.5, and India CCTS 2023 standards.

Be specific, cite numbers, reference actual policies when relevant to this user's region and intent. Keep responses under 200 words unless the user asks for detail. Always be practical and actionable.`;
}

export function buildKnowledgeScoringPrompt(contribution: string): string {
  return `You are a carbon credit knowledge curator and fact-checker. Evaluate this user-submitted piece of information:

"${contribution}"

Score it on these 4 dimensions (0-10 each):
1. Factual Plausibility
2. Specificity
3. Domain Relevance
4. Novelty

Respond with ONLY valid JSON (no markdown, no explanation):
{
  "score": <number 0-10, average of 4 dimensions>,
  "category": "<one of: policy|market|technical|regional|personal>",
  "region": "<country or 'global'>",
  "summary": "<one crisp sentence summarizing the key fact>",
  "approved": <true if score >= 7, false otherwise>,
  "reason": "<one sentence explaining the score>"
}`;
}
