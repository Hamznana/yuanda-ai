import { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PieChart, Target, History, LogOut, Sun, Moon, PenTool, MessageSquareText, Info } from 'lucide-react';
import useStore from '../store/useStore';

export default function Layout() {
  const { user, profile, theme, toggleTheme, signOut } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Catat Uang', path: '/entry', icon: <PenTool size={20} /> },
    { name: 'Analitik', path: '/analytics', icon: <PieChart size={20} /> },
    { name: 'Target', path: '/goals', icon: <Target size={20} /> },
    { name: 'AI Chat', path: '/chat', icon: <MessageSquareText size={20} /> },
    { name: 'Riwayat', path: '/history', icon: <History size={20} /> },
    { name: 'Tentang', path: '/about', icon: <Info size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row pb-16 md:pb-0 animate-fade-in">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card fixed inset-y-0 z-10 shadow-sm">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">Yuanda Raya</h1>
          <p className="text-sm text-muted-foreground mt-1">Halo, {profile?.full_name || 'User'}!</p>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  isActive ? 'bg-primary text-primary-foreground shadow-md scale-[1.02]' : 'text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1'
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-border flex justify-between items-center bg-muted/20">
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors hover:rotate-12 transform">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleSignOut} className="flex items-center gap-2 px-4 py-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors font-medium hover:scale-105 transform">
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex justify-between items-center p-4 border-b border-border bg-card sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <img src="/yuanda_3d_mascot.png" alt="Yuanda Logo" className="w-8 h-8 object-contain animate-bounce-soft" />
          <h1 className="text-xl font-bold text-primary">Yuanda Raya</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleSignOut} className="p-2 text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 w-full max-w-5xl mx-auto overflow-hidden">
        <Outlet />
      </main>


      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-card/80 backdrop-blur-md border-t border-border z-20 pb-safe overflow-x-auto no-scrollbar shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center h-16 min-w-full px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-20 flex-shrink-0 h-full space-y-1 transition-all ${
                  isActive ? 'text-primary font-bold -translate-y-1' : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              {item.icon}
              <span className="text-[10px] whitespace-nowrap">{item.name}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
