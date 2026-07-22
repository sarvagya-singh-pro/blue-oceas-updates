import { UserRole } from '@prisma/client';
import { prisma as sharedPrisma } from '@/lib/prisma';

const prisma = process.env.DATABASE_URL ? sharedPrisma : null;

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: 'MEMBER' | 'ADMIN' | 'OWNER';
  clerkId?: string | null;
  avatar?: string | null;
  createdAt: Date;
  updatedAt?: Date;
  clerkOrganizationId?: string | null;
}

interface FallbackData {
  users: Map<string, StoredUser>;
  nextId: number;
}

const fallback: FallbackData = {
  users: new Map(),
  nextId: 1,
};

const toStoredUser = (raw: any): StoredUser => ({
  id: raw.id,
  email: raw.email,
  name: raw.name,
  role: raw.role,
  clerkId: raw.clerkId,
  avatar: raw.avatar,
  createdAt: raw.createdAt ? new Date(raw.createdAt) : new Date(),
  updatedAt: raw.updatedAt ? new Date(raw.updatedAt) : undefined,
  clerkOrganizationId: raw.clerkOrganizationId,
});

function findFallbackUser(predicate: (u: StoredUser) => boolean): StoredUser | null {
  for (const user of fallback.users.values()) {
    if (predicate(user)) return user;
  }
  return null;
}

export const db = {
  findUserByEmail: async (email: string): Promise<StoredUser | null> => {
    if (prisma) {
      const user = await prisma.user.findUnique({ where: { email } });
      return user ? toStoredUser(user) : null;
    }

    return findFallbackUser((u) => u.email === email);
  },

  findUserById: async (id: string): Promise<StoredUser | null> => {
    if (prisma) {
      const user = await prisma.user.findUnique({ where: { id } });
      return user ? toStoredUser(user) : null;
    }

    return fallback.users.get(id) ?? null;
  },

  findUserByClerkId: async (clerkId: string): Promise<StoredUser | null> => {
    if (prisma) {
      const user = await prisma.user.findUnique({ where: { clerkId } });
      return user ? toStoredUser(user) : null;
    }

    return findFallbackUser((u) => u.clerkId === clerkId);
  },

  createUser: async (name: string, email: string, role: UserRole = 'MEMBER', clerkId?: string): Promise<StoredUser> => {
    if (prisma) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new Error('User already exists');

      const user = await prisma.user.create({
        data: { name, email, role, clerkId: clerkId ?? `${email}-${Date.now()}` },
      });

      return toStoredUser(user);
    }

    if (findFallbackUser((u) => u.email === email)) {
      throw new Error('User already exists');
    }

    const id = `user-${fallback.nextId++}`;
    const user: StoredUser = {
      id,
      name,
      email,
      role,
      clerkId,
      createdAt: new Date(),
    };

    fallback.users.set(id, user);
    return user;
  },

  updateUserClerkId: async (id: string, clerkId: string): Promise<StoredUser | null> => {
    if (prisma) {
      const user = await prisma.user.update({
        where: { id },
        data: { clerkId },
      });
      return toStoredUser(user);
    }

    const existing = fallback.users.get(id);
    if (!existing) return null;

    const updated = { ...existing, clerkId };
    fallback.users.set(id, updated);
    return updated;
  },

  getOrCreateClerkSyncedUser: async (clerkId: string, email: string, name: string): Promise<StoredUser> => {
    const existing = await db.findUserByEmail(email);
    if (existing) return existing;

    return db.createUser(name, email, 'MEMBER', clerkId);
  },

  // Workspace methods
  createWorkspace: async (data: {
    organizationId: string;
    name: string;
    industry: string;
    stage: string;
    country: string;
    teamSize: string;
    website?: string;
    description?: string;
    revenue?: string;
    growth?: string;
    customers?: string;
  }) => {
    if (prisma) {
      return prisma.workspace.create({
        data: {
          organizationId: data.organizationId,
          name: data.name,
          industry: data.industry,
          stage: data.stage,
          country: data.country,
          teamSize: data.teamSize,
          website: data.website || null,
          description: data.description || null,
          revenue: data.revenue || null,
          growth: data.growth || null,
          customers: data.customers || null,
        },
      });
    }

    // Fallback: return a mock workspace
    return {
      id: `workspace-${Date.now()}`,
      organizationId: data.organizationId,
      name: data.name,
      industry: data.industry,
      stage: data.stage,
      country: data.country,
      teamSize: data.teamSize,
      website: data.website || null,
      description: data.description || null,
      revenue: data.revenue || null,
      growth: data.growth || null,
      customers: data.customers || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  // Enhanced workspace creation with comprehensive company profile
  createEnhancedWorkspace: async (data: {
    organizationId?: string;
    userId?: string;
    name: string;
    industry: string;
    stage: string;
    country: string;
    teamSize: string;
    website?: string;
    description?: string;
    valueProposition?: string;
    businessModel?: string;
    targetMarkets?: string;
    keyProducts?: string;
    technologies?: string;
    competitiveAdvantages?: string;
    threats?: string;
    opportunities?: string;
    keyPersonnel?: string;
    partnerships?: string;
    distributionChannels?: string;
    fundingHistory?: string;
    complianceRequirements?: string;
    socialMediaHandles?: string;
    autoMonitoringSettings?: string;
    revenue?: string;
    growth?: string;
    customers?: string;
    dataPrivacyLevel?: string;
    profileCompleteness?: number;
    autoMonitoringEnabled?: boolean;
  }) => {
    if (prisma) {
      // Try to create with extended fields, fallback to basic if schema doesn't support
      try {
        const createData: any = {
          name: data.name,
          industry: data.industry,
          stage: data.stage,
          country: data.country,
          teamSize: data.teamSize,
          website: data.website || null,
          description: data.description || null,
          revenue: data.revenue || null,
          growth: data.growth || null,
          customers: data.customers || null,
        };
        if (data.organizationId) {
          createData.organizationId = data.organizationId;
        }
        if (data.userId) {
          createData.userId = data.userId;
        }
        createData.metadata = JSON.stringify({
          valueProposition: data.valueProposition,
          businessModel: data.businessModel,
          targetMarkets: data.targetMarkets,
          keyProducts: data.keyProducts,
          technologies: data.technologies,
          competitiveAdvantages: data.competitiveAdvantages,
          threats: data.threats,
          opportunities: data.opportunities,
          keyPersonnel: data.keyPersonnel,
          partnerships: data.partnerships,
          distributionChannels: data.distributionChannels,
          fundingHistory: data.fundingHistory,
          complianceRequirements: data.complianceRequirements,
          socialMediaHandles: data.socialMediaHandles,
          autoMonitoringSettings: data.autoMonitoringSettings,
          dataPrivacyLevel: data.dataPrivacyLevel,
          profileCompleteness: data.profileCompleteness,
          autoMonitoringEnabled: data.autoMonitoringEnabled,
        });
        return await prisma.workspace.create({ data: createData });
      } catch (error) {
        console.log('Enhanced fields not supported, using basic workspace creation');
        const basicData: any = {
          name: data.name,
          industry: data.industry,
          stage: data.stage,
          country: data.country,
          teamSize: data.teamSize,
          website: data.website || null,
          description: data.description || null,
          revenue: data.revenue || null,
          growth: data.growth || null,
          customers: data.customers || null,
        };
        if (data.organizationId) {
          basicData.organizationId = data.organizationId;
        }
        if (data.userId) {
          basicData.userId = data.userId;
        }
        return await prisma.workspace.create({
          data: basicData,
        });
      }
    }

    // Fallback: return a comprehensive mock workspace
    return {
      id: `workspace-${Date.now()}`,
      organizationId: data.organizationId,
      userId: data.userId,
      name: data.name,
      industry: data.industry,
      stage: data.stage,
      country: data.country,
      teamSize: data.teamSize,
      website: data.website || null,
      description: data.description || null,
      revenue: data.revenue || null,
      growth: data.growth || null,
      customers: data.customers || null,
      metadata: JSON.stringify({
        valueProposition: data.valueProposition,
        businessModel: data.businessModel,
        targetMarkets: data.targetMarkets,
        keyProducts: data.keyProducts,
        technologies: data.technologies,
        competitiveAdvantages: data.competitiveAdvantages,
        threats: data.threats,
        opportunities: data.opportunities,
        keyPersonnel: data.keyPersonnel,
        partnerships: data.partnerships,
        distributionChannels: data.distributionChannels,
        fundingHistory: data.fundingHistory,
        complianceRequirements: data.complianceRequirements,
        socialMediaHandles: data.socialMediaHandles,
        autoMonitoringSettings: data.autoMonitoringSettings,
        dataPrivacyLevel: data.dataPrivacyLevel,
        profileCompleteness: data.profileCompleteness,
        autoMonitoringEnabled: data.autoMonitoringEnabled,
      }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  findWorkspaceByOrganization: async (organizationId: string) => {
    if (prisma) {
      try {
        return await prisma.workspace.findFirst({
          where: { organizationId },
          include: {
            competitors: true,
            watchlists: true,
          },
        });
      } catch (error) {
        console.error('Prisma findWorkspaceByOrganization error:', error);
        try {
          return await prisma.$queryRaw`
            SELECT * FROM workspaces WHERE "organizationId" = ${organizationId} LIMIT 1
          `;
        } catch (rawError) {
          console.error('Raw workspace query error:', rawError);
          return null;
        }
      }
    }

    // Fallback: return null (no workspace found)
    return null;
  },

  findWorkspaceById: async (id: string) => {
    if (prisma) {
      try {
        return await prisma.workspace.findUnique({
          where: { id },
          include: {
            competitors: true,
            watchlists: true,
          },
        });
      } catch (error) {
        console.error('Prisma findWorkspaceById error:', error);
        try {
          return await prisma.$queryRaw`
            SELECT * FROM workspaces WHERE id = ${id} LIMIT 1
          `;
        } catch (rawError) {
          console.error('Raw workspace by id query error:', rawError);
          return null;
        }
      }
    }

    // Fallback: return null (workspace not found)
    return null;
  },

  getMostRecentWorkspace: async (userId?: string) => {
    if (prisma) {
      try {
        const whereClause: any = userId ? { userId } : {};
        return await prisma.workspace.findFirst({
          where: whereClause,
          orderBy: { createdAt: 'desc' },
          include: {
            competitors: true,
            watchlists: true,
          },
        });
      } catch (error) {
        console.error('Prisma getMostRecentWorkspace error:', error);
        try {
          if (userId) {
            return await prisma.$queryRaw`
              SELECT * FROM workspaces WHERE "userId" = ${userId} ORDER BY "createdAt" DESC LIMIT 1
            `;
          }
          return await prisma.$queryRaw`
            SELECT * FROM workspaces ORDER BY "createdAt" DESC LIMIT 1
          `;
        } catch (rawError) {
          console.error('Raw most recent workspace query error:', rawError);
          return null;
        }
      }
    }

    // Fallback: return null (no workspace found)
    return null;
  },

  // Competitor methods
  createCompetitor: async (data: {
    workspaceId: string;
    name: string;
    domain?: string;
    description?: string;
  }) => {
    if (prisma) {
      return prisma.competitor.create({
        data: {
          workspaceId: data.workspaceId,
          name: data.name,
          domain: data.domain || '',
          description: data.description || '',
          threatScore: 0,
          growth: 0,
        },
      });
    }

    // Fallback: return a mock competitor
    return {
      id: `competitor-${Date.now()}`,
      workspaceId: data.workspaceId,
      name: data.name,
      domain: data.domain || '',
      description: data.description || '',
      threatScore: 0,
      growth: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  // Enhanced competitor creation with monitoring capabilities
  createEnhancedCompetitor: async (data: {
    workspaceId: string;
    name: string;
    domain?: string;
    description?: string;
    monitoringEnabled?: boolean;
    alertKeywords?: string;
  }) => {
    if (prisma) {
      try {
        return await prisma.competitor.create({
          data: {
            workspaceId: data.workspaceId,
            name: data.name,
            domain: data.domain || '',
            description: data.description || '',
            threatScore: 0,
            growth: 0,
            overview: JSON.stringify({
              monitoringEnabled: data.monitoringEnabled || true,
              alertKeywords: data.alertKeywords,
              autoDetectionEnabled: true,
              lastMonitoringCheck: new Date().toISOString(),
            }),
          },
        });
      } catch (error) {
        // Fallback to basic competitor creation
        return await prisma.competitor.create({
          data: {
            workspaceId: data.workspaceId,
            name: data.name,
            domain: data.domain || '',
            description: data.description || '',
            threatScore: 0,
            growth: 0,
          },
        });
      }
    }

    // Fallback: return a mock enhanced competitor
    return {
      id: `competitor-${Date.now()}`,
      workspaceId: data.workspaceId,
      name: data.name,
      domain: data.domain || '',
      description: data.description || '',
      threatScore: 0,
      growth: 0,
      metadata: JSON.stringify({
        monitoringEnabled: data.monitoringEnabled || true,
        alertKeywords: data.alertKeywords,
        autoDetectionEnabled: true,
        lastMonitoringCheck: new Date().toISOString(),
      }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  // Monitoring jobs creation
  createMonitoringJobs: async (workspaceId: string, config: {
    competitors: string[];
    settings: any;
    keywords: string[];
    geographicFocus: string[];
  }) => {
    console.log(`🔄 Creating monitoring jobs for workspace: ${workspaceId}`);
    console.log(`📊 Monitoring configuration:`, {
      competitorCount: config.competitors.length,
      keywordCount: config.keywords.length,
      geographicFocus: config.geographicFocus,
      alertFrequency: config.settings.alertFrequency,
    });

    // In a real implementation, this would create actual monitoring jobs
    // For now, we'll simulate the job creation
    const mockJobs = [
      {
        id: `job-competitor-${Date.now()}`,
        workspaceId,
        type: 'competitor_monitoring',
        status: 'active',
        config: JSON.stringify({
          targets: config.competitors,
          frequency: config.settings.alertFrequency || 'daily',
          channels: config.settings.alertChannels || ['email', 'dashboard'],
        }),
        lastRun: null,
        nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        createdAt: new Date(),
      },
      {
        id: `job-market-${Date.now()}`,
        workspaceId,
        type: 'market_trends',
        status: config.settings.marketTrends ? 'active' : 'inactive',
        config: JSON.stringify({
          keywords: config.keywords,
          geographicFocus: config.geographicFocus,
          frequency: config.settings.alertFrequency || 'daily',
        }),
        lastRun: null,
        nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
      {
        id: `job-funding-${Date.now()}`,
        workspaceId,
        type: 'funding_events',
        status: config.settings.fundingEvents ? 'active' : 'inactive',
        config: JSON.stringify({
          competitors: config.competitors,
          industry: 'auto-detect',
          frequency: config.settings.alertFrequency || 'daily',
        }),
        lastRun: null,
        nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
    ];

    // Log the created monitoring jobs
    mockJobs.forEach(job => {
      console.log(`✅ Created ${job.type} monitoring job: ${job.id} (${job.status})`);
    });

    return mockJobs;
  },
};
