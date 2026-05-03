import { useState } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { groupByDay, groupByWeek, groupByMonth, formatCurrency } from '../utils/analytics';
import { BarChart3, LineChart as LineChartIcon } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/40 backdrop-blur-xl border border-primary/30 p-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.15)]">
        <p className="font-bold text-foreground mb-3 border-b border-border/50 pb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm flex justify-between gap-6 font-medium" style={{ color: entry.color }}>
            <span>{entry.name}:</span>
            <span className="text-foreground tracking-wide">{formatCurrency(entry.value)}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function ChartSection({ records = [] }) {
  const [view, setView] = useState('daily'); // daily, weekly, monthly
  const [chartType, setChartType] = useState('bar'); // bar, line

  const getChartData = () => {
    switch (view) {
      case 'weekly': return groupByWeek(records);
      case 'monthly': return groupByMonth(records);
      case 'daily': 
      default: return groupByDay(records).slice(-14); // last 14 days for better visibility
    }
  };

  const data = getChartData();
  return (
    <div className="bg-card/50 backdrop-blur-md rounded-3xl shadow-lg border border-primary/10 p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 relative z-10">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">Analisis Grafik</h2>
        
        <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
          <div className="flex gap-1 mr-2">
            <button 
              onClick={() => setChartType('bar')}
              className={`p-1.5 rounded-md transition-colors ${chartType === 'bar' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <BarChart3 size={18} />
            </button>
            <button 
              onClick={() => setChartType('line')}
              className={`p-1.5 rounded-md transition-colors ${chartType === 'line' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LineChartIcon size={18} />
            </button>
          </div>
          
          <div className="h-4 w-[1px] bg-border mr-2"></div>

          <button 
            onClick={() => setView('daily')}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${view === 'daily' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Harian
          </button>
          <button 
            onClick={() => setView('weekly')}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${view === 'weekly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Mingguan
          </button>
          <button 
            onClick={() => setView('monthly')}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${view === 'monthly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Bulanan
          </button>
        </div>
      </div>

      <div className="h-80 w-full">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            Belum ada data yang cukup untuk ditampilkan
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOmset" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4facfe" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff0844" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ffb199" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ba360" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3cba92" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border opacity-30" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.7 }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => value === 0 ? '0' : `${(value / 1000)}k`}
                  tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.7 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="Omset" fill="url(#colorOmset)" radius={[6, 6, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Pengeluaran" fill="url(#colorPengeluaran)" radius={[6, 6, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Profit" fill="url(#colorProfit)" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            ) : (
              <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="lineOmset" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#00f2fe" />
                    <stop offset="100%" stopColor="#4facfe" />
                  </linearGradient>
                  <linearGradient id="linePengeluaran" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff0844" />
                    <stop offset="100%" stopColor="#ffb199" />
                  </linearGradient>
                  <linearGradient id="lineProfit" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0ba360" />
                    <stop offset="100%" stopColor="#3cba92" />
                  </linearGradient>
                  <filter id="glowOmset" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="glowPengeluaran" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="glowProfit" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border opacity-30" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.7 }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => value === 0 ? '0' : `${(value / 1000)}k`}
                  tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.7 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.2 }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="Omset" stroke="url(#lineOmset)" strokeWidth={4} dot={{ r: 4, fill: '#00f2fe', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#fff', stroke: '#00f2fe', strokeWidth: 2 }} filter="url(#glowOmset)" />
                <Line type="monotone" dataKey="Pengeluaran" stroke="url(#linePengeluaran)" strokeWidth={4} dot={{ r: 4, fill: '#ff0844', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#fff', stroke: '#ff0844', strokeWidth: 2 }} filter="url(#glowPengeluaran)" />
                <Line type="monotone" dataKey="Profit" stroke="url(#lineProfit)" strokeWidth={4} dot={{ r: 4, fill: '#0ba360', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#fff', stroke: '#0ba360', strokeWidth: 2 }} filter="url(#glowProfit)" />
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
