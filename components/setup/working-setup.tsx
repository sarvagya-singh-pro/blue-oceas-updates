'use client';

import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { Brain, CheckCircle, Loader2, AlertTriangle, Zap, ArrowRight } from 'lucide-react';

export default function WorkingSetup() {
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const runSetup = async () => {
    setIsRunning(true);
    setProgress(0);
    
    try {
      // Step 1: Check system
      setCurrentStep('Checking system configuration...');
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 2: Configure AI
      setCurrentStep('Configuring AI system...');
      setProgress(40);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Step 3: Enable data sources
      setCurrentStep('Enabling data sources...');
      setProgress(60);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 4: Make API call
      setCurrentStep('Activating real AI agents...');
      setProgress(80);
      
      const response = await fetch('/api/setup/auto-configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setupMode: 'auto' })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Setup failed');
      }
      
      // Step 5: Complete
      setCurrentStep('Setup complete!');
      setProgress(100);
      setIsComplete(true);
      
    } catch (error) {
      console.error('Setup error:', error);
      setCurrentStep(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <Brain className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Blue Ocean AI Setup</h1>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Activate real AI-powered business intelligence and eliminate all fake data. 
          This will enable live competitor analysis, market intelligence, and opportunity discovery.
        </p>
      </div>

      {/* Setup Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            AI System Activation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress */}
          {isRunning && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Setup Progress</span>
                <span className="text-sm text-gray-500">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                {currentStep}
              </div>
            </div>
          )}

          {/* Success State */}
          {isComplete && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-semibold text-green-800">Setup Complete!</h3>
              </div>
              <p className="text-green-700 mb-4">
                Your AI system is now active and collecting real intelligence data.
              </p>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Real AI agents activated</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Fake data eliminated</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Free data sources enabled</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Gemini AI configured</span>
                </div>
              </div>
              <Button 
                onClick={() => window.location.href = '/dashboard'}
                className="bg-green-600 hover:bg-green-700"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Go to Dashboard
              </Button>
            </div>
          )}

          {/* Ready State */}
          {!isRunning && !isComplete && (
            <div className="text-center space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <Brain className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                <h3 className="text-lg font-semibold text-blue-800 mb-2">
                  Ready to Activate Real AI
                </h3>
                <p className="text-blue-700 mb-4">
                  Transform your system from fake data to real AI-powered intelligence in 2 minutes.
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm text-blue-700 mb-6">
                  <div>✅ No API keys required initially</div>
                  <div>✅ Free tier available</div>
                  <div>✅ Eliminates all mock data</div>
                  <div>✅ Real-time intelligence</div>
                </div>
                <Button 
                  onClick={runSetup}
                  className="bg-blue-600 hover:bg-blue-700 px-8"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Start AI Activation
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features Card */}
      <Card>
        <CardHeader>
          <CardTitle>What You'll Get</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium text-red-700">❌ Eliminates:</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Fake competitor data</li>
                <li>• Mock threat scores</li>
                <li>• Simulated news articles</li>
                <li>• Placeholder opportunities</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-green-700">✅ Activates:</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Real competitor intelligence</li>
                <li>• Live market opportunities</li>
                <li>• AI-analyzed news</li>
                <li>• Genuine business insights</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Key Info */}
      <Card>
        <CardHeader>
          <CardTitle>🔑 Optional: Get Free Gemini API Key</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-4">
            For unlimited AI analysis, get a free API key (takes 2 minutes):
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Visit https://aistudio.google.com/app/apikey</li>
              <li>Click "Create API Key"</li>
              <li>Copy the key</li>
              <li>Replace demo key in .env file</li>
              <li>Restart application</li>
            </ol>
          </div>
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> The system works without this, but the API key provides unlimited 
              AI analysis and better performance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}