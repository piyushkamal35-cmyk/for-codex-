import React from 'react';
import { motion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { TutorAvatar } from './TutorAvatar';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'gemini';
  text?: string;
  userPinyin?: string;
  pinyin: string;
  english?: string;
  hanzi?: string;
  correction?: string | null;
  suggestion?: string | null;
  suggestedReplies?: string[];
  time: string;
}

interface ChatMessageItemProps {
  msg: ChatMessage;
  onPlayAudio: (text: string) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ msg, onPlayAudio }) => {
  const isUser = msg.sender === 'user';
  const cleanEnglish = msg.english ? msg.english.trim().replace(/^\(+|\)+$/g, '') : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-2.5 sm:gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-slate-800 dark:bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
            You
          </div>
        ) : (
          <TutorAvatar size={34} />
        )}
      </div>

      <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`relative rounded-2xl px-4 py-3 shadow-xs text-sm transition-all ${
            isUser
              ? 'bg-indigo-600 text-white rounded-tr-xs'
              : 'bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 rounded-tl-xs'
          }`}
        >
          {isUser ? (
            <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm sm:text-base font-semibold text-indigo-600 dark:text-indigo-400">
                  {msg.pinyin}
                </span>

                <button
                  onClick={() => onPlayAudio(msg.hanzi || msg.pinyin)}
                  type="button"
                  title="Listen to pronunciation"
                  className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <Volume2 size={16} />
                </button>
              </div>

              {cleanEnglish && (
                <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
                  ({cleanEnglish})
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
