import { Info, Globe, Mail, Code } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-6 animate-slide-up">
      <header className="mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
          <Info size={28} /> Tentang Aplikasi
        </h2>
        <p className="text-muted-foreground">Informasi kreator dan versi aplikasi Yuanda Raya.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-card p-8 rounded-3xl shadow-sm border border-primary/10 flex flex-col items-center text-center relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
            <Code size={40} />
          </div>
          
          <h3 className="text-2xl font-bold text-foreground mb-2">Hamdani Hamka</h3>
          <p className="text-primary font-medium mb-4">Pembuat Aplikasi & Developer</p>
          
          <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mb-8">
            Sebuah karya dedikasi untuk menciptakan aplikasi asisten keuangan bisnis yang modern, cerdas, dan mudah digunakan oleh siapapun.
          </p>

          <div className="flex gap-4">
            <button className="p-3 bg-muted hover:bg-primary hover:text-white rounded-xl transition-colors text-muted-foreground">
              <Globe size={20} />
            </button>
            <button className="p-3 bg-muted hover:bg-primary hover:text-white rounded-xl transition-colors text-muted-foreground">
              <Mail size={20} />
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="bg-gradient-to-br from-primary to-indigo-600 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 opacity-20">
              <img src="/yuanda_3d_mascot.png" alt="Mascot" className="w-48 h-48 object-contain" />
            </div>
            <h3 className="text-xl font-bold mb-2">Yuanda Raya AI Finance</h3>
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold tracking-wider backdrop-blur-md">
                VERSI 1.0.01.0
              </span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed relative z-10">
              Versi terbaru dengan fitur Smart Goals, AI Chat Assistant (Yuanda), dan arsitektur database Supabase yang skalabel.
            </p>
          </div>

          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border">
            <h4 className="font-bold text-foreground mb-4">Teknologi yang Digunakan:</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 bg-muted rounded-lg text-xs font-semibold">React & Vite</span>
              <span className="px-3 py-1.5 bg-muted rounded-lg text-xs font-semibold">TailwindCSS</span>
              <span className="px-3 py-1.5 bg-muted rounded-lg text-xs font-semibold">Supabase (PostgreSQL)</span>
              <span className="px-3 py-1.5 bg-muted rounded-lg text-xs font-semibold">AI Models (Groq / OpenAI)</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
