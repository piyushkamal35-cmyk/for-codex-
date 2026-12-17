import React, { useState, useEffect, useRef } from 'react';
import { RoleplayScenario, RoleplayMessage } from '../../types/roleplay';
import { geminiService } from '../../geminiService';
import { Mic, MicOff, Send, Sparkles, ArrowLeft, Eye, EyeOff, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { RoleplayMessageBubble } from './RoleplayMessageBubble';

interface SpeechRecognitionAlternativeResult {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  readonly [index: number]: SpeechRecognitionAlternativeResult;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

interface RoleplayChatRoomProps {
  scenario: RoleplayScenario;
  messages: RoleplayMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onBack: () => void;
}

export const RoleplayChatRoom: React.FC<RoleplayChatRoomProps> = ({
  scenario,
  messages,
  isLoading,
  onSendMessage,
  onBack,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showEnglish, setShowEnglish] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      speechRecognitionRef.current?.stop();
    };
  }, []);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;
    onSendMessage(text);
    if (!textToSend) setInputText('');
  };

  const playAudio = (pinyinText: string) => {
    geminiService.speak(pinyinText);
  };

  const toggleListening = () => {
    if (isListening) {
      speechRecognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as SpeechRecognitionWindow;
    const SpeechRecognitionCtor =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      toast.error('Speech recognition not supported in your browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onstart = () => {
        setIsListening(true);
        toast('Listening... Speak Chinese or English', { icon: '🎙️' });
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0]?.transcript ?? '')
          .join('');
        setInputText(transcript);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const lastNpcMessage = [...messages].reverse().find((m) => m.sender === 'npc');
  const suggestedReplies = lastNpcMessage?.suggestedReplies || scenario.suggestedFirstReplies;

  return (
    <div className="flex flex-col h-[75vh] max-h-[750px] bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl">
      <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            title="Change Scenario"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-xl shadow-inner border border-indigo-100 dark:border-indigo-900/50">
              {scenario.emoji}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-none">
                  {scenario.characterName}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {scenario.characterRole}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 font-medium">
                <Target size={11} className="text-rose-500" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{scenario.objective}</span>
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowEnglish(!showEnglish)}
          className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
            showEnglish
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
          }`}
          title={showEnglish ? 'Hide English translations' : 'Show English translations'}
        >
          {showEnglish ? <Eye size={16} /> : <EyeOff size={16} />}
          <span className="hidden sm:inline">{showEnglish ? 'EN On' : 'EN Off'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <RoleplayMessageBubble
            key={msg.id}
            message={msg}
            characterAvatar={scenario.characterAvatar}
            showEnglish={showEnglish}
            onPlayAudio={playAudio}
          />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-11">
            <Sparkles size={14} className="animate-spin text-indigo-500" />
            <span>{scenario.characterName} is replying...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {suggestedReplies && suggestedReplies.length > 0 && !isLoading && (
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">
            Quick Say:
          </span>
          {suggestedReplies.map((reply) => (
            <button
              key={reply.pinyin}
              type="button"
              onClick={() => handleSend(reply.hanzi || reply.pinyin)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:border-indigo-300 border border-slate-200/60 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs transition-all cursor-pointer shrink-0 text-left"
            >
              <div className="font-bold font-serif text-[11px]">{reply.hanzi}</div>
              <div className="text-[10px] text-indigo-600 dark:text-indigo-400">{reply.pinyin}</div>
            </button>
          ))}
        </div>
      )}

      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleListening}
          className={`p-3 rounded-xl transition-all cursor-pointer ${
            isListening
              ? 'bg-rose-500 text-white animate-pulse'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
          }`}
          title={isListening ? 'Stop recording' : 'Speak via mic in Mandarin or English'}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={isListening ? 'Listening to speech...' : 'Type in Pinyin, Hanzi, or English...'}
          disabled={isLoading}
          className="flex-1 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
        />

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={!inputText.trim() || isLoading}
          className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-all cursor-pointer shadow-md shadow-indigo-500/20"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
