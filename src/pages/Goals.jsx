import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/analytics';
import { Target, Loader2, Save } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Goals() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [currentMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [targetOmset, setTargetOmset] = useState('');
  const [targetProfit, setTargetProfit] = useState('');
  
  const [currentOmset, setCurrentOmset] = useState(0);
  const [currentProfit, setCurrentProfit] = useState(0);

  const fetchGoalsData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Goal for current month
      const { data: goalData } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('month_year', currentMonth)
        .single();
      
      if (goalData) {
        setTargetOmset(goalData.target_omset);
        setTargetProfit(goalData.target_profit);
      }

      // 2. Fetch all records for current month to calculate progress
      const firstDay = `${currentMonth}-01`;
      const { data: omsetData } = await supabase
        .from('daily_records')
        .select('omset')
        .eq('user_id', user.id)
        .gte('date', firstDay);
        
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('price')
        .eq('user_id', user.id)
        .gte('record_date', firstDay);

      const totalOms = (omsetData || []).reduce((sum, item) => sum + item.omset, 0);
      const totalExp = (expensesData || []).reduce((sum, item) => sum + Number(item.price), 0);

      setCurrentOmset(totalOms);
      setCurrentProfit(totalOms - totalExp);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchGoalsData();
    }
  }, [user]);


  const handleSaveGoal = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('goals')
        .upsert(
          { 
            user_id: user.id, 
            month_year: currentMonth, 
            target_omset: Number(targetOmset), 
            target_profit: Number(targetProfit) 
          },
          { onConflict: 'user_id,month_year' }
        );
      if (error) throw error;
      toast.success('Target bulan ini berhasil disimpan!');
    } catch (error) {
      console.error(error);
      toast.error('Gagal menyimpan target.');
    } finally {
      setSaving(false);
    }
  };

  const calculateProgress = (current, target) => {
    if (!target || target <= 0) return 0;
    const percentage = (current / target) * 100;
    return Math.min(percentage, 100).toFixed(1);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;

  return (
    <div className="space-y-6">
      <header className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Target className="text-primary" /> Target Keuangan
        </h2>
        <p className="text-muted-foreground">Bulan: {format(new Date(), 'MMMM yyyy')}</p>
      </header>

      <section className="bg-card p-6 rounded-2xl shadow-sm border space-y-6">
        <h3 className="font-semibold text-lg border-b border-border pb-3">Atur Target Bulan Ini</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Target Omset (Rp)</label>
            <input 
              type="number" 
              value={targetOmset}
              onChange={e => setTargetOmset(e.target.value)}
              className="w-full px-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
              placeholder="Misal: 10000000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Target Profit Bersih (Rp)</label>
            <input 
              type="number" 
              value={targetProfit}
              onChange={e => setTargetProfit(e.target.value)}
              className="w-full px-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
              placeholder="Misal: 4000000"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            onClick={handleSaveGoal}
            disabled={saving}
            className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
            Simpan Target
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-2xl shadow-sm border">
          <h3 className="font-medium text-muted-foreground mb-4">Progress Omset</h3>
          <div className="flex justify-between items-end mb-2">
            <span className="text-2xl font-bold">{formatCurrency(currentOmset)}</span>
            <span className="text-sm text-muted-foreground">dari {formatCurrency(targetOmset || 0)}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-4 overflow-hidden relative">
            <div 
              className="bg-blue-500 h-4 rounded-full transition-all duration-1000" 
              style={{ width: `${calculateProgress(currentOmset, targetOmset)}%` }}
            ></div>
          </div>
          <p className="text-right mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">
            {calculateProgress(currentOmset, targetOmset)}% Tercapai
          </p>
        </div>

        <div className="bg-card p-6 rounded-2xl shadow-sm border">
          <h3 className="font-medium text-muted-foreground mb-4">Progress Profit</h3>
          <div className="flex justify-between items-end mb-2">
            <span className="text-2xl font-bold">{formatCurrency(currentProfit)}</span>
            <span className="text-sm text-muted-foreground">dari {formatCurrency(targetProfit || 0)}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-4 overflow-hidden relative">
            <div 
              className="bg-emerald-500 h-4 rounded-full transition-all duration-1000" 
              style={{ width: `${calculateProgress(currentProfit, targetProfit)}%` }}
            ></div>
          </div>
          <p className="text-right mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            {calculateProgress(currentProfit, targetProfit)}% Tercapai
          </p>
        </div>
      </section>
    </div>
  );
}
