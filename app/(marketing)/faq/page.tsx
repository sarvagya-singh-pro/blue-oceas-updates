import Link from 'next/link';
import { DollarSign } from 'lucide-react';

const faqs = [
  { q: 'How does Blue Ocean gather competitive data?', a: 'We monitor public sources including job boards, press releases, SEC filings, pricing pages, and social signals. All data is ethically sourced and publicly available.' },
  { q: 'Can I integrate Blue Ocean with my existing tools?', a: 'Yes. We offer native integrations with Slack, Salesforce, Notion, and Google Workspace. Enterprise plans include custom API access.' },
  { q: 'How accurate are the AI predictions?', a: 'Our models are trained on 5+ years of competitive intelligence data. Predictions include confidence scores and are updated as new data becomes available.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use bank-level encryption, SOC 2 Type II compliance, and never share your competitive data with third parties.' },
  { q: 'How long does setup take?', a: 'Most teams are fully configured within 15 minutes. Add your competitors, set your goals, and the platform begins monitoring immediately.' },
  { q: 'Can I export my data?', a: 'Yes. All plans support PDF and CSV exports. Enterprise plans include API access for programmatic data retrieval.' },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-paper">
      <nav className="h-14 flex items-center justify-between px-6 lg:px-12 border-b border-ink-200 bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-periwinkle rounded-card flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-white" />
          </div>
          <span className="font-sans font-semibold text-sm text-ink-800">Blue Ocean</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-ink-600 hover:text-ink-900">Sign In</Link>
          <Link href="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl text-ink-900 mb-4">FAQ</h1>
          <p className="text-sm text-ink-500">Everything you need to know about Blue Ocean.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="card p-6">
              <h3 className="font-sans font-semibold text-sm text-ink-800 mb-2">{faq.q}</h3>
              <p className="text-sm text-ink-500 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
