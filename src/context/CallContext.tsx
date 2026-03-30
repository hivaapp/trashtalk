import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { useQueue } from './QueueContext';
import { useToast } from './ToastContext';

interface CallContextType {
  audioState: 'disconnected' | 'connecting' | 'connected' | 'error';
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  audioLevel: number;
  remoteAudioLevel: number;
  connectAudio: (roomId: string, sessionId: string) => Promise<void>;
  disconnectAudio: () => void;
}

const CallContext = createContext<CallContextType | null>(null);

export function CallProvider({ children }: { children: ReactNode }) {
  const { queueState, matchData, callData } = useQueue();
  const { error: toastError } = useToast();

  const [audioState, setAudioState] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [remoteAudioLevel, setRemoteAudioLevel] = useState(0);

  const analyserRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const connectAudio = useCallback(async (_roomId: string, _sessionId: string) => {
    setAudioState('connecting');
    try {
      // Request microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setLocalStream(stream);

      // Mock token fetch
      console.warn('Simulated Realtime connection without backend');

      // Set up audio analysis for visualization
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      analyserRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioLevel(Math.min(1, avg / 128));

        // Simulate remote audio level (in production this would come from WebRTC remote stream)
        setRemoteAudioLevel(Math.random() * 0.6 + 0.2);
      }, 100);

      setAudioState('connected');
    } catch (err) {
      console.error('Audio connection failed:', err);
      setAudioState('error');
      toastError('Microphone access denied', 'Please allow microphone access for calls.');
    }
  }, [toastError]);

  const disconnectAudio = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
    }
    setRemoteStream(null);
    setAudioLevel(0);
    setRemoteAudioLevel(0);

    if (analyserRef.current) {
      clearInterval(analyserRef.current);
      analyserRef.current = null;
    }

    setAudioState('disconnected');
  }, [localStream]);

  // Auto-connect when call starts
  useEffect(() => {
    if (queueState === 'in_call' && matchData && audioState === 'disconnected') {
      connectAudio(matchData.roomId, matchData.sessionId);
    }
  }, [queueState, matchData, audioState, connectAudio]);

  // Auto-disconnect when call ends
  useEffect(() => {
    if (queueState === 'call_ended' || queueState === 'disconnected') {
      disconnectAudio();
    }
  }, [queueState, disconnectAudio]);

  // Handle mute toggle
  useEffect(() => {
    if (localStream && callData) {
      localStream.getAudioTracks().forEach((t) => {
        t.enabled = !callData.isMuted;
      });
    }
  }, [callData?.isMuted, localStream]);

  // Cleanup
  useEffect(() => {
    return () => {
      disconnectAudio();
    };
  }, []);

  return (
    <CallContext.Provider
      value={{
        audioState,
        localStream,
        remoteStream,
        audioLevel,
        remoteAudioLevel,
        connectAudio,
        disconnectAudio,
      }}
    >
      {children}
    </CallContext.Provider>
  );
}

export function useCall() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCall must be used inside CallProvider');
  return ctx;
}
