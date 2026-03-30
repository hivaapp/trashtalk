// Matches GET /stats/public response
export interface PlatformStats {
  queue_count: number;
  calls_today: number;
  calls_all_time: number;
  avg_wait_seconds: number;
  avg_call_duration_seconds: number;
  avg_call_duration_formatted: string;
  avg_rating: number;
  total_users: number;
  upgrades_this_week: number;
  is_live: boolean;
}

// Matches GET /user/billing response
export interface BillingEvent {
  id: string;
  date: string;
  date_formatted: string;
  amount_formatted: string;
  amount_cents: number;
  currency: string;
  status: 'paid' | 'failed' | 'refunded' | 'pending';
  status_label: string;
  description: string;
  invoice_url: string | null;
  period: string;
}

export interface BillingHistoryResponse {
  events: BillingEvent[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
  };
}

// Subscription action responses
export interface UpgradeResponse {
  plan: 'pro';
  plan_name: 'Rager';
  plan_started_at: string;
  plan_expires_at: string;
  message: string;
}

export interface CancelSubscriptionRequest {
  reason?: string;
  feedback?: string;
}

export interface CancelSubscriptionResponse {
  plan: 'pro';
  plan_status: 'canceling';
  access_until: string;
  access_until_formatted: string;
  message: string;
}

export interface ReactivateResponse {
  plan: 'pro';
  plan_status: 'active';
  message: string;
}

// Toast types
export interface ToastData {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
  duration?: number;
}

// Re-export available types
export * from './user';
export * from './call';
export * from './queue';
