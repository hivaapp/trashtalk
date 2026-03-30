import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { STATS_POLL_INTERVAL } from '../config/constants';
import type { PlatformStats } from '../types';

interface StatsContextType {
  stats: PlatformStats | null;
  isLoading: boolean;
}

const StatsContext = createContext<StatsContextType | null>(null);

export function StatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      // Mocked stats
      setStats({
        queue_count: 12,
        calls_today: 142,
        avg_wait_seconds: 8,
        is_live: true,
        calls_all_time: 12053,
        avg_call_duration_seconds: 350,
        avg_call_duration_formatted: '5m 50s',
        avg_rating: 4.8,
        total_users: 1042,
        upgrades_this_week: 15
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats(false);

    const interval = setInterval(() => fetchStats(true), STATS_POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchStats]);

  return (
    <StatsContext.Provider value={{ stats, isLoading }}>
      {children}
    </StatsContext.Provider>
  );
}

export function useStats() {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error('useStats must be used inside StatsProvider');
  return ctx;
}
