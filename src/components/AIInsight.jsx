import { useState } from 'react';
import { generateAIInsight } from '../utils/ai';
import { Sparkles, Loader2, Bot } from 'lucide-react';
import { formatCurrency } from '../utils/analytics';

export default function AIInsight({ summary, className = "" }) {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await generateAIInsight(summary.omset, summary.totalExpenses, summary.profit);
      setInsight(result);
    } catch (error) {
      console.error(error);
      setInsight("Maaf, terjadi kesalahan saat menganalisis data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`bg-card rounded-3xl shadow-sm border border-border/50 overflow-hidden flex flex-col ${className}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Bot size={20} />
            </div>
            <h2 className="text-lg font-semibold text-foreground">AI Insight</h2>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-medium rounded-lg shadow-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            Analisis Data
          </button>
        </div>

        <div className="bg-background/40 backdrop-blur-md rounded-2xl p-5 min-h-[120px] flex-1 flex flex-col justify-center border border-primary/10 shadow-inner">
          {loading ? (
            <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
              <Loader2 className="animate-spin text-primary" size={24} />
              <p className="text-sm animate-pulse">AI sedang menganalisis performa bisnis Anda...</p>
            </div>
          ) : insight ? (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <p className="text-foreground leading-relaxed font-medium">
                {insight}
              </p>
            </div>
          ) : (
            <div className="text-center text-muted-foreground">
              <p className="text-sm">Klik "Analisis Data" untuk mendapatkan saran bisnis dari AI berdasarkan transaksi hari ini.</p>
              <div className="mt-3 text-xs opacity-70 flex justify-center gap-4">
                <span>Omset: {formatCurrency(summary.omset)}</span>
                <span>•</span>
                <span>Pengeluaran: {formatCurrency(summary.totalExpenses)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
