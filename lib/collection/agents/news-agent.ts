/**
 * News and Social Intelligence Agent - Monitors news mentions, social sentiment, and brand perception
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, LiveNewsItem } from '@/types/collection';

export class NewsAgent extends BaseCollectionAgent {
  private monitoredEntities: Set<string> = new Set();
  private newsItems: Map<string, NewsItemInfo> = new Map();
  private sentimentTracker: Map<string, SentimentData> = new Map();

  constructor() {
    super('news');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Build comprehensive entity monitoring list
    this.monitoredEntities = new Set([
      config.companyProfile.name,
      ...config.companyProfile.competitors,
      ...config.companyProfile.keyProducts,
      ...config.settings.keywords,
      config.companyProfile.industry
    ]);

    // Initialize sentiment tracking for key entities
    for (const entity of this.monitoredEntities) {
      this.sentimentTracker.set(entity, {
        entity,
        overallSentiment: 'neutral',
        positiveCount: 0,
        negativeCount: 0,
        neutralCount: 0,
        trending: 'stable',
        lastUpdate: new Date()
      });
    }

    this.log(`Configured monitoring for ${this.monitoredEntities.size} entities`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting news and social intelligence collection');
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping news and social intelligence collection');
    this.newsItems.clear();
    this.sentimentTracker.clear();
  }

  protected async collect(): Promise<LiveNewsItem[]> {
    const newsItems: LiveNewsItem[] = [];

    try {
      // Monitor news sources
      const generalNews = await this.monitorGeneralNews();
      newsItems.push(...generalNews);

      // Monitor industry-specific publications
      const industryNews = await this.monitorIndustryNews();
      newsItems.push(...industryNews);

      // Monitor social media mentions
      const socialMentions = await this.monitorSocialMedia();
      newsItems.push(...socialMentions);

      // Monitor competitor mentions
      const competitorNews = await this.monitorCompetitorNews();
      newsItems.push(...competitorNews);

      // Update sentiment analysis
      this.updateSentimentAnalysis(newsItems);

      // Store news items
      for (const item of newsItems) {
        this.newsItems.set(item.id, {
          ...item,
          collectedAt: new Date()
        });
      }

      // Cleanup old items
      this.cleanupOldNews();

      return newsItems;

    } catch (error) {
      this.log(`Error collecting news: ${error}`);
      return [];
    }
  }

  private async monitorGeneralNews(): Promise<LiveNewsItem[]> {
    const newsItems: LiveNewsItem[] = [];

    // Simulate general tech news monitoring
    const mockNews = [
      {
        title: 'AI Startup Ecosystem Shows Strong Growth in Q3',
        summary: 'Investment in AI startups reaches new highs as market adoption accelerates',
        source: 'TechCrunch',
        categories: ['AI', 'Startups', 'Investment'],
        sentiment: 'positive' as const
      },
      {
        title: 'New Regulatory Framework for SaaS Companies Proposed',
        summary: 'Government announces comprehensive regulations for software-as-a-service providers',
        source: 'Reuters',
        categories: ['Regulation', 'SaaS', 'Government'],
        sentiment: 'neutral' as const
      },
      {
        title: 'Market Downturn Affects Tech Valuations',
        summary: 'Technology companies face valuation pressures amid economic uncertainty',
        source: 'Wall Street Journal',
        categories: ['Markets', 'Valuation', 'Economics'],
        sentiment: 'negative' as const
      }
    ];

    // Randomly include news items
    for (const news of mockNews) {
      if (Math.random() > 0.7) { // 30% chance per item
        const relevanceScore = this.calculateNewsRelevance(news.title + ' ' + news.summary);
        
        if (relevanceScore > 30) {
          newsItems.push({
            id: `news-${Date.now()}-${Math.random()}`,
            title: news.title,
            summary: news.summary,
            source: news.source,
            url: `https://${news.source.toLowerCase().replace(/\s+/g, '')}.com/article/${Date.now()}`,
            publishedAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000), // Last 24 hours
            sentiment: news.sentiment,
            relevanceScore,
            categories: news.categories,
            mentionedCompanies: this.extractMentionedCompanies(news.title + ' ' + news.summary),
            keywords: this.extractKeywords(news.title + ' ' + news.summary)
          });
        }
      }
    }

    return newsItems;
  }

  private async monitorIndustryNews(): Promise<LiveNewsItem[]> {
    if (!this.config) return [];

    const newsItems: LiveNewsItem[] = [];
    const industry = this.config.companyProfile.industry;

    // Industry-specific news simulation
    const industryNews = this.getIndustryNewsTemplate(industry);

    for (const news of industryNews) {
      if (Math.random() > 0.8) { // 20% chance per item
        const relevanceScore = this.calculateNewsRelevance(news.title + ' ' + news.summary);
        
        newsItems.push({
          id: `industry-news-${Date.now()}-${Math.random()}`,
          title: news.title,
          summary: news.summary,
          source: news.source,
          url: `https://${news.source.toLowerCase().replace(/\s+/g, '')}.com/industry/${Date.now()}`,
          publishedAt: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000), // Last 12 hours
          sentiment: news.sentiment,
          relevanceScore,
          categories: [industry, ...news.categories],
          mentionedCompanies: this.extractMentionedCompanies(news.title + ' ' + news.summary),
          keywords: this.extractKeywords(news.title + ' ' + news.summary)
        });
      }
    }

    return newsItems;
  }

  private async monitorSocialMedia(): Promise<LiveNewsItem[]> {
    const socialMentions: LiveNewsItem[] = [];

    // Simulate social media monitoring
    const platforms = ['Twitter/X', 'LinkedIn', 'Reddit', 'Hacker News'];
    
    for (const platform of platforms) {
      if (Math.random() > 0.6) { // 40% chance per platform
        const mention = this.generateSocialMention(platform);
        if (mention) {
          socialMentions.push(mention);
        }
      }
    }

    return socialMentions;
  }

  private async monitorCompetitorNews(): Promise<LiveNewsItem[]> {
    if (!this.config) return [];

    const competitorNews: LiveNewsItem[] = [];

    // Monitor each competitor
    for (const competitor of this.config.companyProfile.competitors) {
      if (Math.random() > 0.85) { // 15% chance per competitor
        const news = this.generateCompetitorNews(competitor);
        if (news) {
          competitorNews.push(news);
        }
      }
    }

    return competitorNews;
  }

  private generateSocialMention(platform: string): LiveNewsItem | null {
    if (!this.config) return null;

    const mentionTypes = [
      'Product discussion',
      'Industry trend analysis',
      'Company review',
      'Feature request',
      'Competitive comparison'
    ];

    const type = mentionTypes[Math.floor(Math.random() * mentionTypes.length)];
    const entity = Array.from(this.monitoredEntities)[Math.floor(Math.random() * this.monitoredEntities.size)];

    return {
      id: `social-${platform.toLowerCase()}-${Date.now()}-${Math.random()}`,
      title: `${type}: ${entity} discussion on ${platform}`,
      summary: `Community discussion about ${entity} regarding ${type.toLowerCase()}`,
      source: platform,
      url: `https://${platform.toLowerCase().replace(/[^\w]/g, '')}.com/post/${Date.now()}`,
      publishedAt: new Date(Date.now() - Math.random() * 6 * 60 * 60 * 1000), // Last 6 hours
      sentiment: ['positive', 'negative', 'neutral'][Math.floor(Math.random() * 3)] as any,
      relevanceScore: 60 + Math.random() * 30, // 60-90 for social mentions
      categories: ['Social Media', type],
      mentionedCompanies: [entity],
      keywords: [entity, type.toLowerCase()]
    };
  }

  private generateCompetitorNews(competitor: string): LiveNewsItem | null {
    const newsTypes = [
      'Product launch',
      'Partnership announcement',
      'Funding news',
      'Leadership change',
      'Market expansion'
    ];

    const type = newsTypes[Math.floor(Math.random() * newsTypes.length)];

    return {
      id: `competitor-${competitor.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`,
      title: `${competitor} ${type.toLowerCase()}`,
      summary: `${competitor} announces ${type.toLowerCase()} in strategic business move`,
      source: 'Business Wire',
      url: `https://businesswire.com/news/${competitor.toLowerCase()}/${Date.now()}`,
      publishedAt: new Date(Date.now() - Math.random() * 8 * 60 * 60 * 1000), // Last 8 hours
      sentiment: 'neutral',
      relevanceScore: 85, // High relevance for competitor news
      categories: ['Competitor', type],
      mentionedCompanies: [competitor],
      keywords: [competitor, type.toLowerCase()]
    };
  }

  private getIndustryNewsTemplate(industry: string): Array<{
    title: string;
    summary: string;
    source: string;
    categories: string[];
    sentiment: 'positive' | 'negative' | 'neutral';
  }> {
    const templates: Record<string, any[]> = {
      'Technology': [
        {
          title: 'Cloud Computing Adoption Accelerates in Enterprise',
          summary: 'Major enterprises increase cloud infrastructure investments',
          source: 'CIO Magazine',
          categories: ['Cloud', 'Enterprise'],
          sentiment: 'positive'
        },
        {
          title: 'Cybersecurity Threats Rise in Software Industry',
          summary: 'New security challenges emerge for software companies',
          source: 'Security Week',
          categories: ['Security', 'Software'],
          sentiment: 'negative'
        }
      ],
      'SaaS': [
        {
          title: 'SaaS Market Growth Continues Despite Economic Headwinds',
          summary: 'Software-as-a-Service sector maintains strong performance',
          source: 'SaaS Report',
          categories: ['Growth', 'Market'],
          sentiment: 'positive'
        }
      ]
    };

    return templates[industry] || templates['Technology'];
  }

  private calculateNewsRelevance(content: string): number {
    if (!this.config) return 0;

    const contentLower = content.toLowerCase();
    let relevance = 0;

    // Check for monitored entities
    for (const entity of this.monitoredEntities) {
      if (contentLower.includes(entity.toLowerCase())) {
        relevance += 20;
      }
    }

    // Check for industry terms
    const industry = this.config.companyProfile.industry.toLowerCase();
    if (contentLower.includes(industry)) {
      relevance += 15;
    }

    // Check for competitor mentions
    for (const competitor of this.config.companyProfile.competitors) {
      if (contentLower.includes(competitor.toLowerCase())) {
        relevance += 25;
      }
    }

    return Math.min(100, relevance);
  }

  private extractMentionedCompanies(content: string): string[] {
    const mentioned: string[] = [];
    const contentLower = content.toLowerCase();

    for (const entity of this.monitoredEntities) {
      if (contentLower.includes(entity.toLowerCase())) {
        mentioned.push(entity);
      }
    }

    return mentioned;
  }

  private updateSentimentAnalysis(newsItems: LiveNewsItem[]): void {
    for (const item of newsItems) {
      for (const company of item.mentionedCompanies) {
        const sentimentData = this.sentimentTracker.get(company);
        if (sentimentData) {
          // Update counts
          switch (item.sentiment) {
            case 'positive':
              sentimentData.positiveCount++;
              break;
            case 'negative':
              sentimentData.negativeCount++;
              break;
            case 'neutral':
              sentimentData.neutralCount++;
              break;
          }

          // Update overall sentiment
          const total = sentimentData.positiveCount + sentimentData.negativeCount + sentimentData.neutralCount;
          const positiveRatio = sentimentData.positiveCount / total;
          const negativeRatio = sentimentData.negativeCount / total;

          if (positiveRatio > 0.6) {
            sentimentData.overallSentiment = 'positive';
          } else if (negativeRatio > 0.6) {
            sentimentData.overallSentiment = 'negative';
          } else {
            sentimentData.overallSentiment = 'neutral';
          }

          sentimentData.lastUpdate = new Date();
          this.sentimentTracker.set(company, sentimentData);
        }
      }
    }
  }

  private cleanupOldNews(): void {
    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    
    for (const [itemId, item] of this.newsItems) {
      if (item.collectedAt < cutoffDate) {
        this.newsItems.delete(itemId);
      }
    }
  }

  // Public methods for dashboard integration
  getRecentNews(limit: number = 10): LiveNewsItem[] {
    return Array.from(this.newsItems.values())
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, limit);
  }

  getCompetitorMentions(): LiveNewsItem[] {
    if (!this.config) return [];

    return Array.from(this.newsItems.values())
      .filter(item => 
        item.mentionedCompanies.some(company => 
          this.config!.companyProfile.competitors.includes(company)
        )
      )
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
  }

  getSentimentAnalysis(): Array<{
    entity: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
    trend: string;
  }> {
    return Array.from(this.sentimentTracker.values()).map(data => ({
      entity: data.entity,
      sentiment: data.overallSentiment,
      confidence: this.calculateSentimentConfidence(data),
      trend: data.trending
    }));
  }

  private calculateSentimentConfidence(data: SentimentData): number {
    const total = data.positiveCount + data.negativeCount + data.neutralCount;
    if (total === 0) return 0;

    // Higher confidence when there's a clear majority
    const maxCount = Math.max(data.positiveCount, data.negativeCount, data.neutralCount);
    return Math.round((maxCount / total) * 100);
  }

  getNewsAlerts(): LiveNewsItem[] {
    // Return high-relevance news items that should trigger alerts
    return Array.from(this.newsItems.values())
      .filter(item => item.relevanceScore > 80 && item.sentiment !== 'neutral')
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, 5);
  }
}

interface NewsItemInfo extends LiveNewsItem {
  collectedAt: Date;
}

interface SentimentData {
  entity: string;
  overallSentiment: 'positive' | 'negative' | 'neutral';
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  trending: 'up' | 'down' | 'stable';
  lastUpdate: Date;
}