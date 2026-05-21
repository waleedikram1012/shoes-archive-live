import { useState, useEffect } from 'react';
import { Bot, Plus, Settings, LogOut, X, User, Trash2, Moon } from 'lucide-react';
import { supabase } from '../supabaseClient';

interface Ticket {
  id: string;
  title: string;
  preview: string;
  time: string;
}

interface SidebarProps {
  onNewChat: () => void;
  isDarkMode: boolean;
  userEmail: string;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
}

export default function Sidebar({ onNewChat, isDarkMode, userEmail, activeChatId, setActiveChatId }: SidebarProps) {
  const [recent, setRecent] = useState<Ticket[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fetchChats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRecent(data);
    }
  };

  useEffect(() => {
    fetchChats();
    const ch = supabase.channel('sidebar-sync').on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => fetchChats()).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const handleDeleteChat = async (e: React.MouseEvent, ticketId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const { error } = await supabase.from('tickets').delete().eq('id', ticketId);
    if (error) {
      console.error("❌ SUPABASE DATABASE DELETE FAILED:", error.message);
      return;
    }

    setRecent((prev) => prev.filter(chat => chat.id !== ticketId));

    const activeId = localStorage.getItem("current_active_chat_id");
    if (activeId === ticketId) {
      localStorage.removeItem("current_active_chat_id");
      if (onNewChat) onNewChat();
    }
  };

  const handleClearHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from('tickets').delete().eq('user_id', user.id);
      if (!error) {
        setRecent([]);
        localStorage.removeItem("current_active_chat_id");
        onNewChat();
        setIsSettingsOpen(false);
      }
    }
  };

  const renderItem = (t: Ticket) => (
    <div key={t.id} onClick={() => { 
      localStorage.setItem("current_active_chat_id", t.id); 
      setActiveChatId(t.id); 
    }} className={"w-full text-left p-3 rounded-lg transition-all group border relative cursor-pointer mb-1 " + (t.id === activeChatId ? 'bg-surface border-primary' : 'border-transparent hover:bg-surface/50')}>
      <div className="flex justify-between items-start pr-8">
        <span className={"text-sm font-medium truncate " + (t.id === activeChatId ? 'text-white' : 'text-gray-300')}>{t.title}</span>
        <button onClick={(e) => handleDeleteChat(e, t.id)} className="absolute right-2 top-3 opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all duration-200 active:scale-90"><Trash2 size={14} /></button>
      </div>
      <div className="flex justify-between mt-1"><p className="text-xs text-text-muted truncate pr-2">{t.preview}</p><span className="text-[10px] text-text-muted">{t.time}</span></div>
    </div>
  );

  return (
    <div className="w-80 h-screen border-r border-border flex flex-col bg-panel">
      <div className="p-4 flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-2 mb-6 px-2"><Bot size={24} className="text-primary" /><span className="text-xl font-bold text-white">Zenith AI</span></div>
        <button onClick={() => { onNewChat(); localStorage.removeItem("current_active_chat_id"); }} className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-lg flex items-center justify-center gap-2 mb-6 shadow-lg active:scale-95 transition-all"><Plus size={18} /> New Chat</button>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <p className="text-xs font-bold text-text-muted uppercase px-2 mb-3 tracking-widest">Recent History</p>
          {recent.map(renderItem)}
        </div>
      </div>
      <div className="p-4 border-t border-border">
        <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-lg hover:bg-surface/50 text-text-muted transition-colors flex items-center gap-2 w-full active:bg-primary/10"><Settings size={20} /><span className="text-sm font-medium">Settings</span></button>
      </div>
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-center items-center p-4">
          <div className="bg-panel border border-border w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
              <h2 className="text-lg font-bold text-white">Application Settings</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="text-text-muted hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-border">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary"><User size={18} /></div>
                  <div className="min-w-0"><p className="text-[10px] text-text-muted uppercase font-bold tracking-tighter">Current User</p><p className="text-xs text-white truncate">{userEmail}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-border">
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400"><Moon size={18} /></div>
                  <div><p className="text-[10px] text-text-muted uppercase font-bold tracking-tighter">Theme Preference</p><p className="text-xs text-white">System Dark Active</p></div>
                </div>
              </div>
              <div className="pt-2 space-y-2">
                <button onClick={handleClearHistory} className="w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs font-bold border border-border hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-all"><Trash2 size={16} /> Clear All History</button>
                <button onClick={() => supabase.auth.signOut()} className="w-full py-2.5 bg-red-500/10 text-red-500 rounded-lg flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all text-xs font-bold"><LogOut size={16} /> Logout Session</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
