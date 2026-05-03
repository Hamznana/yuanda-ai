import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/analytics';
import { Target, Loader2, Save, Trash2, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { generateGoalAdvice } from '../utils/ai';
import toast from 'react-hot-toast';

export default function SmartGoals() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState([]);
  
  // Form states
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [aiAdvice, setAiAdvice] = useState({});
  const [loadingAdvice, setLoadingAdvice] = useState({});

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('saving_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('target_date', { ascending: true });
      
      setGoals(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchGoals();
    }
  }, [user]);



  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || !targetDate) return;
    
    setSaving(true);
    try {
      const { error } = await supabase.from('saving_goals').insert({
        user_id: user.id,
        name,
        target_amount: Number(targetAmount),
        target_date: targetDate
      });
      if (error) throw error;
      
      toast.success('Goal berhasil ditambahkan!');
      setName('');
      setTargetAmount('');
      setTargetDate('');
      fetchGoals();
    } catch (error) {
      console.error(error);
      toast.error('Gagal menyimpan goal.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = (goalId) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Hapus goal ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1.5 bg-muted rounded-lg text-xs font-medium transition-colors hover:bg-muted/80">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await supabase.from('saving_goals').delete().eq('id', goalId);
              setGoals(prev => prev.filter(g => g.id !== goalId));
              toast.success('Goal dihapus');
            } catch (error) {
              console.error(error);
            }
          }} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors hover:bg-rose-600">Hapus</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleUpdateSaved = async (goalId, currentSaved, increment) => {
    try {
      const { data, error } = await supabase
        .from('saving_goals')
        .update({ saved_amount: currentSaved + increment })
        .eq('id', goalId)
        .select()
        .single();
        
      if (error) throw error;
      setGoals(goals.map(g => g.id === goalId ? data : g));
    } catch (error) {
      console.error(error);
    }
  };

  const getAiAdvice = async (goal) => {
    setLoadingAdvice(prev => ({ ...prev, [goal.id]: true }));
    try {
      const advice = await generateGoalAdvice(goal.name, goal.target_amount, goal.saved_amount, goal.target_date);
      setAiAdvice(prev => ({ ...prev, [goal.id]: advice }));
    } catch (error) {
      console.error(error);
      setAiAdvice(prev => ({ ...prev, [goal.id]: "Maaf, gagal memuat saran AI saat ini." }));
    } finally {
      setLoadingAdvice(prev => ({ ...prev, [goal.id]: false }));
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;

  return (
    <div className="space-y-6">
      <header className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Target className="text-primary" /> Smart Goals
        </h2>
        <p className="text-muted-foreground">Rencanakan target keuangan besar Anda (Contoh: Sewa Ruko)</p>
      </header>

      <section className="bg-card p-6 rounded-2xl shadow-sm border space-y-6">
        <h3 className="font-semibold text-lg border-b border-border pb-3">Buat Target Baru</h3>
        
        <form onSubmit={handleSaveGoal} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Nama Target</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
              placeholder="Contoh: Sewa Ruko Tahunan"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Total Dana Dibutuhkan (Rp)</label>
            <input 
              type="number" 
              required
              value={targetAmount}
              onChange={e => setTargetAmount(e.target.value)}
              className="w-full px-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
              placeholder="9000000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Tenggat Waktu</label>
            <input 
              type="date" 
              required
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
              className="w-full px-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
            />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <button 
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              Simpan Target Baru
            </button>
          </div>
        </form>
      </section>

      <div className="grid grid-cols-1 gap-6">
        {goals.length === 0 ? (
          <div className="text-center py-12 bg-card border rounded-2xl text-muted-foreground">
            Belum ada target yang dibuat. Mulai buat target pertamamu!
          </div>
        ) : (
          goals.map(goal => {
            const percentage = Math.min((goal.saved_amount / goal.target_amount) * 100, 100).toFixed(1);
            const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
            const isOverdue = daysLeft < 0;

            return (
              <div key={goal.id} className="bg-card p-6 rounded-2xl shadow-sm border relative overflow-hidden">
                {percentage >= 100 && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white px-4 py-1 text-xs font-bold rounded-bl-lg">
                    TERCAPAI 🎉
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-primary">{goal.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <CalendarIcon size={14} /> 
                      Tenggat: {format(new Date(goal.target_date), 'dd MMM yyyy', { locale: id })} 
                      {!isOverdue && percentage < 100 && <span className="ml-2 font-medium text-amber-600 dark:text-amber-400">({daysLeft} hari lagi)</span>}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="p-2 text-muted-foreground hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-500 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-semibold text-lg">{formatCurrency(goal.saved_amount)}</span>
                    <span className="text-sm text-muted-foreground">dari {formatCurrency(goal.target_amount)}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-1000 ${percentage >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-right mt-1 text-xs font-bold text-muted-foreground">{percentage}%</p>
                </div>

                {/* Manual Saving Actions */}
                {percentage < 100 && (
                  <div className="flex flex-wrap gap-2 mb-4 border-t border-border pt-4">
                    <span className="text-xs font-medium text-muted-foreground w-full mb-1">Tambah tabungan manual:</span>
                    <button onClick={() => handleUpdateSaved(goal.id, goal.saved_amount, 10000)} className="px-3 py-1 bg-muted hover:bg-muted/80 text-xs font-medium rounded-md transition-colors">+10k</button>
                    <button onClick={() => handleUpdateSaved(goal.id, goal.saved_amount, 50000)} className="px-3 py-1 bg-muted hover:bg-muted/80 text-xs font-medium rounded-md transition-colors">+50k</button>
                    <button onClick={() => handleUpdateSaved(goal.id, goal.saved_amount, 100000)} className="px-3 py-1 bg-muted hover:bg-muted/80 text-xs font-medium rounded-md transition-colors">+100k</button>
                    <button onClick={() => handleUpdateSaved(goal.id, goal.saved_amount, 500000)} className="px-3 py-1 bg-muted hover:bg-muted/80 text-xs font-medium rounded-md transition-colors">+500k</button>
                  </div>
                )}

                {/* AI Advice Section */}
                <div className="bg-indigo-50 dark:bg-indigo-900/10 rounded-xl p-4 mt-2">
                  {!aiAdvice[goal.id] ? (
                    <button 
                      onClick={() => getAiAdvice(goal)}
                      disabled={loadingAdvice[goal.id]}
                      className="w-full py-2 bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      {loadingAdvice[goal.id] ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      Tanya AI Cara Mencapai Ini
                    </button>
                  ) : (
                    <div className="animate-in fade-in slide-in-from-top-2">
                      <div className="flex gap-2 items-start mb-2">
                        <Sparkles size={16} className="text-indigo-500 mt-1" />
                        <p className="font-semibold text-indigo-700 dark:text-indigo-400 text-sm">Saran AI:</p>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{aiAdvice[goal.id]}</p>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
