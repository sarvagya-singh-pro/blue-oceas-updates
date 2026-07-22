"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class ReportAgent {
    async run(workspaceId, companyName, industry, description, competitorsList) {
        // 1. Initial Logs
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ReportsAnalyst',
            type: 'info',
            message: `🔍 Reports & Analysis: Initiating strategic curve synthesis and competitive factors audit...`
        });
        await new Promise((resolve) => setTimeout(resolve, 600));
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ReportsAnalyst',
            type: 'info',
            message: `📊 Dynamic Factor Benchmarking: Correlating ${competitorsList.join(', ')} value offerings against '${companyName}'...`
        });
        // Run Gemini
        const geminiResult = await this.runWithGemini(companyName, industry, description, competitorsList);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'ReportsAnalyst',
                type: 'success',
                message: `✅ Factor synthesis complete! Calculated 5-factor strategy canvas points and market share projections.`
            });
            return geminiResult;
        }
        // High-fidelity fallback
        const simulatedResult = this.runSimulation(companyName, industry, description, competitorsList);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ReportsAnalyst',
            type: 'success',
            message: `✅ Simulation complete! Mapped benchmark curve factor coefficients.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description, competitorsList) {
        const systemInstruction = `You are an expert Strategic Blue Ocean Canvas and Market Forecaster.
Benchmark the client company vs. the named competitors. Identify exactly 5 relevant industry value factors (e.g., "Developer UX", "Compliance Depth", "Integration Speed", etc.) and score each on a scale of 1 to 10 for both the client and each competitor.
Forecast market share split totaling exactly 100% for the client and the competitors.
Provide your response strictly structured as the StrategicReportResult JSON contract.`;
        const prompt = `Client: "${companyName}"
Industry: "${industry}"
Description: "${description}"
Competitor names: ${JSON.stringify(competitorsList)}

Generate dynamic, highly realistic data reflecting these profiles.
Provide your output as a JSON object with this structure:
{
  "factors": [
    {
      "factor": "Name of Industry Value Factor",
      "clientScore": 8, // 1 to 10
      "competitorScores": {
        "${competitorsList[0] || 'Competitor A'}": 4,
        "${competitorsList[1] || 'Competitor B'}": 5,
        "${competitorsList[2] || 'Competitor C'}": 9
      }
    }
  ],
  "marketShareForecast": [
    { "name": "${companyName}", "share": 15, "trend": "rising" },
    { "name": "${competitorsList[0] || 'Competitor A'}", "share": 40, "trend": "stable" },
    { "name": "${competitorsList[1] || 'Competitor B'}", "share": 25, "trend": "falling" },
    { "name": "${competitorsList[2] || 'Competitor C'}", "share": 20, "trend": "rising" }
  ]
}

Make sure that the sum of 'share' properties in 'marketShareForecast' equals exactly 100%!
Identify exactly 5 factors inside 'factors'.`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description, competitorsList) {
        const comps = competitorsList.length > 0 ? competitorsList : ['Incumbent A', 'Incumbent B', 'Incumbent C'];
        const compScores0 = {};
        const compScores1 = {};
        const compScores2 = {};
        const compScores3 = {};
        const compScores4 = {};
        comps.forEach((c) => {
            compScores0[c] = 7 + (c.length % 3);
            compScores1[c] = 8 - (c.length % 4);
            compScores2[c] = 4 + (c.length % 5);
            compScores3[c] = 3 + (c.length % 6);
            compScores4[c] = 9 - (c.length % 3);
        });
        const ind = industry.toLowerCase();
        let factorNames = [
            'Implementation Speed',
            'Compliance/Security Depth',
            'Self-Serve Developer UX',
            'Integration Interoperability',
            'Pricing Flexibility/Affordability'
        ];
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            factorNames = [
                'EHR Interoperability Speed',
                'Clinical Compliance Depth',
                'Staff Scheduling Ease',
                'Staff Training Time',
                'Billing Operational Cost'
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            factorNames = [
                'Capital Sweep Speed',
                'Ledger Uptime Stability',
                'Anti-Money Laundering Depth',
                'Developer API Ease',
                'Interchange Fee Savings'
            ];
        }
        const factors = [
            { factor: factorNames[0], clientScore: 9, competitorScores: compScores0 },
            { factor: factorNames[1], clientScore: 8, competitorScores: compScores1 },
            { factor: factorNames[2], clientScore: 9, competitorScores: compScores2 },
            { factor: factorNames[3], clientScore: 7, competitorScores: compScores3 },
            { factor: factorNames[4], clientScore: 9, competitorScores: compScores4 }
        ];
        // Compute market shares totaling 100%
        const shares = [20, 45, 20, 15]; // totaling 100
        const marketShareForecast = [
            { name: companyName, share: shares[0], trend: 'rising' },
            { name: comps[0] || 'Competitor A', share: shares[1], trend: 'stable' },
            { name: comps[1] || 'Competitor B', share: shares[2], trend: 'falling' },
            { name: comps[2] || 'Competitor C', share: shares[3], trend: 'rising' }
        ];
        return { factors, marketShareForecast };
    }
}
exports.ReportAgent = ReportAgent;
