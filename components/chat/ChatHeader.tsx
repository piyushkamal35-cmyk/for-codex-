import React from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Bot, Volume2, VolumeX, Trash2, X, LucideIcon } from 'lucide-react';
import { TutorAvatar } from './TutorAvatar';

type ChatTab = 'tutor' | 'roleplay';

interface ChatTabConfig {
  id: ChatTab;
  label: string;
  activeBgClass: string;
  Icon: LucideIcon;
}

const CHAT_TABS: ChatTabConfig[] = [
  { id: 'tutor', label: 'Partner', activeBgClass: 'bg-indigo-600', Icon: MessageSquare },
  { id: 'roleplay', label: 'Roleplay', activeBgClass: 'bg-purple-600', Icon: Bot },
];

interface ChatHeaderProps {
  activeTab: ChatTab;
  setActiveTab: (tab: ChatTab) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  onClearChat: () => void;
  onClose: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  activeTab,
  setActiveTab,
  autoSpeak,
  onToggleAutoSpeak,
  onClearChat,
  onClose,
}) => {
  return (
    <header className="relative z-20 w-full px-3 sm:px-6 py-2.5 sm:py-3 bg-slate-950/85 border-b border-white/[0.08] backdrop-blur-xl flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <TutorAvatar size={34} />

        <div className="grid grid-cols-2 bg-slate-900/90 p-1 rounded-xl border border-white/[0.06] w-48 sm:w-56">
          {CHAT_TABS.map(({ id, label, activeBgClass, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                type="button"
                className={`relative py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeChatTabIndicator"
                    className={`absolute inset-0 ${activeBgClass} rounded-lg shadow-sm`}
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <Icon size={13} className="relative z-10 shrink-0" />
                <span className="relative z-10 truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 shrink-0">
        <div
          className={`flex items-center gap-1.5 transition-opacity duration-200 ${
            activeTab === 'tutor' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={onToggleAutoSpeak}
            type="button"
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              autoSpeak
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/25'
                : 'bg-slate-900 border-white/[0.08] text-slate-400 hover:text-slate-200'
            }`}
            title={autoSpeak ? 'Mute auto-pronunciation' : 'Enable auto-pronunciation'}
          >
            {autoSpeak ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={onClearChat}
            type="button"
            className="p-2 rounded-xl bg-slate-900 border border-white/[0.08] text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Clear conversation"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <button
          onClick={onClose}
          type="button"
          className="p-2 rounded-xl bg-slate-900 border border-white/[0.08] text-slate-400 hover:text-white hover:bg-red-500/20 hover:border-red-500/40 transition-all cursor-pointer shrink-0"
          title="Close"
        >
          <X size={18} />
        </button>
      </div>
    </header>
  );
};
