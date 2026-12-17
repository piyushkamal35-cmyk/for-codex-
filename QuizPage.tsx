import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useVocabulary } from './contexts/VocabularyContext';
import { QuizModal } from './components/QuizModal';
import { MatchGame } from './components/MatchGame';
import { useNavigate } from 'react-router-dom';
import { PracticeHubView } from './features/practice-hub';
import { FlashcardDrillContainer } from './features/flashcard-drill';

export const QuizPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { allWords, initializing, toggleMastered, addXP, updateWordSRS } = useVocabulary();
  const navigate = useNavigate();

  const [activity, setActivity] = useState<'select' | 'quiz' | 'match-pinyin' | 'swipe-mastery'>('select');
  const [personalBest, setPersonalBest] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      const savedBest = localStorage.getItem(`pinyinpal_match_best_${user.uid}`);
      if (savedBest) {
        setPersonalBest(parseFloat(savedBest));
      }
    }
  }, [user, activity]);

  const handleCloseQuiz = () => {
    navigate('/');
  };

  if (authLoading || (initializing && allWords.length === 0)) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 w-40 h-10 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
          <div className="w-64 h-10 bg-slate-200 dark:bg-slate-800 rounded-lg mb-6 animate-pulse"></div>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
            <div className="relative w-full max-w-lg p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl animate-scale-in">
              <div className="absolute top-3 right-3 w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
              <div className="text-center py-8">
                <div className="w-48 h-8 bg-slate-200 dark:bg-slate-700 rounded-lg mx-auto mb-6 animate-pulse"></div>
                <div className="flex flex-col gap-4">
                  <div className="w-full h-12 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                  <div className="w-full h-12 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#080d17] text-slate-100 font-sans overflow-y-auto">
      <div className="w-full min-h-full">
        {activity === 'select' && (
          <PracticeHubView
            allWords={allWords}
            personalBest={personalBest}
            onSelectMode={(mode) => setActivity(mode)}
            onBackToDashboard={handleCloseQuiz}
          />
        )}

        {activity === 'quiz' && (
          <div className="min-h-screen p-2 sm:p-4 md:p-8 flex flex-col justify-center">
            <QuizModal
              words={allWords}
              onClose={() => setActivity('select')}
              onToggleMastered={toggleMastered}
              addXP={addXP}
              updateWordSRS={updateWordSRS}
            />
          </div>
        )}

        {activity === 'swipe-mastery' && (
          <div className="relative min-h-screen w-full bg-[#080d17] text-slate-100 pb-16 px-3 sm:px-4">
            <div className="relative z-10 max-w-xl mx-auto w-full">
              <FlashcardDrillContainer
                words={allWords}
                onBack={() => setActivity('select')}
                toggleMastered={toggleMastered}
                addXP={addXP}
              />
            </div>
          </div>
        )}

        {activity === 'match-pinyin' && (
          <div className="min-h-screen p-2 sm:p-4 md:p-8 flex flex-col justify-center">
            <MatchGame
              words={allWords}
              onBack={() => setActivity('select')}
              addXP={addXP}
              userId={user.uid}
              mode="pinyin-english"
            />
          </div>
        )}
      </div>
    </div>
  );
};
