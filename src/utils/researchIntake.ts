const regionHints = [
  'India',
  'Global',
  'Kenya',
  'Brazil',
  'Indonesia',
  'China',
  'United States',
  'EU',
  'Europe',
  'Africa',
  'Asia',
];

const sourceHints = [
  { key: 'ipcc', label: 'IPCC' },
  { key: 'verra', label: 'Verra VCS' },
  { key: 'gold standard', label: 'Gold Standard' },
  { key: 'article 6', label: 'Article 6' },
  { key: 'ccts', label: 'India CCTS' },
  { key: 'nabard', label: 'NABARD' },
  { key: 'mckinsey', label: 'McKinsey' },
  { key: 'ecosystem marketplace', label: 'Ecosystem Marketplace' },
];

const keywordHints = [
  'carbon credit',
  'offset',
  'methodology',
  'verification',
  'policy',
  'market',
  'sequestration',
  'forest',
  'mangrove',
  'renewable',
  'community',
  'scope 3',
];

export type ResearchIntakeResult = {
  objective: string;
  region: string;
  keywords: string[];
  sources: string[];
  summary: string;
  confidence: 'High' | 'Medium' | 'Low';
  qualityScore: number;
};

export function parseResearchIntake(input: string): ResearchIntakeResult {
  const text = input.trim();
  const lower = text.toLowerCase();
  const keywords = keywordHints.filter(k => lower.includes(k));
  const sources = sourceHints.filter(s => lower.includes(s.key)).map(s => s.label);
  const region = regionHints.find(r => lower.includes(r.toLowerCase())) || 'Global';
  const objective =
    lower.includes('policy')
      ? 'Policy analysis'
      : lower.includes('market')
        ? 'Market comparison'
        : lower.includes('method')
          ? 'Methodology review'
          : lower.includes('dataset') || lower.includes('data')
            ? 'Data synthesis'
            : 'Research exploration';

  const summary = text.length > 0 ? text.slice(0, 180) : 'No research brief provided.';
  const qualityScore = Math.min(
    10,
    2 + Math.floor(text.length / 40) + Math.min(3, keywords.length) + Math.min(3, sources.length)
  );
  const confidence = qualityScore >= 8 ? 'High' : qualityScore >= 5 ? 'Medium' : 'Low';

  return {
    objective,
    region,
    keywords,
    sources,
    summary,
    confidence,
    qualityScore,
  };
}
