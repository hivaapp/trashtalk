// Matches individual call in GET /calls response
export interface CallSession {
  id: string;
  stranger_name: string;
  stranger_number: number;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  duration_formatted: string;
  date_formatted: string;
  date_relative: string;
  plan_used: 'free' | 'pro';
  plan_label: string;
  max_duration_seconds: number;
  queue_wait_seconds: number;
  ended_by: 'user_a' | 'user_b' | 'timeout' | 'system';
  ended_by_me: boolean;
  my_role: 'user_a' | 'user_b';
  my_fire_reactions: number;
  partner_fire_reactions: number;
  my_rating: CallRating | null;
  is_rated: boolean;
  can_rematch: boolean;
}

// Matches GET /calls/:id response (extended detail)
export interface CallSessionDetail extends CallSession {
  started_at_formatted: string;
  ended_at_formatted: string;
  queue_wait_formatted: string;
  ended_by_label: string;
  can_report: boolean;
}

// Matches call_ratings data
export interface CallRating {
  rating: number;
  feedback_tags: string[];
  created_at: string;
  updated_at?: string;
}

// Matches GET /calls response
export interface CallHistoryResponse {
  calls: CallSession[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
  };
}

// Matches POST /calls/:id/rating request
export interface RateCallRequest {
  rating: number;
  feedback_tags: string[];
}

// Matches POST /calls/:id/rating response
export interface RateCallResponse {
  id: string;
  session_id: string;
  rating: number;
  feedback_tags: string[];
  created_at?: string;
  updated_at?: string;
  is_new: boolean;
}

// Matches POST /calls/:id/report request
export interface ReportCallRequest {
  reason: 'hate_speech' | 'threats' | 'personal_info' | 'continued_after_stop' | 'other';
  details?: string;
}

// Matches POST /calls/:id/report response
export interface ReportCallResponse {
  id: string;
  status: 'pending';
  message: string;
}

// Matches POST /calls/:id/rematch response
export interface RematchResponse {
  preferred_user_id: string;
  message: string;
  instruction: string;
}

// Matches GET /calls/active response
export interface ActiveCallResponse {
  has_active_call: boolean;
  session_id?: string;
  room_id?: string;
  stranger_name?: string;
  started_at?: string;
  max_duration_seconds?: number;
  elapsed_seconds?: number;
  remaining_seconds?: number;
}

// Matches GET /realtime/token response
export interface RealtimeTokenResponse {
  token: string;
  room_id: string;
  session_id: string;
  expires_at: string;
  ice_servers: Array<{
    urls: string[];
    username?: string;
    credential?: string;
  }>;
}
