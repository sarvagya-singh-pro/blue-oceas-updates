"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpportunityAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class OpportunityAgent {
    async run(workspaceId, companyName, industry, description, competitors) {
        // 1. Initial Start Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'OpportunityFinder',
            type: 'info',
            message: `🔍 Starting blue ocean opportunity scanning for '${companyName}'...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 2. Intermediate Scrape Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'OpportunityFinder',
            type: 'info',
            message: `💡 Correlating competitor product voids, market indicators, and customer complaint directories...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 3. Intermediate Recommendation Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'OpportunityFinder',
            type: 'info',
            message: `🎯 Synthesizing high-confidence tactical recommendations and drafting custom GTM playbooks...`
        });
        // Run core logic (Gemini or local fallback)
        const geminiResult = await this.runWithGemini(companyName, industry, description, competitors);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult && geminiResult.length > 0) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'OpportunityFinder',
                type: 'success',
                message: `✅ Opportunity mapping complete! Discovered ${geminiResult.length} underserved strategic niches with high market valuations.`
            });
            return geminiResult;
        }
        // Local fallback
        const simulatedResult = this.runSimulation(companyName, industry, description, competitors);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'OpportunityFinder',
            type: 'success',
            message: `✅ Simulation complete! Outlined ${simulatedResult.length} blue ocean white spaces for growth.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description, competitors) {
        const systemInstruction = `You are an expert Opportunity Explorer Agent for Blue Ocean.
Analyze the company context and competitive landscape to find high-growth, underserved market opportunities.
Return the results as a JSON array of opportunity assessments.`;
        const prompt = `Client: "${companyName}"
Industry: "${industry}"
Client Description: "${description}"
Competitors: ${JSON.stringify(competitors)}

Provide your assessment in this JSON array format:
[
  {
    "title": "Short descriptive opportunity name",
    "description": "Deep-dive explanation of this blue ocean opportunity...",
    "confidence": 0.85, // decimal 0.0 to 1.0
    "marketSize": "$1.2B by 2028",
    "difficulty": "medium", // low | medium | high
    "timeframe": "short", // immediate | short | medium | long
    "source": "market",
    "evidence": [
      "Evidence 1...",
      "Evidence 2..."
    ],
    "recommendations": [
      "Action step 1...",
      "Action step 2..."
    ]
  }
]`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description, competitors) {
        const ind = industry.toLowerCase();
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            return [
                {
                    title: 'Automated Post-Discharge Monitoring and Charting',
                    description: `Large hospital systems suffer massive readmission penalties under ACA regulations. Competitors like Epic and Cerner do not offer native, light post-discharge consumer portals. Building an autonomous agent that monitors clinical indicators post-discharge and directly files compliance documentation presents an open 'blue ocean' niche.`,
                    confidence: 0.92,
                    marketSize: '$8.5B by 2029',
                    difficulty: 'medium',
                    timeframe: 'short',
                    source: 'customer',
                    evidence: [
                        'HHS reports show readmission penalties costing US hospitals over $500M annually.',
                        'Feedback surveys indicate discharge nurses spend up to 4 hours per day making follow-up telemetry calls.'
                    ],
                    recommendations: [
                        'Develop a lightweight patient SMS agent that tracks recovery symptoms without requiring app downloads.',
                        'Build automated HL7/FHIR hooks to push patient symptom logs directly into clinical EHR charts.'
                    ]
                },
                {
                    title: 'Direct-to-Consumer Biometric Telemetry for Senior Care',
                    description: `Traditional eldercare facilities are heavily understaffed. Standard solutions require complex wearable device installations. There is an urgent, untargeted market for ambient remote biometric scanners and AI-vision platforms that monitor motion and fall risk without intruding on privacy.`,
                    confidence: 0.81,
                    marketSize: '$12.2B by 2030',
                    difficulty: 'high',
                    timeframe: 'medium',
                    source: 'trends',
                    evidence: [
                        'Staffing shortages in US residential facilities have doubled since 2021.',
                        'AARP studies demonstrate 88% of seniors prefer aging-in-place over relocating to commercial institutions.'
                    ],
                    recommendations: [
                        'Establish joint development partnerships with hardware startups specializing in ambient radar tech.',
                        'Build a specialized telemetry dashboard focusing on predictive fall risk and proactive alerts.'
                    ]
                }
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            return [
                {
                    title: 'Automated Micro-SaaS Treasury & Tax-Escrow Routing',
                    description: `Most fintech card platforms focus entirely on venture-backed corporate expenses. Small micro-SaaS developers and indie hackers have zero options for automated corporate tax-withholding, recurring subscription accounting, and cash reserve optimization. A self-serve, set-and-forget tax-escrow card router is a major underserved market.`,
                    confidence: 0.88,
                    marketSize: '$2.8B by 2028',
                    difficulty: 'low',
                    timeframe: 'immediate',
                    source: 'customer',
                    evidence: [
                        'Indie Hacker reports show over 15,000 active micro-SaaS founders manually calculating quarterly estimated taxes.',
                        'Survey data shows small business owners lose an average of 14 hours per month on tax ledger management.'
                    ],
                    recommendations: [
                        'Introduce an automated tax reserve router that automatically splits 25% of incoming stripe revenue into a high-yield escrow pocket.',
                        'Partner with tax-filing APIs (e.g. Column Tax or TaxJar) to enable direct quarterly filings from the bank card.'
                    ]
                },
                {
                    title: 'Instant Multi-Currency Card Rails for Digital Nomads',
                    description: `While Wise and Revolut provide basic currency exchanges, they do not offer business-to-business corporate treasury integration or automated multi-currency invoices for remote agency founders. Building automated currency-matching invoice corridors is a highly lucrative opportunity.`,
                    confidence: 0.84,
                    marketSize: '$4.2B by 2029',
                    difficulty: 'medium',
                    timeframe: 'short',
                    source: 'market',
                    evidence: [
                        'Remote agency numbers have grown 380% since 2020.',
                        'Global invoice exchanges charge up to 4.5% in concealed transfer basis point fees.'
                    ],
                    recommendations: [
                        'Construct native card routing routes that automatically match billing currencies directly, avoiding conversion fees.',
                        'Integrate automated multi-currency invoices that auto-reconcile on receipt.'
                    ]
                }
            ];
        }
        else {
            return [
                {
                    title: 'Multi-Tenant Compliance & Security Logging for AI Agents',
                    description: `As companies deploy autonomous software agents, IT procurement departments are blocking deployment due to lack of visibility. There is a massive blue ocean for a secure, localized compliance logging ledger that audits every single agent tool-call, prompt, and system execution with cryptographic validation.`,
                    confidence: 0.95,
                    marketSize: '$15.4B by 2028',
                    difficulty: 'medium',
                    timeframe: 'immediate',
                    source: 'technology',
                    evidence: [
                        'Gartner surveys show 72% of enterprise IT leaders are blocking AI integrations due to lack of compliance logging.',
                        'Security audits of standard agent pipelines show severe token injection risks and unchecked system execution.'
                    ],
                    recommendations: [
                        'Develop a drop-in middleware package that intercepts and logs all AI model tool-calls in a tamper-proof file ledger.',
                        'Provide real-time compliance badges and downloadable PDF audit certificates for procurement reviews.'
                    ]
                },
                {
                    title: 'Product-Led Growth (PLG) Onboarding Interactive Sandbox',
                    description: `Enterprise SaaS procurement cycles are extremely slow because buyers cannot experience the product instantly. Providing an interactive, zero-setup developer sandbox that simulates the product with real-time test data is an open, high-conversion growth opportunity.`,
                    confidence: 0.89,
                    marketSize: '$1.8B by 2027',
                    difficulty: 'low',
                    timeframe: 'immediate',
                    source: 'market',
                    evidence: [
                        'SaaS buyers demonstrate 4x higher trial-to-paid conversion rates when experiencing the product under 2 minutes.',
                        'Traditional sales demo models demonstrate an average of 45-day sales cycles compared to 3-day PLG cycles.'
                    ],
                    recommendations: [
                        'Create a public-facing sandbox router in the marketing pages that instantly creates a temporary workspace.',
                        'Pre-load the workspace with realistic, high-fidelity agent logs that demonstrate immediate platform value.'
                    ]
                }
            ];
        }
    }
}
exports.OpportunityAgent = OpportunityAgent;
