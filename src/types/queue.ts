// All WebSocket message types (client → server)
export type ClientMessage =
  | { type: 'join_queue'; preferred_user_id: string | null }
  | { type: 'leave_queue' }
  | { type: 'end_call'; session_id: string }
  | { type: 'fire_reaction'; session_id: string }
  | { type: 'mute_toggle'; session_id: string; muted: boolean }
  | { type: 'ping' };

// All WebSocket message types (server → client)
export type ServerMessage =
  | {
      type: 'queue_joined';
      position: number;
      queue_count: number;
      avg_wait_seconds: number;
      queue_entry_id: string;
    }
  | {
      type: 'queue_update';
      position: number;
      queue_count: number;
    }
  | {
      type: 'matched';
      session_id: string;
      room_id: string;
      room_token: string;
      stranger_name: string;
      stranger_number: number;
      max_duration_seconds: number;
      partner_plan: 'free' | 'pro';
    }
  | {
      type: 'countdown';
      seconds: number;
    }
  | {
      type: 'call_started';
      session_id: string;
      started_at: string;
    }
  | {
      type: 'timer_sync';
      remaining_seconds: number;
      elapsed_seconds: number;
      total_seconds: number;
    }
  | {
      type: 'call_ending_soon';
      remaining_seconds: number;
    }
  | {
      type: 'call_ended';
      reason: 'timeout' | 'user_hung_up' | 'partner_hung_up' | 'system';
      duration_seconds: number;
      duration_formatted: string;
      session_id: string;
      can_rematch: boolean;
    }
  | { type: 'partner_disconnected' }
  | { type: 'fire_reaction_received' }
  | { type: 'partner_muted'; muted: boolean }
  | {
      type: 'error';
      message: string;
      code: string;
    }
  | { type: 'pong' };

// Queue connection states
export type QueueState =
  | 'disconnected'
  | 'connecting'
  | 'waiting'
  | 'matched'
  | 'countdown'
  | 'in_call'
  | 'call_ended'
  | 'error';

// Matches GET /queue/info response
export interface QueueInfo {
  count: number;
  avg_wait_seconds: number;
  is_live: boolean;
}
