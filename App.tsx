import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './components/Login';
import { Toaster, useToasterStore, toast } from 'react-hot-toast';
import { SwipeableToast } from './components/SwipeableToast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { VocabularyProvider } from './contexts/VocabularyContext';
import { WifiOff } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { QuizPage } from './QuizPage';
import { StatsPage } from './StatsPage';

const TOAST_LIMIT = 2;

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const { toasts } = useToasterStore();

  useEffect(() => {
    const visibleToasts = toasts.filter((t) => t.visible);
    if (visibleToasts.length > TOAST_LIMIT) {
      visibleToasts
        .slice(0, visibleToasts.length - TOAST_LIMIT)
        .forEach((t) => toast.dismiss(t.id));
    }
  }, [toasts]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 selection:bg-indigo-200 dark:selection:bg-indigo-900 dark:selection:text-indigo-200 selection:text-indigo-900 overflow-x-hidden">
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        containerStyle={{
          top: 16,
          left: 16,
          right: 16,
        }}
        toastOptions={{
          duration: 1800,
          style: {
            borderRadius: '14px',
            fontSize: '14px',
            fontWeight: 600,
            padding: '10px 16px',
            boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.16), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
          },
        }}
      >
        {(t) => <SwipeableToast t={t} />}
      </Toaster>

      {isOffline && (
        <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm font-medium flex items-center justify-center gap-2">
          <WifiOff size={16} />
          You are currently offline. Some features may be unavailable.
        </div>
      )}

      {user ? (
        <VocabularyProvider>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </VocabularyProvider>
      ) : (
        <Login />
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;