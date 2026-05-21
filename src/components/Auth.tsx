import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Bot, Mail, Lock, Loader2 } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 text-white">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary/20 p-4 rounded-2xl text-primary shadow-[0_0_30px_rgba(107,70,193,0.3)] mb-4">
            <Bot size={40} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Zenith AI Portal</h1>
          <p className="text-text-muted mt-2">Sign in to access your footwear archive</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl shadow-2xl p-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-[80px] pointer-events-none"></div>
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10 text-white">
            {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm text-center">{error}</div>}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Mail size={18} className="text-gray-500" /></div>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-panel border border-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" placeholder="user@example.com" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Lock size={18} className="text-gray-500" /></div>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-panel border border-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" placeholder="••••••••" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-semibold tracking-wide shadow-[0_4px_14px_rgba(107,70,193,0.4)] transition-all flex justify-center items-center mt-4 disabled:opacity-70">{loading ? <Loader2 size={20} className="animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}</button>
          </form>
          <div className="mt-6 text-center">
            <button type="button" onClick={() => { setIsLogin(!isLogin); setError(null); }} className="text-sm text-text-muted hover:text-white transition-colors">{isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
