# CarbonIQ Whitepaper

## Abstract

CarbonIQ is a frontend-only carbon credit intelligence platform that combines IPCC-based carbon estimation, wallet-linked user context, AI-assisted knowledge curation, and market intelligence into a single research-first workflow.

The project was designed for a climate hackathon where research depth matters as much as execution. Rather than presenting carbon credits as a transactional marketplace only, CarbonIQ frames them as an explainable, auditable decision system. It gives users a clear journey from role selection, to data entry, to estimation, to evidence review, to exportable output.

The central research thesis is simple: carbon decisions are more credible when the method, source family, confidence, and assumptions are visible to the user.

## Problem

Carbon credit tools often fail in one of three ways:

1. They reduce the experience to a calculator with no explanatory depth.
2. They present market data without enough methodological traceability.
3. They collect user input but do not convert it into a research narrative that can survive review.

This is especially problematic in hackathons, where judges often evaluate:

- thematic fit,
- technical rigor,
- research depth,
- user value,
- and clarity of execution.

CarbonIQ is built to address all five.

## Solution

CarbonIQ unifies:

- land-based carbon estimation,
- activity proxy estimation,
- market routing,
- community knowledge scoring,
- and certificate export.

The application is deliberately transparent about what is verified and what is approximate. Land-based estimation uses IPCC-style defaults. Business and individual modes use clearly labeled proxies for research framing. Contributions to the knowledge base are AI-scored and only approved if they pass a threshold.

## Research Principles

CarbonIQ follows six principles:

1. Explainability over hidden logic.
2. Source traceability over generic outputs.
3. Confidence labeling over false precision.
4. Workflow integration over disconnected widgets.
5. Human-readable research summaries over raw numbers alone.
6. Frontend-first delivery so the product is easy to demo and deploy.

## User Journey

The app is structured as a sequence:

1. Connect wallet.
2. Choose a role.
3. Enter land or activity data.
4. Compute the estimate.
5. Review evidence and methodology.
6. Compare market routes.
7. Export a certificate and shareable summary.
8. Contribute research to the knowledge base.

That journey is intentional. It creates an end-to-end story that judges can understand in a short demo.

## Methodology

### Land-based estimation

For land-focused use cases, CarbonIQ uses the classic Tier 1-style formula:

`Credits = Area × Biomass Growth Factor × Carbon Fraction × 44/12`

Where:

- Area is in hectares
- Biomass Growth Factor is a default factor based on land type
- Carbon Fraction is the fraction of biomass that is carbon
- 44/12 converts carbon to CO2 equivalent

This is not presented as a certified project registration workflow. It is a research-grade estimator that explains itself.

### Activity proxy estimation

For business and individual modes, CarbonIQ uses simplified proxies for:

- electricity use,
- fleet travel,
- number of employees,
- diet patterns,
- and flight frequency.

These are intentionally labeled as proxies. Their role is comparative and educational, not certification-grade.

## Knowledge Curation

The knowledge base is one of the project’s strongest research features.

Users can contribute insights. CarbonIQ sends the contribution through an AI scoring process that evaluates:

- factual plausibility,
- specificity,
- domain relevance,
- and novelty.

If the contribution meets the threshold, it is added to the local knowledge base and the user earns research points.

This serves three purposes:

1. It rewards strong research behavior.
2. It produces a visible evidence layer.
3. It makes the product feel self-improving.

## Market Intelligence

CarbonIQ includes a lightweight market routing system that helps users compare venues by:

- price,
- minimum volume,
- verification time,
- fees,
- and project fit.

The platform is not a trading system. It is a decision-support layer that helps users understand which route may be appropriate based on project scale and intent.

## Certificate Export

The downloadable certificate is intentionally part of the research story. It packages:

- calculation results,
- formula trace,
- source family,
- confidence level,
- and a disclaimer that the output is an estimate, not verified issuance.

This makes the final artifact useful in a presentation or review.

## UI System

The interface is designed to feel premium and research-forward:

- deep forest backgrounds
- emerald accents
- measured motion
- serif headline treatment
- strong contrast for review panels
- step-based journey layout

The product avoids generic dashboard styling. It is meant to feel more like a focused climate intelligence instrument.

## Architecture

### Frontend-only structure

CarbonIQ intentionally avoids a backend. The app runs entirely in the browser and uses:

- localStorage for context and knowledge persistence,
- Azure OpenAI for AI calls,
- jsPDF for certificate generation,
- Recharts for visual evidence,
- RainbowKit and wagmi for wallet connection.

### Core components

- `AppShell` for navigation and global framing
- `CalculateGuide` for the main journey
- `AIChat` for contextual research assistance
- `KnowledgeFeed` for evidence browsing
- `MarketplaceTable` for route selection
- `PriceChart` for market context
- `CarbonCertificate` for export

## Research Features Implemented

- IPCC-style formula tracing
- source comparison panel
- methodology checklist
- confidence labeling
- approval-threshold knowledge scoring
- contribution reward system
- research score badge
- citation export block
- literature timeline
- market-route logic
- PDF certificate export

## Evaluation Criteria

CarbonIQ should be judged on:

1. The strength of the research narrative.
2. The clarity of the user journey.
3. The defensibility of the calculation method.
4. The usefulness of the evidence presentation.
5. The quality of the final demo artifact.

## Limitations

CarbonIQ is not a certified carbon registry.

It does not verify credits on-chain.
It does not execute a backend workflow.
It does not replace professional validation, registry submission, or legal verification.

The project is a decision-support and research presentation tool.

## Future Work

If extended beyond the hackathon, the strongest next features would be:

- source-linked literature ingestion,
- richer methodology selection,
- registry-specific project templates,
- document upload for project evidence,
- comparative scoring between standards,
- and authenticated collaboration.

## Market Opportunity

The voluntary carbon market is projected to reach $50-100 billion by 2030, yet lacks tools that bridge the gap between calculation and market intelligence. CarbonIQ addresses this by:

- **Research teams** needing defensible methodology documentation
- **Sustainability consultants** requiring client-ready reports
- **Project developers** seeking market fit analysis
- **Enterprise buyers** demanding transparent sourcing

## Competitive Positioning

Unlike marketplaces that focus on transactions, CarbonIQ focuses on **decision quality**. Our competitive advantages:

1. **Methodology Transparency** - Full formula trace vs black-box calculations
2. **Research Narrative** - Complete evidence trail vs isolated data points  
3. **AI-Curated Knowledge** - Self-improving ecosystem vs static databases
4. **Presentation-Ready Output** - Export certificates vs raw numbers only
5. **Web3 Integration** - Future-proof identity vs traditional accounts

## Conclusion

CarbonIQ succeeds if it makes carbon decisions easier to explain, easier to defend, and easier to present.

That is the product's core value: not just a number, but a research-backed journey from context to conclusion.
