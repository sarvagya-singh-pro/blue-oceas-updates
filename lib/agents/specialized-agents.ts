/**
 * Specialized Agent Implementations - Real autonomous agents with external data sources
 */

import { GoogleGenAI } from '@google/genai';
import { UnifiedAgent, CompanyContext, IntelligenceData, DataSourceConfig } from './unified-agent-system';

// ===========================
// Competitor Intelligence Agent
// ===========================

export class CompetitorIntelligenceAgent extends UnifiedAgent {
  constructor(context: CompanyContext) {
    super('competitor', context);
  }

  protected async initializeDataSources(): Promise<void> {
    const sources: DataSourceConfig[] = [
      {
        name: 'reddit',
        type: 'api', 
        endpoint: 'https://www.reddit.com',
        rateLimit: 60,
        enabled: true
      }
    ];

    for (const source of sources) {
      await this.dataSources.addSource(source);
    }
  }

  protected async onStart(): Promise<void> {
    console.log(`🕵️ Competitor agent monitoring: ${this.context.competitors.join(', ')}`);
  }

  protected async onStop(): Promise<void> {
    console.log('🛑 Competitor intelligence agent stopped');
  }

  protected async gatherRawData(): Promise<any[]> {
    const rawData: any[] = [];
    
    for (const competitor of this.context.competitors) {
      const aiGeneratedData = await this.generateAIData(competitor);
      if (aiGeneratedData) {
        rawData.push({
          type: 'ai_generated',
          competitor,
          source: 'google-ai-agent',
          data: aiGeneratedData,
          generatedAt: new Date()
        });
      }
    }
    
    return rawData;
  }
  
  private async generateAIData(competitor: string): Promise<any> {
    try {
      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_CLOUD_PROJECT) return null;
      
      const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
      let client: any;
      if (useVertex) {
        client = new GoogleGenAI({
          project: process.env.GOOGLE_CLOUD_PROJECT!,
          location: process.env.GOOGLE_CLOUD_LOCATION!,
          vertexai: true,
          googleAuthOptions: {
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
          },
        });
      } else {
        client = new GoogleGenAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
        });
      }
      
      const chat = client.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are a competitive intelligence analyst. Search the web for recent data to generate realistic competitor data for strategic analysis.`,
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
        },
      });

      const response = await chat.sendMessage({
        message: `Search the web and generate competitive intelligence data for "${competitor}" in the ${this.context.industry} industry. 
        Return JSON with: { "name": "${competitor}", "domain": "${competitor.toLowerCase().replace(/\s+/g, '')}.com", "summary": "brief overview", "description": "detailed description based on latest news", "threats": ["list of competitive threats"], "strengths": ["list of strengths"], "weaknesses": ["list of weaknesses"], "recentDevelopments": ["list of recent news/developments"], "marketPosition": "description of market position", "fundingStatus": "description of funding situation", "growth": 5-50 }`
      });
      
      const text = response.text;
      if (!text) return null;
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error(`Failed to generate AI data for ${competitor}:`, error);
      return null;
    }
  }

  protected async processRawData(rawData: any[]): Promise<any[]> {
    // Filter and enhance raw data
    return rawData
      .filter(item => this.isRelevant(item))
      .map(item => this.enhanceItem(item))
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  private isRelevant(item: any): boolean {
    // Check relevance against company context
    const content = `${item.title} ${item.description || item.snippet || ''}`.toLowerCase();
    
    // Must mention competitor
    const mentionsCompetitor = this.context.competitors.some(comp => 
      content.includes(comp.toLowerCase())
    );
    
    if (!mentionsCompetitor) return false;
    
    // Boost relevance for strategic keywords
    const strategicKeywords = [
      ...this.context.keywords,
      ...this.context.technologies,
      'funding', 'product launch', 'partnership', 'acquisition', 
      'pricing', 'expansion', 'hiring', 'patent'
    ];
    
    const hasStrategicKeywords = strategicKeywords.some(keyword => 
      content.includes(keyword.toLowerCase())
    );
    
    return hasStrategicKeywords;
  }

  private enhanceItem(item: any): any {
    // Calculate relevance score
    const content = `${item.title} ${item.description || item.snippet || ''}`.toLowerCase();
    
    let relevanceScore = 0;
    
    // Competitor mentions (base score)
    this.context.competitors.forEach(comp => {
      if (content.includes(comp.toLowerCase())) {
        relevanceScore += 20;
      }
    });
    
    // Strategic keyword matches
    this.context.keywords.forEach(keyword => {
      if (content.includes(keyword.toLowerCase())) {
        relevanceScore += 15;
      }
    });
    
    // Technology mentions
    this.context.technologies.forEach(tech => {
      if (content.includes(tech.toLowerCase())) {
        relevanceScore += 10;
      }
    });
    
    // High-impact keywords
    const highImpactTerms = ['funding', 'acquisition', 'partnership', 'launch'];
    highImpactTerms.forEach(term => {
      if (content.includes(term)) {
        relevanceScore += 25;
      }
    });
    
    // Recency boost
    if (item.publishedAt || item.created) {
      const date = new Date(item.publishedAt || item.created);
      const daysSincePublished = (Date.now() - date.getTime()) / (24 * 60 * 60 * 1000);
      
      if (daysSincePublished <= 1) relevanceScore += 20; // Last 24 hours
      else if (daysSincePublished <= 7) relevanceScore += 10; // Last week
    }
    
    return {
      ...item,
      relevanceScore: Math.min(100, relevanceScore),
      processedAt: new Date()
    };
  }
}

// ===========================
// Market Intelligence Agent
// ===========================

export class MarketIntelligenceAgent extends UnifiedAgent {
  constructor(context: CompanyContext) {
    super('market', context);
  }

  protected async initializeDataSources(): Promise<void> {
    const sources: DataSourceConfig[] = [
      {
        name: 'reddit-trends',
        type: 'api',
        endpoint: 'https://www.reddit.com',
        rateLimit: 60,
        enabled: true
      },
      {
        name: 'hackernews',
        type: 'api',
        endpoint: 'https://hn.algolia.com/api/v1',
        rateLimit: 10000,
        enabled: true
      }
    ];

    for (const source of sources) {
      await this.dataSources.addSource(source);
    }
  }

  protected async onStart(): Promise<void> {
    console.log(`📈 Market intelligence tracking: ${this.context.industry}`);
  }

  protected async onStop(): Promise<void> {
    console.log('🛑 Market intelligence agent stopped');
  }

  protected async gatherRawData(): Promise<any[]> {
    const rawData: any[] = [];
    
    // Keywords to track for market trends
    const keywords = [
      ...this.context.keywords,
      this.context.industry,
      ...this.context.technologies
    ];

    // Generate AI-powered market intelligence using Google Search
    const aiMarketData = await this.generateAIMarketData(keywords);
    if (aiMarketData) {
      rawData.push(aiMarketData);
    }
    
    return rawData;
  }
  
  private async generateAIMarketData(keywords: string[]): Promise<any> {
    try {
      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_CLOUD_PROJECT) return null;
      
      const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
      let client: any;
      if (useVertex) {
        client = new GoogleGenAI({
          project: process.env.GOOGLE_CLOUD_PROJECT!,
          location: process.env.GOOGLE_CLOUD_LOCATION!,
          vertexai: true,
          googleAuthOptions: {
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
          },
        });
      } else {
        client = new GoogleGenAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
        });
      }
      
      const chat = client.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are a market intelligence analyst. Search the web for current market trends and data.`,
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
        },
      });

      const response = await chat.sendMessage({
        message: `Search the web to generate real market intelligence analysis for keywords: ${keywords.join(', ')} in the ${this.context.industry} industry. 
        Return JSON with: { "summary": "market overview based on latest search", "trends": [{"keyword": "...", "momentum": "rising/stable/declining", "searchVolume": "high/medium/low", "insights": "..."}], "opportunities": ["..."], "threats": ["..."], "marketSize": "estimated market size" }`
      });
      
      const text = response.text;
      if (!text) return null;
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error('Failed to generate AI market data:', error);
      return null;
    }
  }

  protected async processRawData(rawData: any[]): Promise<any[]> {
    return rawData
      .filter(item => this.hasSignificantActivity(item))
      .map(item => this.calculateTrendStrength(item))
      .sort((a, b) => b.trendStrength - a.trendStrength);
  }

  private hasSignificantActivity(item: any): boolean {
    switch (item.type) {
      case 'social_trend':
        return item.posts > 5 || item.totalScore > 100;
      case 'tech_discussion':
        return item.mentions > 3 || item.totalPoints > 50;
      case 'technology_adoption':
        return item.repositories.length > 3;
      default:
        return true;
    }
  }

  private calculateTrendStrength(item: any): any {
    let strength = 50; // Base strength
    
    switch (item.type) {
      case 'trend':
        // Analyze Google Trends data for upward/downward movement
        if (item.data && item.data.length > 1) {
          const recent = item.data.slice(-4); // Last 4 data points
          const trend = recent[recent.length - 1].value - recent[0].value;
          strength += trend > 0 ? Math.min(30, trend) : Math.max(-30, trend);
        }
        break;
        
      case 'social_trend':
        // High engagement indicates strong trend
        const engagementScore = (item.totalScore / item.posts) + item.avgComments;
        strength += Math.min(25, engagementScore / 2);
        break;
        
      case 'tech_discussion':
        // Active discussion on technical platforms
        const discussionScore = (item.totalPoints / item.mentions) * 0.5;
        strength += Math.min(20, discussionScore);
        break;
        
      case 'technology_adoption':
        // Recent updates and high stars indicate active adoption
        const recentUpdates = item.repositories.filter((repo: any) => {
          const updated = new Date(repo.updated);
          return (Date.now() - updated.getTime()) < 7 * 24 * 60 * 60 * 1000; // Last week
        }).length;
        
        strength += (recentUpdates / item.repositories.length) * 15;
        break;
    }
    
    return {
      ...item,
      trendStrength: Math.max(0, Math.min(100, strength)),
      processedAt: new Date()
    };
  }
}

// ===========================
// Funding Intelligence Agent
// ===========================

export class FundingIntelligenceAgent extends UnifiedAgent {
  constructor(context: CompanyContext) {
    super('funding', context);
  }

  protected async initializeDataSources(): Promise<void> {
    const sources: DataSourceConfig[] = [
      {
        name: 'sec-filings',
        type: 'api',
        endpoint: 'https://www.sec.gov/Archives/edgar',
        rateLimit: 10,
        enabled: true
      }
    ];

    for (const source of sources) {
      await this.dataSources.addSource(source);
    }
  }

  protected async onStart(): Promise<void> {
    console.log(`💰 Funding intelligence monitoring: ${this.context.industry} sector`);
  }

  protected async onStop(): Promise<void> {
    console.log('🛑 Funding intelligence agent stopped');
  }

  protected async gatherRawData(): Promise<any[]> {
    const rawData: any[] = [];

    // Try Hacker News for funding discussions
    try {
      const hnData = await this.dataSources.fetchData('hackernews-api', {
        query: `${this.context.industry} funding investment`,
        tags: 'story',
        numericFilters: `created_at_i>${Math.floor((Date.now() - 14 * 24 * 60 * 60 * 1000) / 1000)}`
      }).catch(() => null);
      
      if (hnData?.hits && hnData.hits.length > 0) {
        rawData.push({
          type: 'hn_funding_discussions',
          source: 'Hacker News',
          discussions: hnData.hits.slice(0, 10).map((hit: any) => ({
            title: hit.title,
            points: hit.points,
            comments: hit.num_comments,
            url: hit.url
          }))
        });
      }
    } catch (error) {
      // Silently continue
    }

    // Generate AI-powered funding intelligence with search
    const aiFundingData = await this.generateAIFundingData();
    if (aiFundingData) {
      rawData.push(aiFundingData);
    }
    
    return rawData;
  }
  
  private async generateAIFundingData(): Promise<any> {
    try {
      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_CLOUD_PROJECT) return null;
      
      const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
      let client: any;
      if (useVertex) {
        client = new GoogleGenAI({
          project: process.env.GOOGLE_CLOUD_PROJECT!,
          location: process.env.GOOGLE_CLOUD_LOCATION!,
          vertexai: true,
          googleAuthOptions: {
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
          },
        });
      } else {
        client = new GoogleGenAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
        });
      }
      
      const chat = client.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are a funding intelligence analyst. Search the web for current investment data.`,
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
        },
      });

      const response = await chat.sendMessage({
        message: `Search the web to find real funding intelligence for the ${this.context.industry} industry including competitors: ${this.context.competitors.join(', ')}. 
        Return JSON with: { "summary": "funding landscape overview based on search", "recentRounds": [{"company": "...", "amount": "...", "roundType": "...", "investors": ["..."], "date": "ISO date"}], "trends": ["..."], "majorInvestors": ["..."], "marketOutlook": "..." }`
      });
      
      const text = response.text;
      if (!text) return null;
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error('Failed to generate AI funding data:', error);
      return null;
    }
  }

  protected async processRawData(rawData: any[]): Promise<any[]> {
    return rawData
      .filter(item => this.isRelevantFunding(item))
      .map(item => this.enhanceFundingData(item))
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  private isRelevantFunding(item: any): boolean {
    const content = `${item.title || ''} ${item.description || ''} ${item.company || ''}`.toLowerCase();
    
    // Check for industry relevance
    const industryTerms = this.getIndustryTerms();
    const hasIndustryMatch = industryTerms.some(term => content.includes(term));
    
    // Check for competitor mentions
    const hasCompetitorMatch = this.context.competitors.some(comp => 
      content.includes(comp.toLowerCase())
    );
    
    return hasIndustryMatch || hasCompetitorMatch;
  }

  private enhanceFundingData(item: any): any {
    const content = `${item.title || ''} ${item.description || ''} ${item.company || ''}`.toLowerCase();
    
    let relevanceScore = 30; // Base score
    
    // Competitor relevance
    this.context.competitors.forEach(comp => {
      if (content.includes(comp.toLowerCase())) {
        relevanceScore += 40;
      }
    });
    
    // Industry relevance
    const industryTerms = this.getIndustryTerms();
    industryTerms.forEach(term => {
      if (content.includes(term)) {
        relevanceScore += 15;
      }
    });
    
    // Funding size indicators
    const largeRoundIndicators = ['series b', 'series c', 'series d', 'ipo', 'billion', 'million'];
    largeRoundIndicators.forEach(indicator => {
      if (content.includes(indicator)) {
        relevanceScore += 10;
      }
    });
    
    // Recency boost
    if (item.publishedAt || item.announcedOn) {
      const date = new Date(item.publishedAt || item.announcedOn);
      const daysSince = (Date.now() - date.getTime()) / (24 * 60 * 60 * 1000);
      
      if (daysSince <= 7) relevanceScore += 15;
    }
    
    return {
      ...item,
      relevanceScore: Math.min(100, relevanceScore),
      processedAt: new Date()
    };
  }

  private getIndustryTerms(): string[] {
    const industryTermMap: Record<string, string[]> = {
      'technology': ['saas', 'software', 'ai', 'ml', 'cloud', 'api', 'platform'],
      'fintech': ['financial', 'payment', 'banking', 'crypto', 'blockchain'],
      'healthcare': ['health', 'medical', 'biotech', 'pharma', 'clinical'],
      'ecommerce': ['retail', 'commerce', 'marketplace', 'shopping']
    };
    
    const industry = this.context.industry.toLowerCase();
    for (const [key, terms] of Object.entries(industryTermMap)) {
      if (industry.includes(key)) {
        return terms;
      }
    }
    
    return industryTermMap['technology']; // Default
  }
}

// ===========================
// News Intelligence Agent
// ===========================

export class NewsIntelligenceAgent extends UnifiedAgent {
  constructor(context: CompanyContext) {
    super('news', context);
  }

  protected async initializeDataSources(): Promise<void> {
    const sources: DataSourceConfig[] = [
      {
        name: 'techcrunch-rss',
        type: 'feed',
        endpoint: 'https://techcrunch.com/feed/',
        rateLimit: 60,
        enabled: true
      },
      {
        name: 'hackernews-api',
        type: 'api',
        endpoint: 'https://hn.algolia.com/api/v1',
        rateLimit: 10000,
        enabled: true
      }
    ];

    for (const source of sources) {
      await this.dataSources.addSource(source);
    }
  }

  protected async onStart(): Promise<void> {
    console.log(`📰 News intelligence monitoring industry and competitors`);
  }

  protected async onStop(): Promise<void> {
    console.log('🛑 News intelligence agent stopped');
  }

  protected async gatherRawData(): Promise<any[]> {
    const rawData: any[] = [];

    // Keywords for news monitoring
    const keywords = [
      ...this.context.competitors,
      this.context.industry,
      ...this.context.keywords
    ];

    // Try Hacker News
    for (const keyword of keywords) {
      try {
        const hnData = await this.dataSources.fetchData('hackernews-api', {
          query: keyword,
          tags: 'story',
          numericFilters: `created_at_i>${Math.floor((Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000)}`
        }).catch(() => null);
        
        if (hnData?.hits && hnData.hits.length > 0) {
          rawData.push(...hnData.hits.map((hit: any) => ({
            type: 'tech_discussion',
            keyword,
            source: 'Hacker News',
            title: hit.title,
            url: hit.url,
            points: hit.points,
            comments: hit.num_comments,
            createdAt: new Date(hit.created_at_i * 1000),
            author: hit.author
          })));
        }
      } catch (error) {
        // Silently continue
      }
    }

    // Generate AI-powered news with search
    const aiNewsData = await this.generateAINewsData(keywords);
    if (aiNewsData) {
      rawData.push(aiNewsData);
    }
    
    return rawData;
  }
  
  private async generateAINewsData(keywords: string[]): Promise<any> {
    try {
      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_CLOUD_PROJECT) return null;
      
      const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
      let client: any;
      if (useVertex) {
        client = new GoogleGenAI({
          project: process.env.GOOGLE_CLOUD_PROJECT!,
          location: process.env.GOOGLE_CLOUD_LOCATION!,
          vertexai: true,
          googleAuthOptions: {
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
          },
        });
      } else {
        client = new GoogleGenAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
        });
      }
      
      const chat = client.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are a news intelligence analyst. Search the web for realistic news articles and market updates.`,
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
        },
      });

      const response = await chat.sendMessage({
        message: `Search the web to gather recent news intelligence for keywords: ${keywords.join(', ')} in the ${this.context.industry} industry. 
        Return JSON with: { "articles": [{"title": "...", "summary": "...", "source": "...", "sentiment": "positive/negative/neutral", "relevanceScore": 0-100, "publishedAt": "ISO date"}], "trendingTopics": ["..."], "marketSentiment": "overall market sentiment" }`
      });
      
      const text = response.text;
      if (!text) return null;
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error('Failed to generate AI news data:', error);
      return null;
    }
  }

  protected async processRawData(rawData: any[]): Promise<any[]> {
    return rawData
      .filter(item => this.isNewsworthy(item))
      .map(item => this.analyzeSentiment(item))
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  private isNewsworthy(item: any): boolean {
    const content = `${item.title} ${item.description || ''}`.toLowerCase();
    
    // Filter out low-quality or irrelevant content
    const excludeTerms = ['advertisement', 'sponsored', 'click here', 'subscribe now'];
    if (excludeTerms.some(term => content.includes(term))) {
      return false;
    }
    
    // Must have substantial content
    if (content.length < 50) {
      return false;
    }
    
    return true;
  }

  private analyzeSentiment(item: any): any {
    const content = `${item.title} ${item.description || ''}`.toLowerCase();
    
    // Simple sentiment analysis
    const positiveWords = ['growth', 'success', 'launch', 'partnership', 'innovation', 'breakthrough', 'expansion'];
    const negativeWords = ['decline', 'failure', 'lawsuit', 'controversy', 'problem', 'loss', 'criticism'];
    
    let sentimentScore = 0;
    positiveWords.forEach(word => {
      if (content.includes(word)) sentimentScore += 1;
    });
    negativeWords.forEach(word => {
      if (content.includes(word)) sentimentScore -= 1;
    });
    
    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (sentimentScore > 0) sentiment = 'positive';
    else if (sentimentScore < 0) sentiment = 'negative';
    
    // Calculate relevance
    let relevanceScore = 40;
    
    // Company mention relevance
    this.context.competitors.forEach(comp => {
      if (content.includes(comp.toLowerCase())) {
        relevanceScore += 30;
      }
    });
    
    // Keyword relevance
    this.context.keywords.forEach(keyword => {
      if (content.includes(keyword.toLowerCase())) {
        relevanceScore += 10;
      }
    });
    
    // Engagement boost (for social content)
    if (item.points > 10 || item.comments > 5) {
      relevanceScore += 15;
    }
    
    return {
      ...item,
      sentiment,
      sentimentScore,
      relevanceScore: Math.min(100, relevanceScore),
      processedAt: new Date()
    };
  }
}

// ===========================
// Patents Intelligence Agent
// ===========================

export class PatentsIntelligenceAgent extends UnifiedAgent {
  constructor(context: CompanyContext) {
    super('patents', context);
  }

  protected async initializeDataSources(): Promise<void> {
    const sources: DataSourceConfig[] = [
      {
        name: 'news-api',
        type: 'api',
        endpoint: 'https://newsapi.org/v2/everything',
        apiKey: process.env.NEWS_API_KEY,
        rateLimit: 100,
        enabled: !!process.env.NEWS_API_KEY,
      },
      {
        name: 'google-search',
        type: 'api',
        endpoint: 'https://serpapi.com/search.json',
        apiKey: process.env.SERPAPI_KEY,
        rateLimit: 100,
        enabled: !!process.env.SERPAPI_KEY,
      },
    ];

    for (const source of sources) {
      await this.dataSources.addSource(source);
    }
  }

  protected async onStart(): Promise<void> {
    console.log(`📋 Patent intelligence monitoring for ${this.context.name}`);
  }

  protected async onStop(): Promise<void> {
    console.log('🛑 Patents intelligence agent stopped');
  }

  protected async gatherRawData(): Promise<any[]> {
    const rawData: any[] = [];
    const targets = [...this.context.competitors, this.context.name];

    for (const target of targets) {
      try {
        const news = await this.dataSources.fetchData('news-api', {
          query: `"${target}" AND (patent OR "intellectual property" OR trademark OR "patent filing")`,
          from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        }).catch(() => null);

        if (news?.articles) {
          rawData.push(...news.articles.map((article: any) => ({
            type: 'patent_news',
            target,
            source: article.source?.name || 'News',
            title: article.title,
            description: article.description,
            url: article.url,
            publishedAt: article.publishedAt,
          })));
        }
      } catch (error) {
        console.warn(`Error gathering patent data for ${target}:`, error);
      }
    }

    return rawData;
  }

  protected async processRawData(rawData: any[]): Promise<any[]> {
    return rawData.map(item => ({
      ...item,
      relevanceScore: 70,
      processedAt: new Date(),
    }));
  }
}