import {
  type Dispatch,
  type MouseEvent,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import { geminiService } from '../geminiService';
import { PronunciationResult } from '../types';

interface UseFlashcardAudioRecordingReturn {
  isPlayingAudio: boolean;
  isPlayingExample: boolean;
  isRecording: boolean;
  assessing: boolean;
  assessment: PronunciationResult | null;
  handlePlayAudio: (e: MouseEvent) => Promise<void>;
  handlePlayExampleAudio: (speakText: string, e: MouseEvent) => Promise<void>;
  startRecording: (e?: MouseEvent) => Promise<void>;
  stopRecording: (e?: MouseEvent) => void;
  cleanupRecording: () => void;
}

const getErrorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export const useFlashcardAudioRecording = (
  hanzi: string,
  pinyin: string,
  onPractice: (id: string, isMastered: boolean) => void,
  wordId: string,
  isMastered: boolean
): UseFlashcardAudioRecordingReturn => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPlayingExample, setIsPlayingExample] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [assessment, setAssessment] = useState<PronunciationResult | null>(null);
  const [assessing, setAssessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopStreamTracks = useCallback((): void => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const stopActiveRecorder = useCallback((): void => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const cleanupRecording = useCallback((): void => {
    stopActiveRecorder();
    stopStreamTracks();
    setIsRecording(false);
  }, [stopActiveRecorder, stopStreamTracks]);

  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, [cleanupRecording]);

  const playOrCancelSpeech = async (
    text: string,
    currentlyPlaying: boolean,
    setPlaying: Dispatch<SetStateAction<boolean>>
  ): Promise<void> => {
    if (currentlyPlaying) {
      geminiService.cancelSpeech();
      setPlaying(false);
      return;
    }
    if (!text) return;

    setPlaying(true);
    try {
      await geminiService.speak(text);
    } finally {
      setPlaying(false);
    }
  };

  const handlePlayAudio = async (e: MouseEvent): Promise<void> => {
    e.stopPropagation();
    await playOrCancelSpeech(hanzi, isPlayingAudio, setIsPlayingAudio);
  };

  const handlePlayExampleAudio = async (speakText: string, e: MouseEvent): Promise<void> => {
    e.stopPropagation();
    await playOrCancelSpeech(speakText, isPlayingExample, setIsPlayingExample);
  };

  const handleAssessment = async (userAudioBlob: Blob): Promise<void> => {
    if (!navigator.onLine) {
      toast.error('Pronunciation assessment requires an internet connection.');
      return;
    }
    setAssessing(true);
    try {
      const result = await geminiService.assessPronunciation(userAudioBlob, hanzi, pinyin);
      setAssessment(result);
      onPractice(wordId, isMastered);
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      console.error(msg);
      if (msg !== 'No assessment returned') {
        toast.error('Assessment failed. Try again.');
      }
    } finally {
      setAssessing(false);
    }
  };

  const startRecording = async (e?: MouseEvent): Promise<void> => {
    e?.stopPropagation();
    cleanupRecording();
    setAssessment(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      mediaRecorder.onstop = async () => {
        const actualMimeType = mediaRecorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualMimeType });
        if (blob.size > 0) {
          await handleAssessment(blob);
        }
        stopStreamTracks();
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: unknown) {
      console.error(getErrorMessage(err));
      toast.error('Microphone access denied or not supported.');
    }
  };

  const stopRecording = (e?: MouseEvent): void => {
    e?.stopPropagation();
    stopActiveRecorder();
    setIsRecording(false);
  };

  return {
    isPlayingAudio,
    isPlayingExample,
    isRecording,
    assessing,
    assessment,
    handlePlayAudio,
    handlePlayExampleAudio,
    startRecording,
    stopRecording,
    cleanupRecording,
  };
};
