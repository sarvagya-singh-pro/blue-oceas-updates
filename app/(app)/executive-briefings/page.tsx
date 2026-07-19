'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabPanel } from '@/components/ui/tabs';
import { Loader2, Sparkles, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { z } from 'zod';
import type { CompetitorInsightSchema, FundingOpportunitySchema, MarketTrendSchema, ExecutiveBriefSchema } from '@/lib/agents/research-agents';
import { useWorkspaceStore } from '@/stores/use-workspace-store';

type CompetitorInsight = z.infer<typeof CompetitorInsightSchema>;
type FundingOpportunity = z.infer<typeof FundingOpportunitySchema>;
type MarketTrend = z.infer<typeof MarketTrendSchema>;
type ExecutiveBrief = z.infer<typeof ExecutiveBriefSchema>;

type OrchestrateResult = {
  company: string;
  analysis: {
    competitors: CompetitorInsight[];
    funding: FundingOpportunity[];
    trends: MarketTrend[];
    browserResearch: string;
  };
  executiveBrief: ExecutiveBrief;
  executionTime: number;
};

export default function ExecutiveBriefingsPage() {
  const workspace = useWorkspaceStore((s) => s.activeWorkspace);
  const workspaceId = workspace?.id;
  const [companyName, setCompanyName] = useState('Nautilus Analytics');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrchestrateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState('brief');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem('blueocean:focusCompany');
    if (saved && saved.trim()) setCompanyName(saved.trim());
  }, []);

  const runAnalysis = async () => {
    if (!companyName.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/agents/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName: companyName.trim() }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Analysis request failed');
      }
      const data = (await res.json()) as OrchestrateResult;
      setResult(data);
      setTab('brief');
      if (typeof window !== 'undefined' && companyName.trim()) {
        window.localStorage.setItem('blueocean:focusCompany', companyName.trim());
      }
    } catch (err: any) {
      setError(err?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const priorityColor = (priority: 'high' | 'medium' | 'low') => {
    if (priority === 'high') return 'bg-red-100 text-red-800 border-red-200';
    if (priority === 'medium') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Executive Briefing</h1>
        <p className="mt-2 text-gray-600">
          Multi-agent GTM intelligence for a single company: competitors, funding, trends, and a synthesized action plan.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Company Analysis</CardTitle>
          <CardDescription>Enter a target company to run the full multi-agent workflow.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Acme Corp"
              onKeyDown={(e) => e.key === 'Enter' && runAnalysis()}
            />
            <Button onClick={runAnalysis} disabled={loading || !companyName.trim()}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Run Full Analysis
            </Button>
          </div>
          {workspaceId && <p className="mt-2 text-xs text-gray-500">Workspace: {workspaceId}</p>}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold">
              Briefing: <span className="text-blue-700">{result.company}</span>
            </h2>
            <Badge variant="outline" className="w-fit">
              {result.executionTime}ms
            </Badge>
          </div>

          <Tabs
            tabs={[
              { value: 'brief', label: 'Executive Brief' },
              { value: 'competitors', label: 'Competitors' },
              { value: 'funding', label: 'Funding' },
              { value: 'trends', label: 'Market Trends' },
              { value: 'research', label: 'Research' },
            ]}
            value={tab}
            onChange={setTab}
          />

          {tab === 'brief' && (
            <div className="mt-4 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap leading-relaxed">{result.executiveBrief.summary}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-700" /> Key Findings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5">
                    {result.executiveBrief.key_findings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-700" /> Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.executiveBrief.recommendations.map((rec, idx) => (
                    <div key={idx} className="rounded-md border p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="font-medium">{rec.action}</p>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${priorityColor(rec.priority)}`}>{rec.priority}</span>
                      </div>
                      <p className="text-sm text-gray-700">{rec.rationale}</p>
                      <p className="mt-2 text-sm font-medium text-gray-900">Expected outcome: {rec.expected_outcome}</p>
                      {rec.supporting_signals.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-semibold uppercase text-gray-600">Supporting signals</p>
                          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-gray-700">
                            {rec.supporting_signals.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-700" /> Risk Factors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5">
                    {result.executiveBrief.risk_factors.map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}

          {tab === 'competitors' && (
            <div className="mt-4 space-y-4">
              {result.analysis.competitors.map((c, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle>{c.company}</CardTitle>
                    <CardDescription>confidence {Math.round(c.confidence_score * 100)}% • {c.signals_count} signals</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="mb-1 text-sm font-semibold">Recent developments</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                        {c.recent_developments.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-sm font-semibold">Threats</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                        {c.threats_identified.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-sm font-semibold">Opportunities</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                        {c.opportunities.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {tab === 'funding' && (
            <div className="mt-4 space-y-4">
              {result.analysis.funding.map((f, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle>{f.company}</CardTitle>
                    <CardDescription>Funding landscape and strategic implications</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {f.recent_rounds.map((round, i) => (
                        <div key={i} className="rounded-md border p-3 text-sm">
                          <p className="font-medium">{round.round_type || 'Round'}</p>
                          <p className="text-gray-700">{round.amount || 'Undisclosed'}</p>
                          <p className="text-xs text-gray-500">{round.date}</p>
                          {round.investors.length > 0 && (
                            <p className="mt-1 text-xs text-gray-600">Investors: {round.investors.join(', ')}</p>
                          )}
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Strategic implications</p>
                      <p className="text-sm text-gray-700">{f.strategic_implications}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {tab === 'trends' && (
            <div className="mt-4 space-y-4">
              {result.analysis.trends.map((t, idx) => {
                const directionColor = t.direction === 'rising' ? 'text-green-700' : t.direction === 'falling' ? 'text-red-700' : 'text-gray-700';
                return (
                  <Card key={idx}>
                    <CardHeader>
                      <CardTitle>{t.trend}</CardTitle>
                      <CardDescription className={directionColor}>
                        {t.direction.toUpperCase()} • {t.magnitude} • {t.timeframe}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{t.implications_for_client}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {tab === 'research' && (
            <div className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Browser Research</CardTitle>
                  <CardDescription>External company overview and market context</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap leading-relaxed text-sm text-gray-800">{result.analysis.browserResearch}</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}