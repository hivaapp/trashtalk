// Matches GET /user/me response exactly
export interface UserProfile {
  id: string;
  email: string;
  email_masked: string;
  display_name: string;
  avatar_letter: string;

  plan: 'free' | 'pro';
  plan_status: 'active' | 'canceling' | 'expired' | 'none';
  plan_started_at: string | null;
  plan_expires_at: string | null;
  plan_cancel_at: string | null;

  preferred_language: string;
  default_call_duration: 3 | 5 | 10;
  auto_rematch: boolean;

  push_notifications: boolean;
  email_updates: boolean;
  marketing_emails: boolean;

  is_verified: boolean;

  stats: {
    total_calls: number;
    total_minutes: number;
    member_since: string;
    member_since_formatted: string;
  };

  today: {
    calls_made: number;
    total_seconds: number;
    total_minutes_formatted: string;
    avg_rating: number;
    fire_reactions_sent: number;
    fire_reactions_received: number;
  };

  subscription: {
    plan: 'free' | 'pro';
    plan_name: 'Venter' | 'Rager';
    status: 'active' | 'canceling' | 'expired' | 'none';
    next_billing_date: string | null;
    next_billing_date_formatted: string | null;
    payment_method: {
      brand: string;
      last4: string;
      exp_month: number;
      exp_year: number;
    } | null;
    limits: {
      max_call_duration_seconds: number;
      max_call_duration_label: string;
      can_rematch: boolean;
      priority_queue: boolean;
      rage_stats: boolean;
      daily_call_limit: number | null;
    };
  };

  created_at: string;
}

// Matches PATCH /user/me request
export interface UpdateProfileRequest {
  display_name?: string;
  preferred_language?: string;
  default_call_duration?: 3 | 5 | 10;
  auto_rematch?: boolean;
  push_notifications?: boolean;
  email_updates?: boolean;
  marketing_emails?: boolean;
}

// Matches PATCH /user/me response
export interface UpdateProfileResponse {
  display_name: string;
  preferred_language: string;
  default_call_duration: number;
  auto_rematch: boolean;
  push_notifications: boolean;
  email_updates: boolean;
  marketing_emails: boolean;
  updated_at: string;
}

// Matches GET /user/display-name/check response
export interface DisplayNameCheck {
  name: string;
  available: boolean;
}

// Matches GET /user/stats response (pro only)
export interface RageStats {
  all_time: {
    total_calls: number;
    total_minutes: number;
    total_hours_formatted: string;
    avg_rating_given: number;
    avg_rating_received: number;
    longest_call_seconds: number;
    longest_call_formatted: string;
    shortest_call_seconds: number;
    total_fire_sent: number;
    total_fire_received: number;
    unique_strangers: number;
  };
  streaks: {
    current_streak_days: number;
    longest_streak_days: number;
  };
  top_feedback_received: Array<{ tag: string; count: number }>;
  daily_calls_30d: Array<{ date: string; calls: number }>;
  busiest_day: string;
  busiest_hour: number;
}
