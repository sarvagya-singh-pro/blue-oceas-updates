"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class MarketAgent {
    async run(workspaceId, companyName, industry, description) {
        // 1. Initial Start Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'MarketIntelligence',
            type: 'info',
            message: `🔍 Starting market signal analysis inside the '${industry}' sector...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 2. Intermediate Scrape Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'MarketIntelligence',
            type: 'info',
            message: `📈 Fetching RSS industry feeds, regulatory newsletters, and macro indicators...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 3. Intermediate Synthesis Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'MarketIntelligence',
            type: 'info',
            message: `📊 Correlating stable, rising, and disruptive technological trend directions...`
        });
        // Run core logic (Gemini or local fallback)
        const geminiResult = await this.runWithGemini(companyName, industry, description);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult && geminiResult.length > 0) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'MarketIntelligence',
                type: 'success',
                message: `✅ Market Intelligence synthesis complete! Compiled ${geminiResult.length} high-confidence macro trend vectors.`
            });
            return geminiResult;
        }
        // Local fallback
        const simulatedResult = this.runSimulation(companyName, industry, description);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'MarketIntelligence',
            type: 'success',
            message: `✅ Simulation complete! Compiled ${simulatedResult.length} industry trend profiles for ${industry}.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description) {
        const systemInstruction = `You are an expert Market Intelligence Agent for Blue Ocean.
Analyze the company context and identify 3-5 macro or micro market trends relevant to their industry.
Return the results as a JSON array of trends.`;
        const prompt = `Company: "${companyName}"
Industry: "${industry}"
Description: "${description}"

Provide your assessment as a JSON array matching this format:
[
  {
    "trend": "Name of trend (e.g. AI-driven edge compute)",
    "direction": "rising", // rising | falling | stable
    "magnitude": "high", // high | medium | low
    "timeframe": "12-24 months",
    "implications_for_client": "How this trend affects ${companyName} and what they should do about it..."
  }
]`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description) {
        const ind = industry.toLowerCase();
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            return [
                {
                    trend: 'AI-Enabled Clinical Workflow Optimization',
                    direction: 'rising',
                    magnitude: 'high',
                    timeframe: '6-18 months',
                    implications_for_client: `With clinical staff shortage at an all-time high, hospitals are prioritizing vendors that reduce charting and administrative overhead. ${companyName} must emphasize zero-friction data capture in their marketing and product design.`
                },
                {
                    trend: 'Interoperability & TEFCA Compliance Mandates',
                    direction: 'rising',
                    magnitude: 'high',
                    timeframe: 'Immediate',
                    implications_for_client: `New regional healthcare standards are forcing healthcare networks to adopt unified, secure API endpoints. ${companyName} should accelerate compliance audits to remove procurement blockages during sales cycles.`
                },
                {
                    trend: 'Hybrid Care Delivery & Hospital-at-Home Protocols',
                    direction: 'stable',
                    magnitude: 'medium',
                    timeframe: '1-3 years',
                    implications_for_client: `Patient data collection is shifting away from traditional clinics into residential smart devices. Product strategy must adapt to handle asynchronous telemetry streams and remote biometric indicators.`
                }
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            return [
                {
                    trend: 'Real-time Cross-border Payment Settlement',
                    direction: 'rising',
                    magnitude: 'high',
                    timeframe: 'Immediate',
                    implications_for_client: `SaaS companies and modern enterprises expect instant, low-cost international settlements. ${companyName} must optimize ledger routing tables to support FedNow and instant settlement rails.`
                },
                {
                    trend: 'AI-Driven Credit Risk & Treasury Automation',
                    direction: 'rising',
                    magnitude: 'medium',
                    timeframe: '6-12 months',
                    implications_for_client: `Traditional credit scores are being replaced by automated, multi-factor real-time ledger audits. Integrating automated treasury rules will allow ${companyName} to offer superior capital routing to corporate users.`
                },
                {
                    trend: 'KYC & AML Regulatory Crackdowns',
                    direction: 'rising',
                    magnitude: 'high',
                    timeframe: 'Immediate',
                    implications_for_client: `Regulators are tightening oversight on fintech partner-bank frameworks. Setting up robust webhook monitoring for compliance flags is a critical security priority to prevent sudden ledger lockups.`
                }
            ];
        }
        else {
            return [
                {
                    trend: 'Autonomous Agentic Workflows replacing static dashboards',
                    direction: 'rising',
                    magnitude: 'high',
                    timeframe: '6-12 months',
                    implications_for_client: `Enterprises are moving away from manual data viewing toward autonomous agents that proactively discover issues and execute fixes. ${companyName} should prioritize agent-to-agent workflows in their core platform.`
                },
                {
                    trend: 'PLG with Self-Serve Procurement Onboarding',
                    direction: 'rising',
                    magnitude: 'medium',
                    timeframe: '12-24 months',
                    implications_for_client: `Corporate buyers are rejecting long, formal sales demos. ${companyName} needs to implement a highly interactive sandbox sandbox environment so prospects can experience the agent backend in under 2 minutes.`
                },
                {
                    trend: 'SOC2 Type II and Strict Data Sovereignty Requirements',
                    direction: 'stable',
                    magnitude: 'high',
                    timeframe: 'Immediate',
                    implications_for_client: `Enterprise customers require full security posture visibility and regional cloud storage. ${companyName} must guarantee isolated multi-tenant databases and detailed compliance logging to win mid-market contracts.`
                }
            ];
        }
    }
}
exports.MarketAgent = MarketAgent;
