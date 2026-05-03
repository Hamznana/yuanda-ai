import { useState, useEffect } from 'react';
import { format } from 'date-fns';

import { Save, Loader2, Plus, Trash2, PenTool } from 'lucide-react';
import useStore from '../store/useStore';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../utils/analytics';
import ModalAddItem from '../components/ModalAddItem';
import toast from 'react-hot-toast';

export default function DataEntry() {
  const { user } = useStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [omset, setOmset] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDataForDate = async (dateStr) => {
    setLoading(true);
    try {
      // Fetch Omset
      const { data: omsetData } = await supabase
        .from('daily_records')
        .select('omset')
        .eq('user_id', user.id)
        .eq('date', dateStr)
        .single();
      
      setOmset(omsetData ? omsetData.omset : '');

      // Fetch Expenses
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .eq('record_date', dateStr)
        .order('created_at', { ascending: false });

      setExpenses(expensesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDataForDate(selectedDate);
    }
  }, [user, selectedDate]);



  const handleSaveOmset = async () => {
    if (!omset && omset !== 0) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('daily_records')
        .upsert(
          { user_id: user.id, date: selectedDate, omset: Number(omset) },
          { onConflict: 'user_id,date' }
        );
      
      if (error) throw error;
      toast.success('Omset berhasil disimpan!');
    } catch (error) {
      console.error(error);
      toast.error('Gagal menyimpan omset.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExpense = (id) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Hapus pengeluaran ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1.5 bg-muted rounded-lg text-xs font-medium transition-colors hover:bg-muted/80">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await supabase.from('expenses').delete().eq('id', id);
              setExpenses(prev => prev.filter(e => e.id !== id));
              toast.success('Pengeluaran dihapus');
            } catch (error) {
              console.error(error);
            }
          }} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors hover:bg-rose-600">Hapus</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.price), 0);

  return (
    <div className="space-y-6">
      <header className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><PenTool className="text-primary" /> Catat Keuangan</h2>
          <p className="text-muted-foreground">Pilih tanggal untuk mencatat omset dan pengeluaran</p>
        </div>
        <div className="w-full md:w-auto">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full md:w-48 px-4 py-2 bg-card border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground shadow-sm"
          />
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>
      ) : (
        <>
          {/* Omset Input */}
          <section className="bg-card p-6 rounded-2xl shadow-sm border flex flex-col sm:flex-row items-end gap-4">
            <div className="w-full sm:flex-1">
              <label className="block text-sm font-medium mb-2">Total Omset Harian (Rp)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">Rp</span>
                <input 
                  type="number" 
                  value={omset}
                  onChange={e => setOmset(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-background border rounded-xl focus:ring-2 focus:ring-primary/50 outline-none text-lg"
                  placeholder="0"
                />
              </div>
            </div>
            <button 
              onClick={handleSaveOmset}
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              Simpan
            </button>
          </section>

          {/* Expenses List */}
          <section className="bg-card rounded-2xl shadow-sm border overflow-hidden">
            <div className="p-5 border-b border-border flex justify-between items-center bg-muted/30">
              <h3 className="font-semibold text-lg">Daftar Pengeluaran</h3>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1 bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Plus size={16} /> Tambah
              </button>
            </div>
            
            <div className="p-2">
              {expenses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  Belum ada pengeluaran di tanggal ini.
                </div>
              ) : (
                <ul className="space-y-1 p-2">
                  {expenses.map(e => (
                    <li key={e.id} className="flex justify-between items-center p-3 hover:bg-muted/50 rounded-xl group transition-colors">
                      <div>
                        <p className="font-medium text-sm">{e.name}</p>
                        <p className="text-xs text-muted-foreground">{e.category}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-rose-500 text-sm">{formatCurrency(e.price)}</span>
                        <button 
                          onClick={() => handleDeleteExpense(e.id)}
                          className="text-muted-foreground hover:text-rose-500 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {expenses.length > 0 && (
              <div className="p-4 border-t border-border bg-muted/30 flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">Total Pengeluaran:</span>
                <span className="font-bold text-rose-500">{formatCurrency(totalExpenses)}</span>
              </div>
            )}
          </section>
        </>
      )}

      <ModalAddItem 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          fetchDataForDate(selectedDate);
        }} 
        selectedDate={selectedDate}
      />
    </div>
  );
}
