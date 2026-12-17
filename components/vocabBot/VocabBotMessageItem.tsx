import React, { useState } from 'react';
import { User, Volume2 } from 'lucide-react';
import { VocabBotMessage, ProposedWord } from './types';
import { VocabBotConfirmationCard } from './VocabBotConfirmationCard';
import { VocabBotDuplicateCard } from './VocabBotDuplicateCard';
import { VocabBotLogo } from './VocabBotLogo';
import { geminiService } from '../../geminiService';

interface VocabBotMessageItemProps {
  message: VocabBotMessage;
  onConfirmWord: (messageId: string, word: ProposedWord) => Promise<void> | void;
  onCancelWord: (messageId: string) => void;
}

export const VocabBotMessageItem: React.FC<VocabBotMessageItemProps> = ({
  message,
  onConfirmWord,
  onCancelWord,
}) => {
  const isBot = message.sender === 'bot';
  const [isPlaying, setIsPlaying] = useState(false);

  const textToSpeak = message.hanzi || message.pinyin;

  const handleSpeakBotMessage = async () => {
    if (!textToSpeak || isPlaying) return;
    try {
      setIsPlaying(true);
      await geminiService.speak(textToSpeak, 'zh-CN', 0.9);
    } catch {
      return;
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div
      className={`flex items-start gap-2.5 ${
        isBot ? 'justify-start' : 'justify-end'
      } animate-fade-in`}
    >
      {isBot && (
        <div className="mt-1 shrink-0">
          <VocabBotLogo size="sm" showStatusDot={false} />
        </div>
      )}

      <div className="max-w-[88%] sm:max-w-[82%]">
        <div
          className={`p-3.5 rounded-2xl text-sm leading-relaxed transition-colors shadow-sm ${
            isBot
              ? 'bg-slate-100/95 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-tl-sm border border-slate-200/70 dark:border-slate-700/60'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-sm shadow-indigo-500/10'
          }`}
        >
          {isBot && textToSpeak && !message.proposedWord && !message.duplicateWord && (
            <div className={message.english ? 'mb-2 pb-2 border-b border-slate-200/70 dark:border-slate-700/60' : ''}>
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-base text-indigo-700 dark:text-indigo-300">
                  {textToSpeak}
                </div>
                <button
                  type="button"
                  onClick={handleSpeakBotMessage}
                  disabled={isPlaying}
                  title="Speak response"
                  className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 p-1 rounded-md transition-colors cursor-pointer"
                >
                  <Volume2 size={13} className={isPlaying ? 'animate-pulse text-indigo-500' : ''} />
                </button>
              </div>
              <div className="text-xs text-indigo-600/90 dark:text-indigo-400">
                {message.pinyin}
              </div>
            </div>
          )}

          {message.english && (
            <div
              className={`whitespace-pre-wrap ${
                message.proposedWord || message.duplicateWord
                  ? 'text-xs font-medium text-slate-600 dark:text-slate-300'
                  : ''
              }`}
            >
              {message.english}
            </div>
          )}

          {message.proposedWord && (
            <VocabBotConfirmationCard
              word={message.proposedWord}
              status={message.proposedWordStatus || 'pending'}
              onConfirm={(word) => onConfirmWord(message.id, word)}
              onCancel={() => onCancelWord(message.id)}
            />
          )}

          {message.duplicateWord && (
            <VocabBotDuplicateCard word={message.duplicateWord} />
          )}
        </div>
      </div>

      {!isBot && (
        <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-1">
          <User size={16} />
        </div>
      )}
    </div>
  );
};
