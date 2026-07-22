import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { queryCompetitorNews, queryCompetitorTrends } from './tools';

export const CompetitorAnalysisOutputSchema = z.object({
  claim: z.string().describe('The primary actionable claim or predicted next move for this competitor.'),
  confidence: z.number().min(0).max(1).describe('Confidence score between 0.0 and 1.0 based on the strength of the signals.'),
  signals: z.array(z.object({
    source: z.string().describe('The data source, e.g., news-rss, google-trends'),
    observed_at: z.string().describe('ISO timestamp of when the signal was observed'),
    link: z.string().optional().describe('Optional link to the raw data or article if available'),
    summary: z.string().describe('A brief summary of what the raw signal contained'),
  })).min(1).describe('The underlying BigQuery signals that support the claim. At least one signal must be present.'),
});

export type CompetitorAnalysisOutput = z.infer<typeof CompetitorAnalysisOutputSchema>;

/**
 * Analyzes a competitor using BigQuery signal data to generate a highly
 * confident, traceable insight.
 * 
 * Feature: AI-powered competitor intelligence with tool-based signal gathering
 */
export async function analyzeCompetitor(competitorName: string): Promise<CompetitorAnalysisOutput> {
  // Gather signals from BigQuery via our data fetching functions
  const [newsSignals, trendSignals] = await Promise.all([
    queryCompetitorNews(competitorName, 30),
    queryCompetitorTrends(competitorName),
  ]);

  const allSignals = [...newsSignals, ...trendSignals];

  // Build context from signals
  const signalsContext = allSignals.length > 0
    ? allSignals.map(s => `[${s.source}] ${s.payload}`).join('\n')
    : 'No signals found';

  try {
    // Initialize Google Gen AI client with Vertex AI or Gemini API fallback
    const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
    
    let client: GoogleGenAI;
    if (useVertex) {
      client = new GoogleGenAI({
        project: process.env.GOOGLE_CLOUD_PROJECT!,
        location: process.env.GOOGLE_CLOUD_LOCATION!,
        vertexai: true,
        googleAuthOptions: {
          scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        },
      });
    } else if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      client = new GoogleGenAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      });
    } else {
      console.warn('⚠️ No Google AI credentials set — skipping competitor analysis. Set GOOGLE_GENERATIVE_AI_API_KEY or GOOGLE_CLOUD_PROJECT + GOOGLE_CLOUD_LOCATION.');
      return {
        claim: 'Unable to analyze competitor at this time.',
        confidence: 0,
        signals: [],
      };
    }

    const chat = client.chats.create({
      model: 'gemini-2.5-flash-lite',
      config: {
        systemInstruction: `You are a Competitor Intelligence Analyst for Blue Ocean. Your job is to analyze competitors using internal BigQuery signals. Synthesize the provided signals into a single, high-confidence insight. Always include the source signals in your response.`,
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `Analyze: ${competitorName}\n\nData:\n${signalsContext}\n\nRespond with JSON matching this schema:\n${JSON.stringify(CompetitorAnalysisOutputSchema, null, 2)}`;

    const response = await chat.sendMessage({ message: prompt });
    const text = response.text;
    
    if (!text) {
      return {
        claim: 'Unable to analyze competitor at this time.',
        confidence: 0,
        signals: [],
      };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        claim: 'Unable to analyze competitor at this time.',
        confidence: 0,
        signals: [],
      };
    }

    const object = JSON.parse(jsonMatch[0]) as CompetitorAnalysisOutput;

    // Ensure signals are included in output
    if (object.signals.length === 0 && allSignals.length > 0) {
      return {
        ...object,
        signals: allSignals.slice(0, 3).map(s => ({
          source: s.source,
          observed_at: s.observed_at,
          summary: s.payload.substring(0, 200),
        })),
      };
    }

    return object;
  } catch (error) {
    console.warn('Competitor analysis AI failed:', error);
    return {
      claim: 'Unable to analyze competitor at this time.',
      confidence: 0,
      signals: [],
    };
  }
}