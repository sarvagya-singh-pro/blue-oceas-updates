/**
 * Unified Agent System - Consolidates collection and research agents into a single autonomous system
 * Real data sources, intelligent automation, and self-healing capabilities
 */

import { EventEmitter } from 'events';
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// ===========================
// Unified Data Models
// ===========================

export interface CompanyContext {
  id: string;
  name: string;
  industry: string;
  competitors: string[];
  keywords: string[];
  technologies: string[];
  stage: string;
  monitoringSettings: MonitoringConfig;
}

export interface MonitoringConfig {
  frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  categories: AgentCategory[];
  alertThresholds: Record<string, number>;
  dataSources: DataSourceConfig[];
  autoScaling: boolean;
  adaptiveCollection: boolean;
}

export type AgentCategory = 
  | 'competitor' | 'market' | 'funding' | 'news' 
  | 'patents' | 'regulatory' | 'social' | 'trends';

export interface DataSourceConfig {
  name: string;
  type: 'api' | 'scraper' | 'feed' | 'database';
  endpoint: string;
  apiKey?: string;
  rateLimit: number;
  enabled: boolean;
}

export interface IntelligenceData {
  id: string;
  category: AgentCategory;
  source: string;
  content: any;
  confidence: number;
  relevanceScore: number;
  timestamp: Date;
  processed: boolean;
}

export interface ThreatAlert {
  id: string;
  type: 'competitive' | 'market' | 'regulatory' | 'technology';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source: string;
  competitor?: string;
  actionRequired: boolean;
  recommendations: string[];
  createdAt: Date;
  expiresAt?: Date;
}

export interface MarketOpportunity {
  id: string;
  title: string;
  description: string;
  confidence: number;
  marketSize: string;
  difficulty: 'low' | 'medium' | 'high';
  timeframe: 'immediate' | 'short' | 'medium' | 'long';
  source: AgentCategory;
  evidence: string[];
  recommendations: string[];
  createdAt: Date;
}

// ===========================
// Unified Agent Base Class
// ===========================

export abstract class UnifiedAgent extends EventEmitter {
  protected context: CompanyContext;
  protected isActive: boolean = false;
  protected lastRun?: Date;
  protected errorCount: number = 0;
  protected dataSources: DataSourceManager;
  protected aiAnalyzer: AIAnalyzer;
  
  constructor(
    protected agentType: AgentCategory,
    context: CompanyContext
  ) {
    super();
    this.context = context;
    this.dataSources = new DataSourceManager();
    this.aiAnalyzer = new AIAnalyzer();
  }

  async start(): Promise<void> {
    if (this.isActive) return;
    
    console.log(`🚀 Starting ${this.agentType} agent for ${this.context.name}`);
    
    try {
      await this.initializeDataSources();
      await this.onStart();
      
      this.isActive = true;
      this.scheduleCollection();
      
      this.emit('started', { agentType: this.agentType, context: this.context.id });
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  async stop(): Promise<void> {
    if (!this.isActive) return;
    
    this.isActive = false;
    await this.onStop();
    
    this.emit('stopped', { agentType: this.agentType });
  }

  protected async collect(): Promise<IntelligenceData[]> {
    if (!this.isActive) return [];
    
    try {
      this.emit('collection-started', { agentType: this.agentType });
      
      const rawData = await this.gatherRawData();
      const processedData = await this.processRawData(rawData);
      const intelligenceData = await this.analyzeWithAI(processedData);
      
      await this.storeData(intelligenceData);
      
      this.emit('collection-completed', { 
        agentType: this.agentType, 
        dataCount: intelligenceData.length 
      });
      
      this.lastRun = new Date();
      this.errorCount = 0; // Reset error count on successful run
      
      return intelligenceData;
      
    } catch (error) {
      this.handleError(error as Error);
      return [];
    }
  }

  protected scheduleCollection(): void {
    if (!this.isActive) return;
    
    const interval = this.getCollectionInterval();
    
    // Immediate collection
    this.collect();
    
    // Schedule recurring collections
    setTimeout(() => {
      if (this.isActive) {
        this.scheduleCollection();
      }
    }, interval);
  }

  protected getCollectionInterval(): number {
    const baseIntervals = {
      'realtime': 30_000,    // 30 seconds
      'hourly': 300_000,     // 5 minutes  
      'daily': 900_000,      // 15 minutes
      'weekly': 1_800_000    // 30 minutes
    };
    
    let interval = baseIntervals[this.context.monitoringSettings.frequency];
    
    // Adaptive collection - slow down if errors, speed up for high-value data
    if (this.errorCount > 0) {
      interval *= Math.min(this.errorCount, 5); // Max 5x slowdown
    }
    
    return interval;
  }

  protected handleError(error: Error): void {
    this.errorCount++;
    console.error(`❌ ${this.agentType} agent error:`, error.message);
    
    this.emit('error', {
      agentType: this.agentType,
      error: error.message,
      errorCount: this.errorCount,
      timestamp: new Date()
    });
    
    // Self-healing: restart after 3 consecutive errors
    if (this.errorCount >= 3) {
      console.log(`🔄 Self-healing: Restarting ${this.agentType} agent`);
      this.restart();
    }
  }

  protected async restart(): Promise<void> {
    await this.stop();
    await new Promise(resolve => setTimeout(resolve, 5000)); // 5-second cooldown
    await this.start();
  }

  // Abstract methods for specialized agents to implement
  protected abstract initializeDataSources(): Promise<void>;
  protected abstract onStart(): Promise<void>;
  protected abstract onStop(): Promise<void>;
  protected abstract gatherRawData(): Promise<any[]>;
  protected abstract processRawData(rawData: any[]): Promise<any[]>;
  
  protected async analyzeWithAI(data: any[]): Promise<IntelligenceData[]> {
    return this.aiAnalyzer.analyze(data, this.agentType, this.context);
  }
  
  protected async storeData(data: IntelligenceData[]): Promise<void> {
    // Store data in database and emit events
    for (const item of data) {
      this.emit('data-collected', item);
    }
  }
}

// ===========================
// Real Data Source Manager
// ===========================

export class DataSourceManager {
  private sources: Map<string, DataSource> = new Map();
  
  async addSource(config: DataSourceConfig): Promise<void> {
    const source = DataSourceFactory.create(config);
    this.sources.set(config.name, source);
  }
  
  async fetchData(sourceName: string, params: Record<string, any>): Promise<any> {
    const source = this.sources.get(sourceName);
    if (!source) {
      throw new Error(`Data source not found: ${sourceName}`);
    }
    
    return source.fetch(params);
  }
  
  getHealthySource(sourceNames: string[]): DataSource | null {
    for (const name of sourceNames) {
      const source = this.sources.get(name);
      if (source && source.isHealthy()) {
        return source;
      }
    }
    return null;
  }
}

export abstract class DataSource {
  protected config: DataSourceConfig;
  protected lastRequest?: Date;
  protected errorCount: number = 0;
  
  constructor(config: DataSourceConfig) {
    this.config = config;
  }
  
  async fetch(params: Record<string, any>): Promise<any> {
    if (!this.canMakeRequest()) {
      throw new Error(`Rate limit exceeded for ${this.config.name}`);
    }
    
    try {
      const data = await this.fetchImplementation(params);
      this.lastRequest = new Date();
      this.errorCount = 0;
      return data;
    } catch (error) {
      this.errorCount++;
      throw error;
    }
  }
  
  protected canMakeRequest(): boolean {
    if (!this.lastRequest) return true;
    
    const timeSinceLastRequest = Date.now() - this.lastRequest.getTime();
    const minInterval = (60 * 1000) / this.config.rateLimit; // Convert per-minute to milliseconds
    
    return timeSinceLastRequest >= minInterval;
  }
  
  isHealthy(): boolean {
    return this.errorCount < 3 && this.config.enabled;
  }
  
  protected abstract fetchImplementation(params: Record<string, any>): Promise<any>;
}

// ===========================
// Real Data Source Implementations
// ===========================

export class GoogleTrendsSource extends DataSource {
  protected async fetchImplementation(params: { keyword: string, region?: string }): Promise<any> {
    // Use Google Trends Unofficial API or serpapi
    const response = await fetch(`https://serpapi.com/search.json?engine=google_trends&q=${encodeURIComponent(params.keyword)}&api_key=${this.config.apiKey}`);
    
    if (!response.ok) {
      throw new Error(`Google Trends API error: ${response.status}`);
    }
    
    return response.json();
  }
}

export class NewsAPISource extends DataSource {
  protected async fetchImplementation(params: { query: string, from?: string }): Promise<any> {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(params.query)}&sortBy=publishedAt&apiKey=${this.config.apiKey}`
    );
    
    if (!response.ok) {
      throw new Error(`News API error: ${response.status}`);
    }
    
    return response.json();
  }
}

export class CrunchbaseSource extends DataSource {
  protected async fetchImplementation(params: { organizationName: string }): Promise<any> {
    // Use Crunchbase API or alternative funding data source
    const response = await fetch(
      `https://api.crunchbase.com/v3.1/organizations/${params.organizationName}?api_key=${this.config.apiKey}`
    );
    
    if (!response.ok) {
      throw new Error(`Crunchbase API error: ${response.status}`);
    }
    
    return response.json();
  }
}

export class RedditSource extends DataSource {
  protected async fetchImplementation(params: { subreddit: string, query: string }): Promise<any> {
    // Use Reddit API
    const response = await fetch(
      `https://www.reddit.com/r/${params.subreddit}/search.json?q=${encodeURIComponent(params.query)}&sort=new&limit=25`
    );
    
    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.status}`);
    }
    
    return response.json();
  }
}

export class DataSourceFactory {
  static create(config: DataSourceConfig): DataSource {
    switch (config.name) {
      case 'google-trends':
        return new GoogleTrendsSource(config);
      case 'news-api':
        return new NewsAPISource(config);
      case 'crunchbase':
        return new CrunchbaseSource(config);
      case 'reddit':
        return new RedditSource(config);
      default:
        throw new Error(`Unknown data source: ${config.name}`);
    }
  }
}

// ===========================
// AI Analysis Engine
// ===========================

export class AIAnalyzer {
  private model = google('models/gemini-1.5-pro');
  
  async analyze(
    data: any[], 
    category: AgentCategory, 
    context: CompanyContext
  ): Promise<IntelligenceData[]> {
    if (data.length === 0) return [];
    
    const analysisSchema = z.object({
      insights: z.array(z.object({
        content: z.any(),
        confidence: z.number().min(0).max(1),
        relevanceScore: z.number().min(0).max(100),
        keyFindings: z.array(z.string()),
        threats: z.array(z.string()),
        opportunities: z.array(z.string())
      }))
    });
    
    try {
      const result = await generateObject({
        model: this.model,
        schema: analysisSchema,
        prompt: `
          Analyze this ${category} data for ${context.name} (${context.industry} company).
          
          Company Context:
          - Competitors: ${context.competitors.join(', ')}
          - Technologies: ${context.technologies.join(', ')}
          - Keywords: ${context.keywords.join(', ')}
          
          Raw Data:
          ${JSON.stringify(data, null, 2)}
          
          Provide actionable intelligence with:
          1. Relevance scoring (0-100) based on company context
          2. Confidence assessment (0-1) 
          3. Key findings that matter for strategic decisions
          4. Competitive threats identified
          5. Market opportunities discovered
          
          Focus on actionable insights, not generic observations.
        `
      });
      
      return result.object.insights.map((insight, index) => ({
        id: `${category}-${Date.now()}-${index}`,
        category,
        source: 'ai-analysis',
        content: insight.content,
        confidence: insight.confidence,
        relevanceScore: insight.relevanceScore,
        timestamp: new Date(),
        processed: true
      }));
      
    } catch (error) {
      console.error('AI analysis failed:', error);
      return []; // Graceful fallback
    }
  }
}

// ===========================
// Agent Orchestrator
// ===========================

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
    
    console.log(`🚀 Starting unified intelligence collection: ${sessionId}`);
    console.log(`📊 Company: ${context.name} (${context.industry})`);
    console.log(`🎯 Categories: ${context.monitoringSettings.categories.join(', ')}`);
    
    // Initialize agents for enabled categories
    for (const category of context.monitoringSettings.categories) {
      const agent = AgentFactory.create(category, context);
      this.agents.set(category, agent);
      
      // Listen for agent events
      agent.on('data-collected', (data: IntelligenceData) => {
        this.processIntelligence(data, sessionId);
      });
      
      agent.on('error', (error) => {
        console.error(`Agent ${category} error:`, error);
      });
      
      await agent.start();
    }
    
    // Create session
    const session: CollectionSession = {
      id: sessionId,
      context,
      startedAt: new Date(),
      status: 'running',
      agents: Array.from(this.agents.keys()),
      dataCollected: 0
    };
    
    this.sessions.set(sessionId, session);
    
    return sessionId;
  }
  
  private async processIntelligence(data: IntelligenceData, sessionId: string): Promise<void> {
    // Update session stats
    const session = this.sessions.get(sessionId);
    if (session) {
      session.dataCollected++;
      session.lastUpdate = new Date();
    }
    
    // Real-time threat detection
    const threats = await this.threatDetector.analyze(data);
    for (const threat of threats) {
      this.emit('threat-detected', threat);
    }
    
    // Real-time opportunity detection  
    const opportunities = await this.opportunityDetector.analyze(data);
    for (const opportunity of opportunities) {
      this.emit('opportunity-detected', opportunity);
    }
    
    // Emit raw data
    this.emit('intelligence-collected', {
      sessionId,
      data,
      threats,
      opportunities
    });
  }
  
  getSession(sessionId: string): CollectionSession | undefined {
    return this.sessions.get(sessionId);
  }
  
  async stopCollection(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;
    
    // Stop all agents
    for (const agent of this.agents.values()) {
      await agent.stop();
    }
    
    session.status = 'completed';
    session.completedAt = new Date();
    
    console.log(`✅ Collection completed: ${sessionId}`);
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

// ===========================
// Threat & Opportunity Detection
// ===========================

export class ThreatDetector {
  async analyze(data: IntelligenceData): Promise<ThreatAlert[]> {
    // Real-time threat pattern detection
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
        createdAt: new Date()
      });
    }
    
    return threats;
  }
}

export class OpportunityDetector {
  async analyze(data: IntelligenceData): Promise<MarketOpportunity[]> {
    // Real-time opportunity identification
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
        createdAt: new Date()
      });
    }
    
    return opportunities;
  }
}

// Factory for creating specialized agents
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
      default:
        throw new Error(`Unknown agent category: ${category}`);
    }
  }
}

// Export singleton orchestrator
export const unifiedOrchestrator = new UnifiedAgentOrchestrator();