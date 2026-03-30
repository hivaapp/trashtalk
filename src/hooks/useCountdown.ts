import { useState, useRef, useCallback, useEffect } from 'react';
import { formatDuration } from '../lib/utils';

interface CountdownOptions {
  mode: 'up' | 'down';
  startValue: number;
  endValue?: number;
  onTick?: (value: number) => void;
  onComplete?: () => void;
  autoStart?: boolean;
}

export function useCountdown(options: CountdownOptions) {
  const { mode, startValue, endValue, onTick, onComplete, autoStart = false } = options;

  const [value, setValue] = useState(startValue);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const start = useCallback(() => {
    stop();
    setIsComplete(false);
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      setValue((prev) => {
        const next = mode === 'up' ? prev + 1 : prev - 1;
        onTick?.(next);

        // Check completion
        if (mode === 'down' && next <= (endValue ?? 0)) {
          stop();
          setIsComplete(true);
          onComplete?.();
          return endValue ?? 0;
        }
        if (mode === 'up' && endValue !== undefined && next >= endValue) {
          stop();
          setIsComplete(true);
          onComplete?.();
          return endValue;
        }

        return next;
      });
    }, 1000);
  }, [mode, endValue, onTick, onComplete, stop]);

  const pause = useCallback(() => {
    stop();
  }, [stop]);

  const reset = useCallback(() => {
    stop();
    setValue(startValue);
    setIsComplete(false);
  }, [stop, startValue]);

  const sync = useCallback((newValue: number) => {
    setValue(newValue);
  }, []);

  // Auto-start
  useEffect(() => {
    if (autoStart) start();
    return () => stop();
  }, []);

  return {
    value,
    formatted: formatDuration(value),
    isRunning,
    isComplete,
    start,
    pause,
    reset,
    sync,
  };
}
