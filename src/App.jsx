import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import useStore from './store/useStore';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DataEntry from './pages/DataEntry';
import Analytics from './pages/Analytics';
import SmartGoals from './pages/SmartGoals';
import History from './pages/History';
import Chat from './pages/Chat';
import About from './pages/About';
import NotFound from './pages/NotFound';
import { Activity } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

function App() {
  const { initializeAuth, isLoadingAuth, theme } = useStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <Activity size={32} className="animate-pulse text-primary" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="entry" element={<DataEntry />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="goals" element={<SmartGoals />} />
          <Route path="chat" element={<Chat />} />
          <Route path="history" element={<History />} />
          <Route path="about" element={<About />} />
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'var(--card)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: 'white',
            },
          },
          error: {
            iconTheme: {
              primary: '#f43f5e',
              secondary: 'white',
            },
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;
