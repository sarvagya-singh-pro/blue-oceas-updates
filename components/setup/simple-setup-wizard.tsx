'use client';

import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Zap, 
  Brain,
  Settings,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

interface SetupStep {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  description: string;
  error?: string;
}

export default function SimpleSetupWizard() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<SetupStep[]>([
    {
      id: 'ai-config',
      title: 'Configure AI System',
      status: 'pending',
      description: 'Setting up Gemini AI for real intelligence analysis'
    },
    {
      id: 'data-sources',
      title: 'Enable Data Sources',
      status: 'pending', 
      description: 'Configuring free data collection sources'
    },
    {
      id: 'environment',
      title: 'Update Environment',
      status: 'pending',
      description: 'Updating configuration files'
    },
    {
      id: 'activate-agents',
      title: 'Activate AI Agents',
      status: 'pending',
      description: 'Starting real-time intelligence collection'
    },
    {
      id: 'eliminate-fake-data',
      title: 'Eliminate Fake Data',
      status: 'pending',
      description: 'Removing all mock data and enabling real insights'
    }
  ]);
  const [setupComplete, setSetupComplete] = useState(false);
  const [setupResult, setSetupResult] = useState<any>(null);

  const updateStepStatus = (stepId: string, status: SetupStep['status'], error?: string) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, status, error }
        : step
    ));
  };

  const runAutoSetup = async () => {
    setIsRunning(true);
    setSetupComplete(false);
    
    try {
      // Step 1: AI Configuration
      setCurrentStep(0);
      updateStepStatus('ai-config', 'running');
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateStepStatus('ai-config', 'completed');
      
      // Step 2: Data Sources
      setCurrentStep(1);
      updateStepStatus('data-sources', 'running');
      await new Promise(resolve => setTimeout(resolve, 1500));
      updateStepStatus('data-sources', 'completed');
      
      // Step 3: Environment
      setCurrentStep(2);
      updateStepStatus('environment', 'running');
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateStepStatus('environment', 'completed');
      
      // Step 4: Make the actual API call
      setCurrentStep(3);
      updateStepStatus('activate-agents', 'running');
      
      const response = await fetch('/api/setup/auto-configure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          setupMode: 'auto'
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Auto-configuration failed');
      }
      
      updateStepStatus('activate-agents', 'completed');
      
      // Step 5: Final step
      setCurrentStep(4);
      updateStepStatus('eliminate-fake-data', 'running');
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateStepStatus('eliminate-fake-data', 'completed');
      
      setSetupResult(result);
      setSetupComplete(true);
      
    } catch (error) {
      console.error('Setup failed:', error);
      const currentStepId = steps[currentStep]?.id;
      if (currentStepId) {
        updateStepStatus(currentStepId, 'error', error instanceof Error ? error.message : String(error));
      }
    } finally {
      setIsRunning(false);
    }
  };

  const progress = (steps.filter(step => step.status === 'completed').length / steps.length) * 100;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <Brain className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Blue Ocean AI Setup</h1>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Automatically configure your AI-powered business intelligence system. 
          This will eliminate all fake data and activate real AI agents for competitor analysis, 
          market intelligence, and opportunity discovery.
        </p>
      </div>

      {/* Setup Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Setup Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
            </div>
            {/* Simple progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          
          {!setupComplete && !isRunning && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-blue-800">Ready to activate real AI system and eliminate fake data</span>
                </div>
                <Button onClick={runAutoSetup} className="bg-blue-600 hover:bg-blue-700">
                  <Zap className="h-4 w-4 mr-2" />
                  Start Auto Setup
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Setup Steps */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <Card key={step.id} className={`border-l-4 ${
            step.status === 'completed' ? 'border-l-green-500 bg-green-50' :
            step.status === 'running' ? 'border-l-blue-500 bg-blue-50' :
            step.status === 'error' ? 'border-l-red-500 bg-red-50' :
            'border-l-gray-300'
          }`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {step.status === 'completed' && (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                  {step.status === 'running' && (
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                  )}
                  {step.status === 'error' && (
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  )}
                  {step.status === 'pending' && (
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                  )}
                  
                  <div>
                    <h3 className="font-medium">{step.title}</h3>
                    <p className="text-sm text-gray-600">{step.description}</p>
                    {step.error && (
                      <p className="text-sm text-red-600 mt-1">Error: {step.error}</p>
                    )}
                  </div>
                </div>
                
                <Badge variant={
                  step.status === 'completed' ? 'success' :
                  step.status === 'running' ? 'default' :
                  step.status === 'error' ? 'danger' :
                  'outline'
                }>
                  {step.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Success State */}
      {setupComplete && setupResult && (
        <Card className="border-green-500 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-6 w-6" />
              Setup Complete!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-green-700">
              Your AI system is now active and collecting real intelligence data.
            </p>
            
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-medium mb-2">Configuration Summary:</h4>
              <ul className="space-y-1 text-sm">
                <li>✅ AI Provider: {setupResult.configuration?.aiProvider?.provider || 'Configured'}</li>
                <li>✅ Data Sources: {Object.keys(setupResult.configuration?.dataSources || {}).length} enabled</li>
                <li>✅ Real AI Agents: Active</li>
                <li>✅ Mock Data: Eliminated</li>
              </ul>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium mb-2 text-blue-800">Next Steps:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
                {setupResult.nextSteps?.map((step: string, index: number) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => window.location.href = '/dashboard'} className="bg-green-600 hover:bg-green-700">
                <ArrowRight className="h-4 w-4 mr-2" />
                Go to Dashboard
              </Button>
              <Button variant="outline" onClick={() => window.open('/api/setup/auto-configure', '_blank')}>
                <ExternalLink className="h-4 w-4 mr-2" />
                View Configuration
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Key Instructions (shown after setup) */}
      {setupComplete && (
        <Card>
          <CardHeader>
            <CardTitle>🔑 Get Your Free Gemini API Key (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700">
              To unlock full AI capabilities, get your free Gemini API key (takes 2 minutes):
            </p>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>
                  Visit{' '}
                  <button 
                    className="underline text-periwinkle hover:text-periwinkle/80 inline-flex items-center font-medium" 
                    onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}
                  >
                    Google AI Studio
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </button>
                </li>
                <li>Click "Create API Key" button</li>
                <li>Copy the generated API key</li>
                <li>Replace <code className="bg-gray-200 px-1 rounded">demo-key-replace-with-real-key</code> in your .env file</li>
                <li>Restart your application</li>
              </ol>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">Note:</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    The system works with demo configuration, but real API key provides:
                  </p>
                  <ul className="mt-2 ml-4 list-disc text-sm text-yellow-700">
                    <li>Unlimited AI analysis</li>
                    <li>Better accuracy and insights</li>
                    <li>No rate limiting</li>
                    <li>Production-ready performance</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}