import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { generateFinancialReport } from '../services/geminiService';
import { FileText, Download, Sparkles, Loader2 } from 'lucide-react';

const Accounting: React.FC = () => {
  const { glEntries } = useERP();
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    const result = await generateFinancialReport(glEntries);
    setReport(result);
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* GL Table */}
      <div className="lg:col-span-2 flex flex-col space-y-6">
         <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">General Ledger</h1>
            <div className="flex gap-2">
                <button className="flex items-center gap-2 px-3 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 text-sm">
                    <Download size={14} /> Export CSV
                </button>
            </div>
         </div>

         <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex-1">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 text-slate-400 uppercase text-xs font-semibold">
                    <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Account</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3 text-right">Debit</th>
                        <th className="px-4 py-3 text-right">Credit</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    {glEntries.slice().reverse().map(entry => (
                        <tr key={entry.id} className="hover:bg-slate-800/50">
                            <td className="px-4 py-3 text-slate-400 font-mono text-xs">{new Date(entry.date).toLocaleDateString()}</td>
                            <td className="px-4 py-3 text-gold-500 font-medium">{entry.account}</td>
                            <td className="px-4 py-3 text-slate-300">{entry.description}</td>
                            <td className="px-4 py-3 text-right font-mono text-slate-300">{entry.debit > 0 ? `$${entry.debit.toFixed(2)}` : '-'}</td>
                            <td className="px-4 py-3 text-right font-mono text-slate-300">{entry.credit > 0 ? `$${entry.credit.toFixed(2)}` : '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </div>

      {/* AI Insight Panel */}
      <div className="flex flex-col space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="text-purple-500" /> Executive Insights
        </h2>
        
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-6 shadow-2xl flex-1 flex flex-col">
            <div className="mb-6">
                <p className="text-slate-400 text-sm mb-4">
                    Generate a strategic financial narrative based on current ledger activities using Gemini AI.
                </p>
                <button 
                    onClick={generateReport}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium py-3 rounded-lg shadow-lg shadow-purple-900/20 transition-all flex justify-center items-center gap-2"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <FileText size={18} />}
                    Generate Executive Brief
                </button>
            </div>

            <div className="flex-1 bg-slate-950/50 rounded-lg border border-slate-800 p-4 overflow-y-auto">
                {report ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: report }} />
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                        <FileText size={48} className="mb-2 opacity-20" />
                        <p className="text-sm">No report generated yet.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Accounting;
