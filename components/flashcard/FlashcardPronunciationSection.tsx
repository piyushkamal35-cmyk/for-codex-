import React from 'react';
import { LiveTranscribeSection } from '../../features/live-transcribe';

interface FlashcardPronunciationSectionProps {
  isPlayingAudio: boolean;
  onPlayAudio: (e: React.MouseEvent) => void;
  targetHanzi?: string;
  targetPinyin?: string;
  english?: string;
  wordId?: string;
  isMastered?: boolean;
  onPractice?: (id: string, isMastered: boolean) => void;
}

export const FlashcardPronunciationSection: React.FC<FlashcardPronunciationSectionProps> = ({
  isPlayingAudio,
  onPlayAudio,
  targetHanzi = '',
  targetPinyin = '',
  english = '',
  wordId = '',
  isMastered = false,
  onPractice,
}) => {
  return (
    <LiveTranscribeSection
      isPlayingAudio={isPlayingAudio}
      onPlayAudio={onPlayAudio}
      targetHanzi={targetHanzi}
      targetPinyin={targetPinyin}
      english={english}
      wordId={wordId}
      isMastered={isMastered}
      onPractice={onPractice}
    />
  );
};
