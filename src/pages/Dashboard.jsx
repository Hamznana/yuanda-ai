import { useState, useEffect } from 'react';
import { format, startOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { DollarSign, TrendingUp, TrendingDown, Loader2, Target } from 'lucide-react';
import useStore from '../store/useStore';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../utils/analytics';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import AIInsight from '../components/AIInsight';

const COLORS = ['#00f2fe', '#4facfe', '#ff0844', '#ffb199', '#0ba360', '#3cba92', '#f59e0b', '#8b5cf6'];

// Custom Tooltip for PieChart
const PieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/40 backdrop-blur-xl border border-primary/30 p-3 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.15)]">
        <p className="font-bold text-foreground mb-1">{payload[0].name}</p>
        <p className="text-sm font-medium" style={{ color: payload[0].payload.fill }}>
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [todaySummary, setTodaySummary] = useState({ omset: 0, expenses: 0 });
  const [monthSummary, setMonthSummary] = useState({ omset: 0, expenses: 0 });
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [activeGoals, setActiveGoals] = useState(0);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      const firstDayOfMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd');

      // Today Data
      const [todayOmsetRes, todayExpRes] = await Promise.all([
        supabase.from('daily_records').select('omset').eq('user_id', user.id).eq('date', todayStr).single(),
        supabase.from('expenses').select('price').eq('user_id', user.id).eq('record_date', todayStr)
      ]);
      
      const tOmset = todayOmsetRes.data?.omset || 0;
      const tExp = (todayExpRes.data || []).reduce((sum, item) => sum + Number(item.price), 0);
      setTodaySummary({ omset: tOmset, expenses: tExp });

      // Month Data
      const [monthOmsetRes, monthExpRes] = await Promise.all([
        supabase.from('daily_records').select('omset').eq('user_id', user.id).gte('date', firstDayOfMonth),
        supabase.from('expenses').select('price, category').eq('user_id', user.id).gte('record_date', firstDayOfMonth)
      ]);
      
      const mOmset = (monthOmsetRes.data || []).reduce((sum, item) => sum + item.omset, 0);
      const mExp = (monthExpRes.data || []).reduce((sum, item) => sum + Number(item.price), 0);
      setMonthSummary({ omset: mOmset, expenses: mExp });

      // Calculate Categories
      const catMap = {};
      (monthExpRes.data || []).forEach(exp => {
        const cat = exp.category || 'Lainnya';
        if (!catMap[cat]) catMap[cat] = 0;
        catMap[cat] += Number(exp.price);
      });
      const catData = Object.keys(catMap)
        .map(key => ({ name: key, value: catMap[key] }))
        .sort((a,b) => b.value - a.value);
      setExpenseCategories(catData);

      // Active Goals
      const { count } = await supabase.from('saving_goals').select('*', { count: 'exact', head: true }).eq('user_id', user.id).gte('target_date', todayStr);
      setActiveGoals(count || 0);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);



  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;

  const todayProfit = todaySummary.omset - todaySummary.expenses;
  const monthProfit = monthSummary.omset - monthSummary.expenses;

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-500">
            Dashboard
          </h2>
          <p className="text-muted-foreground mt-1 font-medium">{format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}</p>
        </div>
      </header>

      {/* BENTO BOX GRID CONTAINER */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* 1. Quick Action Banner (Full Width) */}
        <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-gradient-to-r from-primary via-indigo-600 to-purple-600 rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(79,70,229,0.3)] flex flex-col sm:flex-row justify-between items-center gap-6 relative overflow-hidden group">
          <div className="absolute -right-10 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700 pointer-events-none"></div>
          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-2 tracking-tight">Catat Transaksi Hari Ini</h3>
            <p className="text-white/80 max-w-xl text-sm leading-relaxed">
              Catat pemasukan dan pengeluaran Anda sekarang. AI Yuanda akan secara otomatis menganalisis performa keuangan bisnis Anda secara real-time.
            </p>
          </div>
          <Link to="/entry" className="relative z-10 whitespace-nowrap px-8 py-3.5 bg-white text-indigo-600 font-bold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2">
            <TrendingUp size={18} />
            Catat Sekarang
          </Link>
        </div>

        {/* 2. Main Metric: Profit Bulan Ini (Span 2) */}
        <div className="col-span-1 md:col-span-2 bg-card rounded-3xl p-6 shadow-sm border border-border/50 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">Profit Bulan Ini</p>
              <h3 className={`text-4xl font-extrabold tracking-tighter ${monthProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {formatCurrency(monthProfit)}
              </h3>
            </div>
            <div className={`p-4 rounded-2xl ${monthProfit >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
              <DollarSign size={28} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-background/50 rounded-2xl p-4 border border-border/50">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Total Omset</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(monthSummary.omset)}</p>
            </div>
            <div className="bg-background/50 rounded-2xl p-4 border border-border/50">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Total Pengeluaran</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(monthSummary.expenses)}</p>
            </div>
          </div>
        </div>

        {/* 3. Performance Hari Ini (Span 1) */}
        <div className="col-span-1 bg-card rounded-3xl p-6 shadow-sm border border-border/50 flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Hari Ini</p>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-blue-500/5 border border-blue-500/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl"><TrendingUp size={16} /></div>
                  <span className="text-sm font-medium">Omset</span>
                </div>
                <span className="font-bold text-blue-600 dark:text-blue-400">{formatCurrency(todaySummary.omset)}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 rounded-2xl bg-rose-500/5 border border-rose-500/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl"><TrendingDown size={16} /></div>
                  <span className="text-sm font-medium">Pengeluaran</span>
                </div>
                <span className="font-bold text-rose-600 dark:text-rose-400">{formatCurrency(todaySummary.expenses)}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-border/50 flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground">Profit Harian</span>
            <span className={`text-sm font-bold ${todayProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {todayProfit >= 0 ? '+' : ''}{formatCurrency(todayProfit)}
            </span>
          </div>
        </div>

        {/* 4. Pie Chart (Span 2) */}
        <div className="col-span-1 md:col-span-2 lg:col-span-2 bg-card/40 backdrop-blur-xl rounded-3xl p-6 shadow-sm border border-primary/10 relative overflow-hidden flex flex-col">
          <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
          
          <h3 className="text-lg font-semibold mb-6">Distribusi Pengeluaran</h3>
          
          <div className="flex-1 flex flex-col md:flex-row items-center gap-6 relative z-10 min-h-[250px]">
            <div className="w-full md:w-1/2 h-[250px]">
              {expenseCategories.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Belum ada pengeluaran</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <filter id="glowPie" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>
                    <Pie
                      data={expenseCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={6}
                      dataKey="value"
                      stroke="none"
                      filter="url(#glowPie)"
                    >
                      {expenseCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            
            <div className="w-full md:w-1/2 space-y-3">
              {expenseCategories.slice(0, 4).map((cat, idx) => (
                <div key={idx} className="bg-background/80 p-3 rounded-2xl border border-border/50 flex justify-between items-center transition-transform hover:scale-[1.02]">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-sm font-medium truncate max-w-[100px]">{cat.name}</span>
                  </div>
                  <p className="font-bold text-foreground text-sm">{formatCurrency(cat.value)}</p>
                </div>
              ))}
              {expenseCategories.length === 0 && (
                <div className="text-center p-4 bg-muted/50 rounded-2xl border border-border border-dashed">
                  <p className="text-xs text-muted-foreground">Catat pengeluaran Anda untuk melihat analisis grafiknya di sini.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. AI Insight & Active Goals (Span 1, vertically stacked) */}
        <div className="col-span-1 lg:col-span-1 flex flex-col gap-6">
          
          {/* Active Goals mini card */}
          <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-3xl p-5 border border-amber-500/20 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-amber-600/80 uppercase tracking-wider mb-1">Target Aktif</p>
              <p className="text-2xl font-black text-amber-600">{activeGoals} <span className="text-sm font-medium">Goals</span></p>
            </div>
            <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-600">
              <Target size={24} />
            </div>
          </div>

          {/* AI Insight Bento */}
          <AIInsight 
            summary={{ omset: monthSummary.omset, totalExpenses: monthSummary.expenses, profit: monthProfit }} 
            className="flex-1"
          />

        </div>
      </div>
    </div>
  );
}
