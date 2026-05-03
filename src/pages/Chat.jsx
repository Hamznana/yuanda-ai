import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import useStore from '../store/useStore';
import { sendChatMessage } from '../utils/ai';
import { Send, Plus, MessageSquare, Trash2, Loader2, Bot, User } from 'lucide-react';
import { startOfMonth, format } from 'date-fns';

export default function Chat() {
  const { user } = useStore();
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState({ omset: 0, expenses: 0, profit: 0 });
  
  const messagesEndRef = useRef(null);

  const fetchUserContext = async () => {
    const firstDay = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    const [omsetRes, expRes] = await Promise.all([
      supabase.from('daily_records').select('omset').eq('user_id', user.id).gte('date', firstDay),
      supabase.from('expenses').select('price').eq('user_id', user.id).gte('record_date', firstDay)
    ]);
    
    const omset = (omsetRes.data || []).reduce((sum, item) => sum + item.omset, 0);
    const expenses = (expRes.data || []).reduce((sum, item) => sum + Number(item.price), 0);
    setUserContext({ omset, expenses, profit: omset - expenses });
  };

  const fetchSessions = async () => {
    const { data } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    setSessions(data || []);
    if (data && data.length > 0 && !currentSessionId) {
      setCurrentSessionId(data[0].id);
    }
  };

  const fetchMessages = async (sessionId) => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    
    setMessages(data || []);
  };

  useEffect(() => {
    if (user) {
      fetchSessions();
      fetchUserContext();
    }
  }, [user]);

  useEffect(() => {
    if (currentSessionId) {
      fetchMessages(currentSessionId);
    } else {
      setTimeout(() => setMessages([]), 0);
    }
  }, [currentSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);



  const handleNewChat = async () => {
    const title = prompt("Nama sesi chat:", "Konsultasi Baru");
    if (!title) return;
    
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({ user_id: user.id, title })
      .select()
      .single();
      
    if (data && !error) {
      setSessions([data, ...sessions]);
      setCurrentSessionId(data.id);
    }
  };

  const handleDeleteSession = (e, id) => {
    e.stopPropagation();
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Hapus sesi obrolan ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1.5 bg-muted rounded-lg text-xs font-medium transition-colors hover:bg-muted/80">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            await supabase.from('chat_sessions').delete().eq('id', id);
            setSessions(prev => {
              const newSessions = prev.filter(s => s.id !== id);
              if (currentSessionId === id) {
                setCurrentSessionId(newSessions.length > 0 ? newSessions[0].id : null);
              }
              return newSessions;
            });
            toast.success('Sesi dihapus');
          }} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors hover:bg-rose-600">Hapus</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !currentSessionId) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Optimistic UI update
    const tempUserMsg = { id: Date.now().toString(), role: 'user', content: userMessage };
    const newMessagesContext = [...messages, tempUserMsg];
    setMessages(newMessagesContext);

    try {
      // 1. Save user message
      await supabase.from('chat_messages').insert({
        session_id: currentSessionId,
        role: 'user',
        content: userMessage
      });

      // 2. Get AI Response
      const aiResponseContent = await sendChatMessage(newMessagesContext, userContext);

      // 3. Save AI response
      const { data: aiMsgData } = await supabase.from('chat_messages').insert({
        session_id: currentSessionId,
        role: 'assistant',
        content: aiResponseContent
      }).select().single();

      // Refresh messages
      setMessages([...newMessagesContext, aiMsgData]);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)] gap-4 pb-2">
      
      {/* Sidebar - Sessions List */}
      <div className="w-full md:w-64 bg-card border rounded-2xl shadow-sm flex flex-col overflow-hidden shrink-0">
        <div className="p-4 border-b border-border">
          <button 
            onClick={handleNewChat}
            className="w-full py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors flex justify-center items-center gap-2 text-sm"
          >
            <Plus size={16} /> Chat Baru
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground p-4">Belum ada riwayat chat.</p>
          ) : (
            sessions.map(session => (
              <div 
                key={session.id}
                onClick={() => setCurrentSessionId(session.id)}
                className={`flex justify-between items-center p-3 rounded-xl cursor-pointer transition-colors group ${currentSessionId === session.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <MessageSquare size={16} className="shrink-0" />
                  <span className="text-sm font-medium truncate">{session.title}</span>
                </div>
                <button 
                  onClick={(e) => handleDeleteSession(e, session.id)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-card border rounded-2xl shadow-sm flex flex-col overflow-hidden relative">
        {/* Context Badge */}
        <div className="absolute top-0 inset-x-0 bg-primary/10 border-b border-primary/20 p-2 text-center text-xs font-medium text-primary flex justify-center items-center gap-2 z-10 backdrop-blur-md">
          <Bot size={14} /> AI Terhubung dengan Data Keuangan Bulan Ini
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 mt-8">
          {!currentSessionId ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <Bot size={48} className="mb-4 opacity-50" />
              <p>Pilih atau buat obrolan baru untuk memulai</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-center px-4">
              <div className="bg-muted p-4 rounded-full mb-4">
                <img src="/yuanda_3d_mascot.png" className="w-10 h-10 object-contain text-primary" alt="Yuanda" />
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2">Halo! Saya Yuanda, Asisten Anda.</h3>
              <p className="text-sm max-w-sm">Tanyakan apa saja tentang keuangan bisnis Anda. Saya sudah membaca data omset & pengeluaran Anda bulan ini!</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <img src="/yuanda_3d_mascot.png" className="w-5 h-5 object-contain" alt="Yuanda" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted rounded-tl-sm text-foreground'}`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="flex gap-4 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="p-4 bg-muted rounded-2xl rounded-tl-sm flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Yuanda sedang mengetik...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <div className="p-4 border-t border-border bg-card">
          <form onSubmit={sendMessage} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={!currentSessionId || loading}
              placeholder="Tanya soal keuangan, tips bisnis, dll..."
              className="w-full pl-4 pr-12 py-3 bg-background border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground disabled:opacity-50"
            />
            <button 
              type="submit"
              disabled={!input.trim() || !currentSessionId || loading}
              className="absolute right-2 p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
