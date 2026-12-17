import { useState, useRef, useCallback } from 'react';
import {
  convertFloat32To16kHzPcm,
  pcmArrayBufferToBase64,
  calculateAudioVolume,
} from '../helpers/audioPcmHelper';

interface UseAudioStreamerProps {
  onAudioChunk: (base64Chunk: string) => void;
  onError: (err: string) => void;
}

export interface StopStreamResult {
  audioBlob: Blob | null;
  base64Audio: string | null;
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function getAudioErrorMessage(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  const message = err instanceof Error ? err.message : String(err ?? '');
  const isDenied =
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    message.toLowerCase().includes('permission');

  if (isDenied) {
    return 'Microphone permission denied. Please allow microphone access in your browser or site settings.';
  }
  return message || 'Failed to initialize microphone.';
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        resolve('');
        return;
      }
      resolve(reader.result.split(',')[1] || reader.result);
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(blob);
  });
}

export function useAudioStreamer({ onAudioChunk, onError }: UseAudioStreamerProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const stopStreaming = useCallback(async (): Promise<StopStreamResult> => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    let finalBlob: Blob | null = null;
    let base64Audio: string | null = null;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        await new Promise<void>((resolve) => {
          if (!mediaRecorderRef.current) return resolve();
          mediaRecorderRef.current.onstop = () => resolve();
          mediaRecorderRef.current.stop();
        });
      } catch {}
    }

    if (recordedChunksRef.current.length > 0) {
      const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
      finalBlob = new Blob(recordedChunksRef.current, { type: mimeType });
      base64Audio = await blobToBase64(finalBlob);
      recordedChunksRef.current = [];
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsStreaming(false);
    setVolumeLevel(0);
    return { audioBlob: finalBlob, base64Audio };
  }, []);

  const startStreaming = useCallback(async () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    recordedChunksRef.current = [];

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone is not supported in this browser environment.');
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      streamRef.current = stream;

      try {
        const mr = new MediaRecorder(stream);
        mr.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunksRef.current.push(e.data);
          }
        };
        mr.start(250);
        mediaRecorderRef.current = mr;
      } catch (mrErr) {
        console.warn('MediaRecorder optional capture note:', mrErr);
      }

      const AudioCtx =
        window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('AudioContext is not supported in this browser.');
      }

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const volume = calculateAudioVolume(inputData);
        setVolumeLevel(volume);

        const pcm16 = convertFloat32To16kHzPcm(inputData, audioCtx.sampleRate);
        const base64 = pcmArrayBufferToBase64(pcm16);
        onAudioChunk(base64);
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);

      setIsStreaming(true);
    } catch (err: unknown) {
      onError(getAudioErrorMessage(err));
      await stopStreaming();
      throw err;
    }
  }, [onAudioChunk, onError, stopStreaming]);

  return {
    isStreaming,
    volumeLevel,
    startStreaming,
    stopStreaming,
  };
}
