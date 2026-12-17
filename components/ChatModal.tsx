import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { geminiService } from '../geminiService';
import { RoleplaySection } from './roleplay/RoleplaySection';
import { ChatHeader } from './chat/ChatHeader';
import { ChatMessageItem, ChatMessage } from './chat/ChatMessageItem';
import { ChatInputBar } from './chat/ChatInputBar';

interface ChatModalProps {
  onClose: () => void;
}

interface SpeechRecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const TOPIC_PROMPTS = [
  'Say hello',
  'Order tea in Pinyin',
  'Practice tones',
  'Ask me a question',
  'Common phrases',
];

const createWelcomeMessage = (id: string): ChatMessage => ({
  id,
  sender: 'gemini',
  pinyin: 'Nǐ hǎo! Jīntiān xiǎng liànxí shénme?',
  english: 'Hello! What would you like to practice today?',
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
});

export const ChatModal: React.FC<ChatModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'tutor' | 'roleplay'>('tutor');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage('welcome'),
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const originalTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.touchAction = originalTouchAction;
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'tutor') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, activeTab]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      pinyin: text,
      english: text,
      time: userTime,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const historyPayload = messages.slice(-10).map((m) => ({
        sender: m.sender === 'user' ? ('user' as const) : ('model' as const),
        text: m.text || `${m.pinyin} (${m.english})`,
      }));

      const response = await geminiService.sendChatMessage('tutor', text, historyPayload);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'gemini',
        userPinyin: response.userPinyin,
        pinyin: response.pinyin || 'Nǐ hǎo!',
        english: response.english || '',
        hanzi: response.hanzi,
        correction: response.correction,
        suggestion: response.suggestion,
        suggestedReplies: response.suggestedReplies || [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (autoSpeak && (response.hanzi || response.pinyin)) {
        geminiService.speak(response.hanzi || response.pinyin);
      }
    } catch (err: unknown) {
      console.error('Chat error:', err);
      toast.error('Gemini reconnecting...');
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'gemini',
        pinyin: 'Wǒ de xìtǒng zhèngzài chóngqǐ, qǐng zài shì yīcì!',
        english: 'My system is reconnecting, please try sending again!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      speechRecognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as WindowWithSpeechRecognition;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition is not supported in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onstart = () => {
        setIsListening(true);
        toast('Listening... Speak now!', { icon: '🎙️' });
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

  const clearChat = () => {
    setMessages([createWelcomeMessage(Date.now().toString())]);
    toast.success('Chat cleared');
  };

  return (
    <div className="fixed inset-0 z-50 w-full h-full bg-[#08090E] text-zinc-100 flex flex-col justify-between font-sans overflow-hidden select-none animate-fade-in overscroll-none">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-blue-600/15 via-indigo-600/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-t from-indigo-600/20 via-blue-500/10 to-transparent rounded-full blur-[130px] pointer-events-none" />

      <ChatHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        autoSpeak={autoSpeak}
        onToggleAutoSpeak={() => {
          setAutoSpeak(!autoSpeak);
          toast(autoSpeak ? 'Auto-speak muted' : 'Auto-speak enabled', { icon: autoSpeak ? '🔇' : '🔊' });
        }}
        onClearChat={clearChat}
        onClose={onClose}
      />

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === 'roleplay' ? (
          <motion.div
            key="roleplay"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl w-full mx-auto no-scrollbar"
          >
            <RoleplaySection />
          </motion.div>
        ) : (
          <motion.div
            key="partner"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex-1 flex flex-col justify-between overflow-hidden w-full h-full"
          >
            <main className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 max-w-3xl w-full mx-auto no-scrollbar overscroll-contain touch-pan-y">
              {messages.map((msg) => (
                <ChatMessageItem
                  key={msg.id}
                  msg={msg}
                  onPlayAudio={(text) => geminiService.speak(text)}
                />
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-400 pl-11">
                  <Sparkles size={14} className="animate-spin text-indigo-400" />
                  <span>Partner is replying...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </main>

            <ChatInputBar
              inputText={inputText}
              setInputText={setInputText}
              isLoading={isLoading}
              isListening={isListening}
              topicPrompts={messages.length <= 1 ? TOPIC_PROMPTS : []}
              onSendMessage={handleSendMessage}
              onToggleListening={toggleListening}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
