import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  queryCompetitorNews,
  queryCompetitorTrends,
  queryCompetitorFunding,
  queryMarketSignals,
  RawSignal,
} from './tools';

// ===========================
// Shared Google Gen AI Client helper
// ===========================

function createGoogleGenAIClient(): GoogleGenAI {
  const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
  if (useVertex) {
    return new GoogleGenAI({
      project: process.env.GOOGLE_CLOUD_PROJECT!,
      location: process.env.GOOGLE_CLOUD_LOCATION!,
      vertexai: true,
      googleAuthOptions: {
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
      },
    });
  }
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return new GoogleGenAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
  }
  throw new Error('No Google AI credentials set');
}

async function runModelWithJSON(
  systemInstruction: string,
  prompt: string
): Promise<any> {
  const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
  const hasCredentials = useVertex || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!hasCredentials) {
    console.warn('⚠️ No Google AI credentials set — skipping AI analysis. Set GOOGLE_GENERATIVE_AI_API_KEY or GOOGLE_CLOUD_PROJECT + GOOGLE_CLOUD_LOCATION.');
    return null;
  }

  const client = createGoogleGenAIClient();
  const chat = client.chats.create({
    model: 'gemini-2.5-flash-lite',
    config: {
      systemInstruction,
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  });

  const response = await chat.sendMessage({ message: prompt });
  const text = response.text;
  if (!text) return null;

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;

  return JSON.parse(jsonMatch[0]);
}

// ===========================
// Agent Output Schemas
// ===========================

export const CompetitorInsightSchema = z.object({
  company: z.string(),
  recent_developments: z.array(z.string()),
  threats_identified: z.array(z.string()),
  opportunities: z.array(z.string()),
  confidence_score: z.number().min(0).max(1),
  signals_count: z.number(),
});

export const FundingOpportunitySchema = z.object({
  company: z.string(),
  recent_rounds: z.array(
    z.object({
      round_type: z.string(),
      amount: z.string(),
      date: z.string(),
      investors: z.array(z.string()),
    })
  ),
  signals: z.array(z.object({
    source: z.string(),
    summary: z.string(),
  })),
  strategic_implications: z.string(),
});

export const MarketTrendSchema = z.object({
  trend: z.string(),
  direction: z.enum(['rising', 'falling', 'stable']),
  magnitude: z.string(),
  timeframe: z.string(),
  implications_for_client: z.string(),
});

export const StrategyRecommendationSchema = z.object({
  action: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
  rationale: z.string(),
  expected_outcome: z.string(),
  supporting_signals: z.array(z.string()),
});

export const ExecutiveBriefSchema = z.object({
  summary: z.string(),
  key_findings: z.array(z.string()),
  recommendations: z.array(StrategyRecommendationSchema),
  risk_factors: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

// ===========================
// Specialized Agents
// ===========================

export async function runCompetitorTracker(companyName: string): Promise<z.infer<typeof CompetitorInsightSchema>> {
  console.log(`[CompetitorTracker] Analyzing ${companyName}...`);

  const [newsSignals, trendSignals] = await Promise.all([
    queryCompetitorNews(companyName, 30),
    queryCompetitorTrends(companyName),
  ]);

  const allSignals = [...newsSignals, ...trendSignals];
  const signalsContext = allSignals.length > 0
    ? allSignals.map(s => `[${s.source} - ${new Date(s.observed_at).toLocaleDateString()}] ${s.payload}`).join('\n')
    : 'No signals found in last 30 days.';

  const object = await runModelWithJSON(
    `You are a Senior Competitive Intelligence Analyst for Blue Ocean.
    Your job is to analyze competitors and extract actionable insights.
    - Identify new product launches, funding, partnerships, pricing changes
    - Assess threats and opportunities
    - Provide confidence scores based on signal quality and recency`,
    `Analyze competitor: ${companyName}

Data Sources:
${signalsContext}

Instructions:
1. List 3-5 recent developments
2. Identify 2-3 competitive threats
3. Find 2-3 opportunities we can exploit
4. Provide confidence score (0.0-1.0) based on signal strength
5. Report number of signals analyzed

Respond in JSON matching this schema:
${JSON.stringify(CompetitorInsightSchema, null, 2)}`
  );

  if (!object) {
    return {
      company: companyName,
      recent_developments: [],
      threats_identified: [],
      opportunities: [],
      confidence_score: 0,
      signals_count: allSignals.length,
    };
  }

  return {
    ...object,
    signals_count: allSignals.length,
  };
}

export async function runFundingOpportunityScout(companyName: string): Promise<z.infer<typeof FundingOpportunitySchema>> {
  console.log(`[FundingOpportunityScout] Scanning funding signals for ${companyName}...`);

  try {
    const fundingSignals = await queryCompetitorFunding(companyName);
    const context = fundingSignals.map(s => `[${s.source}] ${s.payload}`).join('\n');

    const object = await runModelWithJSON(
      `You are a Venture Capital and Strategic Partnerships Analyst.
      Your job is to identify funding opportunities and strategic implications.
      - Analyze funding rounds, investor syndicates, and valuations
      - Identify partnership or acquisition opportunities
      - Assess market momentum and competitive positioning`,
      `Analyze funding landscape for: ${companyName}

Funding Signals:
${context}

Extract:
1. Recent funding rounds (type, amount, date, investors)
2. Strategic implications for our partnership/acquisition strategy
3. Key signals from news and press releases

Respond in JSON matching this schema:
${JSON.stringify(FundingOpportunitySchema, null, 2)}`
    );

    if (object) return object;
  } catch (error) {
    console.error('Funding analysis error:', error);
  }

  return {
    company: companyName,
    recent_rounds: [],
    signals: [],
    strategic_implications: 'Unable to retrieve funding data at this time.',
  };
}

export async function runMarketTrendAnalyzer(industry?: string): Promise<z.infer<typeof MarketTrendSchema>[]> {
  console.log(`[MarketTrendAnalyzer] Scanning market signals${industry ? ` for ${industry}` : ''}...`);

  try {
    const marketSignals = await queryMarketSignals(industry);
    const context = marketSignals.map(s => `[${s.source}] ${s.payload}`).join('\n');

    const object = await runModelWithJSON(
      `You are a Market Intelligence Analyst tracking emerging trends.
      - Identify key market movements, regulatory changes, technology shifts
      - Assess impact magnitude and timeframe
      - Provide concrete implications for business strategy`,
      `Analyze current market signals${industry ? ` in ${industry}` : ''}:

Market Signals:
${context}

Identify 3-5 key trends and their implications.

Respond in JSON matching this schema:
${JSON.stringify(z.array(MarketTrendSchema), null, 2)}`
    );

    if (Array.isArray(object)) return object;
  } catch (error) {
    console.error('Market trend analysis error:', error);
  }

  return [];
}

export async function runBrowserResearchAgent(query: string): Promise<string> {
  console.log(`[BrowserResearchAgent] Researching: ${query}`);

  try {
    const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
    const hasCredentials = useVertex || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!hasCredentials) {
      console.warn('⚠️ No Google AI credentials set — skipping browser research.');
      return `Unable to complete research for "${query}". Please try again later.`;
    }

    const client = createGoogleGenAIClient();
    const chat = client.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: `You are an expert web researcher with deep knowledge of business intelligence, market dynamics, and competitive analysis. When asked about any company, trend, or market, provide factual, actionable insights.`,
        temperature: 0.2,
        tools: [{ googleSearch: {} }],
      },
    });

    const response = await chat.sendMessage({
      message: `Research and provide comprehensive insights about: ${query}

Format your response with:
- Executive Summary
- Key Findings (bullet points)
- Strategic Implications
- Risk Factors`,
    });

    const text = response.text;
    if (text) return text;
  } catch (error) {
    console.error('Browser research error:', error);
  }

  return `Unable to complete research for "${query}". Please try again later.`;
}

export async function runStrategyAdvisor(
  companyName: string,
  context: {
    competitors?: z.infer<typeof CompetitorInsightSchema>[];
    funding?: z.infer<typeof FundingOpportunitySchema>[];
    trends?: z.infer<typeof MarketTrendSchema>[];
    browserResearch?: string;
  }
): Promise<z.infer<typeof ExecutiveBriefSchema>> {
  console.log(`[StrategyAdvisor] Synthesizing strategic recommendations for ${companyName}...`);

  const contextSummary = `
Competitor Intelligence:
${(context.competitors || []).map(c => `- ${c.company}: ${c.recent_developments.length} developments, ${c.threats_identified.length} threats, ${c.opportunities.length} opportunities (confidence: ${c.confidence_score})`).join('')}

Funding Landscape:
${(context.funding || []).map(f => `- ${f.company}: ${f.recent_rounds.length} recent rounds. ${f.strategic_implications}`).join('')}

Market Trends:
${(context.trends || []).map(t => `- ${t.trend}: ${t.direction} (${t.magnitude})`).join('')}

External Research:
${context.browserResearch || 'No external research available'}
`;

  const object = await runModelWithJSON(
    `You are a Senior GTM (Go-To-Market) Strategist and Business Consultant for Blue Ocean.
    Your role is to synthesize complex business intelligence into clear, actionable recommendations.
    - Prioritize actions by business impact (high/medium/low)
    - Provide specific, measurable outcomes
    - Identify risks and mitigation strategies
    - Maintain a confident, data-driven tone`,
    `Synthesize a comprehensive executive brief for: ${companyName}

Strategic Context:
${contextSummary}

Generate:
1. Executive summary (2-3 sentences)
2. 5-7 key findings
3. 3-5 prioritized recommendations with rationale and expected outcomes
4. 3-5 risk factors to monitor
5. Overall confidence level based on data quality

Respond in JSON matching this schema:
${JSON.stringify(ExecutiveBriefSchema, null, 2)}`
  );

  if (object) return object;

  return {
    summary: 'Analysis completed with limited data.',
    key_findings: ['Insufficient data for comprehensive analysis'],
    recommendations: [],
    risk_factors: ['Data quality limitations'],
    confidence: 0.3,
  };
}

// ===========================
// Orchestrator Agent
// ===========================

export interface OrchestratorResult {
  company: string;
  analysis: {
    competitors: z.infer<typeof CompetitorInsightSchema>[];
    funding: z.infer<typeof FundingOpportunitySchema>[];
    trends: z.infer<typeof MarketTrendSchema>[];
    browserResearch: string;
  };
  executiveBrief: z.infer<typeof ExecutiveBriefSchema>;
  executionTime: number;
}

export async function runOrchestrator(companyName: string): Promise<OrchestratorResult> {
  const startTime = Date.now();
  console.log(`\n[Orchestrator] Starting full analysis for ${companyName}...`);

  console.log('[Orchestrator] Launching parallel research agents...');

  const [competitorResult, fundingResult, trendResults, browserResearchText] = await Promise.all([
    runCompetitorTracker(companyName).catch(err => {
      console.error(`[Orchestrator] Competitor agent failed:`, err);
      return null;
    }),
    runFundingOpportunityScout(companyName).catch(err => {
      console.error(`[Orchestrator] Funding agent failed:`, err);
      return null;
    }),
    runMarketTrendAnalyzer().catch(err => {
      console.error(`[Orchestrator] Market trend agent failed:`, err);
      return [];
    }),
    runBrowserResearchAgent(`${companyName} company overview, recent news, business model, and key executives`).catch(err => {
      console.error(`[Orchestrator] Browser research agent failed:`, err);
      return 'Browser research unavailable.';
    }),
  ]);

  const analysis = {
    competitors: competitorResult ? [competitorResult] : [],
    funding: fundingResult ? [fundingResult] : [],
    trends: trendResults,
    browserResearch: browserResearchText,
  };

  console.log(`[Orchestrator] Analysis complete. Synthesizing executive brief...`);

  const executiveBrief = await runStrategyAdvisor(companyName, analysis);

  const executionTime = Date.now() - startTime;
  console.log(`[Orchestrator] Full analysis completed in ${executionTime}ms\n`);

  return {
    company: companyName,
    analysis,
    executiveBrief,
    executionTime,
  };
}

// ===========================
// Streaming Chat Agent
// ===========================

export async function* runChatAgent(
  companyName: string,
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): AsyncGenerator<string, void, unknown> {
  console.log(`[ChatAgent] Processing message for ${companyName}: ${userMessage}`);

  const historyContext = conversationHistory
    .slice(-6)
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');

  let contextSignals: RawSignal[] = [];

  if (userMessage.toLowerCase().includes('competitor') || userMessage.toLowerCase().includes('competition')) {
    const [news, trends] = await Promise.all([
      queryCompetitorNews(companyName, 30),
      queryCompetitorTrends(companyName),
    ]);
    contextSignals = [...news, ...trends];
  }

  if (userMessage.toLowerCase().includes('funding') || userMessage.toLowerCase().includes('investment')) {
    const fundingSignals = await queryCompetitorFunding(companyName);
    contextSignals = [...contextSignals, ...fundingSignals];
  }

  const signalsContext = contextSignals.length > 0
    ? contextSignals.map(s => `[${s.source}] ${s.payload}`).join('\n')
    : 'Running general browser research for this query.';

  try {
    const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
    const hasCredentials = useVertex || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    let text: string;
    if (!hasCredentials) {
      text = 'I apologize, but AI analysis is currently unavailable. Please try again later.';
    } else {
      const client = createGoogleGenAIClient();
      const chat = client.chats.create({
        model: 'gemini-2.5-flash-lite',
        config: {
          systemInstruction: `You are an expert GTM Strategist and Business Consultant for Blue Ocean.
          You have access to real-time business intelligence about ${companyName} and their competitive landscape.
          
          Your capabilities:
          - Analyze competitors and market positioning
          - Identify funding opportunities and partnerships
          - Track market trends and emerging technologies
          - Provide strategic GTM recommendations
          - Assess risks and opportunities
          
          Always be:
          - Data-driven and specific
          - Actionable and clear
          - Balanced (acknowledge both opportunities and risks)
          - Professional yet conversational`,
          temperature: 0.2,
        },
      });

      const response = await chat.sendMessage({
        message: `Conversation History:
${historyContext}

User Question: ${userMessage}

Available Intelligence Data:
${signalsContext}

Provide a comprehensive, actionable response.`,
      });
      text = response.text || 'I apologize, but I was unable to generate a response. Please try again.';
    }

    yield text;
  } catch (error) {
    console.error('[ChatAgent] Error:', error);
    yield `I encountered an error while processing your request. Please try again.`;
  }
}