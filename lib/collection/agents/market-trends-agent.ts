/**
 * Market Trends Agent - Monitors industry trends, emerging technologies, and market shifts
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, LiveMarketTrend } from '@/types/collection';

export class MarketTrendsAgent extends BaseCollectionAgent {
  private trackedKeywords: Set<string> = new Set();
  private trendData: Map<string, TrendInfo> = new Map();

  constructor() {
    super('market-trends');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Build comprehensive keyword list for tracking
    const keywords = new Set([
      ...config.settings.keywords,
      ...config.companyProfile.competitors,
      ...config.companyProfile.keyProducts,
      ...config.companyProfile.technologies,
      config.companyProfile.industry,
      ...this.getIndustryKeywords(config.companyProfile.industry)
    ]);

    this.trackedKeywords = new Set(
      Array.from(keywords)
        .filter(Boolean)
        .map(k => k.toLowerCase().trim())
    );

    this.log(`Configured tracking for ${this.trackedKeywords.size} keywords`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting market trends collection');
    
    // Initialize trend data for all tracked keywords
    for (const keyword of this.trackedKeywords) {
      this.trendData.set(keyword, {
        keyword,
        currentStrength: 50,
        direction: 'stable',
        volume: 0,
        history: [],
        sources: [],
        relatedKeywords: [],
        lastUpdate: new Date()
      });
    }
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping market trends collection');
    this.trendData.clear();
  }

  protected async collect(): Promise<LiveMarketTrend[]> {
    const trends: LiveMarketTrend[] = [];

    // Analyze trends for each keyword
    for (const keyword of this.trackedKeywords) {
      try {
        const trendData = await this.analyzeTrend(keyword);
        if (trendData) {
          trends.push(trendData);
        }
      } catch (error) {
        this.log(`Failed to analyze trend for keyword: ${keyword} - ${error}`);
      }
    }

    // Identify emerging trends
    const emergingTrends = await this.identifyEmergingTrends();
    trends.push(...emergingTrends);

    return trends;
  }

  private async analyzeTrend(keyword: string): Promise<LiveMarketTrend | null> {
    const existingTrend = this.trendData.get(keyword);
    if (!existingTrend) return null;

    // Simulate trend analysis (in production, use Google Trends API, social media APIs, etc.)
    const mockTrendData = await this.simulateTrendAnalysis(keyword);

    // Update trend information
    existingTrend.volume = mockTrendData.volume;
    existingTrend.currentStrength = mockTrendData.strength;
    existingTrend.direction = mockTrendData.direction;
    existingTrend.sources = mockTrendData.sources;
    existingTrend.lastUpdate = new Date();

    // Add to history
    existingTrend.history.push({
      timestamp: new Date(),
      strength: mockTrendData.strength,
      volume: mockTrendData.volume
    });

    // Keep only last 30 data points
    if (existingTrend.history.length > 30) {
      existingTrend.history = existingTrend.history.slice(-30);
    }

    this.trendData.set(keyword, existingTrend);

    // Calculate relevance score
    const relevanceScore = this.calculateTrendRelevance(keyword, mockTrendData);

    // Only return trends with significant relevance
    if (relevanceScore < 30) return null;

    return {
      id: `trend-${keyword.replace(/\s+/g, '-')}-${Date.now()}`,
      keyword,
      industry: this.config?.companyProfile.industry || 'Technology',
      trendStrength: mockTrendData.strength,
      direction: mockTrendData.direction,
      volume: mockTrendData.volume,
      sources: mockTrendData.sources,
      relatedKeywords: await this.findRelatedKeywords(keyword),
      lastUpdate: new Date(),
      relevanceScore
    };
  }

  private async simulateTrendAnalysis(keyword: string): Promise<MockTrendData> {
    // Simulate realistic trend data
    const baseStrength = 30 + Math.random() * 40; // 30-70 base range
    const volatility = Math.random() * 20 - 10; // -10 to +10 change
    const strength = Math.max(0, Math.min(100, baseStrength + volatility));

    // Determine direction based on strength changes
    let direction: 'up' | 'down' | 'stable' = 'stable';
    if (volatility > 5) direction = 'up';
    else if (volatility < -5) direction = 'down';

    // Simulate volume based on keyword relevance
    const volume = Math.floor(Math.random() * 10000) + 100;

    // Mock data sources
    const sources = [
      'Google Trends',
      'Twitter API',
      'LinkedIn Insights',
      'Industry Reports',
      'News Analytics',
      'Social Media Monitor'
    ].slice(0, Math.floor(Math.random() * 4) + 2); // 2-5 sources

    return {
      strength,
      direction,
      volume,
      sources
    };
  }

  private calculateTrendRelevance(keyword: string, trendData: MockTrendData): number {
    if (!this.config) return 0;

    let relevance = 0;

    // Base relevance from trend strength
    relevance += trendData.strength * 0.3;

    // Boost for company-specific keywords
    if (this.config.companyProfile.competitors.some(c => 
      c.toLowerCase().includes(keyword) || keyword.includes(c.toLowerCase())
    )) {
      relevance += 25;
    }

    // Boost for product keywords
    if (this.config.companyProfile.keyProducts.some(p => 
      p.toLowerCase().includes(keyword) || keyword.includes(p.toLowerCase())
    )) {
      relevance += 20;
    }

    // Boost for technology keywords
    if (this.config.companyProfile.technologies.some(t => 
      t.toLowerCase().includes(keyword) || keyword.includes(t.toLowerCase())
    )) {
      relevance += 15;
    }

    // Boost for trending up
    if (trendData.direction === 'up') {
      relevance += 10;
    }

    // Boost for high volume
    if (trendData.volume > 5000) {
      relevance += 10;
    }

    return Math.min(100, relevance);
  }

  private async findRelatedKeywords(keyword: string): Promise<string[]> {
    // Mock related keyword discovery
    const relatedTerms = [
      `${keyword} AI`,
      `${keyword} platform`,
      `${keyword} technology`,
      `${keyword} market`,
      `${keyword} trends`,
      `${keyword} analysis`,
      `${keyword} solutions`,
      `${keyword} innovation`
    ];

    // Return 3-5 related terms
    return relatedTerms
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 3) + 3);
  }

  private async identifyEmergingTrends(): Promise<LiveMarketTrend[]> {
    const emergingTrends: LiveMarketTrend[] = [];

    // Mock emerging trend detection
    const emergingKeywords = [
      'AI automation',
      'quantum computing',
      'edge AI',
      'sustainable tech',
      'metaverse platforms',
      'blockchain integration',
      'IoT security',
      'digital twins'
    ];

    // Randomly surface emerging trends
    if (Math.random() > 0.7) {
      const emergingKeyword = emergingKeywords[Math.floor(Math.random() * emergingKeywords.length)];
      
      emergingTrends.push({
        id: `emerging-${emergingKeyword.replace(/\s+/g, '-')}-${Date.now()}`,
        keyword: emergingKeyword,
        industry: this.config?.companyProfile.industry || 'Technology',
        trendStrength: 75 + Math.random() * 25, // High strength for emerging trends
        direction: 'up',
        volume: Math.floor(Math.random() * 5000) + 2000,
        sources: ['TechCrunch', 'Gartner', 'MIT Technology Review'],
        relatedKeywords: await this.findRelatedKeywords(emergingKeyword),
        lastUpdate: new Date(),
        relevanceScore: 80 + Math.random() * 20 // High relevance
      });
    }

    return emergingTrends;
  }

  private getIndustryKeywords(industry: string): string[] {
    const industryKeywords: Record<string, string[]> = {
      'Technology': [
        'artificial intelligence', 'machine learning', 'cloud computing', 'cybersecurity',
        'blockchain', 'IoT', 'mobile apps', 'web development', 'DevOps', 'microservices'
      ],
      'SaaS': [
        'software as a service', 'subscription model', 'API integration', 'multi-tenancy',
        'scalability', 'user experience', 'customer success', 'recurring revenue'
      ],
      'Fintech': [
        'digital payments', 'cryptocurrency', 'robo-advisor', 'regulatory technology',
        'open banking', 'digital wallet', 'peer-to-peer lending', 'InsurTech'
      ],
      'Healthcare': [
        'telemedicine', 'digital health', 'medical AI', 'electronic health records',
        'precision medicine', 'clinical trials', 'health analytics', 'medical devices'
      ],
      'E-commerce': [
        'online retail', 'marketplace', 'digital marketing', 'customer analytics',
        'supply chain', 'mobile commerce', 'social commerce', 'personalization'
      ]
    };

    // Find matching industry
    for (const [key, keywords] of Object.entries(industryKeywords)) {
      if (industry.toLowerCase().includes(key.toLowerCase())) {
        return keywords;
      }
    }

    return industryKeywords['Technology']; // Default to technology keywords
  }

  // Public methods for dashboard integration
  getTopTrends(limit: number = 10): LiveMarketTrend[] {
    const allTrends: LiveMarketTrend[] = [];

    for (const [keyword, trendInfo] of this.trendData) {
      allTrends.push({
        id: `trend-${keyword.replace(/\s+/g, '-')}`,
        keyword,
        industry: this.config?.companyProfile.industry || 'Technology',
        trendStrength: trendInfo.currentStrength,
        direction: trendInfo.direction,
        volume: trendInfo.volume,
        sources: trendInfo.sources,
        relatedKeywords: trendInfo.relatedKeywords,
        lastUpdate: trendInfo.lastUpdate,
        relevanceScore: this.calculateTrendRelevance(keyword, {
          strength: trendInfo.currentStrength,
          direction: trendInfo.direction,
          volume: trendInfo.volume,
          sources: trendInfo.sources
        })
      });
    }

    return allTrends
      .filter(trend => trend.relevanceScore > 30)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);
  }

  getEmergingOpportunities(): Array<{keyword: string, strength: number, opportunity: string}> {
    return Array.from(this.trendData.entries())
      .filter(([, trend]) => trend.direction === 'up' && trend.currentStrength > 70)
      .map(([keyword, trend]) => ({
        keyword,
        strength: trend.currentStrength,
        opportunity: `Rising trend in ${keyword} presents market opportunity`
      }))
      .slice(0, 5);
  }
}

interface TrendInfo {
  keyword: string;
  currentStrength: number;
  direction: 'up' | 'down' | 'stable';
  volume: number;
  history: Array<{
    timestamp: Date;
    strength: number;
    volume: number;
  }>;
  sources: string[];
  relatedKeywords: string[];
  lastUpdate: Date;
}

interface MockTrendData {
  strength: number;
  direction: 'up' | 'down' | 'stable';
  volume: number;
  sources: string[];
}