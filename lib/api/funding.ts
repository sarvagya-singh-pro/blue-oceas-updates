"use server";

import type { FundingEvent } from '@/types';
import { prisma } from '@/lib/prisma';

export async function getFundingEvents(): Promise<FundingEvent[]> {
  try {
    const events = await prisma.fundingEvent.findMany({
      orderBy: { announcedAt: 'desc' },
      take: 20
    });
    
    return events.map(e => ({
      id: e.id,
      company: e.companyName,
      round: e.roundType || 'Unknown Round',
      amount: e.amountUsd ? `$${(e.amountUsd / 1000000).toFixed(1)}M` : 'Undisclosed',
      date: e.announcedAt,
      investor: e.investors ? (e.investors as string[]).join(', ') : 'Undisclosed'
    }));
  } catch (error) {
    console.error('Error fetching funding events:', error);
    return [];
  }
}

export async function getFundingEvent(id: string): Promise<FundingEvent | null> {
  try {
    const e = await prisma.fundingEvent.findUnique({
      where: { id }
    });
    
    if (!e) return null;
    
    return {
      id: e.id,
      company: e.companyName,
      round: e.roundType || 'Unknown Round',
      amount: e.amountUsd ? `$${(e.amountUsd / 1000000).toFixed(1)}M` : 'Undisclosed',
      date: e.announcedAt,
      investor: e.investors ? (e.investors as string[]).join(', ') : 'Undisclosed'
    };
  } catch (error) {
    console.error(`Error fetching funding event ${id}:`, error);
    return null;
  }
}
