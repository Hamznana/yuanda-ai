import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import useStore from '../store/useStore';
import ChartSection from '../components/ChartSection';
import AIInsight from '../components/AIInsight';
import { Loader2 } from 'lucide-react';
import { format, subDays } from 'date-fns';

export default function Analytics() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({ omset: 0, totalExpenses: 0, profit: 0 });

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // Get data for the last 30 days
      const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd');
      
      const [omsetRes, expensesRes] = await Promise.all([
        supabase.from('daily_records').select('*').eq('user_id', user.id).gte('date', thirtyDaysAgo),
        supabase.from('expenses').select('*').eq('user_id', user.id).gte('record_date', thirtyDaysAgo)
      ]);

      const omsetRecords = omsetRes.data || [];
      const expensesRecords = expensesRes.data || [];

      // Group into the format expected by ChartSection (similar to old useStore.records format)
      // Group by date: { date: 'YYYY-MM-DD', omset: X, expenses: [...] }
      const groupedMap = {};
      
      omsetRecords.forEach(r => {
        groupedMap[r.date] = { date: r.date, omset: r.omset, expenses: [] };
      });
      
      expensesRecords.forEach(e => {
        if (!groupedMap[e.record_date]) {
          groupedMap[e.record_date] = { date: e.record_date, omset: 0, expenses: [] };
        }
        groupedMap[e.record_date].expenses.push({ id: e.id, name: e.name, price: e.price, category: e.category });
      });

      const formattedData = Object.values(groupedMap);
      setData(formattedData);

      // Calculate summary for AI Insight based on today or the whole month
      // For this example, let's pass the 30-day aggregate to AI
      const totalOmset = formattedData.reduce((sum, item) => sum + item.omset, 0);
      const totalExp = expensesRecords.reduce((sum, item) => sum + Number(item.price), 0);
      setSummary({
        omset: totalOmset,
        totalExpenses: totalExp,
        profit: totalOmset - totalExp
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAnalyticsData();
    }
  }, [user]);



  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;
  }

  return (
    <div className="space-y-6">
      <header className="mb-6">
        <h2 className="text-2xl font-bold">Analisis & AI Insight</h2>
        <p className="text-muted-foreground">Analisa performa keuangan Anda (30 Hari Terakhir)</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {/* We pass the formatted data to the ChartSection. 
            Note: ChartSection needs a slight update to accept data as a prop instead of reading from Zustand. */}
        <ChartSection records={data} />
        
        <AIInsight summary={summary} />
      </div>
    </div>
  );
}
