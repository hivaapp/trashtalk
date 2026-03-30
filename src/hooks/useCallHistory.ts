import { useState, useEffect, useCallback } from 'react';
import type { CallSession } from '../types';

interface CallHistoryState {
  calls: CallSession[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  filter: 'all' | 'this_week' | 'this_month' | 'top_rated';
  sort: 'newest' | 'oldest' | 'longest' | 'highest_rated';
  pagination: { total: number; limit: number; offset: number; has_more: boolean };
}

export function useCallHistory() {
  const [state, setState] = useState<CallHistoryState>({
    calls: [],
    isLoading: true,
    isLoadingMore: false,
    error: null,
    filter: 'all',
    sort: 'newest',
    pagination: { total: 0, limit: 20, offset: 0, has_more: false },
  });

  const fetchCalls = useCallback(async (_filter = state.filter, _sort = state.sort) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      // Return mock calls
      const mockCalls: CallSession[] = [
        {
          id: 'mock_1',
          stranger_name: 'Aggressive Onion',
          date_relative: '2 hours ago',
          date_formatted: 'Today, 2:00 PM',
          duration_formatted: '4m 20s',
          duration_seconds: 260,
          my_rating: { rating: 5, feedback_tags: ['Funny'], created_at: new Date().toISOString() },
          is_rated: true,
          plan_used: 'free',
          plan_label: 'Free',
          stranger_number: 1,
          started_at: new Date().toISOString(),
          ended_at: new Date().toISOString(),
          max_duration_seconds: 300,
          queue_wait_seconds: 8,
          ended_by: 'user_a',
          ended_by_me: true,
          my_role: 'user_a',
          my_fire_reactions: 12,
          partner_fire_reactions: 5,
          can_rematch: true
        },
        {
          id: 'mock_2',
          stranger_name: 'Spicy Cactus',
          date_relative: '5 hours ago',
          date_formatted: 'Today, 11:00 AM',
          duration_formatted: '3m 15s',
          duration_seconds: 195,
          my_rating: { rating: 4, feedback_tags: ['Good'], created_at: new Date().toISOString() },
          is_rated: true,
          plan_used: 'free',
          plan_label: 'Free',
          stranger_number: 2,
          started_at: new Date().toISOString(),
          ended_at: new Date().toISOString(),
          max_duration_seconds: 300,
          queue_wait_seconds: 12,
          ended_by: 'user_b',
          ended_by_me: false,
          my_role: 'user_b',
          my_fire_reactions: 8,
          partner_fire_reactions: 15,
          can_rematch: false
        }
      ];

      setState((s) => ({
        ...s,
        calls: mockCalls,
        pagination: { total: 2, limit: 20, offset: 0, has_more: false },
        isLoading: false,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        error: err instanceof Error ? err.message : 'Failed to load calls',
        isLoading: false,
      }));
    }
  }, [state.filter, state.sort]);

  const loadMore = useCallback(async () => {
    if (!state.pagination.has_more || state.isLoadingMore) return;

    setState((s) => ({ ...s, isLoadingMore: true }));
    try {
      const newOffset = state.pagination.offset + state.pagination.limit;
      setState((s) => ({
        ...s,
        calls: [...s.calls],
        pagination: { ...s.pagination, offset: newOffset, has_more: false },
        isLoadingMore: false,
      }));
    } catch {
      setState((s) => ({ ...s, isLoadingMore: false }));
    }
  }, [state.pagination, state.isLoadingMore]);

  const setFilter = useCallback((filter: CallHistoryState['filter']) => {
    setState((s) => ({ ...s, filter }));
    fetchCalls(filter, state.sort);
  }, [fetchCalls, state.sort]);

  const setSort = useCallback((sort: CallHistoryState['sort']) => {
    setState((s) => ({ ...s, sort }));
    fetchCalls(state.filter, sort);
  }, [fetchCalls, state.filter]);

  const refreshCalls = useCallback(() => {
    return fetchCalls(state.filter, state.sort);
  }, [fetchCalls, state.filter, state.sort]);

  // Fetch on mount
  useEffect(() => {
    fetchCalls();
  }, []);

  return {
    ...state,
    setFilter,
    setSort,
    loadMore,
    refreshCalls,
  };
}
