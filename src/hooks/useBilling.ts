import { useState, useEffect, useCallback } from 'react';
import type { BillingEvent } from '../types';

export function useBilling() {
  const [events, setEvents] = useState<BillingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, limit: 10, offset: 0, has_more: false });

  const fetchBilling = useCallback(async () => {
    setIsLoading(true);
    try {
      setEvents([]);
      setPagination({ total: 0, limit: 10, offset: 0, has_more: false });
    } catch (err) {
      console.error('Failed to fetch billing:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!pagination.has_more) return;
    try {
      const newOffset = pagination.offset + pagination.limit;
      setEvents((prev) => [...prev]);
      setPagination({ ...pagination, offset: newOffset, has_more: false });
    } catch (err) {
      console.error('Failed to load more billing:', err);
    }
  }, [pagination]);

  useEffect(() => {
    fetchBilling();
  }, [fetchBilling]);

  return { events, isLoading, pagination, loadMore, refreshBilling: fetchBilling };
}
