"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const path = __importStar(require("path"));
const dotenv = __importStar(require("dotenv"));
const db_1 = require("./db");
const auth_1 = require("./auth");
const orchestrator_1 = require("./agents/orchestrator");
const copilot_1 = require("./agents/copilot");
const llm_1 = require("./agents/llm");
// Load environment variables
dotenv.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// ==========================================
// Express Configuration
// ==========================================
app.use((0, cors_1.default)({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
// Instantiate copilot agent
const copilotAgent = new copilot_1.CopilotAgent();
// ==========================================
// 1. Clerk-Like Authentication Endpoints
// ==========================================
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, name, orgName } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Email, password, and name are required' });
        }
        const existingUser = await db_1.db.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'A user with this email already exists' });
        }
        const userId = crypto.randomUUID();
        const orgId = crypto.randomUUID();
        const resolvedOrgName = orgName || `${name}'s Org`;
        // Create a default organization
        await db_1.db.saveOrganization({
            id: orgId,
            name: resolvedOrgName,
            slug: resolvedOrgName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            plan: 'STARTER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        // Create the user
        const newUser = {
            id: userId,
            email,
            name,
            passwordHash: (0, auth_1.hashPassword)(password),
            role: 'MEMBER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            activeOrganizationId: orgId
        };
        await db_1.db.saveUser(newUser);
        // Issue JWT cookie
        const token = (0, auth_1.generateToken)(newUser);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });
        return res.status(201).json({
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role,
                activeOrganizationId: newUser.activeOrganizationId
            }
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({ error: 'Internal registration server error' });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        const user = await db_1.db.getUserByEmail(email);
        if (!user || !(0, auth_1.verifyPassword)(password, user.passwordHash)) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }
        const token = (0, auth_1.generateToken)(user);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });
        return res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                activeOrganizationId: user.activeOrganizationId
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal login server error' });
    }
});
app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token');
    return res.json({ success: true, message: 'Logged out successfully' });
});
app.get('/api/auth/session', async (req, res) => {
    // Read session cookie directly
    const token = req.cookies?.token;
    if (!token) {
        return res.json({ user: null });
    }
    try {
        const decoded = require('./auth').decodeToken(token);
        if (!decoded || !decoded.userId) {
            return res.json({ user: null });
        }
        const user = await db_1.db.getUser(decoded.userId);
        if (!user) {
            return res.json({ user: null });
        }
        let organizationName = '';
        if (user.activeOrganizationId) {
            const org = await db_1.db.getOrganization(user.activeOrganizationId);
            if (org) {
                organizationName = org.name;
            }
        }
        return res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                activeOrganizationId: user.activeOrganizationId,
                organizationName
            }
        });
    }
    catch {
        return res.json({ user: null });
    }
});
// ==========================================
// 2. Protected Workspace & Onboarding Routes
// ==========================================
app.get('/api/workspace', auth_1.requireAuth, async (req, res) => {
    try {
        if (!req.organizationId) {
            return res.json({ workspace: null });
        }
        const workspace = await db_1.db.getWorkspaceByOrganization(req.organizationId);
        return res.json({ workspace });
    }
    catch (error) {
        console.error('Error fetching workspace:', error);
        return res.status(500).json({ error: 'Failed to retrieve workspace context' });
    }
});
app.post('/api/workspace', auth_1.requireAuth, async (req, res) => {
    try {
        const { name, industry, stage, country, teamSize, revenue, description, knownCompetitors, targetAudience, fundingAmount, techStack } = req.body;
        if (!name || !industry || !stage || !country || !teamSize) {
            return res.status(400).json({ error: 'Missing required workspace fields' });
        }
        if (!req.organizationId) {
            return res.status(400).json({ error: 'User does not belong to an active organization' });
        }
        let workspace = await db_1.db.getWorkspaceByOrganization(req.organizationId);
        const workspaceId = workspace?.id || crypto.randomUUID();
        const updatedWorkspace = {
            id: workspaceId,
            organizationId: req.organizationId,
            name,
            industry,
            stage,
            country,
            teamSize,
            revenue: revenue || 'N/A',
            description: description || '',
            knownCompetitors: knownCompetitors || '',
            targetAudience: targetAudience || '',
            fundingAmount: fundingAmount || '',
            techStack: techStack || '',
            createdAt: workspace?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        workspace = await db_1.db.saveWorkspace(updatedWorkspace);
        // 🚀 ASYNCHRONOUS MULTI-AGENT RUN: Trigger the agent orchestrator in a non-blocking background task!
        orchestrator_1.orchestrator.orchestrate(workspaceId).catch((err) => {
            console.error('Background multi-agent orchestration task encountered an error:', err);
        });
        return res.status(201).json({
            workspace,
            message: 'Workspace saved. Intelligence agents are now running in the background.'
        });
    }
    catch (error) {
        console.error('Error saving workspace:', error);
        return res.status(500).json({ error: 'Failed to configure workspace' });
    }
});
app.post('/api/workspace/re-analyze', auth_1.requireAuth, async (req, res) => {
    try {
        if (!req.workspaceId) {
            return res.status(400).json({ error: 'No active workspace found to analyze.' });
        }
        // Trigger in background
        orchestrator_1.orchestrator.orchestrate(req.workspaceId).catch((err) => {
            console.error('Background multi-agent orchestration re-analysis encountered an error:', err);
        });
        return res.json({
            success: true,
            message: 'Intelligence agents restarted successfully in the background.'
        });
    }
    catch (error) {
        console.error('Error triggering re-analysis:', error);
        return res.status(500).json({ error: 'Failed to restart intelligence agents' });
    }
});
// ==========================================
// 3. Strategic Intelligence Data Queries
// ==========================================
app.get('/api/dashboard', auth_1.requireAuth, async (req, res) => {
    try {
        if (!req.workspaceId) {
            return res.json({ data: null });
        }
        const competitors = await db_1.db.getCompetitors(req.workspaceId);
        const trends = await db_1.db.getMarketTrends(req.workspaceId);
        const funding = await db_1.db.getFundingRounds(req.workspaceId);
        const threats = await db_1.db.getThreatAlerts(req.workspaceId);
        const opportunities = await db_1.db.getMarketOpportunities(req.workspaceId);
        // Aggregate key indicators
        const totalCompetitors = competitors.length;
        const avgThreatScore = totalCompetitors > 0
            ? Math.round(competitors.reduce((sum, c) => sum + c.threatScore, 0) / totalCompetitors)
            : 0;
        const criticalThreats = threats.filter(t => t.severity === 'critical' || t.severity === 'high').length;
        const highConfidenceOpportunities = opportunities.filter(o => o.confidence >= 0.85).length;
        return res.json({
            metrics: {
                totalCompetitors,
                avgThreatScore,
                totalThreats: threats.length,
                criticalThreats,
                totalOpportunities: opportunities.length,
                highConfidenceOpportunities,
                totalTrends: trends.length,
                totalFundingRounds: funding.length
            },
            latestFundingRound: funding[0] || null,
            latestOpportunity: opportunities[0] || null,
            latestTrend: trends[0] || null
        });
    }
    catch (error) {
        console.error('Error loading dashboard aggregate:', error);
        return res.status(500).json({ error: 'Failed to compile dashboard intelligence.' });
    }
});
app.get('/api/competitors', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ competitors: [] });
    const competitors = await db_1.db.getCompetitors(req.workspaceId);
    return res.json({ competitors });
});
app.get('/api/competitors/:id', auth_1.requireAuth, async (req, res) => {
    const competitor = await db_1.db.getCompetitor(req.params.id);
    if (!competitor || competitor.workspaceId !== req.workspaceId) {
        return res.status(404).json({ error: 'Competitor profile not found' });
    }
    return res.json({ competitor });
});
app.get('/api/trends', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ trends: [] });
    const trends = await db_1.db.getMarketTrends(req.workspaceId);
    return res.json({ trends });
});
app.get('/api/funding', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ funding: [] });
    const funding = await db_1.db.getFundingRounds(req.workspaceId);
    return res.json({ funding });
});
app.get('/api/threats', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ threats: [] });
    const threats = await db_1.db.getThreatAlerts(req.workspaceId);
    return res.json({ threats });
});
app.get('/api/opportunities', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ opportunities: [] });
    const opportunities = await db_1.db.getMarketOpportunities(req.workspaceId);
    return res.json({ opportunities });
});
app.get('/api/logs', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ logs: [] });
    const logs = await db_1.db.getAgentLogs(req.workspaceId);
    return res.json({ logs });
});
app.get('/api/customer-profiles', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ customerProfiles: [] });
    const profiles = await db_1.db.getCustomerProfiles(req.workspaceId);
    return res.json({ customerProfiles: profiles });
});
app.get('/api/executive-briefings', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ executiveBriefing: null });
    const briefings = await db_1.db.getExecutiveBriefings(req.workspaceId);
    return res.json({ executiveBriefing: briefings[0] || null });
});
app.get('/api/strategic-reports', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ strategicReport: null });
    const reports = await db_1.db.getStrategicReports(req.workspaceId);
    return res.json({ strategicReport: reports[0] || null });
});
// ==========================================
// 4. Executive Copilot Strategic Chat API
// ==========================================
app.get('/api/chat', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId)
        return res.json({ messages: [] });
    const messages = await db_1.db.getChatMessages(req.workspaceId);
    return res.json({ messages });
});
app.post('/api/chat', auth_1.requireAuth, async (req, res) => {
    try {
        const { content } = req.body;
        if (!content || typeof content !== 'string') {
            return res.status(400).json({ error: 'Message content is required' });
        }
        if (!req.workspaceId || !req.user) {
            return res.status(400).json({ error: 'Active workspace required' });
        }
        const workspaceId = req.workspaceId;
        const userId = req.user.id;
        // 1. Fetch current chat history for model context
        const previousMessages = await db_1.db.getChatMessages(workspaceId);
        const history = previousMessages.map((m) => ({
            role: m.role,
            content: m.content
        }));
        // 2. Save new user message
        const userMessage = {
            id: crypto.randomUUID(),
            workspaceId,
            userId,
            role: 'user',
            content,
            timestamp: new Date().toISOString()
        };
        await db_1.db.saveChatMessage(userMessage);
        // 3. Trigger Copilot Agent
        const answer = await copilotAgent.chat(workspaceId, userId, history, content);
        // 4. Save assistant response
        const assistantMessage = {
            id: crypto.randomUUID(),
            workspaceId,
            userId,
            role: 'assistant',
            content: answer,
            timestamp: new Date().toISOString()
        };
        await db_1.db.saveChatMessage(assistantMessage);
        return res.status(201).json({ userMessage, assistantMessage });
    }
    catch (error) {
        console.error('Chat endpoint error:', error);
        return res.status(500).json({ error: 'Strategic copilot failed to formulate response' });
    }
});
app.post('/api/workspace/simulate', auth_1.requireAuth, async (req, res) => {
    try {
        const { scenario } = req.body;
        if (!scenario || typeof scenario !== 'string') {
            return res.status(400).json({ error: 'Simulation scenario is required' });
        }
        if (!req.workspaceId) {
            return res.status(400).json({ error: 'Active workspace required' });
        }
        const workspaceId = req.workspaceId;
        const workspace = await db_1.db.getWorkspace(workspaceId);
        if (!workspace) {
            return res.status(404).json({ error: 'Workspace not found' });
        }
        const competitors = await db_1.db.getCompetitors(workspaceId);
        const trends = await db_1.db.getMarketTrends(workspaceId);
        const funding = await db_1.db.getFundingRounds(workspaceId);
        const threats = await db_1.db.getThreatAlerts(workspaceId);
        const opportunities = await db_1.db.getMarketOpportunities(workspaceId);
        const compCtx = competitors.map((c) => `- ${c.name} (Threat: ${c.threatScore}/100, Growth: ${c.growth}%): ${c.description}`).join('\n');
        const trendCtx = trends.map((t) => `- Trend: ${t.trend} (${t.direction}): ${t.implications_for_client}`).join('\n');
        const threatCtx = threats.map((t) => `- [${t.severity.toUpperCase()}] ${t.title}: ${t.description}`).join('\n');
        const oppCtx = opportunities.map((o) => `- Opportunity: ${o.title} (Confidence: ${o.confidence * 100}%, Market: ${o.marketSize}, Difficulty: ${o.difficulty}): ${o.description}`).join('\n');
        const systemInstruction = `You are the Lead Strategy Simulation Agent at Blue Ocean.
Your task is to model hypothetical strategic scenarios, run market game theory simulations, and generate an executive-level strategic blueprint detailing the simulated outcome, projected market share shift, risk severity index, and actionable remediation steps.
Always respond in professional, strategic, clear executive tone using rich Markdown formatting.`;
        const prompt = `
Active Strategic Context:
Company: "${workspace.name}"
Industry: "${workspace.industry}"
Stage: "${workspace.stage}"
Description: "${workspace.description || 'N/A'}"

COMPETITORS:
${compCtx || 'No competitor records found.'}

MARKET TRENDS:
${trendCtx || 'No market trend records found.'}

ACTIVE THREATS:
${threatCtx || 'No threat records found.'}

MARKET OPPORTUNITIES:
${oppCtx || 'No market opportunity records found.'}

==============================================
HYPOTHETICAL SIMULATION SCENARIO:
"${scenario}"
==============================================

Run a comprehensive strategical simulation and return a JSON object with:
{
  "simulationAnalysis": "Your detailed strategic simulation and game-theory modeling in rich Markdown...",
  "riskSeverity": 1 to 100,
  "projectedMarketShareShift": "+X% or -X%"
}`;
        const result = await (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
        return res.json({
            success: true,
            simulationAnalysis: result?.simulationAnalysis || 'Simulation failed to generate.',
            riskSeverity: result?.riskSeverity || 50,
            projectedMarketShareShift: result?.projectedMarketShareShift || '0%'
        });
    }
    catch (error) {
        console.error('Simulation error:', error);
        return res.status(500).json({ error: 'Strategic simulator failed to model scenario' });
    }
});
app.delete('/api/chat', auth_1.requireAuth, async (req, res) => {
    if (!req.workspaceId) {
        return res.status(400).json({ error: 'Workspace ID required' });
    }
    await db_1.db.clearChatMessages(req.workspaceId);
    return res.json({ success: true, message: 'Chat history cleared' });
});
// ==========================================
// 5. Serving Frontend static assets (Production)
// ==========================================
let frontendPath = path.join(__dirname, '..', 'frontend', 'dist');
if (!require('fs').existsSync(frontendPath)) {
    frontendPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
}
if (require('fs').existsSync(frontendPath)) {
    app.use(express_1.default.static(frontendPath));
    app.get('*', (req, res) => {
        res.sendFile(path.join(frontendPath, 'index.html'));
    });
}
else {
    app.get('/', (req, res) => {
        res.send('Blue Ocean Platform v2 backend running successfully. Serve frontend via Vite in dev mode.');
    });
}
// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Blue Ocean v2 Backend Server initialized on port: ${PORT}`);
});
