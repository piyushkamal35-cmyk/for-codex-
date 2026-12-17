import React from 'react';

export type LiveTranscribeState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'assessing'
  | 'success'
  | 'retry'
  | 'error';

export interface LiveTranscribeResult {
  rating: 'Good' | 'Fair' | 'Poor';
  score: number;
  spokenText: string;
  heardPinyin?: string;
  matchedHanzi: boolean;
  tonesAnalysis?: string;
  mistakeDetected?: string;
  tip: string;
}

export interface LiveTranscribeConfig {
  targetHanzi: string;
  targetPinyin: string;
  english: string;
  wordId: string;
  isMastered: boolean;
  onPractice?: (id: string, isMastered: boolean) => void;
}

export interface LiveTranscribeSectionProps extends LiveTranscribeConfig {
  isPlayingAudio: boolean;
  onPlayAudio: (e: React.MouseEvent) => void;
}
