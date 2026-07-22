"use server";

import { prisma } from '@/lib/prisma';
import { watchlistAddSchema, watchlistRemoveSchema } from '@/lib/validations/api';
import { z } from 'zod';

export interface Watchlist {
  id: string;
  name: string;
  count: number;
  change: string;
  competitorIds: string[];
}

export interface WatchlistMutationResult {
  watchlist: Watchlist;
  conflict?: {
    message: string;
    resolvedBy: 'last-write-wins';
    timestamp: Date;
  };
}

export async function getWatchlists(): Promise<Watchlist[]> {
  if (!prisma) {
    return [];
  }
  
  const watchlists = await prisma.watchlist.findMany({
    include: {
      items: true
    }
  });

  return watchlists.map(w => ({
    id: w.id,
    name: w.name,
    count: w.items.length,
    change: 'Recently updated',
    competitorIds: w.items.filter(i => i.competitorId).map(i => i.competitorId as string)
  }));
}

export async function addToWatchlist(
  watchlistId: string,
  competitorId: string
): Promise<WatchlistMutationResult> {
  if (!prisma) {
    throw new Error('Database not available');
  }
  
  // Validate inputs
  const validated = watchlistAddSchema.parse({ watchlistId, competitorId });

  const existing = await prisma.watchlistItem.findUnique({
    where: {
      watchlist_competitor_unique: {
        watchlistId: validated.watchlistId,
        competitorId: validated.competitorId
      }
    }
  });

  if (!existing) {
    await prisma.watchlistItem.create({
      data: {
        watchlistId: validated.watchlistId,
        competitorId: validated.competitorId,
        itemType: 'COMPETITOR'
      }
    });
  }

  const updatedWatchlist = await prisma.watchlist.findUniqueOrThrow({
    where: { id: validated.watchlistId },
    include: { items: true }
  });

  const watchlist: Watchlist = {
    id: updatedWatchlist.id,
    name: updatedWatchlist.name,
    count: updatedWatchlist.items.length,
    change: 'Recently updated',
    competitorIds: updatedWatchlist.items.filter(i => i.competitorId).map(i => i.competitorId as string)
  };

  return { watchlist };
}

export async function removeFromWatchlist(
  watchlistId: string,
  competitorId: string
): Promise<WatchlistMutationResult> {
  if (!prisma) {
    throw new Error('Database not available');
  }
  
  // Validate inputs
  const validated = watchlistRemoveSchema.parse({ watchlistId, competitorId });

  const existing = await prisma.watchlistItem.findUnique({
    where: {
      watchlist_competitor_unique: {
        watchlistId: validated.watchlistId,
        competitorId: validated.competitorId
      }
    }
  });

  if (existing) {
    await prisma.watchlistItem.delete({
      where: { id: existing.id }
    });
  }

  const updatedWatchlist = await prisma.watchlist.findUniqueOrThrow({
    where: { id: validated.watchlistId },
    include: { items: true }
  });

  const watchlist: Watchlist = {
    id: updatedWatchlist.id,
    name: updatedWatchlist.name,
    count: updatedWatchlist.items.length,
    change: 'Recently updated',
    competitorIds: updatedWatchlist.items.filter(i => i.competitorId).map(i => i.competitorId as string)
  };

  return { watchlist };
}
