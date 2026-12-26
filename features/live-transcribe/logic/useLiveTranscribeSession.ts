import { useState, useRef, useEffect, useCallback } from 'react';
import { hasBackend, resolveWsUrl, supportsLiveSocket } from '../../../utils/apiUrl';
import toast from 'react-hot-toast';
import { LiveTranscribeState, LiveTranscribeResult, LiveTranscribeConfig } from '../types';
import { useAudioStreamer } from './useAudioStreamer';
import { evaluateSpokenMatch } from '../helpers/pinyinToneMatchHelper';
import { evaluatePronunciationWithGemini } from '../helpers/realGeminiEvaluator';

interface LiveWsMessage {
  type?: string;
  text?: string;
}

export function useLiveTranscribeSession({
  targetHanzi,
  targetPinyin,
  wordId,
  isMastered,
  onPractice,
}: LiveTranscribeConfig) {
  const [state, setState] = useState<LiveTranscribeState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<LiveTranscribeResult | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const liveTranscriptRef = useRef('');
  const modelTextRef = useRef('');
  const finishTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const closeWebSocket = useCallback(() => {
    if (!wsRef.current) return;
    try {
      wsRef.current.close();
    } catch {}
    wsRef.current = null;
  }, []);

  const applyAssessmentResult = useCallback(
    (result: LiveTranscribeResult) => {
      setAssessmentResult(result);
      if (result.rating === 'Good') {
        setState('success');
        onPractice?.(wordId, isMastered);
      } else {
        setState('retry');
      }
    },
    [wordId, isMastered, onPractice]
  );

  const handleAudioChunk = useCallback((base64Chunk: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ audio: base64Chunk }));
    }
  }, []);

  const handleAudioError = useCallback((err: string) => {
    console.warn('Microphone status note:', err);
    setErrorMessage(err);
    setState('error');
    if (!err.toLowerCase().includes('permission')) {
      toast.error(err);
    }
  }, []);

  const { isStreaming, volumeLevel, startStreaming, stopStreaming } = useAudioStreamer({
    onAudioChunk: handleAudioChunk,
    onError: handleAudioError,
  });

  const cleanupSession = useCallback(() => {
    stopStreaming();
    if (finishTimeoutRef.current) {
      clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = null;
    }
    closeWebSocket();
  }, [stopStreaming, closeWebSocket]);

  useEffect(() => {
    return () => {
      cleanupSession();
    };
  }, [cleanupSession]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setState('idle');
  }, []);

  const finalizeAssessment = useCallback(async () => {
    setState('assessing');
    const { base64Audio } = await stopStreaming();
    const spoken = liveTranscriptRef.current.trim();

    try {
      if (!spoken && !base64Audio) throw new Error('No recording received');
      const realResult = await evaluatePronunciationWithGemini({
        targetHanzi,
        targetPinyin,
        spokenTranscript: spoken,
        userBase64: base64Audio || undefined,
        mimeType: 'audio/webm',
      });
      applyAssessmentResult(realResult);
    } catch (err: unknown) {
      console.warn('Real Gemini evaluation fallback:', err);
      if (!spoken) {
        setState('idle');
        toast.error('Couldn’t grade this recording. Please try again later.');
        return;
      }
      const evalResult = evaluateSpokenMatch(
        spoken,
        targetHanzi,
        targetPinyin,
        modelTextRef.current
      );
      applyAssessmentResult(evalResult);
    } finally {
      closeWebSocket();
    }
  }, [stopStreaming, targetHanzi, targetPinyin, applyAssessmentResult, closeWebSocket]);

  const startLiveTranscribe = useCallback(async () => {
    cleanupSession();
    if (!hasBackend() || !navigator.onLine) {
      toast.error('Connect to the internet to grade pronunciation.');
      return;
    }
    setErrorMessage(null);
    setLiveTranscript('');
    setAssessmentResult(null);
    liveTranscriptRef.current = '';
    modelTextRef.current = '';

    try {
      await startStreaming();
      setState('listening');
    } catch (micErr: unknown) {
      console.warn('Microphone activation failed:', micErr);
      return;
    }

    if (!supportsLiveSocket()) return;
    try {
      const wsUrl = resolveWsUrl(
        `/live?mode=transcribe&hanzi=${encodeURIComponent(
          targetHanzi
        )}&pinyin=${encodeURIComponent(targetPinyin)}`
      );

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data)) as LiveWsMessage;

          if (data.type === 'userTranscript' || data.type === 'userText') {
            const newText = (data.text || '').trim();
            if (newText) {
              liveTranscriptRef.current = newText;
              setLiveTranscript(newText);
            }
          }

          if (data.type === 'modelText') {
            modelTextRef.current += data.text || '';
          }

          if (data.type === 'turnComplete') {
            if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
            finishTimeoutRef.current = setTimeout(() => {
              finalizeAssessment();
            }, 800);
          }
        } catch (e) {
          console.error('WS parse error:', e);
        }
      };

      ws.onerror = (err) => {
        console.warn('WebSocket live stream note (audio recording active):', err);
      };
    } catch (wsErr) {
      console.warn('WebSocket init note:', wsErr);
    }
  }, [
    cleanupSession,
    targetHanzi,
    targetPinyin,
    startStreaming,
    finalizeAssessment,
  ]);

  const stopLiveTranscribe = useCallback(() => {
    finalizeAssessment();
  }, [finalizeAssessment]);

  return {
    state,
    errorMessage,
    isStreaming,
    volumeLevel,
    liveTranscript,
    assessmentResult,
    startLiveTranscribe,
    stopLiveTranscribe,
    resetSession: cleanupSession,
    clearError,
  };
}
