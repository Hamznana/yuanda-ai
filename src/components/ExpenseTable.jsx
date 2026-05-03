import useStore from '../store/useStore';
import { formatCurrency } from '../utils/analytics';
import { Plus, Trash2, ShoppingBag } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function ExpenseTable({ selectedDate, onOpenModal }) {
  const records = useStore(state => state.records);
  const deleteExpense = useStore(state => state.deleteExpense);

  const currentRecord = records.find(r => r.date === selectedDate);
  const expenses = currentRecord?.expenses || [];

  const handleDelete = (expenseId) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Hapus pengeluaran ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1.5 bg-muted rounded-lg text-xs font-medium transition-colors hover:bg-muted/80">Batal</button>
          <button onClick={() => {
            toast.dismiss(t.id);
            deleteExpense(selectedDate, expenseId);
            toast.success('Pengeluaran dihapus');
          }} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors hover:bg-rose-600">Hapus</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const formattedDate = format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: id });

  return (
    <div className="bg-card rounded-2xl shadow-sm border overflow-hidden flex flex-col h-full max-h-[600px]">
      <div className="p-5 border-b border-border flex justify-between items-center bg-muted/30">
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <ShoppingBag size={18} className="text-primary" />
            Pengeluaran
          </h2>
          <p className="text-xs text-muted-foreground mt-1">{formattedDate}</p>
        </div>
        <button 
          onClick={onOpenModal}
          className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-1 text-sm font-medium"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Tambah</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-3">
              <ShoppingBag size={20} className="opacity-50" />
            </div>
            <p className="text-sm">Belum ada pengeluaran hari ini</p>
          </div>
        ) : (
          <ul className="space-y-2 p-2">
            {expenses.map((expense) => (
              <li key={expense.id} className="flex justify-between items-center p-3 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border group">
                <div>
                  <p className="font-medium text-foreground text-sm">{expense.name}</p>
                  <p className="text-xs font-semibold text-rose-500">{formatCurrency(expense.price)}</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleDelete(expense.id)}
                    className="p-1.5 text-muted-foreground hover:text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-md transition-colors"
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
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground font-medium">Total:</span>
            <span className="font-bold text-foreground">
              {formatCurrency(expenses.reduce((sum, e) => sum + Number(e.price), 0))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
