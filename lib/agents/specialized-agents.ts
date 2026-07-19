/**
 * Specialized Agent Implementations - Real autonomous agents with external data sources
 */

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
        name: 'news-api',
        type: 'api',
        endpoint: 'https://newsapi.org/v2/everything',
        apiKey: process.env.NEWS_API_KEY,
        rateLimit: 100, // requests per minute
        enabled: !!process.env.NEWS_API_KEY
      },
      {
        name: 'reddit',
        type: 'api', 
        endpoint: 'https://www.reddit.com',
        rateLimit: 60,
        enabled: true
      },
      {
        name: 'crunchbase',
        type: 'api',
        endpoint: 'https://api.crunchbase.com/v3.1',
        apiKey: process.env.CRUNCHBASE_API_KEY,
        rateLimit: 50,
        enabled: !!process.env.CRUNCHBASE_API_KEY
      },
      {
        name: 'google-search',
        type: 'api',
        endpoint: 'https://serpapi.com/search.json',
        apiKey: process.env.SERPAPI_KEY,
        rateLimit: 100,
        enabled: !!process.env.SERPAPI_KEY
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

    // Gather data for each competitor
    for (const competitor of this.context.competitors) {
      try {
        // News mentions
        const newsData = await this.dataSources.fetchData('news-api', {
          query: `"${competitor}" AND (funding OR product OR launch OR partnership)`,
          from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // Last 7 days
        });
        
        if (newsData?.articles) {
          rawData.push(...newsData.articles.map((article: any) => ({
            type: 'news',
            competitor,
            source: article.source?.name || 'Unknown',
            title: article.title,
            description: article.description,
            url: article.url,
            publishedAt: article.publishedAt,
            content: article.content
          })));
        }

        // Reddit discussions
        const redditData = await this.dataSources.fetchData('reddit', {
          subreddit: 'technology',
          query: competitor
        });
        
        if (redditData?.data?.children) {
          rawData.push(...redditData.data.children.map((post: any) => ({
            type: 'social',
            competitor,
            source: 'Reddit',
            title: post.data.title,
            description: post.data.selftext,
            url: `https://reddit.com${post.data.permalink}`,
            score: post.data.score,
            comments: post.data.num_comments,
            created: new Date(post.data.created_utc * 1000)
          })));
        }

        // Company information from Crunchbase
        const companyData = await this.dataSources.fetchData('crunchbase', {
          organizationName: competitor.toLowerCase().replace(/\s+/g, '-')
        });
        
        if (companyData?.properties) {
          rawData.push({
            type: 'company_info',
            competitor,
            source: 'Crunchbase',
            data: {
              description: companyData.properties.short_description,
              founded: companyData.properties.founded_on,
              headquarters: companyData.properties.headquarters_regions,
              employees: companyData.properties.num_employees_enum,
              funding: companyData.properties.total_funding_usd,
              website: companyData.properties.website
            }
          });
        }

        // Google search for recent company updates
        const searchData = await this.dataSources.fetchData('google-search', {
          q: `"${competitor}" site:${competitor.toLowerCase().replace(/\s+/g, '')}.com`,
          engine: 'google',
          num: 10
        });
        
        if (searchData?.organic_results) {
          rawData.push(...searchData.organic_results.map((result: any) => ({
            type: 'web_mention',
            competitor,
            source: 'Google Search',
            title: result.title,
            snippet: result.snippet,
            url: result.link,
            position: result.position
          })));
        }

      } catch (error) {
        console.warn(`Error gathering data for ${competitor}:`, error);
        // Continue with other competitors
      }
    }

    return rawData;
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
        name: 'google-trends',
        type: 'api',
        endpoint: 'https://serpapi.com/search.json',
        apiKey: process.env.SERPAPI_KEY,
        rateLimit: 100,
        enabled: !!process.env.SERPAPI_KEY
      },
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
      },
      {
        name: 'github-trending',
        type: 'api',
        endpoint: 'https://api.github.com',
        apiKey: process.env.GITHUB_TOKEN,
        rateLimit: 5000,
        enabled: !!process.env.GITHUB_TOKEN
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

    for (const keyword of keywords) {
      try {
        // Google Trends data
        const trendsData = await this.dataSources.fetchData('google-trends', {
          engine: 'google_trends',
          q: keyword,
          data_type: 'TIMESERIES'
        });
        
        if (trendsData?.interest_over_time) {
          rawData.push({
            type: 'trend',
            keyword,
            source: 'Google Trends',
            data: trendsData.interest_over_time,
            region: trendsData.geo || 'Global'
          });
        }

        // Reddit trend analysis
        const redditData = await this.dataSources.fetchData('reddit-trends', {
          subreddit: 'technology+startups+programming',
          query: keyword
        });
        
        if (redditData?.data?.children) {
          rawData.push({
            type: 'social_trend',
            keyword,
            source: 'Reddit',
            posts: redditData.data.children.length,
            totalScore: redditData.data.children.reduce((sum: number, post: any) => 
              sum + post.data.score, 0),
            avgComments: redditData.data.children.reduce((sum: number, post: any) => 
              sum + post.data.num_comments, 0) / redditData.data.children.length
          });
        }

        // Hacker News mentions
        const hnData = await this.dataSources.fetchData('hackernews', {
          query: keyword,
          tags: 'story',
          numericFilters: `created_at_i>${Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000)}`
        });
        
        if (hnData?.hits) {
          rawData.push({
            type: 'tech_discussion',
            keyword,
            source: 'Hacker News',
            mentions: hnData.hits.length,
            totalPoints: hnData.hits.reduce((sum: number, hit: any) => sum + hit.points, 0),
            topStories: hnData.hits.slice(0, 5).map((hit: any) => ({
              title: hit.title,
              points: hit.points,
              comments: hit.num_comments,
              url: hit.url
            }))
          });
        }

        // GitHub repository trends
        if (this.context.technologies.includes(keyword)) {
          const githubData = await this.dataSources.fetchData('github-trending', {
            q: keyword,
            sort: 'updated',
            order: 'desc'
          });
          
          if (githubData?.items) {
            rawData.push({
              type: 'technology_adoption',
              keyword,
              source: 'GitHub',
              repositories: githubData.items.slice(0, 10).map((repo: any) => ({
                name: repo.full_name,
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                language: repo.language,
                updated: repo.updated_at
              }))
            });
          }
        }

      } catch (error) {
        console.warn(`Error gathering market data for ${keyword}:`, error);
      }
    }

    return rawData;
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
        name: 'crunchbase-funding',
        type: 'api',
        endpoint: 'https://api.crunchbase.com/v3.1',
        apiKey: process.env.CRUNCHBASE_API_KEY,
        rateLimit: 50,
        enabled: !!process.env.CRUNCHBASE_API_KEY
      },
      {
        name: 'news-funding',
        type: 'api',
        endpoint: 'https://newsapi.org/v2/everything',
        apiKey: process.env.NEWS_API_KEY,
        rateLimit: 100,
        enabled: !!process.env.NEWS_API_KEY
      },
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

    try {
      // Recent funding news
      const fundingNews = await this.dataSources.fetchData('news-funding', {
        query: `"${this.context.industry}" AND (funding OR investment OR "series A" OR "series B" OR IPO OR acquisition)`,
        from: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() // Last 2 weeks
      });
      
      if (fundingNews?.articles) {
        rawData.push(...fundingNews.articles.map((article: any) => ({
          type: 'funding_news',
          source: 'News API',
          title: article.title,
          description: article.description,
          url: article.url,
          publishedAt: article.publishedAt,
          sourceName: article.source?.name
        })));
      }

      // Crunchbase funding rounds for industry
      const cbFunding = await this.dataSources.fetchData('crunchbase-funding', {
        endpoint: 'funding_rounds',
        category_groups: this.context.industry.toLowerCase(),
        updated_since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      });
      
      if (cbFunding?.data) {
        rawData.push(...cbFunding.data.map((round: any) => ({
          type: 'funding_round',
          source: 'Crunchbase',
          company: round.relationships?.funded_organization?.properties?.name,
          amount: round.properties?.money_raised_usd,
          roundType: round.properties?.funding_type,
          announcedOn: round.properties?.announced_on,
          investors: round.relationships?.investors?.map((inv: any) => inv.properties?.name)
        })));
      }

      // SEC filings for public companies
      // Note: This would require more complex SEC EDGAR API integration
      // For now, we'll use a simplified approach

    } catch (error) {
      console.warn('Error gathering funding data:', error);
    }

    return rawData;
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
        name: 'news-api-general',
        type: 'api',
        endpoint: 'https://newsapi.org/v2/everything',
        apiKey: process.env.NEWS_API_KEY,
        rateLimit: 100,
        enabled: !!process.env.NEWS_API_KEY
      },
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

    for (const keyword of keywords) {
      try {
        // General news
        const news = await this.dataSources.fetchData('news-api-general', {
          query: keyword,
          sortBy: 'publishedAt',
          from: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // Last 3 days
        });
        
        if (news?.articles) {
          rawData.push(...news.articles.map((article: any) => ({
            type: 'news_article',
            keyword,
            source: article.source?.name || 'Unknown',
            title: article.title,
            description: article.description,
            content: article.content,
            url: article.url,
            publishedAt: article.publishedAt,
            urlToImage: article.urlToImage
          })));
        }

        // Hacker News discussions
        const hnData = await this.dataSources.fetchData('hackernews-api', {
          query: keyword,
          tags: 'story',
          numericFilters: `created_at_i>${Math.floor((Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000)}`
        });
        
        if (hnData?.hits) {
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
        console.warn(`Error gathering news for ${keyword}:`, error);
      }
    }

    return rawData;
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