'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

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

export default function RealDashboardContent() {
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

      if (!healthRes.ok) {
        const errorData = await healthRes.json();
        throw new Error(errorData.error || 'Failed to fetch system health');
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

    } catch (err: any) {
      console.error('❌ Error fetching real data:', err);
      setError(err.message);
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

  const getHealthStatus = (agents: Record<string, any>): { status: string; color: string; icon: any } => {
    if (!agents || Object.keys(agents).length === 0) {
      return { status: 'No Agents', color: 'text-gray-500', icon: Clock };
    }

    const statuses = Object.values(agents).map(agent => agent.status);
    
    if (statuses.every(status => status === 'active')) {
      return { status: 'All Systems Active', color: 'text-green-600', icon: CheckCircle };
    } else if (statuses.some(status => status === 'error')) {
      return { status: 'System Issues Detected', color: 'text-red-600', icon: XCircle };
    } else {
      return { status: 'Mixed Status', color: 'text-yellow-600', icon: AlertTriangle };
    }
  };
  if (loading && !intelligence) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <h1 className="text-3xl font-bold">Loading Real Intelligence...</h1>
        </div>
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-100 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Error loading real data: {error}</span>
            <Button onClick={fetchRealData} size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
        
        {/* Show setup instructions if credentials missing */}
        {error.includes('GOOGLE_CLOUD_PROJECT') && (
          <Card>
            <CardHeader>
              <CardTitle>🚀 Setup Required: Vertex AI Integration</CardTitle>
              <CardDescription>
                To activate real AI-powered intelligence, configure your Vertex AI credentials:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-100 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Required Environment Variables:</h3>
                <pre className="text-sm">
{`GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

# OR use Gemini API instead:
GOOGLE_GENERATIVE_AI_API_KEY=your-gemini-api-key`}
                </pre>
              </div>
              <p className="text-sm text-gray-600">
                Once configured, restart the application to activate real AI agents and eliminate all fake data.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const healthStatus = health ? getHealthStatus(health.agents) : { status: 'Unknown', color: 'text-gray-500', icon: Clock };
  const HealthIcon = healthStatus.icon;
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with System Status */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">AI Intelligence Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time business intelligence powered by Vertex AI</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 ${healthStatus.color}`}>
            <HealthIcon className="h-5 w-5" />
            <span className="font-medium">{healthStatus.status}</span>
          </div>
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
            <CardDescription>
              Your system is ready! Click below to automatically eliminate fake data and activate real AI agents.
            </CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      )}
      {/* Intelligence Overview Cards */}
      {intelligence ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Competitors Analyzed</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.competitors.length}</div>
              <p className="text-xs text-muted-foreground">
                AI-powered competitive analysis
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Market Opportunities</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.opportunities.length}</div>
              <p className="text-xs text-muted-foreground">
                Identified growth opportunities
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Funding Events</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.funding.length}</div>
              <p className="text-xs text-muted-foreground">
                Recent funding intelligence
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">News Items</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{intelligence.news.length}</div>
              <p className="text-xs text-muted-foreground">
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
            <div className="flex items-center gap-4">
              <Badge variant="outline">{intelligence.dataSource}</Badge>
              <span className="text-sm text-gray-600">
                Generated: {new Date(intelligence.generatedAt).toLocaleString()}
              </span>
              <Badge variant="default" className="bg-green-600">
                Real Data - No Mocks
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}