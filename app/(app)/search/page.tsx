'use client';

import { useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';

const mockResults = {
  companies: [
    { name: 'Nautilus Analytics', type: 'Company', detail: 'Enterprise analytics • $127M raised' },
    { name: 'Vertex AI Systems', type: 'Company', detail: 'ML infrastructure • Series B' },
    { name: 'Quantum Labs', type: 'Company', detail: 'Quantum computing • Series C' },
  ],
  investors: [
    { name: 'Sequoia Capital', type: 'Investor', detail: 'Venture capital • $85B AUM' },
    { name: 'Accel', type: 'Investor', detail: 'Early-stage VC • 40+ years' },
  ],
  markets: [
    { name: 'AI Infrastructure', type: 'Market', detail: '$47.2B TAM • +18% YoY' },
    { name: 'Fintech Analytics', type: 'Market', detail: '$12.8B TAM • +12% YoY' },
  ],
  technologies: [
    { name: 'Vector Databases', type: 'Technology', detail: 'Trending • +280% interest' },
    { name: 'LLM Orchestration', type: 'Technology', detail: 'Emerging • +195% interest' },
  ],
};

export default function SearchPage() {
  const [query, setQuery] = useState('');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search companies, investors, markets, technologies..."
          className="input-field pl-12 py-4 text-base"
          autoFocus
        />
        <kbd className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-ink-400 bg-ink-100 px-2 py-1 rounded">
          ESC
        </kbd>
      </div>

      <div className="space-y-6">
        {Object.entries(mockResults).map(([category, items]) => (
          <div key={category}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-ink-500">{category}</h3>
              <button className="text-xs text-periwinkle hover:underline">See all →</button>
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.name}
                  className="card p-4 flex items-center justify-between hover:border-periwinkle/30 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-800">{item.name}</p>
                    <p className="text-xs text-ink-400">{item.detail}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-300" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
