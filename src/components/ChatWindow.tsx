import { useState, useRef, useEffect } from 'react';
import { Share2, MoreVertical, Send, Bot, Check, Sun, Moon, Link as LinkIcon, ExternalLink, X, ShoppingBag } from 'lucide-react';
import { sendMessageToGemini } from '../services/api';
import { saveSharedChat, saveTicket, updateTicketMessages, supabase } from '../supabaseClient';
import type { MessageState } from '../App';

interface ChatWindowProps {
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  messages: MessageState[];
  setMessages: React.Dispatch<React.SetStateAction<MessageState[]>>;
  isDarkMode: boolean;
  toggleTheme: () => void;
  userEmail: string;
}

const WELCOME_MESSAGE: MessageState = { 
  role: 'assistant', 
  content: "Welcome to SOLE_ARCHIVE! I am Zenith AI, your premium footwear expert. Whether you're looking for limited editions, vintage collections, international brands, or the latest releases, I am here to help. What kind of footwear are you looking for today?",
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
};

export default function ChatWindow({ activeChatId, setActiveChatId, messages, setMessages, isDarkMode, toggleTheme, userEmail }: ChatWindowProps) {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showEmailBadge, setShowEmailBadge] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedId = localStorage.getItem("current_active_chat_id");
    if (savedId && !activeChatId) {
      setActiveChatId(savedId);
    }
  }, []);

  useEffect(() => {
    if (!activeChatId && messages.length === 0) {
      setMessages([WELCOME_MESSAGE]);
    }
  }, [activeChatId, messages.length, setMessages]);

  useEffect(() => {
    if (!activeChatId) return;
    const loadSession = async () => {
      const { data, error } = await supabase.from('tickets').select('messages').eq('id', activeChatId).single();
      if (!error && data) {
        let msgs = data.messages;
        if (typeof msgs === 'string') {
          try { msgs = JSON.parse(msgs); } catch { msgs = []; }
        }
        setMessages(Array.isArray(msgs) ? msgs : []);
        localStorage.setItem("current_active_chat_id", activeChatId);
      }
    };
    loadSession();
  }, [activeChatId, setMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (forcedText?: string) => {
    const textToProcess = forcedText || inputValue.trim();
    if (!textToProcess || isLoading) return;

    const userMsg = { role: 'user' as const, content: textToProcess, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    if (!forcedText) setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(newHistory.map(m => ({ role: m.role, content: m.content })));
      const assistantMsg = { role: 'assistant' as const, content: response, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      const finalHistory = [...newHistory, assistantMsg];
      setMessages(finalHistory);
      
      if (!activeChatId) {
        const id = await saveTicket(textToProcess, response, finalHistory);
        if (id) {
          localStorage.setItem("current_active_chat_id", id);
          setActiveChatId(id);
        }
      } else {
        await updateTicketMessages(activeChatId, finalHistory);
        localStorage.setItem("current_active_chat_id", activeChatId);
      }
    } catch (err) { console.error("ENGINE ERROR:", err); }
    finally { setIsLoading(false); }
  };

  const copyPortalLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setShowToast(true); setTimeout(() => setShowToast(false), 2000);
    setIsMenuOpen(false);
  };

  return (
    <div className="flex-1 h-screen flex flex-col relative bg-transparent" onClick={() => { setIsMenuOpen(false); setShowEmailBadge(false); }}>
      {showToast && <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] bg-green-600 text-white px-6 py-2 rounded-full shadow-2xl text-sm font-bold flex items-center gap-2 animate-in slide-in-from-top-4 duration-300"><Check size={16}/> Link Copied!</div>}
      
      <div className={"h-14 py-2 border-b " + (isDarkMode ? 'border-border' : 'border-gray-200') + " flex items-center justify-end px-6 gap-3 relative"}>
        <button onClick={async (e) => {
          e.stopPropagation();
          const id = await saveSharedChat(messages);
          navigator.clipboard.writeText(window.location.origin + "/share/" + id);
          setShowToast(true); setTimeout(() => setShowToast(false), 2000);
        }} className="p-2 rounded-lg hover:bg-primary/10 text-text-muted transition-colors"><Share2 size={18} /></button>
        
        <div className="relative">
          <button onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); setShowEmailBadge(false); }} className="p-2 rounded-lg hover:bg-primary/10 text-text-muted transition-colors"><MoreVertical size={18} /></button>
          {isMenuOpen && (
            <div className={"absolute top-12 right-0 w-56 rounded-xl shadow-2xl border overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200 " + (isDarkMode ? 'bg-surface border-border' : 'bg-white border-gray-100')}>
              <button onClick={(e) => { e.stopPropagation(); toggleTheme(); }} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-primary/5 transition-colors">
                {isDarkMode ? <><Sun size={16} className="text-yellow-400" /> Switch to Light</> : <><Moon size={16} className="text-indigo-400" /> Switch to Dark</>}
              </button>
              <button onClick={(e) => { e.stopPropagation(); copyPortalLink(); }} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-primary/5 transition-colors"><LinkIcon size={16} className="text-primary" /> Share Portal Link</button>
              <button onClick={(e) => { e.stopPropagation(); setIsArchiveModalOpen(true); setIsMenuOpen(false); }} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-primary/5 transition-colors"><ExternalLink size={16} className="text-primary" /> View Brand Archive</button>
            </div>
          )}
        </div>

        <div className="relative">
          <div title={userEmail} onClick={(e) => { e.stopPropagation(); setShowEmailBadge(!showEmailBadge); setIsMenuOpen(false); }} className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shadow-lg border border-white/20 cursor-pointer hover:scale-105 transition-all">
            {userEmail.charAt(0).toUpperCase()}
          </div>
          {showEmailBadge && (
            <div className={"absolute top-12 right-0 px-4 py-2 rounded-lg shadow-xl border whitespace-nowrap z-50 animate-in fade-in slide-in-from-top-2 duration-200 " + (isDarkMode ? 'bg-panel border-border text-white' : 'bg-white border-gray-200 text-gray-900')}>
              <p className="text-[10px] text-text-muted uppercase font-bold tracking-wider mb-0.5">Signed in as</p>
              <p className="text-sm font-medium">{userEmail}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={"flex " + (msg.role === 'user' ? 'justify-end' : 'justify-start') + " gap-4"}>
            {msg.role === 'assistant' && <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0 shadow-sm"><Bot size={24} /></div>}
            <div className={"max-w-[80%] " + (msg.role === 'user' ? 'bg-primary text-white shadow-lg' : 'bg-panel border border-border text-gray-200') + " p-4 rounded-2xl shadow-sm"}>
              <MessageRenderer content={msg.content} />
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0 shadow-sm"><Bot size={24} /></div>
            <div className="bg-panel border border-border text-gray-200 p-4 rounded-2xl shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6">
        <div className="border border-border bg-surface rounded-xl p-3 shadow-2xl focus-within:ring-1 focus-within:ring-primary/40">
          <textarea value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())} placeholder="Type your message..." className="w-full bg-transparent resize-none focus:outline-none min-h-[60px] text-sm" />
          <div className="flex justify-end mt-2"><button onClick={() => handleSend()} disabled={isLoading || !inputValue.trim()} className="p-2 bg-primary text-white rounded-lg disabled:opacity-50 transition-all hover:shadow-lg active:scale-95"><Send size={18} /></button></div>
        </div>
      </div>

      {isArchiveModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-panel border border-border w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 space-y-6 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary mb-2"><ShoppingBag size={40} /></div>
              <h2 className="text-2xl font-bold text-white tracking-tight">SOLE_ARCHIVE — Coming Soon!</h2>
              <p className="text-text-muted leading-relaxed">Our premium online store is currently under construction to bring you the ultimate footwear experience. Meanwhile, please feel free to chat with Zenith AI right here to explore our exclusive sneaker archive, limited editions, and 1990s retro collections!</p>
              <button onClick={() => setIsArchiveModalOpen(false)} className="w-full py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-bold transition-all active:scale-95 shadow-xl shadow-primary/20">Got It</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MessageRenderer({ content }) {
  const clean = content.replace(/\\*/g, '');
  const lines = clean.split('\\n');
  return (
    <div className="space-y-1">
      {lines.map((l, i) => {
        if (l.startsWith('### ')) return <h3 key={i} className="font-bold text-lg text-purple-400 mt-4 mb-2">{l.replace('### ', '')}</h3>;
        if (l.trim().startsWith('- ')) return <div key={i} className="flex gap-2 py-1"><div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 flex-shrink-0" /><p className="text-[15px]">{l.trim().substring(2)}</p></div>;
        return <p key={i} className="leading-relaxed text-[15px]">{l}</p>;
      })}
    </div>
  );
}
