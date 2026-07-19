import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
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

  // Generate AI analysis using the gathered signals
  const { object } = await generateObject({
    model: google('models/gemini-1.5-pro-latest'),
    system: `You are a Competitor Intelligence Analyst for Blue Ocean. 
    Your job is to analyze competitors using internal BigQuery signals.
    Synthesize the provided signals into a single, high-confidence insight.
    Always include the source signals in your response.`,
    prompt: `Analyze: ${competitorName}\n\nData:\n${signalsContext}`,
    schema: CompetitorAnalysisOutputSchema,
  });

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
}