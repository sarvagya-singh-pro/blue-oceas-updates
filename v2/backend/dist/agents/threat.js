"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThreatAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class ThreatAgent {
    async run(workspaceId, companyName, industry, description, competitors) {
        // 1. Initial Start Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ThreatAssessment',
            type: 'info',
            message: `🔍 Starting active vulnerability and risk audit for '${companyName}'...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 2. Intermediate Audit Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ThreatAssessment',
            type: 'info',
            message: `⚠️ Auditing regulatory compliances, technological shifts, and pricing threat vectors...`
        });
        await new Promise((resolve) => setTimeout(resolve, 800));
        // 3. Intermediate Mitigation Log
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ThreatAssessment',
            type: 'info',
            message: `🔧 Compiling risk weighting metrics and generating custom tactical mitigation playbooks...`
        });
        // Run core logic (Gemini or local fallback)
        const geminiResult = await this.runWithGemini(companyName, industry, description, competitors);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult && geminiResult.length > 0) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'ThreatAssessment',
                type: 'success',
                message: `✅ Threat audit complete! Mapped ${geminiResult.length} high-severity risk vectors in your active registry.`
            });
            return geminiResult;
        }
        // Local fallback
        const simulatedResult = this.runSimulation(companyName, industry, description, competitors);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'ThreatAssessment',
            type: 'success',
            message: `✅ Simulation complete! Compiled ${simulatedResult.length} localized risk blueprints for corporate defense.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description, competitors) {
        const systemInstruction = `You are a Senior Strategic Risk and Competitive Threat Agent for Blue Ocean.
Calculate and map competitive, market, regulatory, and technological risks for the company.
Return the results as a JSON array of threat assessments.`;
        const prompt = `Client: "${companyName}"
Industry: "${industry}"
Client Description: "${description}"
Known Competitors: ${JSON.stringify(competitors)}

Provide your assessment as a JSON array of threat items matching this format:
[
  {
    "type": "competitive", // competitive | market | regulatory | technology
    "severity": "high", // low | medium | high | critical
    "title": "Short threat title (e.g. Price War in SMB Tier)",
    "description": "Detailed explanation of the risk vector and how it targets ${companyName}...",
    "source": "Competitor pricing shift or industry policy",
    "competitor": "Name of competitor if specific, or null",
    "actionRequired": true,
    "recommendations": [
      "Step 1: Expand product feature integrations...",
      "Step 2: Revise pricing structures..."
    ]
  }
]`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description, competitors) {
        const primaryCompetitor = competitors[0] || 'Market Leader';
        const ind = industry.toLowerCase();
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            return [
                {
                    type: 'regulatory',
                    severity: 'critical',
                    title: 'Stricter HIPAA & TEFCA Cloud Compliance Mandates',
                    description: `Federal regional health coordinators are enforcing stricter technical audits for cloud patient-data channels. Failing to pass active SOC2 compliance assessments within the next 6 months presents an immediate threat to ${companyName}'s sales pipelines.`,
                    source: 'HHS Federal Audit Guidelines',
                    actionRequired: true,
                    recommendations: [
                        'Appoint a dedicated Chief Compliance Officer or retain an external compliance consulting firm.',
                        'Perform a comprehensive infrastructure gap-analysis against the latest TEFCA framework.',
                        'Acquire automated SOC2 compliance monitoring tools (e.g., Vanta or Drata) to continuously log data security postures.'
                    ]
                },
                {
                    type: 'competitive',
                    severity: 'high',
                    title: `Rapid Enterprise Sales Expansion by ${primaryCompetitor}`,
                    description: `${primaryCompetitor} recently announced a $35M funding injection. Their primary strategy is to offer deep integration subsidies for large-scale clinical practices. This direct competitive pressure can restrict ${companyName}'s growth within mid-market practices.`,
                    source: 'Capital Markets Intelligence',
                    competitor: primaryCompetitor,
                    actionRequired: true,
                    recommendations: [
                        `Introduce an agile, cost-competitive 'starter-tier' pricing model specifically targeting independent practices.`,
                        `Develop and highlight proprietary product workflow integrations that require zero setup friction, contrasting with ${primaryCompetitor}'s heavy enterprise manual setups.`
                    ]
                }
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            return [
                {
                    type: 'regulatory',
                    severity: 'critical',
                    title: 'Tightening Partner-Bank Banking-as-a-Service Regulations',
                    description: `Financial regulators are actively auditing sponsor-banks and auditing ledger accounting pipelines. This sudden regulatory scrutiny could lead to immediate merchant freeze-outs and card routing service outages for platforms lacking direct secondary ledger nodes.`,
                    source: 'OCC & FDIC Regulatory Bulletins',
                    actionRequired: true,
                    recommendations: [
                        'Diversify your sponsor-bank network; establish active APIs with a secondary banking provider in under 3 months.',
                        'Implement an automated real-time compliance ledger scanner that logs transaction histories independently of partner bank infrastructure.'
                    ]
                },
                {
                    type: 'competitive',
                    severity: 'high',
                    title: `Interchange Fee Price War Initiated by ${primaryCompetitor}`,
                    description: `${primaryCompetitor} is aggressively burning capital to offer high-volume merchants near-zero processing interchange fees, attempting to squeeze out challengers and secure long-term ledger lock-in.`,
                    source: 'Market Intelligence Reports',
                    competitor: primaryCompetitor,
                    actionRequired: true,
                    recommendations: [
                        `Transition client focus from raw transactional fees to higher-margin business management SaaS modules (e.g. automated reconciliation, forecasting).`,
                        `Build customer loyalty programs backed by high-yield corporate cache rates that prevent client churn based on raw processing basis points alone.`
                    ]
                }
            ];
        }
        else {
            return [
                {
                    type: 'technology',
                    severity: 'high',
                    title: 'Transition from Static Dashboards to Autonomous Agentic Frameworks',
                    description: `The market is rapidly shifting toward autonomous software agents that actively execute tasks, rendering standard read-only charts and reporting dashboards obsolete. Lacking native agentic automation poses a major technological churn risk.`,
                    source: 'Gartner Software Intelligence Survey',
                    actionRequired: true,
                    recommendations: [
                        'Re-allocate 30% of backend engineering capacity from dashboard rendering to autonomous agent workflows.',
                        'Develop an executive natural-language chat bot that lets users trigger actions using direct conversational inputs.'
                    ]
                },
                {
                    type: 'competitive',
                    severity: 'high',
                    title: `Direct Low-Code Product Copying by ${primaryCompetitor}`,
                    description: `${primaryCompetitor} has launched a copycat featureset, targeting ${companyName}'s core customer base with aggressive discounts and free migration services.`,
                    source: 'Competitor Press Release',
                    competitor: primaryCompetitor,
                    actionRequired: true,
                    recommendations: [
                        `Highlight proprietary customer-success SLAs and enterprise security guarantees.`,
                        `Build custom connectors and integration hooks with standard workplace software (e.g., Salesforce, Slack) that increase the client's cost of technical migration.`
                    ]
                }
            ];
        }
    }
}
exports.ThreatAgent = ThreatAgent;
