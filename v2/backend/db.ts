import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

// ==========================================
// Database Models & TypeScript Interfaces
// ==========================================

export interface DbUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  passwordHash: string;
  role: 'MEMBER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
  activeOrganizationId?: string;
}

export interface DbOrganization {
  id: string;
  name: string;
  slug: string;
  plan: 'STARTER' | 'PRO' | 'ENTERPRISE';
  createdAt: string;
  updatedAt: string;
}

export interface DbWorkspace {
  id: string;
  organizationId: string;
  name: string;
  industry: string;
  website?: string;
  stage: string;
  country: string;
  teamSize: string;
  revenue?: string;
  growth?: string;
  customers?: string;
  description?: string;
  knownCompetitors?: string;
  targetAudience?: string;
  fundingAmount?: string;
  techStack?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbCompetitor {
  id: string;
  workspaceId: string;
  name: string;
  domain: string;
  description: string;
  threatScore: number;
  growth: number;
  logo?: string;
  overview?: string;
  products?: string;
  pricing?: string;
  funding?: string;
  hiring?: string;
  news?: string;
  timelineEntries?: { date: string; title: string; type: string; description: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface DbMarketTrend {
  id: string;
  workspaceId: string;
  trend: string;
  direction: 'rising' | 'falling' | 'stable';
  magnitude: string;
  timeframe: string;
  implications_for_client: string;
  createdAt: string;
}

export interface DbFundingRound {
  id: string;
  workspaceId: string;
  companyName: string;
  roundType: string;
  amount: string;
  date: string;
  investors: string[];
  strategicImplications: string;
  createdAt: string;
}

export interface DbThreatAlert {
  id: string;
  workspaceId: string;
  type: 'competitive' | 'market' | 'regulatory' | 'technology';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source: string;
  competitor?: string;
  actionRequired: boolean;
  recommendations: string[];
  createdAt: string;
}

export interface DbMarketOpportunity {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  confidence: number;
  marketSize: string;
  difficulty: 'low' | 'medium' | 'high';
  timeframe: 'immediate' | 'short' | 'medium' | 'long';
  source: string;
  evidence: string[];
  recommendations: string[];
  createdAt: string;
}

export interface DbChatMessage {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface DbAgentLog {
  id: string;
  workspaceId: string;
  timestamp: string;
  agentName: string;
  type: 'info' | 'warning' | 'success' | 'error';
  message: string;
}

export interface DbCustomerProfile {
  id: string;
  workspaceId: string;
  personaName: string;
  roleType: string;
  demographics: string;
  painPoints: string[];
  resonanceDrivers: string[];
  buyingCriteria: string[];
  createdAt: string;
}

export interface DbExecutiveBriefing {
  id: string;
  workspaceId: string;
  subject: string;
  summary: string;
  section1_threats: string;
  section2_opportunities: string;
  section3_recommendations: string;
  createdAt: string;
}

export interface DbStrategicReport {
  id: string;
  workspaceId: string;
  factors: { factor: string; clientScore: number; competitorScores: Record<string, number> }[];
  marketShareForecast: { name: string; share: number; trend: string }[];
  createdAt: string;
}

// ==========================================
// PostgreSQL Database Class (Supabase-compatible)
// ==========================================

function getConnectionString(): string {
  return process.env.DATABASE_URL || process.env.DIRECT_URL || 'postgresql://postgres.ooqajfdyqueuqlstqvhf:Sarvagya%401234@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true';
}

async function getClient(): Promise<Client> {
  const client = new Client({ connectionString: getConnectionString() });
  await client.connect();
  return client;
}

class PostgresDatabase {
  // ==========================================
  // Users
  // ==========================================

  public async getUsers(): Promise<DbUser[]> {
    const client = await getClient();
    try {
      const result = await client.query(
        'SELECT id, email, name, avatar, password_hash as "passwordHash", role, active_organization_id as "activeOrganizationId", created_at as "createdAt", updated_at as "updatedAt" FROM v2_users ORDER BY created_at DESC'
      );
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async getUser(id: string): Promise<DbUser | null> {
    const client = await getClient();
    try {
      const result = await client.query(
        'SELECT id, email, name, avatar, password_hash as "passwordHash", role, active_organization_id as "activeOrganizationId", created_at as "createdAt", updated_at as "updatedAt" FROM v2_users WHERE id = $1',
        [id]
      );
      return result.rows[0] || null;
    } finally {
      await client.end();
    }
  }

  public async getUserByEmail(email: string): Promise<DbUser | null> {
    const client = await getClient();
    try {
      const result = await client.query(
        'SELECT id, email, name, avatar, password_hash as "passwordHash", role, active_organization_id as "activeOrganizationId", created_at as "createdAt", updated_at as "updatedAt" FROM v2_users WHERE email = $1',
        [email]
      );
      return result.rows[0] || null;
    } finally {
      await client.end();
    }
  }

  public async saveUser(user: DbUser): Promise<DbUser> {
    const client = await getClient();
    try {
      await client.query(
        `INSERT INTO v2_users (id, email, name, avatar, password_hash, role, active_organization_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email, name = EXCLUDED.name, avatar = EXCLUDED.avatar,
           password_hash = EXCLUDED.password_hash, role = EXCLUDED.role,
           active_organization_id = EXCLUDED.active_organization_id, updated_at = EXCLUDED.updated_at`,
        [user.id, user.email, user.name, user.avatar || null, user.passwordHash, user.role, user.activeOrganizationId || null, user.createdAt, user.updatedAt]
      );
      return user;
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Organizations
  // ==========================================

  public async getOrganizations(): Promise<DbOrganization[]> {
    const client = await getClient();
    try {
      const result = await client.query(
        'SELECT id, name, slug, plan, created_at as "createdAt", updated_at as "updatedAt" FROM v2_organizations ORDER BY created_at DESC'
      );
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async getOrganization(id: string): Promise<DbOrganization | null> {
    const client = await getClient();
    try {
      const result = await client.query('SELECT id, name, slug, plan, created_at as "createdAt", updated_at as "updatedAt" FROM v2_organizations WHERE id = $1', [id]);
      return result.rows[0] || null;
    } finally {
      await client.end();
    }
  }

  public async saveOrganization(org: DbOrganization): Promise<DbOrganization> {
    const client = await getClient();
    try {
      await client.query(
        `INSERT INTO v2_organizations (id, name, slug, plan, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug, plan = EXCLUDED.plan, updated_at = EXCLUDED.updated_at`,
        [org.id, org.name, org.slug, org.plan, org.createdAt, org.updatedAt]
      );
      return org;
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Workspaces
  // ==========================================

  public async getWorkspaces(): Promise<DbWorkspace[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, organization_id as "organizationId", name, industry, website, stage, country,
               team_size as "teamSize", revenue, growth, customers, description,
               known_competitors as "knownCompetitors", target_audience as "targetAudience",
               funding_amount as "fundingAmount", tech_stack as "techStack",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM v2_workspaces ORDER BY created_at DESC
      `);
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async getWorkspace(id: string): Promise<DbWorkspace | null> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, organization_id as "organizationId", name, industry, website, stage, country,
               team_size as "teamSize", revenue, growth, customers, description,
               known_competitors as "knownCompetitors", target_audience as "targetAudience",
               funding_amount as "fundingAmount", tech_stack as "techStack",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM v2_workspaces WHERE id = $1
      `, [id]);
      return result.rows[0] || null;
    } finally {
      await client.end();
    }
  }

  public async getWorkspaceByOrganization(orgId: string): Promise<DbWorkspace | null> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, organization_id as "organizationId", name, industry, website, stage, country,
               team_size as "teamSize", revenue, growth, customers, description,
               known_competitors as "knownCompetitors", target_audience as "targetAudience",
               funding_amount as "fundingAmount", tech_stack as "techStack",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM v2_workspaces WHERE organization_id = $1
      `, [orgId]);
      return result.rows[0] || null;
    } finally {
      await client.end();
    }
  }

  public async saveWorkspace(ws: DbWorkspace): Promise<DbWorkspace> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_workspaces (id, organization_id, name, industry, website, stage, country, team_size,
          revenue, growth, customers, description, known_competitors, target_audience, funding_amount, tech_stack, created_at, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
        ON CONFLICT (id) DO UPDATE SET
          organization_id = EXCLUDED.organization_id, name = EXCLUDED.name, industry = EXCLUDED.industry,
          website = EXCLUDED.website, stage = EXCLUDED.stage, country = EXCLUDED.country,
          team_size = EXCLUDED.team_size, revenue = EXCLUDED.revenue, growth = EXCLUDED.growth,
          customers = EXCLUDED.customers, description = EXCLUDED.description,
          known_competitors = EXCLUDED.known_competitors, target_audience = EXCLUDED.target_audience,
          funding_amount = EXCLUDED.funding_amount, tech_stack = EXCLUDED.tech_stack, updated_at = EXCLUDED.updated_at
      `, [ws.id, ws.organizationId, ws.name, ws.industry, ws.website || null, ws.stage, ws.country,
          ws.teamSize, ws.revenue || null, ws.growth || null, ws.customers || null,
          ws.description || null, ws.knownCompetitors || null, ws.targetAudience || null,
          ws.fundingAmount || null, ws.techStack || null, ws.createdAt, ws.updatedAt]);
      return ws;
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Competitors
  // ==========================================

  public async getCompetitors(workspaceId: string): Promise<DbCompetitor[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", name, domain, description, threat_score as "threatScore",
               growth, logo, overview, products, pricing, funding, hiring, news, timeline_entries as "timelineEntries",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM v2_competitors WHERE workspace_id = $1 ORDER BY threat_score DESC
      `, [workspaceId]);
      return result.rows.map(r => ({ ...r, timelineEntries: r.timelineEntries || undefined }));
    } finally {
      await client.end();
    }
  }

  public async getCompetitor(id: string): Promise<DbCompetitor | null> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", name, domain, description, threat_score as "threatScore",
               growth, logo, overview, products, pricing, funding, hiring, news, timeline_entries as "timelineEntries",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM v2_competitors WHERE id = $1
      `, [id]);
      const row = result.rows[0];
      if (!row) return null;
      return { ...row, timelineEntries: row.timelineEntries || undefined };
    } finally {
      await client.end();
    }
  }

  public async saveCompetitor(comp: DbCompetitor): Promise<DbCompetitor> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_competitors (id, workspace_id, name, domain, description, threat_score, growth,
          logo, overview, products, pricing, funding, hiring, news, timeline_entries, created_at, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, name = EXCLUDED.name, domain = EXCLUDED.domain,
          description = EXCLUDED.description, threat_score = EXCLUDED.threat_score,
          growth = EXCLUDED.growth, logo = EXCLUDED.logo, overview = EXCLUDED.overview,
          products = EXCLUDED.products, pricing = EXCLUDED.pricing, funding = EXCLUDED.funding,
          hiring = EXCLUDED.hiring, news = EXCLUDED.news, timeline_entries = EXCLUDED.timeline_entries,
          updated_at = EXCLUDED.updated_at
      `, [comp.id, comp.workspaceId, comp.name, comp.domain, comp.description, comp.threatScore, comp.growth,
          comp.logo || null, comp.overview || null, comp.products || null, comp.pricing || null,
          comp.funding || null, comp.hiring || null, comp.news || null,
          comp.timelineEntries ? JSON.stringify(comp.timelineEntries) : null,
          comp.createdAt, comp.updatedAt]);
      return comp;
    } finally {
      await client.end();
    }
  }

  public async deleteCompetitor(id: string): Promise<boolean> {
    const client = await getClient();
    try {
      const result = await client.query('DELETE FROM v2_competitors WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    } finally {
      await client.end();
    }
  }

  public async clearCompetitors(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_competitors WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Market Trends
  // ==========================================

  public async getMarketTrends(workspaceId: string): Promise<DbMarketTrend[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", trend, direction, magnitude, timeframe,
               implications_for_client, created_at as "createdAt"
        FROM v2_market_trends WHERE workspace_id = $1 ORDER BY created_at DESC
      `, [workspaceId]);
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async saveMarketTrend(trend: DbMarketTrend): Promise<DbMarketTrend> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_market_trends (id, workspace_id, trend, direction, magnitude, timeframe, implications_for_client, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, trend = EXCLUDED.trend, direction = EXCLUDED.direction,
          magnitude = EXCLUDED.magnitude, timeframe = EXCLUDED.timeframe,
          implications_for_client = EXCLUDED.implications_for_client
      `, [trend.id, trend.workspaceId, trend.trend, trend.direction, trend.magnitude, trend.timeframe, trend.implications_for_client, trend.createdAt]);
      return trend;
    } finally {
      await client.end();
    }
  }

  public async clearMarketTrends(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_market_trends WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Funding Rounds
  // ==========================================

  public async getFundingRounds(workspaceId: string): Promise<DbFundingRound[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", company_name as "companyName", round_type as "roundType",
               amount, date, investors, strategic_implications as "strategicImplications", created_at as "createdAt"
        FROM v2_funding_rounds WHERE workspace_id = $1 ORDER BY date DESC
      `, [workspaceId]);
      return result.rows.map(r => ({ ...r, investors: r.investors || [] }));
    } finally {
      await client.end();
    }
  }

  public async saveFundingRound(round: DbFundingRound): Promise<DbFundingRound> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_funding_rounds (id, workspace_id, company_name, round_type, amount, date, investors, strategic_implications, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, company_name = EXCLUDED.company_name,
          round_type = EXCLUDED.round_type, amount = EXCLUDED.amount, date = EXCLUDED.date,
          investors = EXCLUDED.investors, strategic_implications = EXCLUDED.strategic_implications
      `, [round.id, round.workspaceId, round.companyName, round.roundType, round.amount, round.date,
          JSON.stringify(round.investors), round.strategicImplications, round.createdAt]);
      return round;
    } finally {
      await client.end();
    }
  }

  public async clearFundingRounds(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_funding_rounds WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Threat Alerts
  // ==========================================

  public async getThreatAlerts(workspaceId: string): Promise<DbThreatAlert[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", type, severity, title, description, source,
               competitor, action_required as "actionRequired", recommendations, created_at as "createdAt"
        FROM v2_threat_alerts WHERE workspace_id = $1 ORDER BY created_at DESC
      `, [workspaceId]);
      return result.rows.map(r => ({ ...r, recommendations: r.recommendations || [] }));
    } finally {
      await client.end();
    }
  }

  public async saveThreatAlert(threat: DbThreatAlert): Promise<DbThreatAlert> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_threat_alerts (id, workspace_id, type, severity, title, description, source,
          competitor, action_required, recommendations, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, type = EXCLUDED.type, severity = EXCLUDED.severity,
          title = EXCLUDED.title, description = EXCLUDED.description, source = EXCLUDED.source,
          competitor = EXCLUDED.competitor, action_required = EXCLUDED.action_required,
          recommendations = EXCLUDED.recommendations
      `, [threat.id, threat.workspaceId, threat.type, threat.severity, threat.title, threat.description,
          threat.source, threat.competitor || null, threat.actionRequired,
          JSON.stringify(threat.recommendations), threat.createdAt]);
      return threat;
    } finally {
      await client.end();
    }
  }

  public async clearThreatAlerts(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_threat_alerts WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Market Opportunities
  // ==========================================

  public async getMarketOpportunities(workspaceId: string): Promise<DbMarketOpportunity[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", title, description, confidence, market_size as "marketSize",
               difficulty, timeframe, source, evidence, recommendations, created_at as "createdAt"
        FROM v2_market_opportunities WHERE workspace_id = $1 ORDER BY confidence DESC
      `, [workspaceId]);
      return result.rows.map(r => ({ ...r, evidence: r.evidence || [], recommendations: r.recommendations || [] }));
    } finally {
      await client.end();
    }
  }

  public async saveMarketOpportunity(opp: DbMarketOpportunity): Promise<DbMarketOpportunity> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_market_opportunities (id, workspace_id, title, description, confidence, market_size,
          difficulty, timeframe, source, evidence, recommendations, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, title = EXCLUDED.title, description = EXCLUDED.description,
          confidence = EXCLUDED.confidence, market_size = EXCLUDED.market_size,
          difficulty = EXCLUDED.difficulty, timeframe = EXCLUDED.timeframe, source = EXCLUDED.source,
          evidence = EXCLUDED.evidence, recommendations = EXCLUDED.recommendations
      `, [opp.id, opp.workspaceId, opp.title, opp.description, opp.confidence, opp.marketSize,
          opp.difficulty, opp.timeframe, opp.source, JSON.stringify(opp.evidence),
          JSON.stringify(opp.recommendations), opp.createdAt]);
      return opp;
    } finally {
      await client.end();
    }
  }

  public async clearMarketOpportunities(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_market_opportunities WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Chat Messages
  // ==========================================

  public async getChatMessages(workspaceId: string): Promise<DbChatMessage[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", user_id as "userId", role, content, timestamp
        FROM v2_chat_messages WHERE workspace_id = $1 ORDER BY timestamp ASC
      `, [workspaceId]);
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async saveChatMessage(msg: DbChatMessage): Promise<DbChatMessage> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_chat_messages (id, workspace_id, user_id, role, content, timestamp)
        VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, user_id = EXCLUDED.user_id,
          role = EXCLUDED.role, content = EXCLUDED.content, timestamp = EXCLUDED.timestamp
      `, [msg.id, msg.workspaceId, msg.userId, msg.role, msg.content, msg.timestamp]);
      return msg;
    } finally {
      await client.end();
    }
  }

  public async clearChatMessages(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_chat_messages WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Agent Logs
  // ==========================================

  public async getAgentLogs(workspaceId: string): Promise<DbAgentLog[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", timestamp, agent_name as "agentName", type, message
        FROM v2_agent_logs WHERE workspace_id = $1 ORDER BY timestamp DESC
      `, [workspaceId]);
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async addAgentLog(log: DbAgentLog): Promise<DbAgentLog> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_agent_logs (id, workspace_id, timestamp, agent_name, type, message)
        VALUES ($1,$2,$3,$4,$5,$6)
      `, [log.id, log.workspaceId, log.timestamp, log.agentName, log.type, log.message]);
      return log;
    } finally {
      await client.end();
    }
  }

  public async clearAgentLogs(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_agent_logs WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Customer Profiles
  // ==========================================

  public async getCustomerProfiles(workspaceId: string): Promise<DbCustomerProfile[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", persona_name as "personaName", role_type as "roleType",
               demographics, pain_points as "painPoints", resonance_drivers as "resonanceDrivers",
               buying_criteria as "buyingCriteria", created_at as "createdAt"
        FROM v2_customer_profiles WHERE workspace_id = $1 ORDER BY created_at DESC
      `, [workspaceId]);
      return result.rows.map(r => ({
        ...r, painPoints: r.painPoints || [], resonanceDrivers: r.resonanceDrivers || [], buyingCriteria: r.buyingCriteria || [],
      }));
    } finally {
      await client.end();
    }
  }

  public async saveCustomerProfile(profile: DbCustomerProfile): Promise<DbCustomerProfile> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_customer_profiles (id, workspace_id, persona_name, role_type, demographics,
          pain_points, resonance_drivers, buying_criteria, created_at)
        VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, persona_name = EXCLUDED.persona_name,
          role_type = EXCLUDED.role_type, demographics = EXCLUDED.demographics,
          pain_points = EXCLUDED.pain_points, resonance_drivers = EXCLUDED.resonance_drivers,
          buying_criteria = EXCLUDED.buying_criteria
      `, [profile.id, profile.workspaceId, profile.personaName, profile.roleType, profile.demographics,
          JSON.stringify(profile.painPoints), JSON.stringify(profile.resonanceDrivers),
          JSON.stringify(profile.buyingCriteria), profile.createdAt]);
      return profile;
    } finally {
      await client.end();
    }
  }

  public async clearCustomerProfiles(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_customer_profiles WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Executive Briefings
  // ==========================================

  public async getExecutiveBriefings(workspaceId: string): Promise<DbExecutiveBriefing[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", subject, summary,
               section1_threats, section2_opportunities, section3_recommendations, created_at as "createdAt"
        FROM v2_executive_briefings WHERE workspace_id = $1 ORDER BY created_at DESC
      `, [workspaceId]);
      return result.rows;
    } finally {
      await client.end();
    }
  }

  public async saveExecutiveBriefing(briefing: DbExecutiveBriefing): Promise<DbExecutiveBriefing> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_executive_briefings (id, workspace_id, subject, summary,
          section1_threats, section2_opportunities, section3_recommendations, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, subject = EXCLUDED.subject, summary = EXCLUDED.summary,
          section1_threats = EXCLUDED.section1_threats, section2_opportunities = EXCLUDED.section2_opportunities,
          section3_recommendations = EXCLUDED.section3_recommendations
      `, [briefing.id, briefing.workspaceId, briefing.subject, briefing.summary,
          briefing.section1_threats, briefing.section2_opportunities, briefing.section3_recommendations, briefing.createdAt]);
      return briefing;
    } finally {
      await client.end();
    }
  }

  public async clearExecutiveBriefings(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_executive_briefings WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Strategic Reports
  // ==========================================

  public async getStrategicReports(workspaceId: string): Promise<DbStrategicReport[]> {
    const client = await getClient();
    try {
      const result = await client.query(`
        SELECT id, workspace_id as "workspaceId", factors, market_share_forecast as "marketShareForecast", created_at as "createdAt"
        FROM v2_strategic_reports WHERE workspace_id = $1 ORDER BY created_at DESC
      `, [workspaceId]);
      return result.rows.map(r => ({ ...r, factors: r.factors || [], marketShareForecast: r.marketShareForecast || [] }));
    } finally {
      await client.end();
    }
  }

  public async saveStrategicReport(report: DbStrategicReport): Promise<DbStrategicReport> {
    const client = await getClient();
    try {
      await client.query(`
        INSERT INTO v2_strategic_reports (id, workspace_id, factors, market_share_forecast, created_at)
        VALUES ($1,$2,$3::jsonb,$4::jsonb,$5)
        ON CONFLICT (id) DO UPDATE SET
          workspace_id = EXCLUDED.workspace_id, factors = EXCLUDED.factors,
          market_share_forecast = EXCLUDED.market_share_forecast
      `, [report.id, report.workspaceId, JSON.stringify(report.factors), JSON.stringify(report.marketShareForecast), report.createdAt]);
      return report;
    } finally {
      await client.end();
    }
  }

  public async clearStrategicReports(workspaceId: string): Promise<void> {
    const client = await getClient();
    try {
      await client.query('DELETE FROM v2_strategic_reports WHERE workspace_id = $1', [workspaceId]);
    } finally {
      await client.end();
    }
  }

  // ==========================================
  // Data Migration Helper
  // ==========================================

  public async migrateFromJson(jsonData: any): Promise<{ migrated: number; errors: string[] }> {
    const errors: string[] = [];
    let migrated = 0;

    if (jsonData.organizations) {
      for (const [, org] of Object.entries(jsonData.organizations) as [string, any][]) {
        try {
          await this.saveOrganization({ id: org.id, name: org.name, slug: org.slug, plan: org.plan || 'STARTER', createdAt: org.createdAt || new Date().toISOString(), updatedAt: org.updatedAt || new Date().toISOString() });
          migrated++;
        } catch (e: any) { errors.push(`Organization ${org.id}: ${e.message}`); }
      }
    }
    if (jsonData.users) {
      for (const [, user] of Object.entries(jsonData.users) as [string, any][]) {
        try {
          await this.saveUser({ id: user.id, email: user.email, name: user.name, avatar: user.avatar, passwordHash: user.passwordHash || '', role: user.role || 'MEMBER', activeOrganizationId: user.activeOrganizationId, createdAt: user.createdAt || new Date().toISOString(), updatedAt: user.updatedAt || new Date().toISOString() });
          migrated++;
        } catch (e: any) { errors.push(`User ${user.id}: ${e.message}`); }
      }
    }
    if (jsonData.workspaces) {
      for (const [, ws] of Object.entries(jsonData.workspaces) as [string, any][]) {
        try {
          await this.saveWorkspace({ id: ws.id, organizationId: ws.organizationId, name: ws.name, industry: ws.industry || '', website: ws.website, stage: ws.stage || '', country: ws.country || '', teamSize: ws.teamSize || '', revenue: ws.revenue, growth: ws.growth, customers: ws.customers, description: ws.description, knownCompetitors: ws.knownCompetitors, targetAudience: ws.targetAudience, fundingAmount: ws.fundingAmount, techStack: ws.techStack, createdAt: ws.createdAt || new Date().toISOString(), updatedAt: ws.updatedAt || new Date().toISOString() });
          migrated++;
        } catch (e: any) { errors.push(`Workspace ${ws.id}: ${e.message}`); }
      }
    }
    if (jsonData.competitors) {
      for (const [, comp] of Object.entries(jsonData.competitors) as [string, any][]) {
        try {
          await this.saveCompetitor({ id: comp.id, workspaceId: comp.workspaceId, name: comp.name, domain: comp.domain, description: comp.description, threatScore: comp.threatScore || 0, growth: comp.growth || 0, logo: comp.logo, overview: comp.overview, products: comp.products, pricing: comp.pricing, funding: comp.funding, hiring: comp.hiring, news: comp.news, timelineEntries: comp.timelineEntries, createdAt: comp.createdAt || new Date().toISOString(), updatedAt: comp.updatedAt || new Date().toISOString() });
          migrated++;
        } catch (e: any) { errors.push(`Competitor ${comp.id}: ${e.message}`); }
      }
    }
    if (jsonData.trends) {
      for (const [, trend] of Object.entries(jsonData.trends) as [string, any][]) {
        try { await this.saveMarketTrend({ id: trend.id, workspaceId: trend.workspaceId, trend: trend.trend, direction: trend.direction, magnitude: trend.magnitude, timeframe: trend.timeframe, implications_for_client: trend.implications_for_client, createdAt: trend.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`Trend ${trend.id}: ${e.message}`); }
      }
    }
    if (jsonData.funding) {
      for (const [, round] of Object.entries(jsonData.funding) as [string, any][]) {
        try { await this.saveFundingRound({ id: round.id, workspaceId: round.workspaceId, companyName: round.companyName, roundType: round.roundType, amount: round.amount, date: round.date, investors: round.investors || [], strategicImplications: round.strategicImplications, createdAt: round.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`Funding ${round.id}: ${e.message}`); }
      }
    }
    if (jsonData.threats) {
      for (const [, threat] of Object.entries(jsonData.threats) as [string, any][]) {
        try { await this.saveThreatAlert({ id: threat.id, workspaceId: threat.workspaceId, type: threat.type, severity: threat.severity, title: threat.title, description: threat.description, source: threat.source, competitor: threat.competitor, actionRequired: threat.actionRequired || false, recommendations: threat.recommendations || [], createdAt: threat.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`Threat ${threat.id}: ${e.message}`); }
      }
    }
    if (jsonData.opportunities) {
      for (const [, opp] of Object.entries(jsonData.opportunities) as [string, any][]) {
        try { await this.saveMarketOpportunity({ id: opp.id, workspaceId: opp.workspaceId, title: opp.title, description: opp.description, confidence: opp.confidence || 0, marketSize: opp.marketSize, difficulty: opp.difficulty, timeframe: opp.timeframe, source: opp.source, evidence: opp.evidence || [], recommendations: opp.recommendations || [], createdAt: opp.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`Opportunity ${opp.id}: ${e.message}`); }
      }
    }
    if (jsonData.chatMessages) {
      for (const [, msg] of Object.entries(jsonData.chatMessages) as [string, any][]) {
        try { await this.saveChatMessage({ id: msg.id, workspaceId: msg.workspaceId, userId: msg.userId, role: msg.role, content: msg.content, timestamp: msg.timestamp || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`ChatMessage ${msg.id}: ${e.message}`); }
      }
    }
    if (jsonData.agentLogs) {
      for (const log of jsonData.agentLogs) {
        try { await this.addAgentLog({ id: log.id, workspaceId: log.workspaceId, timestamp: log.timestamp, agentName: log.agentName, type: log.type, message: log.message }); migrated++; }
        catch (e: any) { errors.push(`AgentLog ${log.id}: ${e.message}`); }
      }
    }
    if (jsonData.customerProfiles) {
      for (const [, profile] of Object.entries(jsonData.customerProfiles) as [string, any][]) {
        try { await this.saveCustomerProfile({ id: profile.id, workspaceId: profile.workspaceId, personaName: profile.personaName, roleType: profile.roleType, demographics: profile.demographics, painPoints: profile.painPoints || [], resonanceDrivers: profile.resonanceDrivers || [], buyingCriteria: profile.buyingCriteria || [], createdAt: profile.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`CustomerProfile ${profile.id}: ${e.message}`); }
      }
    }
    if (jsonData.executiveBriefings) {
      for (const [, briefing] of Object.entries(jsonData.executiveBriefings) as [string, any][]) {
        try { await this.saveExecutiveBriefing({ id: briefing.id, workspaceId: briefing.workspaceId, subject: briefing.subject, summary: briefing.summary, section1_threats: briefing.section1_threats, section2_opportunities: briefing.section2_opportunities, section3_recommendations: briefing.section3_recommendations, createdAt: briefing.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`ExecutiveBriefing ${briefing.id}: ${e.message}`); }
      }
    }
    if (jsonData.strategicReports) {
      for (const [, report] of Object.entries(jsonData.strategicReports) as [string, any][]) {
        try { await this.saveStrategicReport({ id: report.id, workspaceId: report.workspaceId, factors: report.factors || [], marketShareForecast: report.marketShareForecast || [], createdAt: report.createdAt || new Date().toISOString() }); migrated++; }
        catch (e: any) { errors.push(`StrategicReport ${report.id}: ${e.message}`); }
      }
    }

    return { migrated, errors };
  }
}

export const db = new PostgresDatabase();
export default db;