import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { Timer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { geminiService } from '../geminiService';
import { MatchGameProps, QuizOption, QuestionItem, QuestionCountMode } from './match/types';
import {
  playMatchSound,
  playWrongSound,
  playClickSound,
  playVictorySound,
  speakChineseWord,
} from '../utils/matchSoundEffects';
import { useMatchGameSession } from '../hooks/useMatchGameSession';
import { MatchSetupView } from './match/MatchSetupView';
import { MatchQuestionCard } from './match/MatchQuestionCard';
import { MatchVictoryView } from './match/MatchVictoryView';

export const MatchGame: React.FC<MatchGameProps> = ({
  words,
  onBack,
  addXP,
  userId,
  mode = 'hanzi-english',
}) => {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'completed'>('setup');
  const [questionCountMode, setQuestionCountMode] = useState<QuestionCountMode>('unmastered');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isProcessingOption, setIsProcessingOption] = useState(false);
  const [optionStatus, setOptionStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const optionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);
  const [attempts, setAttempts] = useState(0);
  const [correctMatches, setCorrectMatches] = useState(0);

  const {
    savedSession,
    isLoadingSession,
    saveSessionState,
    clearSavedSession,
    updatePersonalBest,
    buildQuestions,
  } = useMatchGameSession(userId, mode);

  const stopElapsedTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearOptionTimeout = useCallback(() => {
    if (optionTimeoutRef.current) {
      clearTimeout(optionTimeoutRef.current);
      optionTimeoutRef.current = null;
    }
  }, []);

  const startElapsedTimer = useCallback(() => {
    stopElapsedTimer();
    startTimeRef.current = Date.now();
    setGameState('playing');
    playClickSound();
    timerRef.current = setInterval(() => {
      setElapsedTime(parseFloat(((Date.now() - startTimeRef.current) / 1000).toFixed(1)));
    }, 100);
  }, [stopElapsedTimer]);

  const resetRoundUIState = useCallback(() => {
    setSelectedOptionId(null);
    setOptionStatus('idle');
    setIsProcessingOption(false);
  }, []);

  useEffect(() => {
    return () => {
      stopElapsedTimer();
      clearOptionTimeout();
      geminiService.cancelSpeech();
    };
  }, [stopElapsedTimer, clearOptionTimeout]);

  useEffect(() => {
    if (gameState !== 'playing' || !questions[currentIndex]) return;

    const currentWord = questions[currentIndex].word;
    const nextWord = questions[currentIndex + 1]?.word;

    if (nextWord?.hanzi) {
      geminiService.preloadAudio(nextWord.hanzi).catch(() => {});
    }

    setIsPlayingAudio(true);

    const audioTimer = setTimeout(() => {
      speakChineseWord(currentWord.hanzi || currentWord.pinyin, () => {
        setIsPlayingAudio(false);
      });
    }, 250);

    return () => {
      clearTimeout(audioTimer);
      setIsPlayingAudio(false);
    };
  }, [currentIndex, gameState, questions]);

  const startNewGame = (chosenMode?: QuestionCountMode) => {
    if (words.length < 2) {
      toast.error('Add at least 2 vocabulary words to play Match Practice!');
      return;
    }

    const activeMode = chosenMode || questionCountMode;
    if (chosenMode) {
      setQuestionCountMode(chosenMode);
    }

    const generatedQuestions = buildQuestions(words, activeMode);
    if (generatedQuestions.length === 0) {
      toast.error('No vocabulary words available for this selection!');
      return;
    }

    clearOptionTimeout();
    clearSavedSession();
    setQuestions(generatedQuestions);
    setCurrentIndex(0);
    setAttempts(0);
    setCorrectMatches(0);
    resetRoundUIState();
    setElapsedTime(0);

    startElapsedTimer();
    saveSessionState(generatedQuestions, 0, 0, 0);
  };

  const resumeSavedGame = () => {
    if (!savedSession) return;

    clearOptionTimeout();
    setQuestions(savedSession.questions);
    setCurrentIndex(savedSession.currentIndex || 0);
    setAttempts(savedSession.attempts || 0);
    setCorrectMatches(savedSession.correctMatches || 0);
    resetRoundUIState();
    startElapsedTimer();
  };

  const handleReplayAudio = () => {
    if (!questions[currentIndex]) return;
    playClickSound();
    setIsPlayingAudio(true);
    const word = questions[currentIndex].word;
    speakChineseWord(word.hanzi || word.pinyin, () => {
      setIsPlayingAudio(false);
    });
  };

  const handleGameCompletion = () => {
    stopElapsedTimer();
    setGameState('completed');
    playVictorySound();
    clearSavedSession();

    const isNewBest = updatePersonalBest(elapsedTime);

    setTimeout(() => {
      addXP(20, 'Practice Match Cleared! ⚡');
      if (isNewBest) {
        toast.success('🏆 New Personal Best Record!', { duration: 4000 });
      }
    }, 400);
  };

  const handleOptionClick = (option: QuizOption) => {
    if (isProcessingOption || gameState !== 'playing') return;

    setSelectedOptionId(option.id);
    setIsProcessingOption(true);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (option.isCorrect) {
      playMatchSound();
      setOptionStatus('correct');
      const newCorrectMatches = correctMatches + 1;
      setCorrectMatches(newCorrectMatches);

      clearOptionTimeout();
      optionTimeoutRef.current = setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
          const nextIndex = currentIndex + 1;
          setCurrentIndex(nextIndex);
          resetRoundUIState();
          saveSessionState(questions, nextIndex, nextAttempts, newCorrectMatches);
        } else {
          handleGameCompletion();
        }
      }, 450);
    } else {
      playWrongSound();
      setOptionStatus('wrong');

      clearOptionTimeout();
      optionTimeoutRef.current = setTimeout(() => {
        resetRoundUIState();
      }, 650);
    }
  };

  const totalQuestionsCount = questions.length;
  const progressPercentage =
    totalQuestionsCount > 0
      ? Math.min(
          100,
          Math.round(((currentIndex + (optionStatus === 'correct' ? 1 : 0)) / totalQuestionsCount) * 100)
        )
      : 0;

  const currentQuestion = questions[currentIndex];
  const unmasteredCount = words.filter((w) => !w.mastered).length;

  return (
    <div className="w-full max-w-3xl mx-auto p-2 sm:p-4 flex flex-col h-full">
      <div className="flex items-center justify-between shrink-0 mb-3 sm:mb-4">
        {gameState === 'playing' ? (
          <div className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 px-3.5 py-1.5 rounded-full border border-indigo-100 dark:border-indigo-800/40">
            <Timer size={16} className="text-indigo-500 animate-pulse" />
            <span className="font-mono font-bold text-sm sm:text-base text-indigo-700 dark:text-indigo-300">
              {elapsedTime.toFixed(1)}s
            </span>
          </div>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => {
            stopElapsedTimer();
            clearOptionTimeout();
            onBack();
          }}
          aria-label="Quit Game"
          title="Close"
          className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 shadow-md flex items-center justify-center transition-all active:scale-95 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'setup' && (
          <MatchSetupView
            isLoadingSession={isLoadingSession}
            savedSession={savedSession}
            resumeSavedGame={resumeSavedGame}
            unmasteredCount={unmasteredCount}
            totalWordsCount={words.length}
            startNewGame={startNewGame}
            mode={mode}
          />
        )}

        {gameState === 'playing' && currentQuestion && (
          <MatchQuestionCard
            currentQuestion={currentQuestion}
            progressPercentage={progressPercentage}
            optionStatus={optionStatus}
            isPlayingAudio={isPlayingAudio}
            handleReplayAudio={handleReplayAudio}
            selectedOptionId={selectedOptionId}
            isProcessingOption={isProcessingOption}
            handleOptionClick={handleOptionClick}
          />
        )}

        {gameState === 'completed' && (
          <MatchVictoryView
            elapsedTime={elapsedTime}
            totalWordsAnswered={questions.length}
            startNewGame={startNewGame}
            onBack={onBack}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
