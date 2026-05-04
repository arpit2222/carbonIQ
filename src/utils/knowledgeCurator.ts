import { callAzureAI } from './azureAI';
import { buildKnowledgeScoringPrompt } from './promptBuilder';
import { addResearchScore, addToKnowledgeBase, getContext, updateContext } from './contextEngine';

export interface CurationResult {
  approved: boolean;
  score: number;
  category: string;
  summary: string;
  reason: string;
}

export async function curateContribution(contribution: string, walletAddress: string): Promise<CurationResult> {
  const scoringPrompt = buildKnowledgeScoringPrompt(contribution);
  const rawResponse = await callAzureAI(scoringPrompt, 'Evaluate this contribution now.', 300);

  try {
    const result: CurationResult = JSON.parse(rawResponse);
    if (result.approved) {
      const ctx = getContext(walletAddress);
      const entry = {
        id: Date.now(),
        category: result.category,
        region: 'global',
        summary: result.summary,
        detail: contribution,
        source: 'Community contribution',
        score: result.score,
        contributorAnon: `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`,
        timestamp: new Date().toISOString(),
      };
      addToKnowledgeBase(entry);
      addResearchScore(walletAddress, 15);
      updateContext(walletAddress, { contributionsApproved: ctx.contributionsApproved + 1 });
    }
    return result;
  } catch {
    return {
      approved: false,
      score: 0,
      category: 'unknown',
      summary: '',
      reason: 'Could not parse AI response',
    };
  }
}
