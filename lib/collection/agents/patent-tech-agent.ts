/**
 * Patent and Technology Agent - Monitors patent filings, technology trends, and innovation indicators
 */

import { BaseCollectionAgent } from './base-agent';
import { AgentConfiguration, LivePatentData } from '@/types/collection';

export class PatentTechAgent extends BaseCollectionAgent {
  private technologyKeywords: Set<string> = new Set();
  private patentData: Map<string, PatentInfo> = new Map();
  private innovationMetrics: Map<string, InnovationMetric> = new Map();

  constructor() {
    super('patent-tech');
  }

  protected async onConfigure(config: AgentConfiguration): Promise<void> {
    // Build technology keyword set
    this.technologyKeywords = new Set([
      ...config.companyProfile.technologies,
      ...config.companyProfile.keyProducts.map(p => p.toLowerCase()),
      ...this.getTechnologyKeywords(config.companyProfile.industry),
      ...config.settings.keywords.filter(k => this.isTechKeyword(k))
    ]);

    // Initialize innovation metrics tracking
    for (const competitor of config.companyProfile.competitors) {
      this.innovationMetrics.set(competitor, {
        company: competitor,
        patentCount: 0,
        recentFilings: 0,
        technologyAreas: [],
        innovationScore: 50,
        trendDirection: 'stable',
        lastUpdate: new Date()
      });
    }

    this.log(`Configured monitoring for ${this.technologyKeywords.size} technology keywords`);
  }

  protected async onStart(): Promise<void> {
    this.log('Starting patent and technology collection');
  }

  protected async onStop(): Promise<void> {
    this.log('Stopping patent and technology collection');
    this.patentData.clear();
    this.innovationMetrics.clear();
  }

  protected async collect(): Promise<LivePatentData[]> {
    const patents: LivePatentData[] = [];

    try {
      // Monitor USPTO patent filings
      const usptoPatents = await this.monitorUSPTOFilings();
      patents.push(...usptoPatents);

      // Monitor international patent databases
      const internationalPatents = await this.monitorInternationalPatents();
      patents.push(...internationalPatents);

      // Monitor competitor patent activities
      const competitorPatents = await this.monitorCompetitorPatents();
      patents.push(...competitorPatents);

      // Monitor technology trend indicators
      const trendPatents = await this.monitorTechnologyTrends();
      patents.push(...trendPatents);

      // Update innovation metrics
      this.updateInnovationMetrics(patents);

      // Store patent data
      for (const patent of patents) {
        this.patentData.set(patent.id, {
          ...patent,
          collectedAt: new Date()
        });
      }

      // Cleanup old data
      this.cleanupOldPatents();

      return patents;

    } catch (error) {
      this.log(`Error collecting patent data: ${error}`);
      return [];
    }
  }

  private async monitorUSPTOFilings(): Promise<LivePatentData[]> {
    const patents: LivePatentData[] = [];

    // Simulate USPTO patent monitoring
    for (const keyword of Array.from(this.technologyKeywords).slice(0, 5)) {
      if (Math.random() > 0.8) { // 20% chance per keyword
        const patent = this.generateMockPatent('USPTO', keyword);
        patents.push(patent);
      }
    }

    return patents;
  }

  private async monitorInternationalPatents(): Promise<LivePatentData[]> {
    const patents: LivePatentData[] = [];

    // Simulate international patent monitoring (WIPO, EPO, etc.)
    if (Math.random() > 0.9) { // 10% chance
      const keyword = Array.from(this.technologyKeywords)[0];
      const patent = this.generateMockPatent('WIPO', keyword, true);
      patents.push(patent);
    }

    return patents;
  }

  private async monitorCompetitorPatents(): Promise<LivePatentData[]> {
    if (!this.config) return [];

    const patents: LivePatentData[] = [];

    // Monitor each competitor's patent activity
    for (const competitor of this.config.companyProfile.competitors) {
      if (Math.random() > 0.95) { // 5% chance per competitor
        const patent = this.generateCompetitorPatent(competitor);
        patents.push(patent);
      }
    }

    return patents;
  }

  private async monitorTechnologyTrends(): Promise<LivePatentData[]> {
    const patents: LivePatentData[] = [];

    // Monitor emerging technology areas
    const emergingTechs = [
      'quantum computing',
      'edge AI',
      'neuromorphic computing',
      'synthetic biology',
      'advanced materials',
      'autonomous systems'
    ];

    for (const tech of emergingTechs) {
      if (Math.random() > 0.85) { // 15% chance per emerging tech
        const patent = this.generateMockPatent('USPTO', tech, false, true);
        patents.push(patent);
      }
    }

    return patents;
  }

  private generateMockPatent(
    office: string, 
    keyword: string, 
    isInternational: boolean = false,
    isEmergingTech: boolean = false
  ): LivePatentData {
    const patentTypes = [
      'System and method for',
      'Apparatus and method for',
      'Method and system for',
      'Device for',
      'Process for'
    ];

    const patentType = patentTypes[Math.floor(Math.random() * patentTypes.length)];
    
    const title = `${patentType} ${keyword} ${this.generateTechSuffix()}`;
    const applicant = this.generateApplicantName();
    const applicationNumber = this.generateApplicationNumber(office);

    // Calculate relevance score
    let relevanceScore = 40;
    if (this.config) {
      // Higher relevance for competitor-related patents
      if (this.config.companyProfile.competitors.some(c => 
        title.toLowerCase().includes(c.toLowerCase()) || 
        applicant.toLowerCase().includes(c.toLowerCase())
      )) {
        relevanceScore += 30;
      }

      // Higher relevance for company technology areas
      if (this.config.companyProfile.technologies.some(t => 
        title.toLowerCase().includes(t.toLowerCase())
      )) {
        relevanceScore += 25;
      }

      // Higher relevance for emerging technologies
      if (isEmergingTech) {
        relevanceScore += 20;
      }
    }

    return {
      id: `patent-${office.toLowerCase()}-${Date.now()}-${Math.random()}`,
      title,
      applicant,
      applicationNumber,
      publicationDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Last 30 days
      status: this.getRandomPatentStatus(),
      abstract: this.generatePatentAbstract(keyword),
      relevanceScore: Math.min(100, relevanceScore),
      technologyAreas: this.generateTechnologyAreas(keyword),
      competitorRelated: this.isCompetitorRelated(applicant)
    };
  }

  private generateCompetitorPatent(competitor: string): LivePatentData {
    const techAreas = this.config?.companyProfile.technologies || ['AI', 'software'];
    const techArea = techAreas[Math.floor(Math.random() * techAreas.length)];
    
    return {
      id: `competitor-patent-${competitor.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`,
      title: `Advanced ${techArea} system and method by ${competitor}`,
      applicant: competitor,
      applicationNumber: this.generateApplicationNumber('USPTO'),
      publicationDate: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000), // Last 14 days
      status: 'Published',
      abstract: `This patent describes an innovative approach to ${techArea} developed by ${competitor}.`,
      relevanceScore: 90, // High relevance for competitor patents
      technologyAreas: [techArea, 'Innovation'],
      competitorRelated: true
    };
  }

  private generateTechSuffix(): string {
    const suffixes = [
      'optimization',
      'enhancement',
      'processing',
      'analysis',
      'integration',
      'automation',
      'management',
      'monitoring'
    ];
    return suffixes[Math.floor(Math.random() * suffixes.length)];
  }

  private generateApplicantName(): string {
    const companies = [
      'TechCorp Industries',
      'Innovation Labs LLC',
      'Advanced Systems Inc',
      'Digital Solutions Corp',
      'NextGen Technologies',
      'Smart Systems Ltd',
      'Future Tech Inc',
      'Quantum Dynamics Corp'
    ];
    return companies[Math.floor(Math.random() * companies.length)];
  }

  private generateApplicationNumber(office: string): string {
    const year = new Date().getFullYear();
    const number = Math.floor(Math.random() * 900000) + 100000; // 6-digit number
    
    switch (office) {
      case 'USPTO':
        return `US${year}/${number}`;
      case 'WIPO':
        return `PCT/US${year}/${number}`;
      case 'EPO':
        return `EP${year}${number}`;
      default:
        return `${office}${year}${number}`;
    }
  }

  private getRandomPatentStatus(): string {
    const statuses = ['Filed', 'Published', 'Under Review', 'Granted', 'Pending'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }

  private generatePatentAbstract(keyword: string): string {
    const templates = [
      `This invention relates to improved methods and systems for ${keyword} that provide enhanced performance and efficiency.`,
      `A novel approach to ${keyword} is disclosed that addresses current limitations in the field.`,
      `Systems and methods for advanced ${keyword} processing with reduced computational overhead.`,
      `An innovative solution for ${keyword} optimization using machine learning techniques.`
    ];
    
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateTechnologyAreas(keyword: string): string[] {
    const baseAreas = ['Computer Science', 'Software Engineering'];
    const specificAreas = [
      `${keyword} Technology`,
      'Artificial Intelligence',
      'Machine Learning',
      'Data Processing',
      'System Architecture',
      'Algorithm Development'
    ];
    
    // Return 2-4 technology areas
    const count = Math.floor(Math.random() * 3) + 2;
    const areas = [...baseAreas];
    
    // Add random specific areas
    for (let i = 0; i < count - 2; i++) {
      const area = specificAreas[Math.floor(Math.random() * specificAreas.length)];
      if (!areas.includes(area)) {
        areas.push(area);
      }
    }
    
    return areas;
  }

  private isCompetitorRelated(applicant: string): boolean {
    if (!this.config) return false;
    
    const applicantLower = applicant.toLowerCase();
    return this.config.companyProfile.competitors.some(competitor =>
      applicantLower.includes(competitor.toLowerCase()) ||
      competitor.toLowerCase().includes(applicantLower.split(' ')[0])
    );
  }

  private getTechnologyKeywords(industry: string): string[] {
    const techKeywords: Record<string, string[]> = {
      'Technology': [
        'artificial intelligence', 'machine learning', 'deep learning', 'neural networks',
        'blockchain', 'quantum computing', 'edge computing', 'IoT', 'cybersecurity',
        'cloud computing', 'microservices', 'API', 'automation', 'robotics'
      ],
      'SaaS': [
        'software architecture', 'scalability', 'multi-tenancy', 'API gateway',
        'microservices', 'containerization', 'orchestration', 'authentication',
        'data analytics', 'real-time processing'
      ],
      'Fintech': [
        'payment processing', 'fraud detection', 'risk assessment', 'algorithmic trading',
        'cryptocurrency', 'blockchain', 'biometric authentication', 'encryption'
      ],
      'Healthcare': [
        'medical imaging', 'diagnostic algorithms', 'telemedicine', 'health monitoring',
        'bioinformatics', 'clinical decision support', 'electronic health records'
      ]
    };

    // Find matching technology keywords
    for (const [key, keywords] of Object.entries(techKeywords)) {
      if (industry.toLowerCase().includes(key.toLowerCase())) {
        return keywords;
      }
    }

    return techKeywords['Technology']; // Default
  }

  private isTechKeyword(keyword: string): boolean {
    const techIndicators = [
      'ai', 'ml', 'algorithm', 'system', 'platform', 'software', 'hardware',
      'computing', 'technology', 'digital', 'automation', 'analytics', 'data'
    ];
    
    const keywordLower = keyword.toLowerCase();
    return techIndicators.some(indicator => keywordLower.includes(indicator));
  }

  private updateInnovationMetrics(patents: LivePatentData[]): void {
    // Update metrics for each company based on patent activity
    for (const patent of patents) {
      if (patent.competitorRelated) {
        const metric = this.innovationMetrics.get(patent.applicant);
        if (metric) {
          metric.patentCount++;
          metric.recentFilings++;
          metric.technologyAreas = [...new Set([...metric.technologyAreas, ...patent.technologyAreas])];
          
          // Update innovation score based on recent activity
          metric.innovationScore = Math.min(100, metric.innovationScore + 5);
          metric.trendDirection = 'up';
          metric.lastUpdate = new Date();
          
          this.innovationMetrics.set(patent.applicant, metric);
        }
      }
    }
  }

  private cleanupOldPatents(): void {
    const cutoffDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); // 90 days ago
    
    for (const [patentId, patent] of this.patentData) {
      if (patent.collectedAt < cutoffDate) {
        this.patentData.delete(patentId);
      }
    }
  }

  // Public methods for dashboard integration
  getRecentPatents(limit: number = 10): LivePatentData[] {
    return Array.from(this.patentData.values())
      .sort((a, b) => b.publicationDate.getTime() - a.publicationDate.getTime())
      .slice(0, limit);
  }

  getCompetitorPatents(): LivePatentData[] {
    return Array.from(this.patentData.values())
      .filter(patent => patent.competitorRelated)
      .sort((a, b) => b.publicationDate.getTime() - a.publicationDate.getTime());
  }

  getInnovationMetrics(): InnovationMetric[] {
    return Array.from(this.innovationMetrics.values())
      .sort((a, b) => b.innovationScore - a.innovationScore);
  }

  getTechnologyTrends(): Array<{
    technology: string;
    patentCount: number;
    trendDirection: 'up' | 'down' | 'stable';
    recentActivity: number;
  }> {
    const techCounts: Record<string, {count: number, recent: number}> = {};
    
    // Count patents by technology area
    for (const patent of this.patentData.values()) {
      for (const tech of patent.technologyAreas) {
        if (!techCounts[tech]) {
          techCounts[tech] = {count: 0, recent: 0};
        }
        techCounts[tech].count++;
        
        // Count recent activity (last 30 days)
        if (patent.publicationDate > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
          techCounts[tech].recent++;
        }
      }
    }

    return Object.entries(techCounts)
      .map(([tech, data]) => ({
        technology: tech,
        patentCount: data.count,
        trendDirection: data.recent > data.count * 0.3 ? 'up' : 'stable' as any,
        recentActivity: data.recent
      }))
      .sort((a, b) => b.patentCount - a.patentCount)
      .slice(0, 10);
  }

  getInnovationOpportunities(): Array<{
    opportunity: string;
    confidence: number;
    reasoning: string;
  }> {
    const opportunities = [];

    // Identify technology gaps
    const recentPatents = Array.from(this.patentData.values())
      .filter(p => p.publicationDate > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

    if (recentPatents.length < 5) {
      opportunities.push({
        opportunity: 'Low patent activity in monitored technologies',
        confidence: 70,
        reasoning: 'Minimal recent patent filings suggest potential innovation gaps'
      });
    }

    // Identify emerging technology areas with low competition
    const emergingTechs = ['quantum computing', 'edge AI', 'neuromorphic computing'];
    for (const tech of emergingTechs) {
      const techPatents = Array.from(this.patentData.values())
        .filter(p => p.technologyAreas.some(area => 
          area.toLowerCase().includes(tech.toLowerCase())
        ));

      if (techPatents.length < 3) {
        opportunities.push({
          opportunity: `Emerging opportunity in ${tech}`,
          confidence: 80,
          reasoning: `Limited patent activity in ${tech} suggests early-stage opportunity`
        });
      }
    }

    return opportunities.slice(0, 3);
  }
}

interface PatentInfo extends LivePatentData {
  collectedAt: Date;
}

interface InnovationMetric {
  company: string;
  patentCount: number;
  recentFilings: number;
  technologyAreas: string[];
  innovationScore: number;
  trendDirection: 'up' | 'down' | 'stable';
  lastUpdate: Date;
}