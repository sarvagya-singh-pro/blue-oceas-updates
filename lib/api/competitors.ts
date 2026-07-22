"use server";

import type { Competitor } from '@/types';
import { prisma } from '@/lib/prisma';
import { competitorAddSchema } from '@/lib/validations/api';

export async function getCompetitors(): Promise<Competitor[]> {
  if (!prisma) {
    return [];
  }
  
  const comps = await prisma.competitor.findMany({
    orderBy: { threatScore: 'desc' },
  });
  
  return comps.map(c => ({
    id: c.id,
    name: c.name,
    domain: c.domain,
    description: c.description,
    threatScore: c.threatScore,
    growth: c.growth,
    logo: c.logo || undefined,
    overview: c.overview || undefined,
    products: c.products || undefined,
    pricing: c.pricing || undefined,
    funding: c.funding || undefined,
    hiring: c.hiring || undefined,
    news: c.news || undefined,
    timelineEntries: c.timelineEntries ? (c.timelineEntries as any) : undefined,
  }));
}

export async function getCompetitorById(id: string): Promise<Competitor | null> {
  if (!prisma) {
    return null;
  }
  
  const c = await prisma.competitor.findUnique({
    where: { id },
  });
  if (!c) return null;
  
  return {
    id: c.id,
    name: c.name,
    domain: c.domain,
    description: c.description,
    threatScore: c.threatScore,
    growth: c.growth,
    logo: c.logo || undefined,
    overview: c.overview || undefined,
    products: c.products || undefined,
    pricing: c.pricing || undefined,
    funding: c.funding || undefined,
    hiring: c.hiring || undefined,
    news: c.news || undefined,
    timelineEntries: c.timelineEntries ? (c.timelineEntries as any) : undefined,
  };
}

export async function createCompetitor(data: {
  name: string;
  domain: string;
  description?: string;
  workspaceId: string;
}): Promise<Competitor> {
  if (!prisma) {
    throw new Error('Database not available');
  }
  
  // Validate inputs
  const validated = competitorAddSchema.parse(data);

  const c = await prisma.competitor.create({
    data: {
      name: validated.name,
      domain: validated.domain,
      description: validated.description || '',
      workspaceId: data.workspaceId,
      threatScore: 0,
      growth: 0,
    },
  });

  return {
    id: c.id,
    name: c.name,
    domain: c.domain,
    description: c.description,
    threatScore: c.threatScore,
    growth: c.growth,
    logo: c.logo || undefined,
    overview: c.overview || undefined,
    products: c.products || undefined,
    pricing: c.pricing || undefined,
    funding: c.funding || undefined,
    hiring: c.hiring || undefined,
    news: c.news || undefined,
    timelineEntries: c.timelineEntries ? (c.timelineEntries as any) : undefined,
  };
}
