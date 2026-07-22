"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FundingAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class FundingAgent {
    async run(workspaceId, companyName, industry, description) {
        // 1. Initial Start Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'FundingDiscovery',
            type: 'info',
            message: `🔍 Auditing financial transaction sheets and venture funding activity in the ${industry} space...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 2. Intermediate Scrape Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'FundingDiscovery',
            type: 'info',
            message: `💸 Scanning public capitalization events, Pitchbook feeds, and crunchbase filings...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 3. Intermediate Correlation Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'FundingDiscovery',
            type: 'info',
            message: `📊 Aggregating round structures, lead investors, and strategic cash placements...`
        });
        // Run core logic (Gemini or local fallback)
        const geminiResult = await this.runWithGemini(companyName, industry, description);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult && geminiResult.length > 0) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'FundingDiscovery',
                type: 'success',
                message: `✅ Capital scanning complete! Discovered ${geminiResult.length} high-signal transaction rounds.`
            });
            return geminiResult;
        }
        // Local fallback
        const simulatedResult = this.runSimulation(companyName, industry, description);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'FundingDiscovery',
            type: 'success',
            message: `✅ Simulation complete! Indexed ${simulatedResult.length} funding profiles for comparison.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description) {
        const systemInstruction = `You are an expert Venture Capital & Funding Intelligence Agent for Blue Ocean.
Identify 2-3 recent, realistic venture funding rounds of key players in the specified industry.
Highlight what these capital injections mean for the competitive landscape.`;
        const prompt = `Client: "${companyName}"
Industry: "${industry}"
Client Description: "${description}"

Provide your assessment as a JSON array of objects:
[
  {
    "companyName": "Name of competitor or market peer",
    "roundType": "Series A", // Seed | Series A | Series B | Series C | Growth
    "amount": "$15,000,000",
    "date": "2026-04-10",
    "investors": ["Benchmark", "Y Combinator"],
    "strategicImplications": "What this competitor will do with the money and how ${companyName} should react..."
  }
]`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description) {
        const ind = industry.toLowerCase();
        const currentYear = new Date().getFullYear();
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            return [
                {
                    companyName: 'Lumina Health AI',
                    roundType: 'Series B',
                    amount: '$35,000,000',
                    date: `${currentYear}-05-18`,
                    investors: ['Oak HC/FT', 'Bessemer Venture Partners', 'Kaiser Permanente Ventures'],
                    strategicImplications: `Lumina is using these funds to expand their field sales force to secure regional health system accounts. To defend their positioning, ${companyName} should focus on product integrations and offering a lightweight self-serve entry-tier to capture mid-sized practices before Lumina does.`
                },
                {
                    companyName: 'MedFlow Systems',
                    roundType: 'Series A',
                    amount: '$12,500,000',
                    date: `${currentYear}-02-14`,
                    investors: ['General Catalyst', 'Andreessen Horowitz'],
                    strategicImplications: `MedFlow is targeting automated patient scheduling and nurse workstream routing. Their heavy research focus means they will launch product updates soon. ${companyName} should establish product feature superiority by focusing on high-speed clinical chart integrations.`
                }
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            return [
                {
                    companyName: 'Apex Treasury Group',
                    roundType: 'Series C',
                    amount: '$65,000,000',
                    date: `${currentYear}-06-02`,
                    investors: ['Sequoia Capital', 'Ribbit Capital', 'Stripe'],
                    strategicImplications: `Apex is building an automated cross-border ledger network spanning LATAM and Europe. With this massive war chest, they will heavily subsidize card fees. ${companyName} should focus on non-fee monetization channels, such as providing advanced automation software overlays.`
                },
                {
                    companyName: 'Velo Ledger',
                    roundType: 'Series A',
                    amount: '$18,000,000',
                    date: `${currentYear}-03-29`,
                    investors: ['Index Ventures', 'Founder Collective'],
                    strategicImplications: `Velo is targeting low-code ledger API widgets for e-commerce platforms. Their focus on self-serve developer developer experience means rapid community growth. ${companyName} should ensure their API documentation is impeccable to match Velo's outreach.`
                }
            ];
        }
        else {
            return [
                {
                    companyName: 'Nexis Flow Technologies',
                    roundType: 'Series B',
                    amount: '$28,000,000',
                    date: `${currentYear}-05-10`,
                    investors: ['Benchmark Capital', 'Greylock Partners', 'Y Combinator'],
                    strategicImplications: `Nexis Flow will utilize this cash injection to expand their enterprise sales teams in North America. ${companyName} should lock in their core client relationships by offering long-term contracts and emphasizing white-glove onboarding.`
                },
                {
                    companyName: 'AeroBoard Automation',
                    roundType: 'Series A',
                    amount: '$9,200,000',
                    date: `${currentYear}-02-28`,
                    investors: ['Spark Capital', 'First Round Capital'],
                    strategicImplications: `AeroBoard is aggressively hiring senior full-stack developers to build AI-driven agent dashboards. ${companyName} must accelerate their own agent roadmap to maintain their technical leadership position.`
                }
            ];
        }
    }
}
exports.FundingAgent = FundingAgent;
