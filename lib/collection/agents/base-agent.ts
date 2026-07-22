/**
 * Base Collection Agent - Abstract class for all specialized collection agents
 */

import { EventEmitter } from 'events';
import { AgentConfiguration, AgentStatus, CollectionAgent } from '@/types/collection';

export abstract class BaseCollectionAgent extends CollectionAgent {
  protected events: EventEmitter;
  protected config?: AgentConfiguration;
  protected isRunning: boolean = false;
  protected intervalId?: NodeJS.Timeout;
  protected progress: number = 0;
  protected dataCollected: number = 0;
  protected lastUpdate?: Date;
  protected error?: string;

  constructor(protected agentType: string) {
    super();
    this.events = new EventEmitter();
  }

   on(event: string, listener: (...args: any[]) => void): void {
     this.events.on(event, listener);
   }

  emit(event: string, data?: any): void {
    this.events.emit(event, data);
  }

  async configure(config: AgentConfiguration): Promise<void> {
    this.config = config;
    this.log(`Configuring agent with company: ${config.companyProfile.name}`);
    await this.onConfigure(config);
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      throw new Error(`Agent ${this.agentType} is already running`);
    }

    if (!this.config) {
      throw new Error(`Agent ${this.agentType} not configured`);
    }

    this.log('Starting agent');
    this.isRunning = true;
    this.progress = 0;
    this.dataCollected = 0;
    this.error = undefined;

    try {
      await this.onStart();
      this.scheduleCollection();
      this.log('Agent started successfully');
    } catch (error) {
      this.isRunning = false;
      this.error = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to start agent: ${this.error}`);
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;

    this.log('Stopping agent');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }

    try {
      await this.onStop();
      this.log('Agent stopped successfully');
    } catch (error) {
      this.log(`Error stopping agent: ${error}`);
    }
  }

  getStatus(): AgentStatus {
    return {
      isRunning: this.isRunning,
      progress: this.progress,
      dataCollected: this.dataCollected,
      lastUpdate: this.lastUpdate,
      error: this.error
    };
  }

  protected scheduleCollection(): void {
    if (!this.config) return;

    // Get collection frequency from settings
    const frequency = this.getCollectionFrequency();
    
    // Start with immediate collection
    this.performCollection();

    // Schedule recurring collections
    this.intervalId = setInterval(() => {
      if (this.isRunning) {
        this.performCollection();
      }
    }, frequency);
  }

  private getCollectionFrequency(): number {
    if (!this.config) return 60000; // Default 1 minute

    const { alertFrequency } = this.config.settings;
    
    switch (alertFrequency) {
      case 'realtime':
        return 30000; // 30 seconds for real-time
      case 'hourly':
        return 300000; // 5 minutes for hourly updates
      case 'daily':
        return 900000; // 15 minutes for daily updates
      case 'weekly':
        return 1800000; // 30 minutes for weekly updates
      default:
        return 60000; // 1 minute default
    }
  }

  private async performCollection(): Promise<void> {
    if (!this.isRunning || !this.config) return;

    try {
      this.log('Starting collection cycle');
      const startTime = Date.now();
      
      const data = await this.collect();
      
      if (data && data.length > 0) {
        this.dataCollected += data.length;
        this.lastUpdate = new Date();
        
        // Emit collected data
        this.emit('data', {
          agentType: this.agentType,
          sessionId: this.config.sessionId,
          data: data,
          timestamp: new Date()
        });

        // Update progress (increase gradually to 100%)
        this.progress = Math.min(100, this.progress + Math.random() * 10 + 5);
        
        this.emit('progress', {
          agentType: this.agentType,
          progress: this.progress,
          dataPoints: this.dataCollected,
          lastUpdate: this.lastUpdate
        });

        const duration = Date.now() - startTime;
        this.log(`Collection completed: ${data.length} items in ${duration}ms`);
      } else {
        this.log('No new data collected');
      }

    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Collection error';
      this.log(`Collection failed: ${this.error}`);
      
      this.emit('error', {
        agentType: this.agentType,
        error: this.error,
        timestamp: new Date()
      });
    }
  }

  protected log(message: string): void {
    console.log(`[${this.agentType.toUpperCase()}] ${message}`);
  }

  // Abstract methods to be implemented by specific agents
  protected abstract onConfigure(config: AgentConfiguration): Promise<void>;
  protected abstract onStart(): Promise<void>;
  protected abstract onStop(): Promise<void>;
  protected abstract collect(): Promise<any[]>;

  // Utility methods for agents
  protected async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected async retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (i === maxRetries) {
          throw lastError;
        }

        this.log(`Operation failed, retrying in ${delayMs}ms (attempt ${i + 1}/${maxRetries})`);
        await this.delay(delayMs);
        delayMs *= 2; // Exponential backoff
      }
    }

    throw lastError;
  }

  protected calculateRelevanceScore(
    content: string,
    keywords: string[],
    competitors: string[]
  ): number {
    const contentLower = content.toLowerCase();
    let score = 0;

    // Check for company keywords
    for (const keyword of keywords) {
      if (contentLower.includes(keyword.toLowerCase())) {
        score += 10;
      }
    }

    // Check for competitor mentions
    for (const competitor of competitors) {
      if (contentLower.includes(competitor.toLowerCase())) {
        score += 15;
      }
    }

    // Check for industry-relevant terms
    const industryTerms = this.getIndustryTerms();
    for (const term of industryTerms) {
      if (contentLower.includes(term.toLowerCase())) {
        score += 5;
      }
    }

    return Math.min(100, score);
  }

  private getIndustryTerms(): string[] {
    if (!this.config) return [];

    const industry = this.config.companyProfile.industry.toLowerCase();

    // Industry-specific terms mapping
    const industryTerms: Record<string, string[]> = {
      'technology': ['saas', 'software', 'api', 'platform', 'cloud', 'ai', 'ml', 'tech'],
      'fintech': ['payment', 'banking', 'financial', 'crypto', 'blockchain', 'lending'],
      'healthcare': ['medical', 'health', 'hospital', 'pharma', 'biotech', 'clinical'],
      'ecommerce': ['retail', 'marketplace', 'shopping', 'consumer', 'brand'],
      'enterprise': ['business', 'corporate', 'b2b', 'workflow', 'productivity']
    };

    // Find matching industry terms
    for (const [key, terms] of Object.entries(industryTerms)) {
      if (industry.includes(key)) {
        return terms;
      }
    }

    return [];
  }

  protected shouldProcess(content: string): boolean {
    if (!this.config) return false;

    // Calculate relevance score
    const relevanceScore = this.calculateRelevanceScore(
      content,
      this.config.settings.keywords,
      this.config.companyProfile.competitors
    );

    // Only process content with relevance score > 20
    return relevanceScore > 20;
  }

  protected extractKeywords(content: string): string[] {
    // Simple keyword extraction - in production, use more sophisticated NLP
    const words = content.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3);

    // Count frequency and return top keywords
    const frequency: Record<string, number> = {};
    for (const word of words) {
      frequency[word] = (frequency[word] || 0) + 1;
    }

    return Object.entries(frequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }
}