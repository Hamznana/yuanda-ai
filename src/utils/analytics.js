import { parseISO, format, startOfWeek } from 'date-fns';

export const calculateTotalExpenses = (expenses) => {
  if (!expenses || expenses.length === 0) return 0;
  return expenses.reduce((sum, exp) => sum + Number(exp.price), 0);
};

export const calculateProfit = (omset, expenses) => {
  return Number(omset || 0) - calculateTotalExpenses(expenses);
};

export const getSummaryForDate = (records, dateStr) => {
  const record = records.find(r => r.date === dateStr) || { omset: 0, expenses: [] };
  const omset = Number(record.omset);
  const totalExpenses = calculateTotalExpenses(record.expenses);
  const profit = omset - totalExpenses;
  
  return { omset, totalExpenses, profit };
};

export const groupByDay = (records) => {
  // Sort records by date ascending
  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date));
  return sorted.map(record => {
    const expenses = calculateTotalExpenses(record.expenses);
    const omset = Number(record.omset) || 0;
    return {
      name: format(parseISO(record.date), 'dd MMM'),
      date: record.date,
      Omset: omset,
      Pengeluaran: expenses,
      Profit: omset - expenses
    };
  });
};

export const groupByWeek = (records) => {
  const weeks = {};
  
  records.forEach(record => {
    const dateObj = parseISO(record.date);
    const weekStart = startOfWeek(dateObj, { weekStartsOn: 1 }); // Monday start
    const weekKey = format(weekStart, 'yyyy-MM-dd');
    
    if (!weeks[weekKey]) {
      weeks[weekKey] = { Omset: 0, Pengeluaran: 0 };
    }
    
    weeks[weekKey].Omset += Number(record.omset) || 0;
    weeks[weekKey].Pengeluaran += calculateTotalExpenses(record.expenses);
  });
  
  return Object.keys(weeks).sort().map(key => {
    const w = weeks[key];
    return {
      name: `Week of ${format(parseISO(key), 'dd MMM')}`,
      Omset: w.Omset,
      Pengeluaran: w.Pengeluaran,
      Profit: w.Omset - w.Pengeluaran
    };
  });
};

export const groupByMonth = (records) => {
  const months = {};
  
  records.forEach(record => {
    const dateObj = parseISO(record.date);
    const monthKey = format(dateObj, 'yyyy-MM');
    
    if (!months[monthKey]) {
      months[monthKey] = { Omset: 0, Pengeluaran: 0 };
    }
    
    months[monthKey].Omset += Number(record.omset) || 0;
    months[monthKey].Pengeluaran += calculateTotalExpenses(record.expenses);
  });
  
  return Object.keys(months).sort().map(key => {
    const m = months[key];
    return {
      name: format(parseISO(`${key}-01`), 'MMM yyyy'),
      Omset: m.Omset,
      Pengeluaran: m.Pengeluaran,
      Profit: m.Omset - m.Pengeluaran
    };
  });
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};
