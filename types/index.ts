export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'user';
  createdAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  expiresAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

// Consolidated Company Profile (combines old CompanyProfile with unified system)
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
  
  // Core data arrays
  competitors: string[];
  targetMarkets: string[];
  keyProducts: string[];
  technologies: string[];
  keywords: string[];
  
  // Additional profile data
  competitiveAdvantages?: string[];
  threats?: string[];
  opportunities?: string[];
  keyPersonnel?: KeyPersonnel[];
  partnerships?: string[];
  distributionChannels?: string[];
  
  // Financial data
  revenue?: string;
  growth?: string;
  customers?: string;
  fundingHistory?: FundingHistory[];
  
  // Settings and preferences
  socialMediaHandles?: SocialMediaHandles;
  complianceRequirements?: string[];
  dataPrivacyLevel?: 'public' | 'internal' | 'confidential';
  
  // Unified monitoring configuration
  monitoringSettings: UnifiedMonitoringSettings;
}

// Simplified monitoring settings that work with the unified agent system
export interface UnifiedMonitoringSettings {
  frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  categories: AgentCategory[];
  alertThresholds: Record<string, number>;
  alertChannels: ('email' | 'dashboard' | 'slack' | 'webhook')[];
  autoScaling: boolean;
  adaptiveCollection: boolean;
  keywords?: string[];
  geographicFocus?: string[];
}

export type AgentCategory = 
  | 'competitor' | 'market' | 'funding' | 'news' 
  | 'patents' | 'regulatory' | 'social' | 'trends';

// Keep existing supporting interfaces
export interface FundingHistory {
  round: string;
  amount: string;
  date: string;
  investors: string[];
  valuation?: string;
}

export interface KeyPersonnel {
  name: string;
  role: string;
  linkedIn?: string;
  background?: string;
}

export interface SocialMediaHandles {
  twitter?: string;
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  github?: string;
}

// Legacy monitoring settings for backward compatibility
export interface AutoMonitoringSettings {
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
  alertFrequency: 'realtime' | 'daily' | 'weekly';
  alertChannels: ('email' | 'dashboard' | 'slack' | 'webhook')[];
  keywordAlerts: string[];
  competitorAlerts: string[];
  geographicFocus: string[];
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: Omit<User, 'password'>;
  accessToken?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  children?: NavItem[];
}

export interface NotificationItem {
  id: string;
  type: 'competitor' | 'funding' | 'trend' | 'ai';
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface Competitor {
  id: string;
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
  timelineEntries?: Array<{
    date: string;
    title: string;
    description: string;
    type: 'product' | 'funding' | 'hiring' | 'partnership' | 'pricing' | 'other';
  }>;
}

export interface Opportunity {
  id: string;
  headline: string;
  confidence: number;
  tamEstimate: string;
  difficulty: 'Low' | 'Medium' | 'High';
  competition: number;
  recommendation: string;
}

export interface ThreatEvent {
  id: string;
  competitor: string;
  risk: 'high' | 'medium' | 'low';
  description: string;
  date: Date;
  title?: string;
  source?: string;
}

export interface FundingEvent {
  id: string;
  company: string;
  round: string;
  amount: string;
  date: Date;
  investor?: string;
}

// Collection system types
export type {
  CompanyProfile as CollectionCompanyProfile,
  MonitoringSettings,
  CollectionSession,
  AgentProgress,
  CollectionStatus,
  AgentConfiguration,
  CollectionAgent,
  AgentStatus,
  LiveCompetitorData,
  CompetitorActivity,
  LiveMarketTrend,
  LiveFundingEvent,
  LiveNewsItem,
  LivePatentData,
  LiveRegulatoryUpdate,
  LiveDashboardData,
  MarketOpportunity,
  ThreatAlert,
  WebSocketEvent,
  CollectionMetrics
} from './collection';
