/**
 * Funding Events Agent - Monitors investment rounds, acquisitions, and IPO activities
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, LiveFundingEvent } from '@/types/collection';

export class FundingEventsAgent extends BaseCollectionAgent {
  private trackedCompanies: Set<string> = new Set();
  private industryKeywords: string[] = [];
  private recentEvents: Map<string, FundingEventInfo> = new Map();

  constructor() {
    super('funding-events');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Track competitors and related companies
    this.trackedCompanies = new Set([
      ...config.companyProfile.competitors,
      config.companyProfile.name
    ]);

    // Build industry-specific keywords for broader monitoring
    this.industryKeywords = this.buildIndustryKeywords(config.companyProfile.industry);

    this.log(`Configured monitoring for ${this.trackedCompanies.size} companies and industry: ${config.companyProfile.industry}`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting funding events collection');
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping funding events collection');
    this.recentEvents.clear();
  }

  protected async collect(): Promise<LiveFundingEvent[]> {
    const fundingEvents: LiveFundingEvent[] = [];

    try {
      // Monitor competitor funding activities
      const competitorEvents = await this.monitorCompetitorFunding();
      fundingEvents.push(...competitorEvents);

      // Monitor industry funding trends
      const industryEvents = await this.monitorIndustryFunding();
      fundingEvents.push(...industryEvents);

      // Monitor acquisition activities
      const acquisitionEvents = await this.monitorAcquisitions();
      fundingEvents.push(...acquisitionEvents);

      // Monitor IPO activities
      const ipoEvents = await this.monitorIPOs();
      fundingEvents.push(...ipoEvents);

      // Store recent events for trend analysis
      for (const event of fundingEvents) {
        this.recentEvents.set(event.id, {
          ...event,
          detectedAt: new Date()
        });
      }

      // Clean old events (keep only last 30 days)
      this.cleanupOldEvents();

      return fundingEvents;

    } catch (error) {
      this.log(`Error collecting funding events: ${error}`);
      return [];
    }
  }

  private async monitorCompetitorFunding(): Promise<LiveFundingEvent[]> {
    const events: LiveFundingEvent[] = [];

    // Simulate competitor funding monitoring
    for (const competitor of this.trackedCompanies) {
      if (Math.random() > 0.95) { // 5% chance per collection cycle
        const mockEvent = this.generateMockFundingEvent(competitor, true);
        events.push(mockEvent);
      }
    }

    return events;
  }

  private async monitorIndustryFunding(): Promise<LiveFundingEvent[]> {
    const events: LiveFundingEvent[] = [];

    // Simulate industry funding monitoring
    if (Math.random() > 0.8) { // 20% chance per collection cycle
      const mockCompany = this.generateMockCompanyName();
      const mockEvent = this.generateMockFundingEvent(mockCompany, false);
      events.push(mockEvent);
    }

    return events;
  }

  private async monitorAcquisitions(): Promise<LiveFundingEvent[]> {
    const events: LiveFundingEvent[] = [];

    // Simulate acquisition monitoring
    if (Math.random() > 0.98) { // 2% chance per collection cycle
      const acquirer = Array.from(this.trackedCompanies)[0] || 'TechCorp';
      const target = this.generateMockCompanyName();
      
      events.push({
        id: `acquisition-${Date.now()}-${Math.random()}`,
        companyName: target,
        round: 'Acquisition',
        amount: this.generateRandomAmount('acquisition'),
        investors: [acquirer],
        date: new Date(),
        source: 'TechCrunch',
        relevanceScore: 85,
        competitorRelated: this.trackedCompanies.has(acquirer),
        industryRelevant: true
      });
    }

    return events;
  }

  private async monitorIPOs(): Promise<LiveFundingEvent[]> {
    const events: LiveFundingEvent[] = [];

    // Simulate IPO monitoring
    if (Math.random() > 0.99) { // 1% chance per collection cycle
      const company = this.generateMockCompanyName();
      
      events.push({
        id: `ipo-${Date.now()}-${Math.random()}`,
        companyName: company,
        round: 'IPO',
        amount: this.generateRandomAmount('ipo'),
        investors: ['Public Markets'],
        date: new Date(),
        source: 'SEC Filings',
        relevanceScore: 75,
        competitorRelated: false,
        industryRelevant: true
      });
    }

    return events;
  }

  private generateMockFundingEvent(companyName: string, isCompetitor: boolean): LiveFundingEvent {
    const rounds = ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D', 'Growth'];
    const round = rounds[Math.floor(Math.random() * rounds.length)];
    
    const investors = this.generateMockInvestors(round);
    const amount = this.generateRandomAmount(round.toLowerCase());
    
    let relevanceScore = 50;
    if (isCompetitor) relevanceScore += 30;
    if (this.isStrategicRound(round)) relevanceScore += 15;
    relevanceScore = Math.min(100, relevanceScore);

    return {
      id: `funding-${companyName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`,
      companyName,
      round,
      amount,
      investors,
      date: new Date(),
      source: Math.random() > 0.5 ? 'Crunchbase' : 'PitchBook',
      relevanceScore,
      competitorRelated: isCompetitor,
      industryRelevant: true
    };
  }

  private generateMockInvestors(round: string): string[] {
    const investorPools = {
      'pre-seed': ['Precursor Ventures', 'Hustle Fund', 'Floodgate'],
      'seed': ['First Round Capital', 'Bessemer Venture Partners', 'NFX'],
      'series a': ['Sequoia Capital', 'Andreessen Horowitz', 'Greylock Partners'],
      'series b': ['Accel', 'Index Ventures', 'General Catalyst'],
      'series c': ['Tiger Global', 'Coatue Management', 'DST Global'],
      'growth': ['TPG Growth', 'General Atlantic', 'Silver Lake Partners']
    };

    const roundKey = round.toLowerCase().replace(/\s+/g, '-') as keyof typeof investorPools;
    const pool = investorPools[roundKey] || investorPools['seed'];
    
    // Return 1-3 investors
    const count = Math.floor(Math.random() * 3) + 1;
    return pool.sort(() => Math.random() - 0.5).slice(0, count);
  }

  private generateRandomAmount(roundType: string): string {
    const amounts = {
      'pre-seed': ['$250K', '$500K', '$750K', '$1M'],
      'seed': ['$2M', '$3M', '$5M', '$8M'],
      'series a': ['$10M', '$15M', '$20M', '$25M'],
      'series b': ['$30M', '$50M', '$75M', '$100M'],
      'series c': ['$100M', '$150M', '$200M', '$300M'],
      'growth': ['$200M', '$400M', '$600M', '$1B'],
      'acquisition': ['$50M', '$100M', '$500M', '$1B', '$5B'],
      'ipo': ['$100M', '$500M', '$1B', '$2B']
    };

    const pool = amounts[roundType as keyof typeof amounts] || amounts['seed'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private generateMockCompanyName(): string {
    const prefixes = ['Smart', 'Tech', 'Data', 'Cloud', 'AI', 'Cyber', 'Digital', 'Next', 'Future', 'Quantum'];
    const suffixes = ['Labs', 'Systems', 'Solutions', 'Dynamics', 'Works', 'Tech', 'AI', 'Hub', 'Flow', 'Stream'];
    
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    return `${prefix}${suffix}`;
  }

  private isStrategicRound(round: string): boolean {
    return ['Series C', 'Series D', 'Growth', 'IPO', 'Acquisition'].includes(round);
  }

  private buildIndustryKeywords(industry: string): string[] {
    const keywordMap: Record<string, string[]> = {
      'Technology': ['SaaS', 'AI', 'machine learning', 'cloud', 'software', 'platform'],
      'Fintech': ['payments', 'banking', 'financial', 'crypto', 'blockchain', 'lending'],
      'Healthcare': ['health tech', 'biotech', 'medical', 'pharma', 'digital health'],
      'E-commerce': ['retail tech', 'marketplace', 'commerce', 'logistics', 'supply chain'],
      'Enterprise': ['B2B', 'enterprise software', 'productivity', 'collaboration']
    };

    // Find matching keywords
    for (const [key, keywords] of Object.entries(keywordMap)) {
      if (industry.toLowerCase().includes(key.toLowerCase())) {
        return keywords;
      }
    }

    return keywordMap['Technology']; // Default
  }

  private cleanupOldEvents(): void {
    const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
    
    for (const [eventId, event] of this.recentEvents) {
      if (event.detectedAt < cutoffDate) {
        this.recentEvents.delete(eventId);
      }
    }
  }

  // Public methods for dashboard integration
  getRecentFunding(limit: number = 10): LiveFundingEvent[] {
    return Array.from(this.recentEvents.values())
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, limit);
  }

  getCompetitorFunding(): LiveFundingEvent[] {
    return Array.from(this.recentEvents.values())
      .filter(event => event.competitorRelated)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  getFundingTrends(): {
    totalAmount: string;
    roundCount: number;
    averageRound: string;
    topInvestors: string[];
  } {
    const events = Array.from(this.recentEvents.values());
    
    // Calculate total funding (simplified calculation)
    const totalRounds = events.length;
    const topInvestors = events
      .flatMap(e => e.investors)
      .reduce((acc, investor) => {
        acc[investor] = (acc[investor] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    const sortedInvestors = Object.entries(topInvestors)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name]) => name);

    return {
      totalAmount: '$2.5B+', // Mock total
      roundCount: totalRounds,
      averageRound: '$45M', // Mock average
      topInvestors: sortedInvestors
    };
  }

  getInvestmentOpportunities(): Array<{
    opportunity: string;
    confidence: number;
    reasoning: string;
  }> {
    const recentEvents = Array.from(this.recentEvents.values())
      .filter(e => e.date > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)); // Last week

    const opportunities = [];

    // Identify hot investment areas
    const roundTypes = recentEvents.reduce((acc, event) => {
      acc[event.round] = (acc[event.round] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    for (const [round, count] of Object.entries(roundTypes)) {
      if (count >= 2) { // If 2+ rounds of same type in last week
        opportunities.push({
          opportunity: `${round} funding is active in the market`,
          confidence: Math.min(95, 60 + count * 10),
          reasoning: `${count} ${round} rounds completed in the past week`
        });
      }
    }

    return opportunities.slice(0, 3);
  }
}

interface FundingEventInfo extends LiveFundingEvent {
  detectedAt: Date;
}