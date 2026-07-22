// ==========================================
// Multi-Agent System Shared Types
// ==========================================

export interface AgentSignal {
  source: string;
  observedAt: string;
  payload: string;
}

export interface CompetitorAgentResult {
  competitorName: string;
  threatScore: number;
  growth: number;
  description: string;
  overview: string;
  products: string;
  pricing: string;
  funding: string;
  hiring: string;
  news: string;
  timelineEntries: {
    date: string;
    title: string;
    type: string;
    description: string;
  }[];
}

export interface MarketTrendAgentResult {
  trend: string;
  direction: 'rising' | 'falling' | 'stable';
  magnitude: 'high' | 'medium' | 'low';
  timeframe: string;
  implications_for_client: string;
}

export interface FundingAgentResult {
  companyName: string;
  roundType: string;
  amount: string;
  date: string;
  investors: string[];
  strategicImplications: string;
}

export interface ThreatAgentResult {
  type: 'competitive' | 'market' | 'regulatory' | 'technology';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source: string;
  competitor?: string;
  actionRequired: boolean;
  recommendations: string[];
}

export interface OpportunityAgentResult {
  title: string;
  description: string;
  confidence: number; // 0 to 1
  marketSize: string;
  difficulty: 'low' | 'medium' | 'high';
  timeframe: 'immediate' | 'short' | 'medium' | 'long';
  source: string;
  evidence: string[];
  recommendations: string[];
}

export interface AgentExecutionStatus {
  agentName: string;
  status: 'idle' | 'running' | 'success' | 'error';
  lastRun?: string;
  errorMessage?: string;
}

export interface CustomerAgentResult {
  personaName: string;
  roleType: string;
  demographics: string;
  painPoints: string[];
  resonanceDrivers: string[];
  buyingCriteria: string[];
}

export interface ExecutiveBriefingResult {
  subject: string;
  summary: string;
  section1_threats: string;
  section2_opportunities: string;
  section3_recommendations: string;
}

export interface StrategicReportResult {
  factors: { factor: string; clientScore: number; competitorScores: Record<string, number> }[];
  marketShareForecast: { name: string; share: number; trend: string }[];
}
