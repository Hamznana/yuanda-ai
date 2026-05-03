import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/analytics';
import { Calendar, Loader2, Search } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

export default function History() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      // Fetch omset
      const { data: omsetData } = await supabase
        .from('daily_records')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      // Fetch expenses
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id);

      // Group by date
      const groupedMap = {};
      
      (omsetData || []).forEach(r => {
        groupedMap[r.date] = { date: r.date, omset: r.omset, expenses: [] };
      });
      
      (expensesData || []).forEach(e => {
        if (!groupedMap[e.record_date]) {
          groupedMap[e.record_date] = { date: e.record_date, omset: 0, expenses: [] };
        }
        groupedMap[e.record_date].expenses.push(e);
      });

      // Convert to array and sort descending by date
      const formattedData = Object.values(groupedMap).sort((a, b) => new Date(b.date) - new Date(a.date));
      setRecords(formattedData);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);



  const filteredRecords = records.filter(r => {
    const formattedDate = format(parseISO(r.date), 'dd MMMM yyyy', { locale: id }).toLowerCase();
    return formattedDate.includes(searchTerm.toLowerCase());
  });

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" size={32} /></div>;

  return (
    <div className="space-y-6">
      <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold">Riwayat Transaksi</h2>
          <p className="text-muted-foreground">Lihat catatan keuangan hari-hari sebelumnya</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Cari tanggal..."
            className="w-full pl-10 pr-4 py-2 bg-card border rounded-lg focus:ring-2 focus:ring-primary/50 outline-none"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-12 bg-card border rounded-2xl shadow-sm text-muted-foreground">
            Tidak ada catatan yang ditemukan.
          </div>
        ) : (
          filteredRecords.map((record) => {
            const totalExp = record.expenses.reduce((sum, e) => sum + Number(e.price), 0);
            const profit = record.omset - totalExp;
            
            return (
              <div key={record.date} className="bg-card rounded-2xl shadow-sm border p-5 transition-all hover:shadow-md">
                <div className="flex justify-between items-center mb-4 border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="text-primary" size={20} />
                    <h3 className="font-semibold text-lg">{format(parseISO(record.date), 'dd MMMM yyyy', { locale: id })}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${profit >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                    {profit >= 0 ? 'Untung' : 'Rugi'}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Omset</p>
                    <p className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(record.omset)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Pengeluaran</p>
                    <p className="font-semibold text-rose-600 dark:text-rose-400">{formatCurrency(totalExp)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Profit</p>
                    <p className="font-semibold text-foreground">{formatCurrency(profit)}</p>
                  </div>
                </div>

                {record.expenses.length > 0 && (
                  <div className="mt-4 bg-muted/30 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Rincian Pengeluaran ({record.expenses.length} item):</p>
                    <div className="flex flex-wrap gap-2">
                      {record.expenses.slice(0, 3).map(e => (
                        <span key={e.id} className="text-xs bg-background border px-2 py-1 rounded-md">
                          {e.name}
                        </span>
                      ))}
                      {record.expenses.length > 3 && (
                        <span className="text-xs bg-background border px-2 py-1 rounded-md">
                          +{record.expenses.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
