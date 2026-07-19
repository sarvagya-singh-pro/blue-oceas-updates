import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FileText, Download, Calendar } from 'lucide-react';

const reports = [
  { id: '1', title: 'Q2 Competitive Landscape Analysis', category: 'Competitor', date: 'Jul 15, 2026', size: '2.4 MB' },
  { id: '2', title: 'AI Infrastructure Market Forecast 2026-2028', category: 'Market', date: 'Jul 12, 2026', size: '4.1 MB' },
  { id: '3', title: 'Funding Round Impact: Quantum Labs', category: 'Funding', date: 'Jul 10, 2026', size: '1.8 MB' },
  { id: '4', title: 'Nautilus Analytics Deep Dive', category: 'Competitor', date: 'Jul 8, 2026', size: '3.2 MB' },
  { id: '5', title: 'Customer Sentiment Report — June 2026', category: 'Market', date: 'Jul 5, 2026', size: '2.9 MB' },
  { id: '6', title: 'EU AI Act Compliance Gap Analysis', category: 'Market', date: 'Jul 3, 2026', size: '1.5 MB' },
];

export default async function ReportsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {['Competitor', 'Market', 'Funding'].map((category) => (
          <div key={category}>
            <h3 className="font-sans font-semibold text-sm text-ink-800 mb-3">{category} Reports</h3>
            <div className="space-y-2">
              {reports.filter(r => r.category === category).map((report) => (
                <div key={report.id} className="card p-4 flex items-center gap-4 hover:border-periwinkle/30 transition-colors cursor-pointer">
                  <div className="w-10 h-10 bg-ink-100 rounded-card flex items-center justify-center">
                    <FileText className="w-5 h-5 text-ink-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-800 truncate">{report.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-mono text-ink-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />{report.date}
                      </span>
                      <span className="text-xs font-mono text-ink-400">{report.size}</span>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-ink-100 rounded-card transition-colors">
                    <Download className="w-4 h-4 text-ink-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 h-fit sticky top-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Export Center</h3>
        <div className="space-y-3">
          <button className="btn-secondary w-full text-left flex items-center gap-2">
            <FileText className="w-4 h-4" />Export as PDF
          </button>
          <button className="btn-secondary w-full text-left flex items-center gap-2">
            <FileText className="w-4 h-4" />Export as CSV
          </button>
          <button className="btn-secondary w-full text-left flex items-center gap-2">
            <FileText className="w-4 h-4" />Schedule Report
          </button>
        </div>
        <div className="hairline my-4" />
        <p className="text-xs text-ink-400">Last export: Jul 15, 2026</p>
      </div>
    </div>
  );
}
