/**
 * Competitor Intelligence Agent - Monitors competitor activities, pricing, and strategic moves
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, CompetitorActivity, LiveCompetitorData } from '@/types/collection';

export class CompetitorAgent extends BaseCollectionAgent {
  private monitoredCompetitors: Map<string, CompetitorInfo> = new Map();

  constructor() {
    super('competitor');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Initialize competitor monitoring data
    for (const competitor of config.companyProfile.competitors) {
      const competitorInfo: CompetitorInfo = {
        name: competitor,
        domain: await this.findCompetitorDomain(competitor),
        lastCheck: new Date(),
        activities: [],
        metrics: {
          threatScore: 50, // Start with neutral score
          webTraffic: 0,
          socialFollowers: 0,
          jobPostings: 0,
          patentCount: 0
        }
      };
      
      this.monitoredCompetitors.set(competitor, competitorInfo);
    }

    this.log(`Configured monitoring for ${this.monitoredCompetitors.size} competitors`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting competitor intelligence collection');
    
    // Initial scan of all competitors
    for (const [name] of this.monitoredCompetitors) {
      await this.scanCompetitor(name);
    }
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping competitor intelligence collection');
    this.monitoredCompetitors.clear();
  }

  protected async collect(): Promise<CompetitorActivity[]> {
    const allActivities: CompetitorActivity[] = [];

    // Scan each competitor for new activities
    for (const [competitorName] of this.monitoredCompetitors) {
      try {
        const activities = await this.scanCompetitor(competitorName);
        allActivities.push(...activities);
      } catch (error) {
        this.log(`Failed to scan competitor ${competitorName}: ${error}`);
      }
    }

    return allActivities;
  }

  private async scanCompetitor(competitorName: string): Promise<CompetitorActivity[]> {
    const competitor = this.monitoredCompetitors.get(competitorName);
    if (!competitor) return [];

    this.log(`Scanning competitor: ${competitorName}`);
    const activities: CompetitorActivity[] = [];

    try {
      // Simulate various data collection methods
      // In production, these would be actual API calls and web scraping

      // 1. Check for news mentions
      const newsActivities = await this.checkNewsActivities(competitor);
      activities.push(...newsActivities);

      // 2. Check for product launches
      const productActivities = await this.checkProductLaunches(competitor);
      activities.push(...productActivities);

      // 3. Check for hiring activities
      const hiringActivities = await this.checkHiringActivities(competitor);
      activities.push(...hiringActivities);

      // 4. Check for pricing changes
      const pricingActivities = await this.checkPricingChanges(competitor);
      activities.push(...pricingActivities);

      // 5. Check for funding activities
      const fundingActivities = await this.checkFundingActivities(competitor);
      activities.push(...fundingActivities);

      // Update competitor metrics
      await this.updateCompetitorMetrics(competitor);

      // Update last check time
      competitor.lastCheck = new Date();

      this.log(`Found ${activities.length} new activities for ${competitorName}`);
      return activities;

    } catch (error) {
      this.log(`Error scanning competitor ${competitorName}: ${error}`);
      return [];
    }
  }

  private async checkNewsActivities(competitor: CompetitorInfo): Promise<CompetitorActivity[]> {
    // Simulate news monitoring
    const activities: CompetitorActivity[] = [];

    // Mock data - in production, this would query news APIs
    const mockNews = [
      {
        type: 'news' as const,
        title: `${competitor.name} announces strategic partnership`,
        description: 'Major partnership deal announced to expand market reach',
        impact: 'medium' as const,
        confidence: 85
      },
      {
        type: 'news' as const,
        title: `${competitor.name} raises Series B funding`,
        description: '$25M Series B round led by prominent VC',
        impact: 'high' as const,
        confidence: 92
      }
    ];

    // Randomly include some activities to simulate real-time data
    if (Math.random() > 0.7) {
      const selectedNews = mockNews[Math.floor(Math.random() * mockNews.length)];
      activities.push({
        id: `news-${Date.now()}-${Math.random()}`,
        type: selectedNews.type,
        title: selectedNews.title,
        description: selectedNews.description,
        source: 'TechCrunch',
        url: `https://techcrunch.com/competitor-news/${Date.now()}`,
        date: new Date(),
        impact: selectedNews.impact,
        confidence: selectedNews.confidence
      });
    }

    return activities;
  }

  private async checkProductLaunches(competitor: CompetitorInfo): Promise<CompetitorActivity[]> {
    const activities: CompetitorActivity[] = [];

    // Mock product launch detection
    if (Math.random() > 0.8) {
      activities.push({
        id: `product-${Date.now()}-${Math.random()}`,
        type: 'product_launch',
        title: `${competitor.name} launches new AI feature`,
        description: 'Advanced AI capabilities added to core platform',
        source: 'Product Hunt',
        url: `https://producthunt.com/${competitor.name.toLowerCase()}-ai`,
        date: new Date(),
        impact: 'high',
        confidence: 78
      });
    }

    return activities;
  }

  private async checkHiringActivities(competitor: CompetitorInfo): Promise<CompetitorActivity[]> {
    const activities: CompetitorActivity[] = [];

    // Mock hiring activity detection
    if (Math.random() > 0.6) {
      const roles = ['Senior Engineer', 'Product Manager', 'Sales Director', 'VP Engineering'];
      const role = roles[Math.floor(Math.random() * roles.length)];
      
      activities.push({
        id: `hiring-${Date.now()}-${Math.random()}`,
        type: 'hiring',
        title: `${competitor.name} hiring ${role}`,
        description: `New job posting for ${role} position indicates expansion`,
        source: 'LinkedIn',
        url: `https://linkedin.com/jobs/${Date.now()}`,
        date: new Date(),
        impact: 'medium',
        confidence: 70
      });
    }

    return activities;
  }

  private async checkPricingChanges(competitor: CompetitorInfo): Promise<CompetitorActivity[]> {
    const activities: CompetitorActivity[] = [];

    // Mock pricing change detection
    if (Math.random() > 0.9) {
      activities.push({
        id: `pricing-${Date.now()}-${Math.random()}`,
        type: 'price_change',
        title: `${competitor.name} reduces enterprise pricing by 15%`,
        description: 'Significant price reduction on enterprise tier',
        source: 'Company Website',
        url: competitor.domain ? `${competitor.domain}/pricing` : undefined,
        date: new Date(),
        impact: 'high',
        confidence: 95
      });
    }

    return activities;
  }

  private async checkFundingActivities(competitor: CompetitorInfo): Promise<CompetitorActivity[]> {
    const activities: CompetitorActivity[] = [];

    // Mock funding activity detection
    if (Math.random() > 0.95) {
      const amounts = ['$5M', '$15M', '$50M', '$100M'];
      const rounds = ['Seed', 'Series A', 'Series B', 'Series C'];
      
      activities.push({
        id: `funding-${Date.now()}-${Math.random()}`,
        type: 'funding',
        title: `${competitor.name} raises ${amounts[Math.floor(Math.random() * amounts.length)]}`,
        description: `${rounds[Math.floor(Math.random() * rounds.length)]} funding round completed`,
        source: 'Crunchbase',
        url: `https://crunchbase.com/${competitor.name.toLowerCase()}`,
        date: new Date(),
        impact: 'high',
        confidence: 88
      });
    }

    return activities;
  }

  private async updateCompetitorMetrics(competitor: CompetitorInfo): Promise<void> {
    // Mock metrics updates - in production, these would be real API calls
    
    // Simulate web traffic (using random changes)
    competitor.metrics.webTraffic = Math.max(0, 
      competitor.metrics.webTraffic + (Math.random() - 0.5) * 10000
    );

    // Simulate social followers growth
    competitor.metrics.socialFollowers = Math.max(0,
      competitor.metrics.socialFollowers + Math.floor(Math.random() * 100)
    );

    // Simulate job postings
    competitor.metrics.jobPostings = Math.floor(Math.random() * 50);

    // Update threat score based on recent activities
    const recentActivities = competitor.activities.filter(
      activity => activity.date > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    );

    let threatScore = 50; // Base score
    
    for (const activity of recentActivities) {
      switch (activity.impact) {
        case 'high':
          threatScore += 10;
          break;
        case 'medium':
          threatScore += 5;
          break;
        case 'low':
          threatScore += 2;
          break;
      }
    }

    competitor.metrics.threatScore = Math.min(100, Math.max(0, threatScore));
  }

  private async findCompetitorDomain(competitorName: string): Promise<string | undefined> {
    // Mock domain detection - in production, this would use search APIs or databases
    const cleanName = competitorName.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, '')
      .replace(/(inc|corp|ltd|llc)$/g, '');
    
    return `https://${cleanName}.com`;
  }

  // Public method to get live competitor data
  getCompetitorData(): LiveCompetitorData[] {
    return Array.from(this.monitoredCompetitors.entries()).map(([name, info]) => ({
      id: `competitor-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name: info.name,
      domain: info.domain,
      lastUpdate: info.lastCheck,
      threatScore: info.metrics.threatScore,
      recentActivities: info.activities.slice(-10), // Last 10 activities
      metrics: info.metrics
    }));
  }

  // Get high-impact activities for dashboard
  getHighImpactActivities(): CompetitorActivity[] {
    const allActivities: CompetitorActivity[] = [];
    
    for (const [, competitor] of this.monitoredCompetitors) {
      allActivities.push(...competitor.activities);
    }

    return allActivities
      .filter(activity => activity.impact === 'high')
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5); // Top 5 high-impact activities
  }
}

interface CompetitorInfo {
  name: string;
  domain?: string;
  lastCheck: Date;
  activities: CompetitorActivity[];
  metrics: {
    threatScore: number;
    webTraffic: number;
    socialFollowers: number;
    jobPostings: number;
    patentCount: number;
  };
}