import React from 'react';
import { motion } from 'motion/react';
import { Volume2, Lightbulb } from 'lucide-react';
import { RoleplayMessage } from '../../types/roleplay';

interface RoleplayMessageBubbleProps {
  message: RoleplayMessage;
  characterAvatar: string;
  showEnglish: boolean;
  onPlayAudio: (pinyinText: string) => void;
}

export const RoleplayMessageBubble: React.FC<RoleplayMessageBubbleProps> = ({
  message,
  characterAvatar,
  showEnglish,
  onPlayAudio,
}) => {
  const isUser = message.sender === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div className="shrink-0 mt-1">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-md">
            You
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-base flex items-center justify-center shadow-sm">
            {characterAvatar}
          </div>
        )}
      </div>

      <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] space-y-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`p-4 rounded-2xl shadow-sm text-sm space-y-2 ${
            isUser
              ? 'bg-indigo-600 text-white rounded-tr-none'
              : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white rounded-tl-none'
          }`}
        >
          {message.hanzi && (
            <div className="text-base sm:text-lg font-serif font-semibold leading-snug">
              {message.hanzi}
            </div>
          )}

          <div className={`font-bold text-sm leading-snug ${isUser ? 'text-indigo-100' : 'text-indigo-600 dark:text-indigo-400'}`}>
            {message.pinyin}
          </div>

          {showEnglish && message.english && (
            <div
              className={`text-xs pt-1 border-t ${
                isUser
                  ? 'border-indigo-500/50 text-indigo-100'
                  : 'border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {message.english}
            </div>
          )}

          {!isUser && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => onPlayAudio(message.pinyin)}
                className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                title="Listen to native pronunciation"
              >
                <Volume2 size={13} />
                <span>Listen</span>
              </button>
            </div>
          )}
        </div>

        {message.correction && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2 shadow-sm animate-scale-in">
            <Lightbulb size={14} className="shrink-0 text-amber-600 mt-0.5" />
            <div>
              <span className="font-bold">Tip: </span>
              <span>{message.correction}</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
