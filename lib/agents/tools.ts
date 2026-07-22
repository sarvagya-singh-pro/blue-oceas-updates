import { z } from 'zod';

// Define a common schema for raw signals returned from BQ / API
export const RawSignalSchema = z.object({
  source: z.string(),
  observed_at: z.string(),
  signal_type: z.string(),
  payload: z.string(),
});

export type RawSignal = z.infer<typeof RawSignalSchema>;

// Direct database access for agents to avoid HTTP fetch issues
async function getPrismaClient() {
  try {
    const prismaModule = await import('@/lib/prisma');
    return (prismaModule as any).prisma || (prismaModule as any).default;
  } catch (error) {
    console.error('Failed to load Prisma client:', error);
    return null;
  }
}

async function fetchFromDB<T>(queryFn: (prisma: any) => Promise<T>): Promise<T> {
  const prisma = await getPrismaClient();
  if (!prisma) return [] as T;
  try {
    return await queryFn(prisma);
  } catch (error) {
    console.error('Database query failed:', error);
    return [] as T;
  }
}

// Tool: Query Competitor News Signals
export async function queryCompetitorNews(
  competitorName: string,
  daysBack: number = 30
): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching news for ${competitorName} (last ${daysBack} days)`);

  return fetchFromDB(async (prisma: any) => {
    const signals: any[] = await prisma.competitor.findMany({
      where: {
        name: {
          contains: competitorName,
          mode: 'insensitive',
        },
      },
      take: 10,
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

    // Fallback: return empty array so agents can handle gracefully
    return [];
  });
}

// Tool: Query Competitor Trend Signals
export async function queryCompetitorTrends(competitorName: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching trends for ${competitorName}`);
  return fetchFromDB(async (prisma: any) => {
    const trends: any[] = await prisma.trendSignal.findMany({
      where: {
        keyword: {
          contains: competitorName,
          mode: 'insensitive',
        },
      },
      take: 10,
      orderBy: {
        observedAt: 'desc',
      },
    });

    if (trends.length > 0) {
      return trends.map((t: any) => ({
        source: 'trend-signal',
        observed_at: t.observedAt || new Date().toISOString(),
        signal_type: t.signalType || 'trend',
        payload: t.payload || JSON.stringify(t),
      }));
    }

    // Fallback: return empty array so agents can handle gracefully
    return [];
  });
}

// Tool: Query Funding Signals
export async function queryCompetitorFunding(competitorName: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching funding events for ${competitorName}`);
  return fetchFromDB(async (prisma: any) => {
    const events: any[] = await prisma.fundingEvent.findMany({
      where: {
        companyName: {
          contains: competitorName,
          mode: 'insensitive',
        },
      },
      take: 20,
      orderBy: {
        announcedAt: 'desc',
      },
    });

    if (events.length === 0) return [];
    return events.map((e: any) => ({
      source: 'funding-event',
      observed_at: e.announcedAt || new Date().toISOString(),
      signal_type: 'funding',
      payload: `${e.roundType || 'Unknown round'}: ${e.amountUsd || 'Undisclosed'} | investors: ${Array.isArray(e.investors) ? e.investors.join(', ') : 'N/A'}`,
    }));
  });
}

// Tool: Query Market Signals
export async function queryMarketSignals(industry?: string): Promise<RawSignal[]> {
  console.log(`[Tools] Fetching market signals${industry ? ` for ${industry}` : ''}`);
  return fetchFromDB(async (prisma: any) => {
    const where: any = {};
    if (industry) {
      where.entityType = {
        contains: industry,
        mode: 'insensitive',
      };
    }

    const signals: any[] = await prisma.marketSignal.findMany({
      where,
      take: 30,
      orderBy: {
        observedAt: 'desc',
      },
    });

    return signals.map((s: any) => ({
      source: s.source || 'market-signal',
      observed_at: s.observedAt || new Date().toISOString(),
      signal_type: s.signalType || 'market',
      payload: typeof s.payload === 'string' ? s.payload : JSON.stringify(s.payload),
    }));
  });
}
