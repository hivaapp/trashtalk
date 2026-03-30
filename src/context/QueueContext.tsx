import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from 'react';
import type { QueueState } from '../types/queue';

// ─── Types ───────────────────────────────────────────────────────────────────

interface MatchData {
  sessionId: string;
  roomId: string;
  roomToken: string;
  strangerName: string;
  strangerNumber: number;
  maxDurationSeconds: number;
  partnerPlan: 'free' | 'pro';
}

interface CallData {
  sessionId: string;
  startedAt: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  totalSeconds: number;
  isMuted: boolean;
  isPartnerMuted: boolean;
  fireReactionCount: number;
  partnerFireReactionCount: number;
  isEndingSoon: boolean;
}

interface CallEndedData {
  reason: string;
  durationSeconds: number;
  durationFormatted: string;
  sessionId: string;
  canRematch: boolean;
}

interface QueueContextType {
  queueState: QueueState;
  position: number | null;
  queueCount: number | null;
  avgWaitSeconds: number | null;
  matchData: MatchData | null;
  countdownSeconds: number | null;
  callData: CallData | null;
  callEndedData: CallEndedData | null;
  error: string | null;

  joinQueue: (preferredUserId?: string) => Promise<void>;
  leaveQueue: () => void;
  endCall: () => void;
  sendFireReaction: () => void;
  toggleMute: () => void;
  resetState: () => void;
}

const QueueContext = createContext<QueueContextType | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function QueueProvider({ children }: { children: ReactNode }) {

  const [queueState, setQueueState] = useState<QueueState>('disconnected');
  const [position, setPosition] = useState<number | null>(null);
  const [queueCount, setQueueCount] = useState<number | null>(null);
  const [avgWaitSeconds, setAvgWaitSeconds] = useState<number | null>(null);
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);
  const [callData, setCallData] = useState<CallData | null>(null);
  const [callEndedData, setCallEndedData] = useState<CallEndedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Timer management ─────────────────────────────────────────────────────

  const startCallTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCallData((prev) => {
        if (!prev) return prev;
        const newRemaining = Math.max(0, prev.remainingSeconds - 1);
        return {
          ...prev,
          remainingSeconds: newRemaining,
          elapsedSeconds: prev.elapsedSeconds + 1,
          isEndingSoon: newRemaining <= 60,
        };
      });
    }, 1000);
  }, []);

  const stopCallTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // ── Queue operations ─────────────────────────────────────────────────────

  const resetState = useCallback(() => {
    socketRef.current?.destroy();
    socketRef.current = null;
    stopCallTimer();
    setQueueState('disconnected');
    setPosition(null);
    setQueueCount(null);
    setAvgWaitSeconds(null);
    setMatchData(null);
    setCountdownSeconds(null);
    setCallData(null);
    setCallEndedData(null);
    setError(null);
  }, [stopCallTimer]);

  const joinQueue = useCallback(async (_preferredUserId?: string) => {
    setQueueState('waiting');
    setPosition(1);
    setQueueCount(1);
    setAvgWaitSeconds(3);

    // Simulate match after 3 seconds
    setTimeout(() => {
      setQueueState('matched');
      setMatchData({
        sessionId: 'mock_session_' + Date.now(),
        roomId: 'mock_room_' + Date.now(),
        roomToken: 'mock_token',
        strangerName: 'Stranger #Mock',
        strangerNumber: 1234,
        maxDurationSeconds: 300,
        partnerPlan: 'free',
      });

      // Simulate countdown
      setQueueState('countdown');
      setCountdownSeconds(3);
      
      let count = 3;
      const cdInterval = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdownSeconds(count);
        } else {
          clearInterval(cdInterval);
          setQueueState('in_call');
          setCallData({
            sessionId: 'mock_session_123',
            startedAt: new Date().toISOString(),
            remainingSeconds: 300,
            elapsedSeconds: 0,
            totalSeconds: 300,
            isMuted: false,
            isPartnerMuted: false,
            fireReactionCount: 0,
            partnerFireReactionCount: 0,
            isEndingSoon: false,
          });
          startCallTimer();
        }
      }, 1000);
    }, 3000);

  }, [startCallTimer]);

  const leaveQueue = useCallback(() => {
    resetState();
  }, [resetState]);

  const endCall = useCallback(() => {
    if (callData?.sessionId) {
      setQueueState('call_ended');
      stopCallTimer();
      setCallEndedData({
        reason: 'user_hung_up',
        durationSeconds: callData.elapsedSeconds,
        durationFormatted: 'Mocked',
        sessionId: callData.sessionId,
        canRematch: true,
      });
      setCallData(null);
    }
  }, [callData, stopCallTimer]);

  const sendFireReaction = useCallback(() => {
    if (callData?.sessionId) {
      setCallData((prev) => {
        if (!prev) return prev;
        return { ...prev, fireReactionCount: prev.fireReactionCount + 1 };
      });
    }
  }, [callData]);

  const toggleMute = useCallback(() => {
    setCallData((prev) => {
      if (!prev) return prev;
      const newMuted = !prev.isMuted;
      return { ...prev, isMuted: newMuted };
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      socketRef.current?.destroy();
      stopCallTimer();
    };
  }, [stopCallTimer]);

  return (
    <QueueContext.Provider
      value={{
        queueState,
        position,
        queueCount,
        avgWaitSeconds,
        matchData,
        countdownSeconds,
        callData,
        callEndedData,
        error,
        joinQueue,
        leaveQueue,
        endCall,
        sendFireReaction,
        toggleMute,
        resetState,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue must be used inside QueueProvider');
  return ctx;
}
