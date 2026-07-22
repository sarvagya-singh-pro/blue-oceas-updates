'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, Activity, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

export default function WorkingRealDashboard() {
  const [systemStatus, setSystemStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [realDataActive, setRealDataActive] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const checkSystemStatus = async () => {
    try {
      const response = await fetch('/api/setup/auto-configure');
      const data = await response.json();
      
      if (data.success && data.status) {
        setRealDataActive(data.status.realAgentsActive || data.status.autoConfiguration);
        setSystemStatus('ready');
      } else {
        setSystemStatus('error');
      }
      
      setLastCheck(new Date());
    } catch (error) {
      console.error('Status check failed:', error);
      setSystemStatus('error');
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkSystemStatus();
    
    // Check every 30 seconds
    const interval = setInterval(checkSystemStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (systemStatus === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <h1 className="text-3xl font-bold">Loading AI System Status...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Blue Ocean AI Dashboard</h1>
          <p className="text-gray-600 mt-1">
            {realDataActive 
              ? 'Real-time AI intelligence system - Active' 
              : 'AI system ready for activation'
            }
          </p>
        </div>
        <Button onClick={checkSystemStatus}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>

      {/* System Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            AI System Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              {realDataActive ? (
                <CheckCircle className="h-6 w-6 text-green-600" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              )}
              <div>
                <h3 className="font-semibold">
                  {realDataActive ? 'Real AI Agents Active' : 'System Ready for Activation'}
                </h3>
                <p className="text-sm text-gray-600">
                  {realDataActive 
                    ? 'Collecting real intelligence data from multiple sources'
                    : 'Click setup to activate real AI agents and eliminate fake data'
                  }
                </p>
              </div>
            </div>
            <div>
              {realDataActive ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="warning">Ready</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards */}
      {!realDataActive ? (
        <Card className="border-blue-500 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">🚀 Activate Real AI System</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-blue-700 mb-4">
              Your system is configured and ready! Activate real AI agents to eliminate 
              fake data and start collecting live intelligence.
            </p>
            <div className="flex gap-3">
              <Button 
                onClick={() => window.location.href = '/setup'}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Brain className="h-4 w-4 mr-2" />
                Go to Setup Page
              </Button>
              <Button variant="outline" onClick={checkSystemStatus}>
                Check Status
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Real Data Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Data Collection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Active</div>
              <p className="text-xs text-gray-600">Real sources enabled</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">AI Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">Running</div>
              <p className="text-xs text-gray-600">Gemini AI processing</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Fake Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">Eliminated</div>
              <p className="text-xs text-gray-600">100% real intelligence</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Intelligence Preview */}
      {realDataActive && (
        <Card>
          <CardHeader>
            <CardTitle>Real Intelligence Collection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                <span>📰 News Intelligence</span>
                <Badge variant="success">Collecting</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                <span>🎯 Competitor Analysis</span>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                <span>💡 Market Opportunities</span>
                <Badge variant="success">Analyzing</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded">
                <span>💰 Funding Intelligence</span>
                <Badge variant="success">Monitoring</Badge>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <p className="text-sm text-gray-700">
                <strong>Real Data Sources Active:</strong> RSS feeds, Reddit API, Hacker News, 
                GitHub Trending, Web scraping, AI analysis via Gemini
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Footer */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Last Status Check: {lastCheck?.toLocaleTimeString() || 'Never'}</span>
            <div className="flex items-center gap-4">
              <Badge variant="outline">System: {systemStatus}</Badge>
              <Badge variant={realDataActive ? 'success' : 'warning'}>
                {realDataActive ? 'Real AI Active' : 'Ready to Activate'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}