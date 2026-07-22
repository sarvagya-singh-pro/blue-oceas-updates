'use client';

import { useState, useEffect } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, SkeletonCard, SkeletonStatCard } from '@/components/ui';
import { 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Brain,
  Activity,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

interface RealIntelligenceData {
  competitors: any[];
  opportunities: any[];
  funding: any[];
  news: any[];
  generatedAt: string;
  dataSource: string;
}

interface SystemHealth {
  orchestrator: {
    active: boolean;
    agentCount: number;
    timestamp: string;
  };
  agents: Record<string, any>;
}

export default function SimpleRealDashboard() {
  const [intelligence, setIntelligence] = useState<RealIntelligenceData | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchRealData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get workspace ID from cookie or context
      const workspaceId = getCurrentWorkspaceId();
      
      if (!workspaceId) {
        throw new Error('No workspace selected. Please create or select a workspace.');
      }

      console.log('🚀 Fetching real intelligence data...');

      // Fetch real intelligence data
      const [intelligenceRes, healthRes] = await Promise.all([
        fetch(`/api/intelligence/real-data`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'get-real-insights',
            workspaceId
          })
        }),
        fetch(`/api/intelligence/real-data?workspaceId=${workspaceId}`)
      ]);

      if (!intelligenceRes.ok) {
        const errorData = await intelligenceRes.json();
        throw new Error(errorData.error || 'Failed to fetch intelligence data');
      }

      const intelligenceData = await intelligenceRes.json();
      const healthData = await healthRes.json();

      if (intelligenceData.success) {
        setIntelligence(intelligenceData.insights);
      }

      if (healthData.success) {
        setHealth(healthData.health);
      }

      setLastRefresh(new Date());
      console.log('✅ Real data loaded successfully');

    } catch (err) {
      console.error('❌ Error fetching real data:', err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealData();
    
    // Set up auto-refresh every 5 minutes
    const interval = setInterval(fetchRealData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const getCurrentWorkspaceId = (): string | null => {
    // Get workspace ID from cookie or localStorage
    try {
      const cookies = document.cookie.split(';');
      const workspaceCookie = cookies.find(c => c.trim().startsWith('workspace='));
      if (workspaceCookie) {
        const workspace = JSON.parse(decodeURIComponent(workspaceCookie.split('=')[1]));
        return workspace.id;
      }
    } catch (error) {
      console.error('Error getting workspace ID:', error);
    }
    return null;
  };

  if (loading && !intelligence) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <h1 className="text-3xl font-bold">Loading Real Intelligence...</h1>
        </div>
        <div className="space-y-4">
          <SkeletonCard rows={2} />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
          </div>
          <SkeletonCard rows={4} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-red-200 bg-red-50 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-6 w-6" />
              Error Loading Real Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="flex gap-3">
              <Button onClick={fetchRealData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
              {error.includes('GOOGLE_CLOUD_PROJECT') && (
                <Button variant="outline" onClick={() => window.location.href = '/setup'}>
                  Go to Setup
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Setup Instructions */}
        {error.includes('GOOGLE_CLOUD_PROJECT') && (
          <Card>
            <CardHeader>
              <CardTitle>🚀 Setup Required: Real AI System</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 p-4 rounded-lg mb-4">
                <h3 className="font-semibold mb-2">Quick Setup Options:</h3>
                <div className="space-y-2 text-sm">
                  <p>• <strong>Easy:</strong> Click "Go to Setup" above for auto-configuration</p>
                  <p>• <strong>Manual:</strong> Add GOOGLE_GENERATIVE_AI_API_KEY to .env</p>
                  <p>• <strong>Free:</strong> Get key from https://aistudio.google.com/app/apikey</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">AI Intelligence Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time business intelligence powered by AI</p>
        </div>
        <div className="flex items-center gap-4">
          {health && (
            <div className="flex items-center gap-2">
              {health.orchestrator.active ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-600">Active</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="font-medium text-red-600">Inactive</span>
                </>
              )}
            </div>
          )}
          <Button onClick={fetchRealData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Setup Banner for New Users */}
      {!intelligence && !health && (
        <Card className="mb-6 border-blue-500 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-600" />
              🚀 Activate Real AI System
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">
              Your system is ready! Click below to automatically eliminate fake data and activate real AI agents.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => window.location.href = '/setup'} className="bg-blue-600 hover:bg-blue-700">
                <RefreshCw className="h-4 w-4 mr-2" />
                Auto-Setup Real AI (2 minutes)
              </Button>
              <Button variant="outline" onClick={fetchRealData}>
                Manual Check
              </Button>
            </div>
            <p className="text-sm text-blue-700 mt-2">
              ✨ No API keys required initially • Free tier available • Eliminates all mock data
            </p>
          </CardContent>
        </Card>
      )}

      {/* System Health Status */}
      {health && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              AI Agent System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {health.orchestrator.active ? 'ACTIVE' : 'INACTIVE'}
                </div>
                <div className="text-sm text-gray-600">Orchestrator Status</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {health.orchestrator.agentCount}
                </div>
                <div className="text-sm text-gray-600">Active Agents</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {Object.keys(health.agents).length}
                </div>
                <div className="text-sm text-gray-600">Total Categories</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {lastRefresh ? lastRefresh.toLocaleTimeString() : 'Never'}
                </div>
                <div className="text-sm text-gray-600">Last Update</div>
              </div>
            </div>
            
            {/* Agent Status Details */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {Object.entries(health.agents).map(([category, status]) => (
                <div key={category} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="capitalize font-medium">{category}</span>
                  <Badge variant={status.status === 'active' ? 'default' : 'danger'}>
                    {status.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Intelligence Overview Cards */}
      {intelligence ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Competitors Analyzed</CardTitle>
              <Target className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.competitors.length}</div>
              <p className="text-xs text-gray-600">
                AI-powered competitive analysis
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Market Opportunities</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.opportunities.length}</div>
              <p className="text-xs text-gray-600">
                Identified growth opportunities
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Funding Events</CardTitle>
              <Activity className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.funding.length}</div>
              <p className="text-xs text-gray-600">
                Recent funding intelligence
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">News Items</CardTitle>
              <Brain className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.news.length}</div>
              <p className="text-xs text-gray-600">
                AI-analyzed news intelligence
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="mb-6">
          <CardContent className="p-8 text-center">
            <Brain className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No Intelligence Data Available</h3>
            <p className="text-gray-600 mb-4">
              Real AI agents are starting up and beginning data collection. 
              This may take a few minutes for the first analysis.
            </p>
            <Button onClick={fetchRealData}>
              Check for Updates
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Data Source Information */}
      {intelligence && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Data Source Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 flex-wrap">
              <Badge variant="outline">{intelligence.dataSource}</Badge>
              <span className="text-sm text-gray-600">
                Generated: {new Date(intelligence.generatedAt).toLocaleString()}
              </span>
              <Badge variant="success" className="bg-green-600 text-white">
                Real Data - No Mocks
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Intelligence Details */}
      {intelligence && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Competitors */}
          {intelligence.competitors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Competitor Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {intelligence.competitors.slice(0, 3).map((competitor, index) => (
                  <div key={index} className="border-l-4 border-red-500 pl-4">
                    <h4 className="font-medium">{competitor.competitor || `Competitor ${index + 1}`}</h4>
                    <p className="text-sm text-gray-600">
                      Threat Level: <Badge variant={competitor.threatLevel === 'high' ? 'danger' : 'warning'}>
                        {competitor.threatLevel || 'medium'}
                      </Badge>
                    </p>
                    <p className="text-sm mt-2">
                      {competitor.keyFindings?.[0] || 'AI-powered competitive intelligence analysis'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Market Opportunities */}
          {intelligence.opportunities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Market Opportunities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {intelligence.opportunities.slice(0, 3).map((opp, index) => (
                  <div key={index} className="border-l-4 border-green-500 pl-4">
                    <h4 className="font-medium">{opp.title || `Opportunity ${index + 1}`}</h4>
                    <p className="text-sm text-gray-600">
                      Difficulty: <Badge variant="outline">{opp.difficulty || 'medium'}</Badge>
                      {opp.marketSize && ` • Market: ${opp.marketSize}`}
                    </p>
                    <p className="text-sm mt-2">
                      {opp.description || 'AI-identified market opportunity with growth potential'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* News Analysis */}
          {intelligence.news.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>News Intelligence</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {intelligence.news.slice(0, 3).map((article, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-medium text-sm">{article.headline || article.title || `News Item ${index + 1}`}</h4>
                    <p className="text-sm text-gray-600">
                      Sentiment: <Badge variant={article.sentiment === 'positive' ? 'success' : 'outline'}>
                        {article.sentiment || 'neutral'}
                      </Badge>
                      {article.source && ` • ${article.source}`}
                    </p>
                    <p className="text-xs mt-2">
                      {article.keyPoints?.[0] || article.description || 'AI-analyzed news intelligence'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Funding Intelligence */}
          {intelligence.funding.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Funding Intelligence</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {intelligence.funding.slice(0, 3).map((fund, index) => (
                  <div key={index} className="border-l-4 border-purple-500 pl-4">
                    <h4 className="font-medium">{fund.company || `Funding Event ${index + 1}`}</h4>
                    <p className="text-sm text-gray-600">
                      Type: <Badge variant="outline">{fund.eventType || 'funding_round'}</Badge>
                      {fund.amount && ` • Amount: ${fund.amount}`}
                    </p>
                    <p className="text-sm mt-2">
                      {fund.implications?.[0] || 'Strategic funding activity with market implications'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}