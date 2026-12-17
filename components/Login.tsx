import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'That email is already in use.',
  'auth/wrong-password': 'Incorrect password.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/invalid-credential': 'Invalid credentials or login expired. Please try again.',
  'auth/weak-password': 'Password should be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment.',
};

function getAuthErrorInfo(error: unknown): { message: string; isNetworkError: boolean } {
  const errObj = typeof error === 'object' && error !== null ? error : {};
  const code = 'code' in errObj && typeof errObj.code === 'string' ? errObj.code : '';
  const message =
    'message' in errObj && typeof errObj.message === 'string' ? errObj.message : '';

  if (code === 'auth/network-request-failed' || message.includes('network-request-failed')) {
    return {
      message: 'Network request failed. Check your internet connection or continue as Guest.',
      isNetworkError: true,
    };
  }

  return {
    message: AUTH_ERROR_MESSAGES[code] ?? 'Failed to authenticate.',
    isNetworkError: false,
  };
}

export const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [netError, setNetError] = useState(false);
  const { login, signup, loginAsGuest } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNetError(false);
    if (!navigator.onLine) {
      toast.error('An internet connection is required to sign in. Or continue as Guest.');
      setNetError(true);
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
        toast.success('Welcome back!');
      } else {
        await signup(email, password);
        toast.success('Account created!');
      }
    } catch (error: unknown) {
      console.error(error);
      const { message, isNetworkError } = getAuthErrorInfo(error);
      if (isNetworkError) {
        setNetError(true);
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 animate-fade-in relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-40 dark:opacity-20 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-200 dark:bg-indigo-600 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen animate-float" />
        <div
          className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-cyan-200 dark:bg-cyan-600 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-screen animate-float"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <div className="card-premium p-10 w-full max-w-md animate-scale-in z-10 relative border border-white/50 dark:border-slate-700/50 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-slate-900 dark:bg-white rounded-2xl shadow-xl border border-slate-700 dark:border-slate-200">
              <BookOpen className="text-white dark:text-slate-900 w-8 h-8" strokeWidth={1.5} />
            </div>
          </div>
          <h1 className="text-3xl font-semibold text-slate-800 dark:text-white mb-2 tracking-tight font-display">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-500 font-medium">
            {isLogin ? 'Sign in to continue to Pinypal' : 'Start your Chinese learning journey'}
          </p>
        </div>

        {netError && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl text-amber-800 dark:text-amber-300 text-xs text-center font-medium">
            Firebase network request failed. You can use <strong>Guest Mode</strong> below to continue offline.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl focus:border-slate-400 dark:focus:border-slate-500 focus:ring-0 outline-none dark:text-white transition-all font-medium text-base placeholder-slate-400"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl focus:border-slate-400 dark:focus:border-slate-500 focus:ring-0 outline-none dark:text-white transition-all font-medium text-base placeholder-slate-400"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-premium btn-primary w-full py-3.5 px-4 text-base mt-2"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          <span className="bg-white dark:bg-slate-800 px-3 text-xs text-slate-400 font-semibold uppercase tracking-wider absolute">
            or
          </span>
        </div>

        <button
          onClick={async () => {
            try {
              await loginAsGuest();
              toast.success('Welcome, Guest Learner! 🚀');
            } catch {
              toast.success('Entered in offline Guest Mode! 🚀');
            }
          }}
          className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-sm transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          Continue as Guest Mode
        </button>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};