import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { RoleplayScenario, RoleplayMessage, RoleplayEvaluation } from '../../types/roleplay';
import { RoleplayScenarioPicker } from './RoleplayScenarioPicker';
import { RoleplayChatRoom } from './RoleplayChatRoom';
import { RoleplayVictoryCard } from './RoleplayVictoryCard';
import { geminiService } from '../../geminiService';
import { useVocabulary } from '../../contexts/VocabularyContext';
import toast from 'react-hot-toast';

const formatMessageTime = (): string =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const RoleplaySection: React.FC = () => {
  const { addWord, addXP } = useVocabulary();
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [turnCount, setTurnCount] = useState(1);
  const [evaluation, setEvaluation] = useState<RoleplayEvaluation | null>(null);

  const handleResetScenario = () => {
    setActiveScenario(null);
    setEvaluation(null);
  };

  const handleSelectScenario = (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setTurnCount(1);
    setEvaluation(null);

    const initialMsg: RoleplayMessage = {
      id: 'init',
      sender: 'npc',
      hanzi: scenario.initialHanzi,
      pinyin: scenario.initialPinyin,
      english: scenario.initialEnglish,
      suggestedReplies: scenario.suggestedFirstReplies,
      time: formatMessageTime(),
    };

    setMessages([initialMsg]);
  };

  const handleSendMessage = async (text: string) => {
    if (!activeScenario || isLoading) return;

    const userMsg: RoleplayMessage = {
      id: Date.now().toString(),
      sender: 'user',
      pinyin: text,
      english: text,
      time: formatMessageTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const turnNumber = turnCount + 1;
      setTurnCount(turnNumber);

      const res = await geminiService.sendRoleplayTurn({
        scenarioId: activeScenario.id,
        scenarioTitle: activeScenario.title,
        characterName: activeScenario.characterName,
        characterRole: activeScenario.characterRole,
        objective: activeScenario.objective,
        message: text,
        history: messages.slice(-6).map((m) => ({
          sender: m.sender,
          text: m.pinyin,
          english: m.english,
        })),
        turnCount: turnNumber,
      });

      const npcMsg: RoleplayMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'npc',
        hanzi: res.hanzi,
        pinyin: res.pinyin,
        english: res.english,
        correction: res.correction,
        suggestion: res.suggestion,
        suggestedReplies: res.suggestedReplies,
        isGoalAchieved: res.isGoalAchieved,
        time: formatMessageTime(),
      };

      setMessages((prev) => [...prev, npcMsg]);

      if (res.isGoalAchieved && res.evaluation) {
        setEvaluation(res.evaluation);
        addXP(res.evaluation.xpEarned || 50);
        toast.success('🎉 Scenario Objective Completed!');
      }
    } catch (err: unknown) {
      console.error('Roleplay turn failed:', err);
      toast.error('Connection issue, please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddWordToDeck = (word: { hanzi: string; pinyin: string; english: string }) => {
    addWord({
      english: word.english,
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      memorizationTip: `Learned in "${activeScenario?.title || 'Roleplay'}"`,
    });
  };

  return (
    <div className="w-full h-full pb-6">
      <AnimatePresence mode="wait">
        {evaluation && activeScenario ? (
          <RoleplayVictoryCard
            key="victory"
            scenario={activeScenario}
            evaluation={evaluation}
            onPlayAgain={handleResetScenario}
            onClose={handleResetScenario}
            onAddWordToDeck={handleAddWordToDeck}
          />
        ) : activeScenario ? (
          <RoleplayChatRoom
            key="chatroom"
            scenario={activeScenario}
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
            onBack={() => setActiveScenario(null)}
          />
        ) : (
          <RoleplayScenarioPicker
            key="picker"
            onSelectScenario={handleSelectScenario}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
