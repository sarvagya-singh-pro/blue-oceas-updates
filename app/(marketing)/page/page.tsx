import Link from 'next/link';
import { Shield, TrendingUp, Bot, DollarSign, Briefcase, FishIcon, FishSymbol } from 'lucide-react';
import '@/app/globals.css';
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Nav */}
      <nav className="h-14 flex items-center justify-between px-6 lg:px-12 border-b border-ink-200 bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-card flex items-center justify-center">
            <FishSymbol className="w-4 h-4 text-white" />
          </div>
          <span className="font-sans font-semibold text-sm text-ink-800">Blue Ocean</span>
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm text-ink-600">
          <Link href="#features" className="hover:text-ink-900 transition-colors">Features</Link>
          <Link href="#how-it-works" className="hover:text-ink-900 transition-colors">How it Works</Link>
          <Link href="/pricing" className="hover:text-ink-900 transition-colors">Pricing</Link>
          <Link href="/faq" className="hover:text-ink-900 transition-colors">FAQ</Link>
        </div>
        <div className="flex  items-center gap-3">
          <Link href="/login" className="text-sm text-ink-600 hover:text-ink-900 transition-colors">Sign In</Link>
          <Link href="/register" className="btn-primary bg-blue-600 text-sm">Sign Up</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 lg:px-12 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block">Strategic Intelligence Platform</span>
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl text-ink-900 leading-tight mb-6">
              An executive analyst that never sleeps.
            </h1>
            <p className="text-base text-ink-500 leading-relaxed mb-8 max-w-lg">
              Blue Ocean tracks every competitor move, market shift, and funding signal — then explains what it means for your strategy in plain language.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/register" className="btn-primary px-6 bg-blue-600 py-3 text-base">
                Start Analysis
              </Link>
              <Link href="/login" className="text-sm text-ink-500 hover:text-ink-800 transition-colors">
                View Demo Dashboard →
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="card p-6 border-ink-300 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-periwinkle">Threat Score</span>
                <span className="mono-stat text-2xl font-semibold text-coral">67</span>
              </div>
              <div className="h-2 bg-ink-100 rounded-full mb-6">
                <div className="h-full bg-coral rounded-full" style={{ width: '67%' }} />
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Mid-market analytics gap', score: '87%', color: 'text-ocean-teal' },
                  { label: 'EU compliance tooling', score: '74%', color: 'text-ocean-teal' },
                  { label: 'Vertical SMB bundle', score: '61%', color: 'text-amber' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="text-ink-600">{item.label}</span>
                    <span className={`mono-stat font-medium ${item.color}`}>{item.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features - Asymmetric */}
      <section id="features" className="px-6 lg:px-12 py-20 bg-ink-50">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block">Platform</span>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card p-8">
              <div className="w-10 h-10 bg-periwinkle/10 rounded-card flex items-center justify-center mb-4">
                <Bot className="w-5 h-5 text-periwinkle" />
              </div>
              <h3 className="font-sans text-xl font-semibold text-ink-900 mb-3">AI Copilot, briefed on your market</h3>
              <p className="text-sm text-ink-500 leading-relaxed mb-4">
                Ask natural-language questions about any competitor, market trend, or funding round. 
                The Copilot synthesizes data from 40,000+ sources and explains the strategic implications.
              </p>
              <Link href="/ai-copilot" className="text-sm text-periwinkle hover:underline">Explore AI Copilot →</Link>
            </div>
            <div className="space-y-6">
              <div className="card p-6">
                <div className="w-8 h-8 bg-coral/10 rounded-card flex items-center justify-center mb-3">
                  <Shield className="w-4 h-4 text-coral" />
                </div>
                <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">Threat Detection</h3>
                <p className="text-xs text-ink-500">Real-time alerts when competitors change pricing, launch products, or hire key talent.</p>
              </div>
              <div className="card p-6">
                <div className="w-8 h-8 bg-ocean-teal/10 rounded-card flex items-center justify-center mb-3">
                  <TrendingUp className="w-4 h-4 text-ocean-teal" />
                </div>
                <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">Market Forecasting</h3>
                <p className="text-xs text-ink-500">Predictive models for market sizing, growth trajectories, and emerging technology adoption.</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="card p-6">
              <div className="w-8 h-8 bg-periwinkle/10 rounded-card flex items-center justify-center mb-3">
                <DollarSign className="w-4 h-4 text-periwinkle" />
              </div>
              <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">Funding Intelligence</h3>
              <p className="text-xs text-ink-500">Track every funding round, investor move, and valuation change across your competitive set.</p>
            </div>
            <div className="card p-6">
              <div className="w-8 h-8 bg-amber/10 rounded-card flex items-center justify-center mb-3">
                <Briefcase className="w-4 h-4 text-amber" />
              </div>
              <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">Opportunity Discovery</h3>
              <p className="text-xs text-ink-500">AI-identified market gaps, partnership opportunities, and whitespace analysis.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 lg:px-12 py-20">
        <div className="max-w-5xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block text-center">How It Works</span>
          <h2 className="font-display text-3xl text-ink-900 text-center mb-12">Three steps to full intelligence</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Connect your market', desc: 'Add competitors, industries, and target markets in under 5 minutes.' },
              { num: '02', title: 'We watch continuously', desc: 'Our AI monitors pricing, hiring, funding, and product releases across 40,000+ sources.' },
              { num: '03', title: 'You get the briefing', desc: 'Daily executive briefings explain what matters and what to do about it.' },
            ].map((step) => (
              <div key={step.num} className="text-center">
                <span className="font-mono text-4xl font-semibold text-ink-200">{step.num}</span>
                <h3 className="font-sans font-semibold text-base text-ink-800 mt-4 mb-2">{step.title}</h3>
                <p className="text-sm text-ink-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="px-6 lg:px-12 py-20 bg-ink-50">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block">See It In Action</span>
          <h2 className="font-display text-3xl text-ink-900 mb-8">One dashboard, every signal.</h2>
          <div className="card p-6 max-w-4xl mx-auto">
            <div className="flex gap-1 p-1 bg-ink-100 rounded-card w-fit mx-auto mb-6">
              {['Competitors', 'Trends', 'Opportunities'].map((tab) => (
                <button key={tab} className={`px-4 py-1.5 text-sm rounded-card transition-colors ${tab === 'Competitors' ? 'bg-paper text-ink-800 shadow-sm' : 'text-ink-500'}`}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-4 text-left">
              {[
                { name: 'Nautilus Analytics', threat: 'HIGH', score: 82 },
                { name: 'Vertex AI Systems', threat: 'MED', score: 64 },
                { name: 'DataStream Co', threat: 'LOW', score: 45 },
              ].map((comp) => (
                <div key={comp.name} className="p-4 border border-ink-200 rounded-card">
                  <p className="text-sm font-medium text-ink-800">{comp.name}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs font-mono font-medium ${comp.threat === 'HIGH' ? 'text-coral' : comp.threat === 'MED' ? 'text-amber' : 'text-ocean-teal'}`}>{comp.threat}</span>
                    <div className="flex-1 h-1.5 bg-ink-100 rounded-full">
                      <div className={`h-full rounded-full ${comp.threat === 'HIGH' ? 'bg-coral' : comp.threat === 'MED' ? 'bg-amber' : 'bg-ocean-teal'}`} style={{ width: `${comp.score}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 lg:px-12 py-20">
        <div className="max-w-5xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block text-center">Case Studies</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-8">
              <p className="font-display text-lg text-ink-800 leading-relaxed mb-6">
                "We caught a competitor's pricing shift 11 days before it hit the trade press. That lead time let us reposition two SKUs and protect roughly $510K in Q3 revenue."
              </p>
              <div>
                <p className="text-sm font-medium text-ink-800">Elena Vasquez</p>
                <p className="text-xs text-ink-400">VP Strategy at Series C Logistics Platform</p>
              </div>
            </div>
            <div className="card p-8">
              <p className="font-display text-lg text-ink-800 leading-relaxed mb-6">
                "The AI Copilot replaced two hours of weekly manual research. Our board briefing went from a scramble to a five-minute read, every single week."
              </p>
              <div>
                <p className="text-sm font-medium text-ink-800">Marcus Whitfield</p>
                <p className="text-xs text-ink-400">Co-founder at Seed-stage Fintech</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
    

      {/* FAQ */}
      <section className="px-6 lg:px-12 py-20">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-periwinkle mb-4 block text-center">FAQ</span>
          <h2 className="font-display text-3xl text-ink-900 text-center mb-12">Common questions</h2>
          <div className="space-y-4">
            {[
              { q: 'How does Blue Ocean gather competitive data?', a: 'We monitor public sources including job boards, press releases, SEC filings, pricing pages, and social signals. All data is ethically sourced and publicly available.' },
              { q: 'Can I integrate Blue Ocean with my existing tools?', a: 'Yes. We offer native integrations with Slack, Salesforce, Notion, and Google Workspace. Enterprise plans include custom API access.' },
              { q: 'How accurate are the AI predictions?', a: 'Our models are trained on 5+ years of competitive intelligence data. Predictions include confidence scores and are updated as new data becomes available.' },
              { q: 'Is my data secure?', a: 'Absolutely. We use bank-level encryption, SOC 2 Type II compliance, and never share your competitive data with third parties.' },
            ].map((faq, i) => (
              <div key={i} className="card p-6">
                <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">{faq.q}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-12 py-12 bg-ink-900 text-ink-400">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-blue-600 rounded-card flex items-center justify-center">
                <FishSymbol className="w-3 h-3 text-white" />
              </div>
              <span className="font-sans font-semibold text-sm text-ink-100">Blue Ocean</span>
            </div>
            <p className="text-xs leading-relaxed">AI-powered strategic intelligence for founders who need to know what their competitors are doing before the market does.</p>
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-300 mb-3">Product</h4>
            <div className="space-y-2 text-xs">
              <Link href="/dashboard" className="block hover:text-ink-200">Dashboard</Link>
              <Link href="/competitors/explorer" className="block hover:text-ink-200">Competitors</Link>
              <Link href="/ai-copilot" className="block hover:text-ink-200">AI Copilot</Link>
              <Link href="/pricing" className="block hover:text-ink-200">Pricing</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-300 mb-3">Company</h4>
            <div className="space-y-2 text-xs">
              <Link href="#" className="block hover:text-ink-200">About</Link>
              <Link href="#" className="block hover:text-ink-200">Blog</Link>
              <Link href="#" className="block hover:text-ink-200">Careers</Link>
              <Link href="#" className="block hover:text-ink-200">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-300 mb-3">Legal</h4>
            <div className="space-y-2 text-xs">
              <Link href="#" className="block hover:text-ink-200">Privacy Policy</Link>
              <Link href="#" className="block hover:text-ink-200">Terms of Service</Link>
              <Link href="#" className="block hover:text-ink-200">Security</Link>
              <Link href="#" className="block hover:text-ink-200">GDPR</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-ink-800 text-xs text-ink-500">
          © 2026 Blue Ocean Intelligence, Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
