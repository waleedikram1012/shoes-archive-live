import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Bot, Sun, Moon } from 'lucide-react';
import { getSharedChat } from '../supabaseClient';
import type { MessageState } from '../App';

export default function SharedChatView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<MessageState[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const fetchChat = async () => {
      if (!id) return;
      const data = await getSharedChat(id);
      setMessages(data);
      setLoading(false);
    };
    fetchChat();
  }, [id]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const headerBorder = isDarkMode ? 'border-border' : 'border-gray-200';
  const textMuted = isDarkMode ? 'text-text-muted' : 'text-gray-500';
  const textMain = isDarkMode ? 'text-white' : 'text-gray-900';
  const bgMain = isDarkMode ? 'bg-background' : 'bg-gray-50';

  if (loading) {
    return (
      <div className={`w-full h-screen flex items-center justify-center ${bgMain} ${textMain}`}>
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-primary/60 animate-bounce"></div>
          <div className="w-3 h-3 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-3 h-3 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    );
  }

  if (!messages) {
    return (
      <div className={`w-full h-screen flex flex-col items-center justify-center ${bgMain} ${textMain}`}>
        <h1 className="text-2xl font-bold mb-4">Chat Not Found</h1>
        <p className={`${textMuted} mb-8`}>The link you followed may be broken, or the chat has been removed.</p>
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors shadow-lg"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col w-full min-h-screen font-sans transition-colors ${bgMain} ${textMain}`}>
      <div className={`h-16 border-b ${headerBorder} flex items-center justify-between px-6 sticky top-0 z-10 ${isDarkMode ? 'bg-background/80' : 'bg-white/80'} backdrop-blur-md`}>
        <div className="flex items-center gap-2" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
          <div className="bg-primary/20 p-2 rounded-lg text-primary shadow-[0_0_15px_rgba(107,70,193,0.3)]">
            <Bot size={20} />
          </div>
          <span className={`text-lg font-semibold tracking-wide ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Zenith AI <span className="text-primary text-xs ml-1 uppercase tracking-wider font-bold">Shared View</span></span>
        </div>
        <div className={`flex rounded-full p-1 border ${isDarkMode ? 'bg-surface border-border' : 'bg-gray-100 border-gray-200'}`}>
          <button onClick={!isDarkMode ? undefined : toggleTheme} className={`px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${!isDarkMode ? 'bg-white shadow-sm text-gray-900' : 'text-text-muted hover:text-white'}`}>Light <Sun size={14} /></button>
          <button onClick={isDarkMode ? undefined : toggleTheme} className={`px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${isDarkMode ? 'bg-primary/20 text-primary border border-primary/30 shadow-[0_0_10px_rgba(107,70,193,0.2)]' : 'text-gray-500 hover:text-gray-900'}`}><Moon size={14} /> Dark</button>
        </div>
      </div>
      <div className="flex-1 w-full max-w-4xl mx-auto px-8 py-10 space-y-8">
        {messages.map((msg, index) => (
          msg.role === 'user' ? (
            <div key={index} className="flex justify-end mb-6">
              <div className="max-w-[75%]">
                <div className={`text-white p-4 rounded-2xl rounded-tr-sm border shadow-md ${isDarkMode ? 'bg-[#2A2A4A] border-primary/20' : 'bg-primary border-primary/10'}`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
                <div className={`flex items-center justify-end gap-1.5 mt-2 text-xs ${isDarkMode ? 'text-text-muted' : 'text-gray-500'}`}><span>{msg.time}</span></div>
              </div>
            </div>
          ) : (
            <div key={index} className="flex gap-4 mb-6">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-primary flex-shrink-0 ${isDarkMode ? 'bg-primary/20 border border-primary/30 shadow-[0_0_15px_rgba(107,70,193,0.2)]' : 'bg-primary/10 border border-primary/20'}`}>
                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7v1a2 2 0 1 1-4 0v-1a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v1a2 2 0 1 1-4 0v-1a7 7 0 0 1 7-7h1V5.73A2 2 0 1 1 12 2Z" fill="currentColor"/><path d="M9 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="currentColor"/><path d="M15 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="currentColor"/></svg>
              </div>
              <div className="max-w-[85%] overflow-hidden">
                <div className={`p-5 rounded-2xl rounded-tl-sm shadow-sm text-sm leading-relaxed whitespace-pre-wrap border ${isDarkMode ? 'bg-panel border-border text-gray-200' : 'bg-white border-gray-200 text-gray-800'}`}>{msg.content}</div>
                <div className={`flex items-center gap-1.5 mt-2 text-xs ${isDarkMode ? 'text-text-muted' : 'text-gray-500'}`}><span>{msg.time}</span></div>
              </div>
            </div>
          )
        ))}
        <div className={`flex items-center justify-center pt-8 pb-12 opacity-50`}>
          <div className={`w-full h-px ${isDarkMode ? 'bg-border' : 'bg-gray-200'} max-w-[100px]`}></div>
          <span className={`mx-4 text-xs font-medium uppercase tracking-widest ${isDarkMode ? 'text-text-muted' : 'text-gray-400'}`}>End of conversation</span>
          <div className={`w-full h-px ${isDarkMode ? 'bg-border' : 'bg-gray-200'} max-w-[100px]`}></div>
        </div>
      </div>
    </div>
  );
}
