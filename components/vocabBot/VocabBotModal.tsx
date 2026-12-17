import React from 'react';
import { Send, Loader2 } from 'lucide-react';
import { VocabBotModalProps } from './types';
import { VocabBotMessageItem } from './VocabBotMessageItem';
import { VocabBotHeader } from './VocabBotHeader';
import { VocabBotSuggestions } from './VocabBotSuggestions';
import { useVocabBotChat } from '../../hooks/useVocabBotChat';

export const VocabBotModal: React.FC<VocabBotModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  onAddWord,
  existingWords = [],
}) => {
  const {
    inputText,
    setInputText,
    loading,
    messages,
    suggestions,
    isRefreshing,
    messagesEndRef,
    handleSendMessage,
    handleConfirmWord,
    handleCancelWord,
    handleRefreshSuggestions,
    handleClearHistory,
  } = useVocabBotChat({ isOpen, initialQuery, onAddWord, existingWords });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-md transition-all animate-fade-in">
      <div className="relative w-full max-w-lg h-[92vh] sm:h-[84vh] max-h-[92vh] sm:max-h-[720px] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border-t border-x sm:border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <VocabBotHeader onClose={onClose} onClearHistory={handleClearHistory} />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <VocabBotMessageItem
              key={msg.id}
              message={msg}
              onConfirmWord={handleConfirmWord}
              onCancelWord={handleCancelWord}
            />
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 dark:text-slate-500 p-2">
              <Loader2 size={16} className="animate-spin text-indigo-500" />
              <span>Vocab Bot is thinking & translating...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <VocabBotSuggestions
          suggestions={suggestions}
          loading={loading}
          isRefreshing={isRefreshing}
          onSelectSuggestion={(sug) => handleSendMessage(sug)}
          onRefresh={handleRefreshSuggestions}
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 sm:pb-3 pb-[calc(0.9rem+env(safe-area-inset-bottom,0px))] border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type e.g., 'Add watermelon' or ask a question..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
};
