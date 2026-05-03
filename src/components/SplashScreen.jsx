import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';

export default function SplashScreen({ onComplete }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500); // Wait for fade out animation
    }, 2500);
    
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-primary text-primary-foreground transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex flex-col items-center animate-pulse">
        <div className="p-4 bg-white/20 rounded-full mb-4 backdrop-blur-sm">
          <Activity size={48} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Yuanda Raya</h1>
        <p className="text-primary-foreground/80 font-medium">AI Finance Dashboard</p>
      </div>
    </div>
  );
}
