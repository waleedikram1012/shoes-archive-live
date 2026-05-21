import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import SharedChatView from './components/SharedChatView';
import { supabase } from './supabaseClient';
import Auth from './components/Auth';

export type MessageState = {
  role: 'user' | 'assistant';
  content: string;
  time: string;
};

function App() {
  const [activeChatId, setActiveChatIdState] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageState[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [session, setSession] = useState<any>(null);

  const setActiveChatId = (id: string | null) => {
    setActiveChatIdState(id);
    if (id) {
      localStorage.setItem('current_active_chat_id', id);
    } else {
      localStorage.removeItem('current_active_chat_id');
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    const savedId = localStorage.getItem('current_active_chat_id');
    if (savedId) {
      setActiveChatIdState(savedId);
    }

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const isShareRoute = window.location.pathname.startsWith('/share/');
  if (isShareRoute) return <SharedChatView />;
  if (!session) return <Auth />;

  return (
    <div className={"flex h-screen w-full transition-colors duration-300 " + (isDarkMode ? 'bg-background text-text' : 'bg-gray-50 text-gray-900')}>
      <Sidebar 
        onNewChat={handleNewChat} 
        isDarkMode={isDarkMode} 
        userEmail={session.user.email} 
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
      />
      <ChatWindow 
        activeChatId={activeChatId} 
        setActiveChatId={setActiveChatId}
        messages={messages} 
        setMessages={setMessages} 
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        userEmail={session.user.email}
      />
    </div>
  );
}

export default App;
