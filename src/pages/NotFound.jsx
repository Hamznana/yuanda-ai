import { Link } from 'react-router-dom';
import { TriangleAlert, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="p-6 bg-rose-500/10 text-rose-500 rounded-full animate-pulse">
            <TriangleAlert size={64} />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-500">
            404
          </h1>
          <h2 className="text-2xl font-bold">Halaman Tidak Ditemukan</h2>
          <p className="text-muted-foreground text-sm">
            Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.
          </p>
        </div>

        <div className="pt-8">
          <Link 
            to="/" 
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all active:scale-95"
          >
            <Home size={20} />
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
