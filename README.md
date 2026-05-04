# CarbonIQ

CarbonIQ is a frontend-only carbon credit intelligence platform built for a research-heavy climate hackathon.

It combines:

- IPCC-style carbon estimation
- wallet-linked context
- AI-assisted knowledge curation
- market routing
- certificate export
- and a judge-friendly research narrative

## Why this project exists

Most carbon tools do one of two things:

- they calculate a number with little explanation, or
- they show market data without a defensible method.

CarbonIQ is designed to bridge that gap. It gives users a complete journey from context gathering, to calculation, to evidence review, to exportable output.

## Product Journey

1. Connect a wallet.
2. Choose a role.
3. Enter land or activity data.
4. See the live estimate.
5. Review sources and confidence.
6. Compare market routes.
7. Export a PDF certificate and summary.
8. Contribute knowledge back into the platform.

```mermaid
flowchart LR
  A[Connect wallet] --> B[Choose role]
  B --> C[Enter land or activity data]
  C --> D[Calculate estimate]
  D --> E[Review evidence and confidence]
  E --> F[Compare market routes]
  F --> G[Export certificate and citations]
  G --> H[Contribute knowledge]
```

## Key Features

### Calculate mode

- role-based journey
- land-based and activity-based analysis
- live updating numbers
- confidence labeling
- methodology comparison
- evidence stack
- summary export
- PDF certificate generation

### Buy Credits

- market context
- EUA price chart
- marketplace routing
- buyer-fit explanations
- market research trail

### Sell Credits

- seller-fit routing
- market comparison table
- verification-time context
- project fit guidance

### Contribute

- AI-scored research contributions
- approval threshold
- automatic local knowledge base updates
- research score rewards

### Global research layer

- knowledge feed
- source family traceability
- literature timeline
- citation block
- research score badge

## Research positioning

This app is intentionally research-heavy.

The strongest research signals are:

- explicit formula trace
- source comparison
- confidence labeling
- contribution scoring rubric
- knowledge provenance
- exported citation summary

The product is designed to help judges see that the team understands both the domain and the method.

## Tech stack

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router v6
- Recharts
- RainbowKit / wagmi / viem
- axios
- jsPDF
- lucide-react
- framer-motion
- @tanstack/react-query

## Repository structure

```text
src/
├── components/
├── context/
├── data/
├── modes/
└── utils/
```

## Data sources used in the app

- IPCC 2006 default-style factors
- Carbon market venue metadata
- Seeded research knowledge entries
- EUA price time series

## Environment variables

Create `.env` with:

```bash
VITE_AZURE_OPENAI_ENDPOINT=https://dehix-openai-01.openai.azure.com/openai/deployments/gpt-4o-mini/chat/completions?api-version=2024-12-01-preview
VITE_AZURE_OPENAI_KEY=YOUR_AZURE_API_KEY
```

Do not commit real keys.

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deployment

The app is frontend-only and can be deployed to Vercel as a static site.

Recommended build settings:

- Build command: `npm run build`
- Output directory: `dist`

## How the AI is used

CarbonIQ uses Azure OpenAI for:

- conversational help,
- knowledge contribution scoring,
- context-aware responses.

If the AI endpoint fails, the app falls back gracefully and remains usable.

## How calculation works

For land-based analysis, the platform uses:

`Credits = Area × Biomass Growth Factor × Carbon Fraction × 44/12`

For business and individual paths, CarbonIQ uses labeled proxies to support research framing and comparison.

## Knowledge scoring

Community contributions are evaluated on:

- factual plausibility
- specificity
- domain relevance
- novelty

Contributions are approved only when the score reaches the threshold.

## Certificate export

The certificate button generates a PDF with:

- project details
- calculated credits
- methodology
- confidence level
- disclaimer text

## Validation checklist

The app is expected to:

- build successfully
- render all four modes
- gate access with wallet connection
- seed the knowledge base on first load
- score contributions
- render the EUA chart
- show marketplace routing
- generate the certificate PDF
- preserve context in localStorage
- remain usable if AI fails

## Whitepaper

See [WHITEPAPER.md](WHITEPAPER.md) for the formal product and research writeup.

## Design intent

The visual language is intentionally climate-tech rather than generic SaaS:

- deep forest palette
- emerald accents
- editorial serif headlines
- step-based workflow
- strong evidence panels

The aim is to feel credible in front of judges rather than decorative.

## Limitations

CarbonIQ is not a registry and does not claim verified issuance.
It is a research and decision-support tool.

## Best demo flow

1. Open Calculate.
2. Explain the role selection.
3. Show the live estimate.
4. Open the evidence panel.
5. Download the certificate.
6. Switch to Contribute and show a knowledge item being scored.

That sequence tells the story quickly and clearly.

## Hackathon Competitive Advantages

**Research Depth**: IPCC-based calculations with full formula trace and source citations
**AI Innovation**: Community knowledge scoring system that self-improves
**Web3 Integration**: Wallet-connected identity for future tokenization
**Complete Journey**: From calculation to evidence review to certificate export
**Judge-Friendly**: Research narrative designed for hackathon evaluation criteria

## Video Pitch Resources

See [PITCH.md](PITCH.md) for complete video pitch scripts and demo checklist.
# carbonIQ
