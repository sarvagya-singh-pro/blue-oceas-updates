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
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// ==========================================
// LocalJSON Database Class
// ==========================================
class LocalJSONDatabase {
    filePath;
    data;
    writePromise = Promise.resolve();
    constructor() {
        this.filePath = path.join(__dirname, 'data', 'db.json');
        this.data = this.createDefaultData();
        this.init();
    }
    createDefaultData() {
        return {
            users: {},
            organizations: {},
            workspaces: {},
            competitors: {},
            trends: {},
            funding: {},
            threats: {},
            opportunities: {},
            chatMessages: {},
            agentLogs: [],
            customerProfiles: {},
            executiveBriefings: {},
            strategicReports: {}
        };
    }
    init() {
        try {
            const dir = path.dirname(this.filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            if (fs.existsSync(this.filePath)) {
                const fileContent = fs.readFileSync(this.filePath, 'utf8');
                this.data = { ...this.createDefaultData(), ...JSON.parse(fileContent) };
            }
            else {
                this.saveSync();
            }
        }
        catch (error) {
            console.error('Failed to initialize local JSON Database:', error);
            this.data = this.createDefaultData();
        }
    }
    saveSync() {
        try {
            fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
        }
        catch (err) {
            console.error('Error writing database synchronously:', err);
        }
    }
    async save() {
        // Chain promises to prevent concurrent write collisions (write safety)
        this.writePromise = this.writePromise.then(() => {
            return new Promise((resolve, reject) => {
                fs.writeFile(this.filePath, JSON.stringify(this.data, null, 2), 'utf8', (err) => {
                    if (err) {
                        console.error('Error writing database asynchronously:', err);
                        reject(err);
                    }
                    else {
                        resolve();
                    }
                });
            });
        }).catch((err) => {
            console.error('Unhandled write error in database save queue:', err);
        });
        return this.writePromise;
    }
    // ==========================================
    // Generic CRUD Utilities
    // ==========================================
    async getUsers() {
        return Object.values(this.data.users);
    }
    async getUser(id) {
        return this.data.users[id] || null;
    }
    async getUserByEmail(email) {
        const user = Object.values(this.data.users).find((u) => u.email === email);
        return user || null;
    }
    async saveUser(user) {
        this.data.users[user.id] = user;
        await this.save();
        return user;
    }
    async getOrganizations() {
        return Object.values(this.data.organizations);
    }
    async getOrganization(id) {
        return this.data.organizations[id] || null;
    }
    async saveOrganization(org) {
        this.data.organizations[org.id] = org;
        await this.save();
        return org;
    }
    async getWorkspaces() {
        return Object.values(this.data.workspaces);
    }
    async getWorkspace(id) {
        return this.data.workspaces[id] || null;
    }
    async getWorkspaceByOrganization(orgId) {
        const ws = Object.values(this.data.workspaces).find((w) => w.organizationId === orgId);
        return ws || null;
    }
    async saveWorkspace(ws) {
        this.data.workspaces[ws.id] = ws;
        await this.save();
        return ws;
    }
    async getCompetitors(workspaceId) {
        return Object.values(this.data.competitors).filter((c) => c.workspaceId === workspaceId);
    }
    async getCompetitor(id) {
        return this.data.competitors[id] || null;
    }
    async saveCompetitor(comp) {
        this.data.competitors[comp.id] = comp;
        await this.save();
        return comp;
    }
    async deleteCompetitor(id) {
        if (this.data.competitors[id]) {
            delete this.data.competitors[id];
            await this.save();
            return true;
        }
        return false;
    }
    async clearCompetitors(workspaceId) {
        for (const id in this.data.competitors) {
            if (this.data.competitors[id].workspaceId === workspaceId) {
                delete this.data.competitors[id];
            }
        }
        await this.save();
    }
    async getMarketTrends(workspaceId) {
        return Object.values(this.data.trends).filter((t) => t.workspaceId === workspaceId);
    }
    async saveMarketTrend(trend) {
        this.data.trends[trend.id] = trend;
        await this.save();
        return trend;
    }
    async clearMarketTrends(workspaceId) {
        for (const id in this.data.trends) {
            if (this.data.trends[id].workspaceId === workspaceId) {
                delete this.data.trends[id];
            }
        }
        await this.save();
    }
    async getFundingRounds(workspaceId) {
        return Object.values(this.data.funding).filter((f) => f.workspaceId === workspaceId);
    }
    async saveFundingRound(round) {
        this.data.funding[round.id] = round;
        await this.save();
        return round;
    }
    async clearFundingRounds(workspaceId) {
        for (const id in this.data.funding) {
            if (this.data.funding[id].workspaceId === workspaceId) {
                delete this.data.funding[id];
            }
        }
        await this.save();
    }
    async getThreatAlerts(workspaceId) {
        return Object.values(this.data.threats).filter((t) => t.workspaceId === workspaceId);
    }
    async saveThreatAlert(threat) {
        this.data.threats[threat.id] = threat;
        await this.save();
        return threat;
    }
    async clearThreatAlerts(workspaceId) {
        for (const id in this.data.threats) {
            if (this.data.threats[id].workspaceId === workspaceId) {
                delete this.data.threats[id];
            }
        }
        await this.save();
    }
    async getMarketOpportunities(workspaceId) {
        return Object.values(this.data.opportunities).filter((o) => o.workspaceId === workspaceId);
    }
    async saveMarketOpportunity(opp) {
        this.data.opportunities[opp.id] = opp;
        await this.save();
        return opp;
    }
    async clearMarketOpportunities(workspaceId) {
        for (const id in this.data.opportunities) {
            if (this.data.opportunities[id].workspaceId === workspaceId) {
                delete this.data.opportunities[id];
            }
        }
        await this.save();
    }
    async getChatMessages(workspaceId) {
        return Object.values(this.data.chatMessages)
            .filter((m) => m.workspaceId === workspaceId)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }
    async saveChatMessage(msg) {
        this.data.chatMessages[msg.id] = msg;
        await this.save();
        return msg;
    }
    async clearChatMessages(workspaceId) {
        for (const id in this.data.chatMessages) {
            if (this.data.chatMessages[id].workspaceId === workspaceId) {
                delete this.data.chatMessages[id];
            }
        }
        await this.save();
    }
    async getAgentLogs(workspaceId) {
        return this.data.agentLogs
            .filter((l) => l.workspaceId === workspaceId)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // newest first
    }
    async addAgentLog(log) {
        this.data.agentLogs.push(log);
        // Keep logs list capped at 500 entries per workspace for space optimization
        if (this.data.agentLogs.length > 1000) {
            this.data.agentLogs = this.data.agentLogs.slice(-500);
        }
        await this.save();
        return log;
    }
    async clearAgentLogs(workspaceId) {
        this.data.agentLogs = this.data.agentLogs.filter((l) => l.workspaceId !== workspaceId);
        await this.save();
    }
    // --- Customer Profiles ---
    async getCustomerProfiles(workspaceId) {
        return Object.values(this.data.customerProfiles || {}).filter((c) => c.workspaceId === workspaceId);
    }
    async saveCustomerProfile(profile) {
        if (!this.data.customerProfiles)
            this.data.customerProfiles = {};
        this.data.customerProfiles[profile.id] = profile;
        await this.save();
        return profile;
    }
    async clearCustomerProfiles(workspaceId) {
        if (!this.data.customerProfiles)
            this.data.customerProfiles = {};
        for (const id in this.data.customerProfiles) {
            if (this.data.customerProfiles[id].workspaceId === workspaceId) {
                delete this.data.customerProfiles[id];
            }
        }
        await this.save();
    }
    // --- Executive Briefings ---
    async getExecutiveBriefings(workspaceId) {
        return Object.values(this.data.executiveBriefings || {}).filter((b) => b.workspaceId === workspaceId);
    }
    async saveExecutiveBriefing(briefing) {
        if (!this.data.executiveBriefings)
            this.data.executiveBriefings = {};
        this.data.executiveBriefings[briefing.id] = briefing;
        await this.save();
        return briefing;
    }
    async clearExecutiveBriefings(workspaceId) {
        if (!this.data.executiveBriefings)
            this.data.executiveBriefings = {};
        for (const id in this.data.executiveBriefings) {
            if (this.data.executiveBriefings[id].workspaceId === workspaceId) {
                delete this.data.executiveBriefings[id];
            }
        }
        await this.save();
    }
    // --- Strategic Reports ---
    async getStrategicReports(workspaceId) {
        return Object.values(this.data.strategicReports || {}).filter((r) => r.workspaceId === workspaceId);
    }
    async saveStrategicReport(report) {
        if (!this.data.strategicReports)
            this.data.strategicReports = {};
        this.data.strategicReports[report.id] = report;
        await this.save();
        return report;
    }
    async clearStrategicReports(workspaceId) {
        if (!this.data.strategicReports)
            this.data.strategicReports = {};
        for (const id in this.data.strategicReports) {
            if (this.data.strategicReports[id].workspaceId === workspaceId) {
                delete this.data.strategicReports[id];
            }
        }
        await this.save();
    }
}
exports.db = new LocalJSONDatabase();
exports.default = exports.db;
