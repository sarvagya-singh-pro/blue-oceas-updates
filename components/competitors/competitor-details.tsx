'use client';

import { useState, useEffect } from 'react';

export default function CompetitorDetails({ name }: { name: string }) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const res = await fetch('/api/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'analyze_competitor', payload: { competitorName: name } }),
        });
        
        if (!res.ok) throw new Error('Failed to fetch AI analysis');
        const data = await res.json();
        setAnalysis(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    fetchAnalysis();
  }, [name]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-sans text-ink-900">{name}</h1>
        <p className="text-ink-500">Competitor Intelligence Dossier</p>
      </div>

      <div className="card p-6 border border-periwinkle/30 bg-periwinkle/5">
        <h2 className="text-lg font-semibold text-periwinkle mb-4 flex items-center gap-2">
          <span>✨</span> AI Copilot: Predicted Next Move
        </h2>
        
        {loading && <p className="text-ink-400 animate-pulse">Analyzing BigQuery signals...</p>}
        {error && <p className="text-coral">Error: {error}</p>}
        
        {analysis && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-card shadow-sm border border-ink-100">
              <p className="text-ink-800 font-medium">{analysis.claim}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs bg-ink-100 px-2 py-1 rounded font-mono text-ink-600">
                  Confidence: {Math.round(analysis.confidence * 100)}%
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink-600 mb-2 mt-6 uppercase tracking-wider">Underlying Signals</h3>
              <div className="space-y-2">
                {analysis.signals?.map((sig: any, i: number) => (
                  <div key={i} className="flex flex-col text-sm border-l-2 border-ocean-teal pl-3 py-1">
                    <span className="text-ink-800">{sig.summary}</span>
                    <span className="text-xs text-ink-400 font-mono mt-1">
                      {sig.source} • {new Date(sig.observed_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
