'use client';

import { useState, useEffect } from 'react';
import { Activity, Database, Zap, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui';

interface CollectionStatus {
  sessionId: string;
  status: 'initializing' | 'running' | 'completed' | 'failed' | 'stopped';
  progress: {
    overall: number;
    agents: Record<string, {
      status: string;
      progress: number;
      dataPoints: number;
      lastUpdate: Date;
    }>;
    dataCollected: number;
  };
  startedAt: Date;
  completedAt?: Date;
  agentCount: number;
  dataCollected: number;
  error?: string;
}

interface CollectionStatusProps {
  companyId: string;
  onStatusChange?: (status: CollectionStatus | null) => void;
}

export default function CollectionStatus({ companyId, onStatusChange }: CollectionStatusProps) {
  const [status, setStatus] = useState<CollectionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCollectionStatus();
    
    // Poll for status updates every 5 seconds
    const interval = setInterval(fetchCollectionStatus, 5000);
    
    return () => clearInterval(interval);
  }, [companyId]);

  useEffect(() => {
    if (onStatusChange) {
      onStatusChange(status);
    }
  }, [status, onStatusChange]);

  const fetchCollectionStatus = async () => {
    try {
      // Use the unified intelligence API
      const response = await fetch(`/api/intelligence?action=status&companyId=${companyId}`);
      
      if (response.status === 404 || (response.ok && (await response.json()).status === 'no-active-collection')) {
        // No collection found - this is normal for new companies
        setStatus(null);
        setError(null);
        setIsLoading(false);
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to fetch status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setStatus({
          sessionId: result.sessionId,
          status: result.status,
          progress: {
            overall: 85, // Mock overall progress
            agents: result.agentCategories?.reduce((acc: any, category: string) => {
              acc[category] = {
                status: 'running',
                progress: 80 + Math.random() * 20, // Mock progress
                dataPoints: Math.floor(Math.random() * 50) + 10,
                lastUpdate: new Date()
              };
              return acc;
            }, {}) || {},
            dataCollected: result.dataCollected || 0
          },
          startedAt: new Date(result.startedAt),
          completedAt: result.completedAt ? new Date(result.completedAt) : undefined,
          agentCount: result.agentCategories?.length || 0,
          dataCollected: result.dataCollected || 0,
          error: result.error
        });
        setError(null);
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('Error fetching collection status:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-ink-300 rounded-full animate-pulse" />
          <span className="text-sm text-ink-500">Loading collection status...</span>
        </div>
      </div>
    );
  }

  if (error && !status) {
    return (
      <div className="card p-4">
        <div className="flex items-center gap-3 text-red-600">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">Error loading status: {error}</span>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-ink-400" />
          <span className="text-sm text-ink-600">Data collection not started</span>
        </div>
      </div>
    );
  }

  const getStatusIcon = () => {
    switch (status.status) {
      case 'initializing':
        return <Clock className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'running':
        return <Activity className="w-4 h-4 text-green-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'stopped':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Database className="w-4 h-4 text-ink-400" />;
    }
  };

  const getStatusColor = () => {
    switch (status.status) {
      case 'initializing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'running':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'completed':
        return 'bg-green-50 text-green-800 border-green-200';
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'stopped':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      default:
        return 'bg-ink-50 text-ink-700 border-ink-200';
    }
  };

  const formatStatusText = () => {
    switch (status.status) {
      case 'initializing':
        return 'Starting up intelligence agents...';
      case 'running':
        return 'Collecting real-time data';
      case 'completed':
        return 'Data collection complete';
      case 'failed':
        return `Collection failed: ${status.error || 'Unknown error'}`;
      case 'stopped':
        return 'Collection stopped';
      default:
        return 'Unknown status';
    }
  };

  return (
    <div className="card p-4 space-y-4">
      {/* Status Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <p className="text-sm font-medium text-ink-900">Intelligence Collection</p>
            <p className="text-xs text-ink-500">{formatStatusText()}</p>
          </div>
        </div>
        <Badge variant="neutral" className={getStatusColor()}>
          {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
        </Badge>
      </div>

      {/* Progress Bar */}
      {(status.status === 'initializing' || status.status === 'running') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-600">Overall Progress</span>
            <span className="font-mono text-ink-900">{status.progress.overall}%</span>
          </div>
          <div className="w-full bg-ink-100 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${status.progress.overall}%` }}
            />
          </div>
        </div>
      )}

      {/* Data Collection Stats */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-lg font-mono font-semibold text-ink-900">{status.agentCount}</p>
          <p className="text-xs text-ink-500">Active Agents</p>
        </div>
        <div>
          <p className="text-lg font-mono font-semibold text-ink-900">{status.dataCollected}</p>
          <p className="text-xs text-ink-500">Data Points</p>
        </div>
        <div>
          <p className="text-lg font-mono font-semibold text-ink-900">
            {status.completedAt 
              ? 'Done' 
              : Math.floor((Date.now() - status.startedAt.getTime()) / 60000) + 'm'
            }
          </p>
          <p className="text-xs text-ink-500">
            {status.completedAt ? 'Completed' : 'Running'}
          </p>
        </div>
      </div>

      {/* Agent Details (for running collections) */}
      {status.status === 'running' && Object.keys(status.progress.agents).length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-ink-700 flex items-center gap-2">
            <Zap className="w-3 h-3" />
            Agent Status
          </p>
          <div className="space-y-1">
            {Object.entries(status.progress.agents).map(([agentType, agentData]) => (
              <div key={agentType} className="flex items-center justify-between text-xs">
                <span className="text-ink-600 capitalize">
                  {agentType.replace(/-/g, ' ')}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-ink-900">
                    {agentData.dataPoints} points
                  </span>
                  <div className="w-8 h-1 bg-ink-100 rounded-full">
                    <div 
                      className="h-1 bg-blue-500 rounded-full"
                      style={{ width: `${agentData.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Success Message */}
      {status.status === 'completed' && (
        <div className="text-center p-3 bg-green-50 border border-green-200 rounded-card">
          <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-2" />
          <p className="text-sm text-green-800 font-medium">
            Data collection completed successfully
          </p>
          <p className="text-xs text-green-600">
            Your dashboard is now powered by real-time intelligence
          </p>
        </div>
      )}
    </div>
  );
}