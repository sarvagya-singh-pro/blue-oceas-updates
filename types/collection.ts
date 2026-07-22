/**
 * Type definitions for the automated data collection system
 */

export interface CompanyProfile {
  id: string;
  name: string;
  industry: string;
  stage: string;
  country: string;
  teamSize: string;
  website?: string;
  description?: string;
  valueProposition?: string;
  businessModel?: string;
  
  // Arrays
  competitors: string[];
  targetMarkets: string[];
  keyProducts: string[];
  technologies: string[];
  competitiveAdvantages: string[];
  threats: string[];
  opportunities: string[];
  keyPersonnel: string[];
  partnerships: string[];
  
  // Financial
  revenue?: string;
  growth?: string;
  customers?: string;
  
  // Social presence
  socialMediaHandles?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
}

export interface MonitoringSettings {
  alertFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  alertChannels: ('email' | 'dashboard' | 'slack' | 'webhook')[];
  categories: {
    competitorTracking: boolean;
    marketTrends: boolean;
    fundingEvents: boolean;
    talentMovements: boolean;
    patentFilings: boolean;
    productLaunches: boolean;
    pricingChanges: boolean;
    newsMonitoring: boolean;
    socialSentiment: boolean;
    acquisitionTargets: boolean;
    regulatoryChanges: boolean;
    technologyTrends: boolean;
  };
  keywords: string[];
  competitors: string[];
  geographicFocus: string[];
}

export interface CollectionSession {
  id: string;
  companyId: string;
  profile: CompanyProfile;
  settings: MonitoringSettings;
  status: 'initializing' | 'running' | 'completed' | 'failed' | 'stopped';
  startedAt: Date;
  completedAt?: Date;
  updatedAt?: Date;
  agents: string[];
  progress: {
    overall: number;
    agents: Record<string, AgentProgress>;
    dataCollected: number;
    errors: number;
  };
  data: Record<string, any>;
  error?: string;
}

export interface AgentProgress {
  status: 'starting' | 'running' | 'completed' | 'failed';
  progress: number; // 0-100
  dataPoints: number;
  lastUpdate: Date;
  error?: string;
}

export interface CollectionStatus {
  sessionId: string;
  status: CollectionSession['status'];
  progress: CollectionSession['progress'];
  startedAt: Date;
  completedAt?: Date;
  agentCount: number;
  dataCollected: number;
  error?: string;
}

export interface AgentConfiguration {
  companyProfile: CompanyProfile;
  settings: MonitoringSettings;
  sessionId: string;
}

export abstract class CollectionAgent {
  protected config?: AgentConfiguration;
  protected isRunning: boolean = false;
  protected events: any; // EventEmitter

  constructor() {
    const EventEmitter = require('events');
    this.events = new EventEmitter();
  }

  on(event: string, listener: Function): void {
    this.events.on(event, listener);
  }

  emit(event: string, data?: any): void {
    this.events.emit(event, data);
  }

  abstract configure(config: AgentConfiguration): Promise<void>;
  abstract start(): Promise<void>;
  abstract stop(): Promise<void>;
  abstract getStatus(): AgentStatus;
}

export interface AgentStatus {
  isRunning: boolean;
  progress: number;
  dataCollected: number;
  lastUpdate?: Date;
  error?: string;
}

// Real-time data structures for dashboard
export interface LiveCompetitorData {
  id: string;
  name: string;
  domain?: string;
  lastUpdate: Date;
  threatScore: number;
  recentActivities: CompetitorActivity[];
  metrics: {
    webTraffic?: number;
    socialFollowers?: number;
    jobPostings?: number;
    patentCount?: number;
  };
}

export interface CompetitorActivity {
  id: string;
  type: 'product_launch' | 'price_change' | 'funding' | 'hiring' | 'news' | 'patent';
  title: string;
  description: string;
  source: string;
  url?: string;
  date: Date;
  impact: 'high' | 'medium' | 'low';
  confidence: number; // 0-100
}

export interface LiveMarketTrend {
  id: string;
  keyword: string;
  industry: string;
  trendStrength: number; // 0-100
  direction: 'up' | 'down' | 'stable';
  volume: number;
  sources: string[];
  relatedKeywords: string[];
  lastUpdate: Date;
  relevanceScore: number; // 0-100
}

export interface LiveFundingEvent {
  id: string;
  companyName: string;
  round: string;
  amount?: string;
  investors: string[];
  date: Date;
  source: string;
  relevanceScore: number; // 0-100
  competitorRelated: boolean;
  industryRelevant: boolean;
}

export interface LiveNewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: Date;
  sentiment: 'positive' | 'negative' | 'neutral';
  relevanceScore: number; // 0-100
  categories: string[];
  mentionedCompanies: string[];
  keywords: string[];
}

export interface LivePatentData {
  id: string;
  title: string;
  applicant: string;
  applicationNumber: string;
  publicationDate: Date;
  status: string;
  abstract: string;
  relevanceScore: number; // 0-100
  technologyAreas: string[];
  competitorRelated: boolean;
}

export interface LiveRegulatoryUpdate {
  id: string;
  title: string;
  agency: string;
  type: 'rule' | 'guidance' | 'enforcement' | 'proposal';
  summary: string;
  effectiveDate?: Date;
  industryImpact: string[];
  relevanceScore: number; // 0-100
  complianceRequired: boolean;
}

// Dashboard data structures
export interface LiveDashboardData {
  companyId: string;
  sessionId: string;
  lastUpdate: Date;
  status: CollectionSession['status'];
  
  // KPI widgets
  widgets: {
    activeCompetitors: number;
    threatEvents: number;
    marketSignals: number;
    fundingRounds: number;
    newPatents: number;
    newsItems: number;
  };
  
  // Recent data
  recentActivities: (CompetitorActivity | LiveNewsItem | LiveFundingEvent)[];
  topThrends: LiveMarketTrend[];
  competitorAlerts: CompetitorActivity[];
  opportunities: MarketOpportunity[];
  threats: ThreatAlert[];
  
  // Collection progress
  collectionProgress: {
    overall: number;
    agents: Record<string, AgentProgress>;
    dataPoints: number;
  };
}

export interface MarketOpportunity {
  id: string;
  title: string;
  description: string;
  confidence: number; // 0-100
  tamEstimate?: string;
  difficulty: 'low' | 'medium' | 'high';
  timeframe: 'immediate' | 'short' | 'medium' | 'long';
  source: 'trends' | 'competitor' | 'funding' | 'regulatory' | 'patent';
  recommendation: string;
  createdAt: Date;
  headline?: string; // Backward compatibility alias for title
}

export interface ThreatAlert {
  id: string;
  type: 'competitive' | 'regulatory' | 'market' | 'technology';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source: string;
  competitor?: string;
  recommendedAction: string;
  createdAt: Date;
  expiresAt?: Date;
  risk?: 'high' | 'medium' | 'low'; // Backward compatibility alias for severity
}

// WebSocket event types
export type WebSocketEvent = 
  | { type: 'collection-started'; data: { sessionId: string; companyId: string } }
  | { type: 'collection-progress'; data: { sessionId: string; progress: CollectionSession['progress'] } }
  | { type: 'collection-completed'; data: { sessionId: string } }
  | { type: 'new-competitor-activity'; data: CompetitorActivity }
  | { type: 'new-funding-event'; data: LiveFundingEvent }
  | { type: 'new-market-trend'; data: LiveMarketTrend }
  | { type: 'new-threat-alert'; data: ThreatAlert }
  | { type: 'new-opportunity'; data: MarketOpportunity }
  | { type: 'dashboard-update'; data: Partial<LiveDashboardData> };

export interface CollectionMetrics {
  sessionId: string;
  startTime: Date;
  totalDataPoints: number;
  agentMetrics: Record<string, {
    dataPoints: number;
    errors: number;
    lastSuccess: Date;
    averageResponseTime: number;
  }>;
  performanceMetrics: {
    memoryUsage: number;
    cpuUsage: number;
    apiCallsPerMinute: number;
    errorRate: number;
  };
}