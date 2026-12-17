import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Sparkles,
  BookOpen,
  BrainCircuit,
  MessageCircle,
  BarChart3,
} from 'lucide-react';

type NavTab = 'discover' | 'lesson' | 'quiz' | 'tutor' | 'stats' | 'home';

interface BottomNavProps {
  wordsCount: number;
  onLesson: () => void;
  onTutor: () => void;
  onDiscover: () => void;
  activeModal?: 'lesson' | 'tutor' | 'discover' | null;
  isLessonReady?: boolean;
}

const getTabClassName = (isActive: boolean, extra = ''): string =>
  `flex flex-col items-center justify-center w-full h-full py-1 transition-colors duration-150 cursor-pointer ${extra} ${
    isActive
      ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
  }`;

export const BottomNav: React.FC<BottomNavProps> = ({
  wordsCount,
  onLesson,
  onTutor,
  onDiscover,
  activeModal = null,
  isLessonReady = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveTab = (): NavTab => {
    if (activeModal === 'discover') return 'discover';
    if (activeModal === 'lesson') return 'lesson';
    if (activeModal === 'tutor') return 'tutor';
    if (location.pathname === '/quiz') return 'quiz';
    if (location.pathname === '/stats') return 'stats';
    return 'home';
  };

  const activeTab = getActiveTab();

  return (
    <nav
      id="bottom-nav"
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-lg mx-auto px-2 sm:px-4">
        <ul className="grid grid-cols-5 items-center justify-items-center h-16">
          <li className="w-full flex justify-center">
            <motion.button
              id="nav-tab-discover"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                if (location.pathname !== '/') navigate('/');
                onDiscover();
              }}
              className={getTabClassName(activeTab === 'discover')}
            >
              <Sparkles size={20} strokeWidth={activeTab === 'discover' ? 2.3 : 1.8} />
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                Discover
              </span>
            </motion.button>
          </li>

          <li className="w-full flex justify-center">
            <motion.button
              id="nav-tab-lesson"
              whileTap={{ scale: 0.92 }}
              onClick={onLesson}
              className={getTabClassName(activeTab === 'lesson')}
            >
              <div className="relative">
                <BookOpen size={20} strokeWidth={activeTab === 'lesson' ? 2.3 : 1.8} />
                {isLessonReady && (
                  <span
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 animate-pulse"
                    title="Daily Lesson Ready"
                  />
                )}
              </div>
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                Lesson
              </span>
            </motion.button>
          </li>

          <li className="w-full flex justify-center">
            <motion.button
              id="nav-tab-quiz"
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate('/quiz')}
              disabled={wordsCount === 0}
              className={getTabClassName(
                activeTab === 'quiz',
                'disabled:opacity-40 disabled:cursor-not-allowed'
              )}
              aria-label="Practice Quiz"
            >
              <BrainCircuit size={20} strokeWidth={activeTab === 'quiz' ? 2.3 : 1.8} />
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                Quiz
              </span>
            </motion.button>
          </li>

          <li className="w-full flex justify-center">
            <motion.button
              id="nav-tab-tutor"
              whileTap={{ scale: 0.92 }}
              onClick={onTutor}
              className={getTabClassName(activeTab === 'tutor')}
            >
              <MessageCircle size={20} strokeWidth={activeTab === 'tutor' ? 2.3 : 1.8} />
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                Tutor
              </span>
            </motion.button>
          </li>

          <li className="w-full flex justify-center">
            <motion.button
              id="nav-tab-stats"
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate('/stats')}
              className={getTabClassName(activeTab === 'stats')}
            >
              <BarChart3 size={20} strokeWidth={activeTab === 'stats' ? 2.3 : 1.8} />
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                Stats
              </span>
            </motion.button>
          </li>
        </ul>
      </div>
    </nav>
  );
};
