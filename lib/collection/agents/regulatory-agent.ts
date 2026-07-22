/**
 * Regulatory Monitor Agent - Tracks regulatory changes, compliance requirements, and policy updates
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, LiveRegulatoryUpdate } from '@/types/collection';

export class RegulatoryAgent extends BaseCollectionAgent {
  private relevantAgencies: Set<string> = new Set();
  private industryRegulations: Map<string, RegulatoryArea> = new Map();
  private regulatoryUpdates: Map<string, RegulatoryUpdateInfo> = new Map();

  constructor() {
    super('regulatory');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Initialize relevant agencies based on industry
    this.relevantAgencies = new Set(this.getRelevantAgencies(config.companyProfile.industry));
    
    // Initialize regulatory areas to monitor
    this.industryRegulations = new Map(
      this.getRegulatoryAreas(config.companyProfile.industry).map(area => [area.name, area])
    );

    this.log(`Configured monitoring for ${this.relevantAgencies.size} agencies and ${this.industryRegulations.size} regulatory areas`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting regulatory monitoring');
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping regulatory monitoring');
    this.regulatoryUpdates.clear();
  }

  protected async collect(): Promise<LiveRegulatoryUpdate[]> {
    const updates: LiveRegulatoryUpdate[] = [];

    try {
      // Monitor federal regulations
      const federalUpdates = await this.monitorFederalRegulations();
      updates.push(...federalUpdates);

      // Monitor industry-specific regulations
      const industryUpdates = await this.monitorIndustryRegulations();
      updates.push(...industryUpdates);

      // Monitor state and local regulations
      const localUpdates = await this.monitorLocalRegulations();
      updates.push(...localUpdates);

      // Monitor international regulations (if applicable)
      const internationalUpdates = await this.monitorInternationalRegulations();
      updates.push(...internationalUpdates);

      // Store regulatory updates
      for (const update of updates) {
        this.regulatoryUpdates.set(update.id, {
          ...update,
          collectedAt: new Date()
        });
      }

      // Cleanup old updates
      this.cleanupOldUpdates();

      return updates;

    } catch (error) {
      this.log(`Error collecting regulatory updates: ${error}`);
      return [];
    }
  }

  private async monitorFederalRegulations(): Promise<LiveRegulatoryUpdate[]> {
    const updates: LiveRegulatoryUpdate[] = [];

    // Monitor key federal agencies
    for (const agency of this.relevantAgencies) {
      if (Math.random() > 0.9) { // 10% chance per agency
        const update = this.generateFederalUpdate(agency);
        if (update) {
          updates.push(update);
        }
      }
    }

    return updates;
  }

  private async monitorIndustryRegulations(): Promise<LiveRegulatoryUpdate[]> {
    const updates: LiveRegulatoryUpdate[] = [];

    // Monitor industry-specific regulatory areas
    for (const [areaName, area] of this.industryRegulations) {
      if (Math.random() > 0.85) { // 15% chance per area
        const update = this.generateIndustryUpdate(area);
        if (update) {
          updates.push(update);
        }
      }
    }

    return updates;
  }

  private async monitorLocalRegulations(): Promise<LiveRegulatoryUpdate[]> {
    const updates: LiveRegulatoryUpdate[] = [];

    // Simulate state and local regulation monitoring
    if (Math.random() > 0.95) { // 5% chance
      updates.push(this.generateLocalUpdate());
    }

    return updates;
  }

  private async monitorInternationalRegulations(): Promise<LiveRegulatoryUpdate[]> {
    const updates: LiveRegulatoryUpdate[] = [];

    // Monitor international regulations (EU, UK, Canada, etc.)
    const internationalBodies = ['EU Commission', 'UK ICO', 'Canadian Privacy Commissioner'];
    
    for (const body of internationalBodies) {
      if (Math.random() > 0.92) { // 8% chance per international body
        const update = this.generateInternationalUpdate(body);
        if (update) {
          updates.push(update);
        }
      }
    }

    return updates;
  }

  private generateFederalUpdate(agency: string): LiveRegulatoryUpdate | null {
    const updateTypes = ['rule', 'guidance', 'enforcement', 'proposal'] as const;
    const type = updateTypes[Math.floor(Math.random() * updateTypes.length)];

    const templates = this.getFederalUpdateTemplates(agency, type);
    if (templates.length === 0) return null;

    const template = templates[Math.floor(Math.random() * templates.length)];
    const relevanceScore = this.calculateRegulatoryRelevance(template.title + ' ' + template.summary);

    if (relevanceScore < 40) return null;

    return {
      id: `federal-${agency.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.random()}`,
      title: template.title,
      agency: agency,
      type: type,
      summary: template.summary,
      effectiveDate: template.effectiveDate ? new Date(template.effectiveDate) : undefined,
      industryImpact: template.industryImpact,
      relevanceScore: relevanceScore,
      complianceRequired: template.complianceRequired
    };
  }

  private generateIndustryUpdate(area: RegulatoryArea): LiveRegulatoryUpdate {
    const updateTypes = ['rule', 'guidance', 'enforcement'] as const;
    const type = updateTypes[Math.floor(Math.random() * updateTypes.length)];

    return {
      id: `industry-${area.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      title: `New ${type} regarding ${area.name.toLowerCase()}`,
      agency: area.primaryAgency,
      type: type,
      summary: `Updated requirements for ${area.name.toLowerCase()} affecting ${area.applicableIndustries.join(', ')} industries`,
      effectiveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      industryImpact: area.applicableIndustries,
      relevanceScore: 75,
      complianceRequired: true
    };
  }

  private generateLocalUpdate(): LiveRegulatoryUpdate {
    const states = ['California', 'New York', 'Texas', 'Florida', 'Illinois'];
    const state = states[Math.floor(Math.random() * states.length)];
    
    return {
      id: `local-${state.toLowerCase()}-${Date.now()}`,
      title: `${state} introduces new data privacy requirements`,
      agency: `${state} State Government`,
      type: 'rule',
      summary: `New state-level privacy regulations affecting businesses operating in ${state}`,
      effectiveDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      industryImpact: ['Technology', 'E-commerce', 'Healthcare'],
      relevanceScore: 60,
      complianceRequired: true
    };
  }

  private generateInternationalUpdate(body: string): LiveRegulatoryUpdate {
    const templates = {
      'EU Commission': {
        title: 'EU Digital Services Act implementation guidance',
        summary: 'New guidance on DSA compliance for digital platforms',
        impact: ['Technology', 'Social Media', 'E-commerce']
      },
      'UK ICO': {
        title: 'Updated UK GDPR enforcement priorities',
        summary: 'ICO announces new enforcement focus areas for data protection',
        impact: ['Technology', 'Healthcare', 'Finance']
      },
      'Canadian Privacy Commissioner': {
        title: 'PIPEDA compliance framework updates',
        summary: 'Enhanced requirements for personal information handling',
        impact: ['Technology', 'Healthcare', 'Retail']
      }
    };

    const template = templates[body as keyof typeof templates];

    return {
      id: `international-${body.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      title: template.title,
      agency: body,
      type: 'guidance',
      summary: template.summary,
      effectiveDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
      industryImpact: template.impact,
      relevanceScore: 70,
      complianceRequired: true
    };
  }

  private getRelevantAgencies(industry: string): string[] {
    const agencyMappings: Record<string, string[]> = {
      'Technology': [
        'FTC', 'FCC', 'NIST', 'SEC', 'CFPB'
      ],
      'SaaS': [
        'FTC', 'NIST', 'SEC', 'CFPB'
      ],
      'Fintech': [
        'SEC', 'CFPB', 'OCC', 'FDIC', 'Fed', 'FinCEN', 'FTC'
      ],
      'Healthcare': [
        'HHS', 'FDA', 'CMS', 'OIG', 'FTC', 'OCR'
      ],
      'E-commerce': [
        'FTC', 'CPSC', 'FDA', 'USDA', 'CBP'
      ],
      'Finance': [
        'SEC', 'CFPB', 'OCC', 'FDIC', 'Fed', 'FinCEN', 'CFTC'
      ]
    };

    // Find matching agencies
    for (const [key, agencies] of Object.entries(agencyMappings)) {
      if (industry.toLowerCase().includes(key.toLowerCase())) {
        return agencies;
      }
    }

    return agencyMappings['Technology']; // Default
  }

  private getRegulatoryAreas(industry: string): RegulatoryArea[] {
    const areas: Record<string, RegulatoryArea[]> = {
      'Technology': [
        {
          name: 'Data Privacy',
          primaryAgency: 'FTC',
          applicableIndustries: ['Technology', 'SaaS', 'E-commerce'],
          complianceLevel: 'high'
        },
        {
          name: 'Cybersecurity',
          primaryAgency: 'NIST',
          applicableIndustries: ['Technology', 'Finance', 'Healthcare'],
          complianceLevel: 'high'
        },
        {
          name: 'Consumer Protection',
          primaryAgency: 'FTC',
          applicableIndustries: ['Technology', 'E-commerce', 'Finance'],
          complianceLevel: 'medium'
        }
      ],
      'Fintech': [
        {
          name: 'Financial Services Regulation',
          primaryAgency: 'SEC',
          applicableIndustries: ['Finance', 'Fintech'],
          complianceLevel: 'high'
        },
        {
          name: 'Anti-Money Laundering',
          primaryAgency: 'FinCEN',
          applicableIndustries: ['Finance', 'Fintech', 'Cryptocurrency'],
          complianceLevel: 'high'
        },
        {
          name: 'Consumer Financial Protection',
          primaryAgency: 'CFPB',
          applicableIndustries: ['Finance', 'Fintech', 'Lending'],
          complianceLevel: 'high'
        }
      ],
      'Healthcare': [
        {
          name: 'HIPAA Privacy',
          primaryAgency: 'HHS',
          applicableIndustries: ['Healthcare', 'Health Tech'],
          complianceLevel: 'high'
        },
        {
          name: 'FDA Device Regulation',
          primaryAgency: 'FDA',
          applicableIndustries: ['Healthcare', 'Medical Devices'],
          complianceLevel: 'high'
        }
      ]
    };

    // Find matching regulatory areas
    for (const [key, areaList] of Object.entries(areas)) {
      if (industry.toLowerCase().includes(key.toLowerCase())) {
        return areaList;
      }
    }

    return areas['Technology']; // Default
  }

  private getFederalUpdateTemplates(agency: string, type: string): Array<{
    title: string;
    summary: string;
    effectiveDate?: string;
    industryImpact: string[];
    complianceRequired: boolean;
  }> {
    const templates: Record<string, any> = {
      'FTC': [
        {
          title: 'Updated guidance on AI transparency requirements',
          summary: 'FTC releases new guidance requiring disclosure of AI use in consumer-facing applications',
          effectiveDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          industryImpact: ['Technology', 'AI', 'SaaS'],
          complianceRequired: true
        },
        {
          title: 'Enhanced data broker regulations',
          summary: 'New requirements for companies collecting and selling consumer data',
          effectiveDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
          industryImpact: ['Technology', 'AdTech', 'Data Analytics'],
          complianceRequired: true
        }
      ],
      'SEC': [
        {
          title: 'Cybersecurity disclosure requirements for public companies',
          summary: 'Mandatory reporting of material cybersecurity incidents within 4 business days',
          effectiveDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          industryImpact: ['All Public Companies'],
          complianceRequired: true
        }
      ],
      'NIST': [
        {
          title: 'Updated Cybersecurity Framework 2.0',
          summary: 'Enhanced guidelines for organizational cybersecurity risk management',
          industryImpact: ['Technology', 'Finance', 'Healthcare', 'Critical Infrastructure'],
          complianceRequired: false
        }
      ]
    };

    return templates[agency] || [];
  }

  private calculateRegulatoryRelevance(content: string): number {
    if (!this.config) return 0;

    const contentLower = content.toLowerCase();
    let relevance = 20; // Base relevance

    // Check for industry mentions
    const industry = this.config.companyProfile.industry.toLowerCase();
    if (contentLower.includes(industry)) {
      relevance += 30;
    }

    // Check for technology/product mentions
    for (const tech of this.config.companyProfile.technologies) {
      if (contentLower.includes(tech.toLowerCase())) {
        relevance += 15;
      }
    }

    // Check for business model impact
    const businessModel = this.config.companyProfile.businessModel?.toLowerCase() || '';
    if (businessModel && contentLower.includes(businessModel)) {
      relevance += 20;
    }

    // Check for data/privacy keywords (common for tech companies)
    const privacyKeywords = ['data', 'privacy', 'personal information', 'consumer protection', 'disclosure'];
    for (const keyword of privacyKeywords) {
      if (contentLower.includes(keyword)) {
        relevance += 10;
      }
    }

    return Math.min(100, relevance);
  }

  private cleanupOldUpdates(): void {
    const cutoffDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000); // 180 days ago
    
    for (const [updateId, update] of this.regulatoryUpdates) {
      if (update.collectedAt < cutoffDate) {
        this.regulatoryUpdates.delete(updateId);
      }
    }
  }

  // Public methods for dashboard integration
  getRecentUpdates(limit: number = 10): LiveRegulatoryUpdate[] {
    return Array.from(this.regulatoryUpdates.values())
      .sort((a, b) => b.collectedAt.getTime() - a.collectedAt.getTime())
      .slice(0, limit);
  }

  getHighPriorityUpdates(): LiveRegulatoryUpdate[] {
    return Array.from(this.regulatoryUpdates.values())
      .filter(update => update.complianceRequired && update.relevanceScore > 70)
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  getUpcomingDeadlines(): Array<{
    update: LiveRegulatoryUpdate;
    daysUntilEffective: number;
  }> {
    const now = new Date();
    
    return Array.from(this.regulatoryUpdates.values())
      .filter(update => update.effectiveDate && update.effectiveDate > now)
      .map(update => ({
        update,
        daysUntilEffective: Math.ceil(
          ((update.effectiveDate!.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
        )
      }))
      .sort((a, b) => a.daysUntilEffective - b.daysUntilEffective)
      .slice(0, 5);
  }

  getComplianceGaps(): Array<{
    area: string;
    priority: 'high' | 'medium' | 'low';
    recommendation: string;
  }> {
    const gaps = [];

    // Analyze recent high-relevance updates for compliance gaps
    const recentHighRelevance = Array.from(this.regulatoryUpdates.values())
      .filter(update => 
        update.relevanceScore > 80 && 
        update.complianceRequired &&
        update.collectedAt > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      );

    if (recentHighRelevance.length > 0) {
      gaps.push({
        area: 'Recent Regulatory Changes',
        priority: 'high' as const,
        recommendation: `Review ${recentHighRelevance.length} new high-relevance regulatory requirements`
      });
    }

    // Check for upcoming deadlines
    const upcomingDeadlines = this.getUpcomingDeadlines();
    if (upcomingDeadlines.length > 0) {
      const urgentDeadlines = upcomingDeadlines.filter(d => d.daysUntilEffective < 30);
      if (urgentDeadlines.length > 0) {
        gaps.push({
          area: 'Upcoming Compliance Deadlines',
          priority: 'high' as const,
          recommendation: `${urgentDeadlines.length} compliance deadlines within 30 days`
        });
      }
    }

    return gaps as Array<{
      area: string;
      priority: 'high' | 'medium' | 'low';
      recommendation: string;
    }>;
  }

  getRegulatoryTrends(): Array<{
    trend: string;
    impact: 'increasing' | 'stable' | 'decreasing';
    description: string;
  }> {
    const trends = [];

    // Analyze update patterns
    const recentUpdates = Array.from(this.regulatoryUpdates.values())
      .filter(update => update.collectedAt > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000));

    // Group by agency
    const agencyActivity = recentUpdates.reduce((acc, update) => {
      acc[update.agency] = (acc[update.agency] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Identify active agencies
    for (const [agency, count] of Object.entries(agencyActivity)) {
      if (count >= 3) {
        trends.push({
          trend: `${agency} Regulatory Activity`,
          impact: 'increasing' as const,
          description: `${count} new updates from ${agency} in the last 90 days`
        });
      }
    }

    // Default trends if no specific patterns detected
    if (trends.length === 0) {
      trends.push({
        trend: 'AI and Technology Regulation',
        impact: 'increasing' as const,
        description: 'Regulatory focus on AI transparency and algorithmic accountability'
      });
    }

    return trends.slice(0, 3) as Array<{
      trend: string;
      impact: 'stable' | 'increasing' | 'decreasing';
      description: string;
    }>;
  }
}

interface RegulatoryArea {
  name: string;
  primaryAgency: string;
  applicableIndustries: string[];
  complianceLevel: 'high' | 'medium' | 'low';
}

interface RegulatoryUpdateInfo extends LiveRegulatoryUpdate {
  collectedAt: Date;
}