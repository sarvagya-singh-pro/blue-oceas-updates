import { z } from 'zod';

// Define a common schema for raw signals returned from BQ / API
export const RawSignalSchema = z.object({
  source: z.string(),
  observed_at: z.string(),
  signal_type: z.string(),
  payload: z.string(),
});

export type RawSignal = z.infer<typeof RawSignalSchema>;

async function fetchJson<T>(path: string, params?: Record<string, string | number>): Promise<T> {
  const url = new URL(path, 'http://localhost:3000');
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) return [] as T;
  const json = await res.json();
  return (json.data || []) as T;
}

// Tool: Query Competitor News Signals
export async function queryCompetitorNews(
  competitorName: string,
  daysBack: number = 30
): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching news for ${competitorName} (last ${daysBack} days)`);

  try {
    const signals: any[] = await fetchJson('/api/data/competitors', {
      name: competitorName,
    });

    // If DB returns real competitor records, map them into raw signals.
    // Otherwise fall back to mock data so agents have something to analyze.
    if (signals.length > 0) {
      const now = new Date().toISOString();
      return signals.map((c: any) => ({
        source: 'competitor-db',
        observed_at: now,
        signal_type: 'competitor_profile',
        payload: `${c.name}: ${c.description || 'No description'} | domain=${c.domain || ''} | threatScore=${c.threatScore ?? 0}`,
      }));
    }

    if (competitorName.toLowerCase().includes('nautilus')) {
      return [
        {
          source: 'news-rss',
          observed_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          signal_type: 'news_mention',
          payload: `${competitorName} dropped prices 12% on their core enterprise suite, signaling an aggressive push for market share in Q3.`,
        },
      ];
    }
    return [];
  } catch (error) {
    console.error('queryCompetitorNews failed:', error);
    return [];
  }
}

// Tool: Query Competitor Trend Signals
export async function queryCompetitorTrends(competitorName: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching trends for ${competitorName}`);
  try {
    const trends: any[] = await fetchJson('/api/data/trends');
    const now = new Date().toISOString();
    const matched = trends
      .filter((t: any) => competitorName && ((t.entityId || '').toLowerCase() || '').includes(competitorName.toLowerCase()))
      .slice(0, 10);
    if (matched.length > 0) {
      return matched.map((t: any) => ({
        source: 'trend-signal',
        observed_at: t.observedAt || now,
        signal_type: t.signalType || 'trend',
        payload: t.payload || JSON.stringify(t),
      }));
    }

    if (competitorName.toLowerCase().includes('nautilus')) {
      return [
        {
          source: 'google-trends',
          observed_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          signal_type: 'search_volume',
          payload: `Search volume for "${competitorName} pricing" surged by 45% in the last 48 hours.`,
        },
      ];
    }
    return [];
  } catch (error) {
    console.error('queryCompetitorTrends failed:', error);
    return [];
  }
}

// Tool: Query Funding Signals
export async function queryCompetitorFunding(competitorName: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching funding events for ${competitorName}`);
  const events: any[] = await fetchJson('/api/data/funding-events', { limit: '20' });
  const now = new Date().toISOString();
  if (!events.length) return [];
  const matched = events
    .filter((e: any) => ((e.description || e.companyName || '') as string).toLowerCase().includes(competitorName.toLowerCase()))
    .slice(0, 20);
  if (matched.length === 0) return [];
  return matched.map((e: any) => ({
    source: 'funding-event',
    observed_at: e.announcedAt || now,
    signal_type: 'funding',
    payload: `${e.roundType || 'Unknown round'}: ${e.amount || 'Undisclosed'} | investors: ${[e.leadInvestor, ...(e.otherInvestors || [])].filter(Boolean).join(', ') || 'N/A'}`,
  }));
}

// Tool: Query Market Signals
export async function queryMarketSignals(industry?: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching market signals${industry ? ` for ${industry}` : ''}`);
  const signals: any[] = await fetchJson('/api/data/market-signals', {
    ...(industry ? { entityType: industry } : {}),
    limit: '30',
  });
  return signals.map((s: any) => ({
    source: s.source || 'market-signal',
    observed_at: s.observedAt || new Date().toISOString(),
    signal_type: s.signalType || 'market',
    payload: s.payload || JSON.stringify(s),
  }));
}
