/**
 * Vertex AI Integration - Real AI-powered analysis using Google Cloud Vertex AI
 * Replaces all fake data with real AI-generated insights
 */

import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

// Vertex AI Configuration
export interface VertexAIConfig {
  projectId: string;
  location: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

// Analysis Output Schemas
export const CompetitorInsightSchema = z.object({
  competitor: z.string(),
  threatLevel: z.enum(['low', 'medium', 'high', 'critical']),
  confidence: z.number().min(0).max(1),
  keyFindings: z.array(z.string()),
  predictedMoves: z.array(z.string()),
  recommendations: z.array(z.string()),
  sources: z.array(z.object({
    type: z.string(),
    content: z.string(),
    timestamp: z.string(),
  })),
});

export const MarketOpportunitySchema = z.object({
  title: z.string(),
  description: z.string(),
  marketSize: z.string(),
  confidence: z.number().min(0).max(1),
  difficulty: z.enum(['low', 'medium', 'high']),
  timeframe: z.enum(['immediate', 'short', 'medium', 'long']),
  requirements: z.array(z.string()),
  risks: z.array(z.string()),
  evidence: z.array(z.string()),
});

export const FundingIntelligenceSchema = z.object({
  eventType: z.enum(['funding_round', 'acquisition', 'ipo', 'partnership']),
  company: z.string(),
  amount: z.string().optional(),
  investors: z.array(z.string()),
  implications: z.array(z.string()),
  impact: z.enum(['low', 'medium', 'high']),
  relevance: z.number().min(0).max(1),
  timestamp: z.string(),
});

export const NewsAnalysisSchema = z.object({
  headline: z.string(),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  relevance: z.number().min(0).max(1),
  impact: z.enum(['low', 'medium', 'high']),
  keyPoints: z.array(z.string()),
  implications: z.array(z.string()),
  actionItems: z.array(z.string()),
  source: z.string(),
  publishedAt: z.string(),
});

export type CompetitorInsight = z.infer<typeof CompetitorInsightSchema>;
export type MarketOpportunity = z.infer<typeof MarketOpportunitySchema>;
export type FundingIntelligence = z.infer<typeof FundingIntelligenceSchema>;
export type NewsAnalysis = z.infer<typeof NewsAnalysisSchema>;

export class VertexAIAnalyzer {
  private client!: GoogleGenAI;
  private config: VertexAIConfig;

  constructor(config: VertexAIConfig) {
    this.config = config;
    this.initializeClient();
  }

  private initializeClient(): void {
    try {
      this.client = new GoogleGenAI({
        project: this.config.projectId,
        location: this.config.location,
        vertexai: true,
        googleAuthOptions: {
          scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        },
      });
      console.log('✅ Vertex AI client initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Vertex AI client:', error);
      throw error;
    }
  }

  async analyzeCompetitor(
    competitorName: string,
    rawData: any[],
    companyContext: any
  ): Promise<CompetitorInsight> {
    console.log(`🤖 Analyzing competitor: ${competitorName}`);

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are a competitive intelligence analyst. Analyze raw data about competitors and provide actionable insights with high confidence predictions.`,
        temperature: this.config.temperature,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Analyze competitor: ${competitorName}

Company Context:
${JSON.stringify(companyContext, null, 2)}

Raw Data:
${JSON.stringify(rawData, null, 2)}

Provide analysis in this exact JSON schema:
${JSON.stringify(CompetitorInsightSchema, null, 2)}

Focus on:
1. Threat assessment based on recent activities
2. Predicted next moves based on patterns
3. Actionable recommendations for defense/response
4. High-confidence insights only
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      const result = JSON.parse(response.text || '{}');
      
      // Validate against schema
      return CompetitorInsightSchema.parse(result);
    } catch (error) {
      console.error(`❌ Error analyzing competitor ${competitorName}:`, error);
      throw error;
    }
  }

  async identifyMarketOpportunities(
    industryData: any[],
    companyContext: any
  ): Promise<MarketOpportunity[]> {
    console.log('🎯 Identifying market opportunities');

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are a market research analyst. Identify concrete market opportunities based on data analysis.`,
        temperature: this.config.temperature,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Identify market opportunities for company in ${companyContext.industry}

Company Context:
${JSON.stringify(companyContext, null, 2)}

Market Data:
${JSON.stringify(industryData, null, 2)}

Return array of opportunities in this JSON schema:
{
  "opportunities": [${JSON.stringify(MarketOpportunitySchema, null, 2)}]
}

Focus on:
1. Underserved market segments
2. Emerging technology trends
3. Competitive gaps
4. Regulatory changes creating opportunities
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      const result = JSON.parse(response.text || '{"opportunities": []}');
      
      // Validate each opportunity
      return result.opportunities.map((opp: any) => MarketOpportunitySchema.parse(opp));
    } catch (error) {
      console.error('❌ Error identifying market opportunities:', error);
      throw error;
    }
  }

  async analyzeFundingIntelligence(
    fundingData: any[],
    companyContext: any
  ): Promise<FundingIntelligence[]> {
    console.log('💰 Analyzing funding intelligence');

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are a funding intelligence analyst. Analyze funding events and their implications for competitive strategy.`,
        temperature: this.config.temperature,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Analyze funding events and their strategic implications

Company Context:
${JSON.stringify(companyContext, null, 2)}

Funding Data:
${JSON.stringify(fundingData, null, 2)}

Return array of analyzed funding events in this JSON schema:
{
  "fundingEvents": [${JSON.stringify(FundingIntelligenceSchema, null, 2)}]
}

Focus on:
1. Competitive implications of funding rounds
2. Market validation signals
3. Strategic threats and opportunities
4. Investor movement patterns
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      const result = JSON.parse(response.text || '{"fundingEvents": []}');
      
      return result.fundingEvents.map((event: any) => FundingIntelligenceSchema.parse(event));
    } catch (error) {
      console.error('❌ Error analyzing funding intelligence:', error);
      throw error;
    }
  }

  async analyzeNews(
    newsData: any[],
    companyContext: any
  ): Promise<NewsAnalysis[]> {
    console.log('📰 Analyzing news intelligence');

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are a news intelligence analyst. Analyze news articles for business implications and actionable insights.`,
        temperature: this.config.temperature,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Analyze news articles for business intelligence

Company Context:
${JSON.stringify(companyContext, null, 2)}

News Data:
${JSON.stringify(newsData, null, 2)}

Return array of analyzed news in this JSON schema:
{
  "newsAnalysis": [${JSON.stringify(NewsAnalysisSchema, null, 2)}]
}

Focus on:
1. Sentiment analysis and implications
2. Competitive intelligence signals
3. Market trend indicators
4. Actionable business insights
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      const result = JSON.parse(response.text || '{"newsAnalysis": []}');
      
      return result.newsAnalysis.map((analysis: any) => NewsAnalysisSchema.parse(analysis));
    } catch (error) {
      console.error('❌ Error analyzing news:', error);
      throw error;
    }
  }

  async generateExecutiveBriefing(
    allIntelligence: {
      competitors: CompetitorInsight[];
      opportunities: MarketOpportunity[];
      funding: FundingIntelligence[];
      news: NewsAnalysis[];
    },
    companyContext: any
  ): Promise<string> {
    console.log('📊 Generating executive briefing');

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are an executive briefing analyst. Create comprehensive, actionable executive summaries from intelligence data.`,
        temperature: this.config.temperature,
      },
    });

    const prompt = `
Generate an executive briefing for ${companyContext.name}

Company Context:
${JSON.stringify(companyContext, null, 2)}

Intelligence Summary:
- Competitors Analyzed: ${allIntelligence.competitors.length}
- Market Opportunities: ${allIntelligence.opportunities.length}
- Funding Events: ${allIntelligence.funding.length}
- News Items: ${allIntelligence.news.length}

Detailed Intelligence:
${JSON.stringify(allIntelligence, null, 2)}

Create a comprehensive executive briefing with:
1. Executive Summary (3-4 key points)
2. Critical Threats & Opportunities
3. Recommended Actions (prioritized)
4. Market Landscape Changes
5. Competitive Position Assessment

Format as markdown with clear sections and bullet points.
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      return response.text || 'Unable to generate briefing at this time.';
    } catch (error) {
      console.error('❌ Error generating executive briefing:', error);
      throw error;
    }
  }

  async performTrendAnalysis(
    trendData: any[],
    companyContext: any
  ): Promise<any> {
    console.log('📈 Performing trend analysis');

    const chat = this.client.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: `You are a trend analyst. Identify emerging trends and their business implications.`,
        temperature: this.config.temperature,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Analyze trends and predict their business impact

Company Context:
${JSON.stringify(companyContext, null, 2)}

Trend Data:
${JSON.stringify(trendData, null, 2)}

Provide trend analysis with:
1. Emerging trends identification
2. Growth trajectory prediction
3. Business impact assessment
4. Strategic recommendations
5. Timeline for action

Return as structured JSON with clear categories.
`;

    try {
      const response = await chat.sendMessage({ message: prompt });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error('❌ Error performing trend analysis:', error);
      throw error;
    }
  }
}

// Export configured instance
export const vertexAIAnalyzer = new VertexAIAnalyzer({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || '',
  location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
  model: 'gemini-2.5-flash-lite',
  maxTokens: 8192,
  temperature: 0.2,
});