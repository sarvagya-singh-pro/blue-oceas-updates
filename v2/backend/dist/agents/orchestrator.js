"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orchestrator = exports.AgentOrchestrator = void 0;
const db_1 = require("../db");
const competitor_1 = require("./competitor");
const market_1 = require("./market");
const funding_1 = require("./funding");
const threat_1 = require("./threat");
const opportunity_1 = require("./opportunity");
const customer_1 = require("./customer");
const briefing_1 = require("./briefing");
const reports_1 = require("./reports");
const llm_1 = require("./llm");
class AgentOrchestrator {
    competitorAgent = new competitor_1.CompetitorAgent();
    marketAgent = new market_1.MarketAgent();
    fundingAgent = new funding_1.FundingAgent();
    threatAgent = new threat_1.ThreatAgent();
    opportunityAgent = new opportunity_1.OpportunityAgent();
    customerAgent = new customer_1.CustomerAgent();
    briefingAgent = new briefing_1.BriefingAgent();
    reportAgent = new reports_1.ReportAgent();
    /**
     * Orchestrate the entire multi-agent system execution for a workspace.
     * Runs all agents, clears previous stale records, compiles deep intelligence,
     * and saves everything into the local file database.
     */
    async orchestrate(workspaceId) {
        const workspace = await db_1.db.getWorkspace(workspaceId);
        if (!workspace) {
            console.error(`Orchestrator failed: Workspace ${workspaceId} not found.`);
            return false;
        }
        const companyName = workspace.name;
        const industry = workspace.industry;
        const description = workspace.description || 'Modern tech platform';
        const targetAudience = workspace.targetAudience || 'General Audience';
        const fundingAmount = workspace.fundingAmount || 'N/A';
        const techStack = workspace.techStack || 'N/A';
        const knownCompetitors = workspace.knownCompetitors || '';
        console.log(`🤖 Starting Multi-Agent Orchestrator for Workspace: ${companyName} [${workspaceId}]`);
        try {
            // 1. Clear previous stale logs and intelligence entries for clean re-analysis
            await Promise.all([
                db_1.db.clearAgentLogs(workspaceId),
                db_1.db.clearCompetitors(workspaceId),
                db_1.db.clearMarketTrends(workspaceId),
                db_1.db.clearFundingRounds(workspaceId),
                db_1.db.clearThreatAlerts(workspaceId),
                db_1.db.clearMarketOpportunities(workspaceId),
                db_1.db.clearCustomerProfiles(workspaceId),
                db_1.db.clearExecutiveBriefings(workspaceId),
                db_1.db.clearStrategicReports(workspaceId)
            ]);
            // Write starting orchestrator log
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'Orchestrator',
                type: 'info',
                message: `🤖 Multi-Agent Orchestrator activated. Initiating automated strategic audit for '${companyName}'...`
            });
            // 2. Discover competitors dynamically using LLM (Gemini or Vertex AI)
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'Orchestrator',
                type: 'info',
                message: `🔍 Competitor Discovery Agent: Researching global markets to discover 3 direct business competitors for '${companyName}'...`
            });
            await new Promise((resolve) => setTimeout(resolve, 800));
            let competitorsList = [];
            // Check if user manually specified competitors in onboarding
            if (knownCompetitors && knownCompetitors.trim().length > 0) {
                competitorsList = knownCompetitors.split(',').map(c => c.trim()).filter(c => c.length > 0).slice(0, 3);
                await db_1.db.addAgentLog({
                    id: crypto.randomUUID(),
                    workspaceId,
                    timestamp: new Date().toISOString(),
                    agentName: 'Orchestrator',
                    type: 'success',
                    message: `🎯 Competitor Discovery: Using user-specified known competitors: ${competitorsList.join(', ')}.`
                });
            }
            if (competitorsList.length === 0) {
                try {
                    const systemInstruction = `You are an expert Market Research and Competitor Discovery Agent for Blue Ocean.
Identify exactly 3 real or realistic direct competitors for the client company. Return your response as a clean JSON array of strings.`;
                    const prompt = `Client Company: "${companyName}"
Industry: "${industry}"
Description: "${description}"
Target Audience/ICP: "${targetAudience}"
Total Funding Raised: "${fundingAmount}"
Core Tech Stack: "${techStack}"

Identify exactly 3 direct competitors. Return ONLY a JSON array of strings, for example:
["Competitor A", "Competitor B", "Competitor C"]`;
                    const discovered = await (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
                    if (discovered && Array.isArray(discovered) && discovered.length > 0) {
                        competitorsList = discovered.map(c => String(c).trim());
                        await db_1.db.addAgentLog({
                            id: crypto.randomUUID(),
                            workspaceId,
                            timestamp: new Date().toISOString(),
                            agentName: 'Orchestrator',
                            type: 'success',
                            message: `🎯 Competitor Discovery active! Discovered direct competitors: ${competitorsList.join(', ')}.`
                        });
                    }
                }
                catch (err) {
                    console.warn('Competitor discovery API call failed, falling back to preset definitions:', err);
                }
            }
            // Fallback if discovery failed or LLM not active
            if (competitorsList.length === 0) {
                const ind = industry.toLowerCase();
                if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
                    competitorsList = ['Lumina Health AI', 'MedFlow Systems', 'Cerner Health Connect'];
                }
                else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
                    competitorsList = ['Apex Treasury Group', 'Velo Ledger', 'Stripe Business Systems'];
                }
                else {
                    competitorsList = ['Nexis Flow Tech', 'AeroBoard Solutions', 'Vivid Workspaces'];
                }
                await db_1.db.addAgentLog({
                    id: crypto.randomUUID(),
                    workspaceId,
                    timestamp: new Date().toISOString(),
                    agentName: 'Orchestrator',
                    type: 'success',
                    message: `🎯 Competitor Discovery active (Local Fallback): Mapped competitors: ${competitorsList.join(', ')}.`
                });
            }
            await new Promise((resolve) => setTimeout(resolve, 600));
            // 3. Trigger all specialized agents concurrently for maximum execution performance!
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'Orchestrator',
                type: 'info',
                message: 'Concurrently launching CompetitorAnalyst, MarketIntelligence, FundingDiscovery, and ThreatAssessment agents...'
            });
            const enrichedDescription = `${description}. Target Customer Profile/ICP: ${targetAudience}. Total Funding: ${fundingAmount}. Tech Stack: ${techStack}.`;
            const competitorPromises = competitorsList.map(async (compName) => {
                try {
                    const compProfile = await this.competitorAgent.run(workspaceId, companyName, industry, enrichedDescription, compName);
                    // Save competitor to database
                    await db_1.db.saveCompetitor({
                        id: crypto.randomUUID(),
                        workspaceId,
                        name: compProfile.competitorName,
                        domain: `${compName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
                        description: compProfile.description,
                        threatScore: compProfile.threatScore,
                        growth: compProfile.growth,
                        overview: compProfile.overview,
                        products: compProfile.products,
                        pricing: compProfile.pricing,
                        funding: compProfile.funding,
                        hiring: compProfile.hiring,
                        news: compProfile.news,
                        timelineEntries: compProfile.timelineEntries,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    });
                }
                catch (err) {
                    console.error(`Orchestrator error running competitor agent for ${compName}:`, err);
                }
            });
            const trendPromise = this.marketAgent.run(workspaceId, companyName, industry, enrichedDescription).then(async (trends) => {
                for (const t of trends) {
                    await db_1.db.saveMarketTrend({
                        id: crypto.randomUUID(),
                        workspaceId,
                        trend: t.trend,
                        direction: t.direction,
                        magnitude: t.magnitude,
                        timeframe: t.timeframe,
                        implications_for_client: t.implications_for_client,
                        createdAt: new Date().toISOString()
                    });
                }
            });
            const fundingPromise = this.fundingAgent.run(workspaceId, companyName, industry, enrichedDescription).then(async (rounds) => {
                for (const r of rounds) {
                    await db_1.db.saveFundingRound({
                        id: crypto.randomUUID(),
                        workspaceId,
                        companyName: r.companyName,
                        roundType: r.roundType,
                        amount: r.amount,
                        date: r.date,
                        investors: r.investors,
                        strategicImplications: r.strategicImplications,
                        createdAt: new Date().toISOString()
                    });
                }
            });
            const threatPromise = this.threatAgent.run(workspaceId, companyName, industry, enrichedDescription, competitorsList).then(async (threats) => {
                for (const t of threats) {
                    await db_1.db.saveThreatAlert({
                        id: crypto.randomUUID(),
                        workspaceId,
                        type: t.type,
                        severity: t.severity,
                        title: t.title,
                        description: t.description,
                        source: t.source,
                        competitor: t.competitor,
                        actionRequired: t.actionRequired,
                        recommendations: t.recommendations,
                        createdAt: new Date().toISOString()
                    });
                }
            });
            const opportunityPromise = this.opportunityAgent.run(workspaceId, companyName, industry, enrichedDescription, competitorsList).then(async (opps) => {
                for (const o of opps) {
                    await db_1.db.saveMarketOpportunity({
                        id: crypto.randomUUID(),
                        workspaceId,
                        title: o.title,
                        description: o.description,
                        confidence: o.confidence,
                        marketSize: o.marketSize,
                        difficulty: o.difficulty,
                        timeframe: o.timeframe,
                        source: o.source,
                        evidence: o.evidence,
                        recommendations: o.recommendations,
                        createdAt: new Date().toISOString()
                    });
                }
            });
            // Wait for all agents to complete their strategic assessments
            await Promise.all([
                ...competitorPromises,
                trendPromise,
                fundingPromise,
                threatPromise,
                opportunityPromise
            ]);
            // 4. Trigger Customer Intelligence, Executive Briefings, and Strategic Reports Agents concurrently
            const activeCompetitors = await db_1.db.getCompetitors(workspaceId);
            const activeThreats = await db_1.db.getThreatAlerts(workspaceId);
            const activeOpportunities = await db_1.db.getMarketOpportunities(workspaceId);
            const compCtx = activeCompetitors.map((c) => `- ${c.name}: ${c.description}`).join('\n');
            const threatCtx = activeThreats.map((t) => `- [${t.severity.toUpperCase()}] ${t.title}: ${t.description}`).join('\n');
            const oppCtx = activeOpportunities.map((o) => `- Opportunity: ${o.title} (${o.marketSize}): ${o.description}`).join('\n');
            const customerPromise = this.customerAgent.run(workspaceId, companyName, industry, enrichedDescription).then(async (profiles) => {
                for (const p of profiles) {
                    await db_1.db.saveCustomerProfile({
                        id: crypto.randomUUID(),
                        workspaceId,
                        personaName: p.personaName,
                        roleType: p.roleType,
                        demographics: p.demographics,
                        painPoints: p.painPoints,
                        resonanceDrivers: p.resonanceDrivers,
                        buyingCriteria: p.buyingCriteria,
                        createdAt: new Date().toISOString()
                    });
                }
            });
            const briefingPromise = this.briefingAgent.run(workspaceId, companyName, industry, enrichedDescription, compCtx, threatCtx, oppCtx).then(async (b) => {
                await db_1.db.saveExecutiveBriefing({
                    id: crypto.randomUUID(),
                    workspaceId,
                    subject: b.subject,
                    summary: b.summary,
                    section1_threats: b.section1_threats,
                    section2_opportunities: b.section2_opportunities,
                    section3_recommendations: b.section3_recommendations,
                    createdAt: new Date().toISOString()
                });
            });
            const reportsPromise = this.reportAgent.run(workspaceId, companyName, industry, enrichedDescription, competitorsList).then(async (rep) => {
                await db_1.db.saveStrategicReport({
                    id: crypto.randomUUID(),
                    workspaceId,
                    factors: rep.factors,
                    marketShareForecast: rep.marketShareForecast,
                    createdAt: new Date().toISOString()
                });
            });
            await Promise.all([
                customerPromise,
                briefingPromise,
                reportsPromise
            ]);
            // Write final successful orchestrator log
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'Orchestrator',
                type: 'success',
                message: `🏁 Multi-Agent Orchestration complete! All strategic intelligence profiles compiled, indexed, and synchronized successfully.`
            });
            return true;
        }
        catch (error) {
            console.error('Orchestrator fatal error:', error);
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'Orchestrator',
                type: 'error',
                message: `❌ Orchestrator fatal failure: ${error.message}`
            });
            return false;
        }
    }
}
exports.AgentOrchestrator = AgentOrchestrator;
exports.orchestrator = new AgentOrchestrator();
exports.default = exports.orchestrator;
