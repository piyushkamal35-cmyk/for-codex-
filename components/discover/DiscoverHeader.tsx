import React from 'react';
import { X, BookOpen, MessageSquare, LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

type DiscoverTab = 'words' | 'sentences';

interface DiscoverTabConfig {
  id: DiscoverTab;
  buttonId: string;
  label: string;
  Icon: LucideIcon;
}

const DISCOVER_TABS: DiscoverTabConfig[] = [
  { id: 'words', buttonId: 'discover-tab-words-btn', label: 'Words', Icon: BookOpen },
  { id: 'sentences', buttonId: 'discover-tab-sentences-btn', label: 'Sentences', Icon: MessageSquare },
];

interface DiscoverHeaderProps {
  activeTab: DiscoverTab;
  onTabChange: (tab: DiscoverTab) => void;
  onClose: () => void;
}

export const DiscoverHeader: React.FC<DiscoverHeaderProps> = ({
  activeTab,
  onTabChange,
  onClose,
}) => {
  return (
    <div className="relative w-full flex items-center justify-center px-2 z-20 min-h-[48px]">
      <div
        id="discover-mode-switcher"
        className="relative flex items-center p-1 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 backdrop-blur-xl shadow-md"
      >
        {DISCOVER_TABS.map(({ id, buttonId, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              id={buttonId}
              type="button"
              onClick={() => onTabChange(id)}
              className={`relative z-10 flex items-center gap-1.5 py-1.5 px-4 rounded-full text-xs font-bold transition-colors duration-200 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-indigo-600 rounded-full shadow-md shadow-indigo-600/20 -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={13} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <button
        id="close-discover-modal-btn"
        type="button"
        onClick={onClose}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-95 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center"
        title="Close"
      >
        <X size={18} />
      </button>
    </div>
  );
};
