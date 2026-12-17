import React from 'react';
import { Mic, MicOff, Send } from 'lucide-react';

interface ChatInputBarProps {
  inputText: string;
  setInputText: (text: string) => void;
  isLoading: boolean;
  isListening: boolean;
  topicPrompts: string[];
  onSendMessage: (text?: string) => void;
  onToggleListening: () => void;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  inputText,
  setInputText,
  isLoading,
  isListening,
  topicPrompts,
  onSendMessage,
  onToggleListening,
}) => {
  return (
    <footer className="relative z-20 w-full px-4 sm:px-6 py-3 bg-slate-950/90 border-t border-white/[0.08] backdrop-blur-2xl">
      <div className="max-w-3xl mx-auto space-y-2.5">
        {topicPrompts.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {topicPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => onSendMessage(prompt)}
                disabled={isLoading}
                type="button"
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/[0.08] hover:border-indigo-500/40 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-all cursor-pointer whitespace-nowrap disabled:opacity-50 active:scale-95"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <div className="bg-slate-900/90 border border-white/[0.08] focus-within:border-indigo-500/60 rounded-2xl p-1.5 sm:p-2 flex items-center gap-2 shadow-lg transition-all">
          <button
            onClick={onToggleListening}
            type="button"
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-500/20 text-rose-400 animate-pulse border border-rose-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={isListening ? 'Stop microphone' : 'Speak via microphone'}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSendMessage()}
            placeholder={isListening ? 'Listening... speak now...' : 'Type in Pinyin or English...'}
            disabled={isLoading}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 font-sans focus:outline-none px-2"
          />

          <button
            onClick={() => onSendMessage()}
            type="button"
            disabled={!inputText.trim() || isLoading}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <span>Send</span>
            <Send size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
};
