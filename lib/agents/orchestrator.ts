/**
 * Agent Orchestrator - Coordinates specialized agents for unified intelligence collection.
 */

import { EventEmitter } from 'events';
import {
  AgentCategory,
  CompanyContext,
  IntelligenceData,
  ThreatAlert,
  MarketOpportunity,
  UnifiedAgent,
} from './unified-agent-system';
import {
  CompetitorIntelligenceAgent,
  MarketIntelligenceAgent,
  FundingIntelligenceAgent,
  NewsIntelligenceAgent,
  PatentsIntelligenceAgent,
} from './specialized-agents';

export class UnifiedAgentOrchestrator extends EventEmitter {
  private agents: Map<AgentCategory, UnifiedAgent> = new Map();
  private sessions: Map<string, CollectionSession> = new Map();
  private threatDetector: ThreatDetector;
  private opportunityDetector: OpportunityDetector;

  constructor() {
    super();
    this.threatDetector = new ThreatDetector();
    this.opportunityDetector = new OpportunityDetector();
  }

  async startCollection(context: CompanyContext): Promise<string> {
    const sessionId = `session-${context.id}-${Date.now()}`;

    console.log(`Starting unified intelligence collection: ${sessionId}`);
    console.log(`Company: ${context.name} (${context.industry})`);
    console.log(`Categories: ${context.monitoringSettings.categories.join(', ')}`);

    // Initialize agents for enabled categories
    for (const category of context.monitoringSettings.categories) {
      try {
        const agent = AgentFactory.create(category, context);
        this.agents.set(category, agent);

        agent.on('data-collected', (data: IntelligenceData) => {
          this.processIntelligence(data, sessionId);
        });

        agent.on('error', (error) => {
          console.error(`Agent ${category} error:`, error);
        });

        await agent.start();
      } catch (error) {
        console.warn(`Skipping agent category "${category}:`, (error as Error).message);
      }
    }

    // Ensure workspace exists for this company
    await this.ensureWorkspace(context);

    // Create session
    const session: CollectionSession = {
      id: sessionId,
      context,
      startedAt: new Date(),
      status: 'running',
      agents: Array.from(this.agents.keys()),
      dataCollected: 0,
    };

    this.sessions.set(sessionId, session);

    return sessionId;
  }

  private async ensureWorkspace(context: CompanyContext): Promise<void> {
    try {
      const prismaModule = await import('@/lib/prisma');
      const prismaClient = (prismaModule as any).prisma || (prismaModule as any).default;
      if (!prismaClient) return;

      const existing = await prismaClient.workspace.findFirst({
        where: {
          OR: [
            { id: context.id },
            { name: context.name }
          ]
        }
      });

      if (!existing) {
        await prismaClient.workspace.create({
          data: {
            name: context.name,
            industry: context.industry,
            stage: context.stage,
            country: 'US',
            teamSize: '1-10',
            description: `Workspace for ${context.name}`,
            metadata: {
              companyId: context.id,
              competitors: context.competitors,
              keywords: context.keywords,
              technologies: context.technologies
            }
          }
        });
        console.log(`Created workspace for ${context.name}`);
      }
    } catch (error) {
      console.warn('Could not ensure workspace:', (error as Error).message);
    }
  }

  private async processIntelligence(data: IntelligenceData, sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.dataCollected++;
      session.lastUpdate = new Date();
    }

    await this.persistIntelligence(data, sessionId);

    const threats = await this.threatDetector.analyze(data);
    for (const threat of threats) {
      this.emit('threat-detected', threat);
    }

    const opportunities = await this.opportunityDetector.analyze(data);
    for (const opportunity of opportunities) {
      this.emit('opportunity-detected', opportunity);
    }

    this.emit('intelligence-collected', {
      sessionId,
      data,
      threats,
      opportunities,
    });
  }

  private async persistIntelligence(data: IntelligenceData, sessionId: string): Promise<void> {
    try {
      const prismaModule = await import('@/lib/prisma');
      const prismaClient = (prismaModule as any).prisma || (prismaModule as any).default;
      if (!prismaClient) return;

      const session = this.sessions.get(sessionId);
      const companyName = session?.context.name || 'Unknown';

      switch (data.category) {
        case 'competitor':
          await this.persistCompetitorData(data, companyName, prismaClient);
          break;
        case 'market':
          await this.persistMarketData(data, prismaClient);
          break;
        case 'funding':
          await this.persistFundingData(data, prismaClient);
          break;
        case 'news':
          await this.persistNewsData(data, prismaClient);
          break;
        case 'trends':
          await this.persistTrendData(data, prismaClient);
          break;
        default:
          await prismaClient.marketSignal.create({
            data: {
              signalId: `signal-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
              source: data.source,
              entityType: data.category,
              entityId: data.id,
              signalType: 'intelligence',
              payload: data.content as any,
              sentiment: data.confidence,
              relevanceScore: data.relevanceScore,
              observedAt: new Date(),
            }
          });
      }
    } catch (error) {
      console.error('Failed to persist intelligence:', error);
    }
  }

  private async persistCompetitorData(data: IntelligenceData, companyName: string, prismaClient: any): Promise<void> {
    const content = data.content as any;
    const aiData = content.data || content; // Handle both AI-generated and regular data
    
    const workspace = await prismaClient.workspace.findFirst({
      where: { name: companyName }
    });

    if (!workspace) return;

    const competitorName = aiData.name || content.competitor || data.source;
    const description = aiData.summary || aiData.description || content.summary || content.description || '';
    
    await prismaClient.competitor.upsert({
      where: { id: data.id },
      update: {
        name: competitorName,
        domain: aiData.domain || content.domain || '',
        description: description,
        threatScore: Math.floor(data.relevanceScore),
        growth: aiData.growth || content.growth || 0,
        updatedAt: new Date(),
      },
      create: {
        id: data.id,
        workspaceId: workspace.id,
        name: competitorName,
        domain: aiData.domain || content.domain || '',
        description: description,
        threatScore: Math.floor(data.relevanceScore),
        growth: aiData.growth || content.growth || 0,
        overview: aiData.marketPosition || '',
        products: aiData.strengths || [],
        pricing: aiData.weaknesses || [],
        funding: aiData.fundingStatus || '',
      }
    });
  }

  private async persistMarketData(data: IntelligenceData, prismaClient: any): Promise<void> {
    const content = data.content as any;

    await prismaClient.marketSignal.create({
      data: {
        signalId: `signal-${data.id}`,
        source: data.source,
        entityType: 'market',
        entityId: data.id,
        signalType: content.signalType || 'market intelligence',
        payload: content,
        sentiment: content.sentiment || data.confidence,
        relevanceScore: data.relevanceScore,
        observedAt: new Date(),
      }
    });
  }

  private async persistFundingData(data: IntelligenceData, prismaClient: any): Promise<void> {
    const content = data.content as any;

    await prismaClient.fundingEvent.create({
      data: {
        eventId: `funding-${data.id}`,
        companyName: content.companyName || content.company || 'Unknown',
        roundType: content.roundType || content.fundingType,
        amountUsd: content.amountUsd || content.amount,
        investors: content.investors || [],
        announcedAt: new Date(),
        source: data.source,
      }
    });
  }

  private async persistNewsData(data: IntelligenceData, prismaClient: any): Promise<void> {
    const content = data.content as any;

    await prismaClient.marketSignal.create({
      data: {
        signalId: `news-${data.id}`,
        source: data.source,
        entityType: 'news',
        entityId: data.id,
        signalType: 'news article',
        payload: {
          title: content.title,
          description: content.description,
          url: content.url,
          sentiment: content.sentiment,
        },
        sentiment: data.confidence,
        relevanceScore: data.relevanceScore,
        observedAt: new Date(),
      }
    });
  }

  private async persistTrendData(data: IntelligenceData, prismaClient: any): Promise<void> {
    const content = data.content as any;

    await prismaClient.trendSignal.create({
      data: {
        trendId: `trend-${data.id}`,
        keyword: content.keyword || data.source,
        source: data.source,
        searchVolume: content.searchVolume || content.volume,
        momentum: content.direction || 'stable',
        relatedQueries: content.relatedQueries || [],
        observedAt: new Date(),
      }
    });
  }

  getSession(sessionId: string): CollectionSession | undefined {
    return this.sessions.get(sessionId);
  }

  getActiveSession(): CollectionSession | undefined {
    for (const session of this.sessions.values()) {
      if (session.status === 'running') {
        return session;
      }
    }
    return undefined;
  }

  async stopCollection(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    for (const agent of this.agents.values()) {
      await agent.stop();
    }

    session.status = 'completed';
    session.completedAt = new Date();

    console.log(`Collection completed: ${sessionId}`);
  }

  async getCollectionStatus(companyId: string) {
    for (const session of this.sessions.values()) {
      if (session.context.id === companyId && session.status === 'running') {
        return {
          sessionId: session.id,
          status: session.status,
          progress: {
            overall: Math.min(100, Math.floor((session.dataCollected / 100) * 100)),
            agents: {},
            dataPoints: session.dataCollected,
          },
          startedAt: session.startedAt,
          completedAt: session.completedAt,
          agentCount: session.agents.length,
          dataCollected: session.dataCollected,
        };
      }
    }
    return null;
  }

  async triggerFullRefresh(companyId: string): Promise<{ success: boolean; message: string }> {
    try {
      let existingSession: CollectionSession | undefined;
      for (const session of this.sessions.values()) {
        if (session.context.id === companyId && session.status === 'running') {
          existingSession = session;
          break;
        }
      }

      if (existingSession) {
        await this.stopCollection(existingSession.id);
      }

      await this.clearOldData(companyId);

      const context = existingSession?.context;
      if (context) {
        const newSessionId = await this.startCollection(context);
        return {
          success: true,
          message: `Full refresh triggered. New session: ${newSessionId}`
        };
      }

      return {
        success: false,
        message: 'No existing context found for refresh. Start a new collection instead.'
      };
    } catch (error) {
      console.error('Refresh failed:', error);
      return {
        success: false,
        message: (error as Error).message
      };
    }
  }

  private async clearOldData(companyId: string): Promise<void> {
    try {
      const prismaModule = await import('@/lib/prisma');
      const prismaClient = (prismaModule as any).prisma || (prismaModule as any).default;
      if (!prismaClient) return;

      const workspace = await prismaClient.workspace.findFirst({
        where: { metadata: { path: ['companyId'], equals: companyId } }
      });

      if (!workspace) return;

      await prismaClient.competitor.deleteMany({
        where: { workspaceId: workspace.id }
      });

      await prismaClient.marketSignal.deleteMany({
        where: { 
          createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }
      });

      console.log(`Cleared old data for company: ${companyId}`);
    } catch (error) {
      console.warn('Could not clear old data:', (error as Error).message);
    }
  }
}

interface CollectionSession {
  id: string;
  context: CompanyContext;
  startedAt: Date;
  completedAt?: Date;
  lastUpdate?: Date;
  status: 'running' | 'completed' | 'failed';
  agents: AgentCategory[];
  dataCollected: number;
}

export class ThreatDetector {
  async analyze(data: IntelligenceData): Promise<ThreatAlert[]> {
    const threats: ThreatAlert[] = [];

    if (data.category === 'competitor' && data.relevanceScore > 80) {
      threats.push({
        id: `threat-${Date.now()}`,
        type: 'competitive',
        severity: data.confidence > 0.8 ? 'high' : 'medium',
        title: 'Competitive Activity Detected',
        description: `High-relevance competitor activity detected`,
        source: data.source,
        actionRequired: true,
        recommendations: ['Monitor closely', 'Assess strategic response'],
        createdAt: new Date(),
      });
    }

    return threats;
  }
}

export class OpportunityDetector {
  async analyze(data: IntelligenceData): Promise<MarketOpportunity[]> {
    const opportunities: MarketOpportunity[] = [];

    if (data.category === 'market' && data.relevanceScore > 70) {
      opportunities.push({
        id: `opp-${Date.now()}`,
        title: 'Market Opportunity Identified',
        description: 'High-relevance market signal detected',
        confidence: data.confidence * 100,
        marketSize: 'TBD',
        difficulty: 'medium',
        timeframe: 'short',
        source: data.category,
        evidence: ['Market data analysis'],
        recommendations: ['Further research', 'Validate opportunity'],
        createdAt: new Date(),
      });
    }

    return opportunities;
  }
}

export class AgentFactory {
  static create(category: AgentCategory, context: CompanyContext): UnifiedAgent {
    switch (category) {
      case 'competitor':
        return new CompetitorIntelligenceAgent(context);
      case 'market':
        return new MarketIntelligenceAgent(context);
      case 'funding':
        return new FundingIntelligenceAgent(context);
      case 'news':
        return new NewsIntelligenceAgent(context);
      case 'patents':
        return new PatentsIntelligenceAgent(context);
      case 'regulatory':
        return new NewsIntelligenceAgent(context);
      case 'trends':
        return new MarketIntelligenceAgent(context);
      case 'social':
        return new NewsIntelligenceAgent(context);
      default:
        throw new Error(`Unknown agent category: ${category}`);
    }
  }
}

export const unifiedOrchestrator = new UnifiedAgentOrchestrator();