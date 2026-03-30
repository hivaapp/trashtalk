import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import type { UserProfile, UpdateProfileRequest, UpdateProfileResponse } from '../types';

interface UserContextType {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<UpdateProfileResponse>;
  checkDisplayName: (name: string) => Promise<boolean>;
}

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user: authUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!authUser) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) throw error;

      if (data) {
        // Calculate member since formatted
        const createdDate = new Date(data.created_at);
        const memberSinceFormatted = createdDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        
        // Map data to UserProfile interface
        const mappedProfile: UserProfile = {
          id: data.id,
          email: data.email,
          email_masked: data.email.replace(/(.{1})(.*)(@.*)/, '$1***$3'),
          display_name: data.display_name || 'U',
          avatar_letter: data.avatar_letter || (data.display_name ? data.display_name[0].toUpperCase() : 'U'),
          plan: data.plan as 'free' | 'pro',
          plan_status: data.plan_status || 'none',
          plan_started_at: data.plan_started_at,
          plan_expires_at: data.plan_expires_at,
          plan_cancel_at: data.plan_cancel_at,
          preferred_language: data.preferred_language || 'en-US',
          default_call_duration: data.default_call_duration || 5,
          auto_rematch: data.auto_rematch || false,
          push_notifications: data.push_notifications || false,
          email_updates: data.email_updates || false,
          marketing_emails: data.marketing_emails || false,
          is_verified: data.is_verified || false,
          stats: {
            total_calls: data.total_calls || 0,
            total_minutes: data.total_minutes || 0,
            member_since: data.created_at,
            member_since_formatted: memberSinceFormatted,
          },
          today: {
            calls_made: 0, // In a real app, this might come from a different query or count
            total_seconds: 0,
            total_minutes_formatted: '0m 0s',
            avg_rating: 0,
            fire_reactions_sent: 0,
            fire_reactions_received: 0,
          },
          subscription: {
            plan: data.plan as 'free' | 'pro',
            plan_name: data.plan === 'pro' ? 'Rager' : 'Venter',
            status: data.plan_status || 'none',
            next_billing_date: data.plan_expires_at,
            next_billing_date_formatted: data.plan_expires_at ? new Date(data.plan_expires_at).toLocaleDateString() : null,
            payment_method: null,
            limits: {
              max_call_duration_seconds: data.plan === 'pro' ? 1800 : 300,
              max_call_duration_label: data.plan === 'pro' ? '30 minutes' : '5 minutes',
              can_rematch: data.plan === 'pro',
              priority_queue: data.plan === 'pro',
              rage_stats: data.plan === 'pro',
              daily_call_limit: null,
            },
          },
          created_at: data.created_at,
        };
        setProfile(mappedProfile);
      }
    } catch (err) {
      setError('Failed to fetch user profile');
      console.error('refreshProfile error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [authUser]);

  const updateProfile = useCallback(async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
    if (!authUser) throw new Error('Not authenticated');

    const dbUpdates: any = {};
    if (data.display_name) dbUpdates.display_name = data.display_name;
    if (data.preferred_language) dbUpdates.preferred_language = data.preferred_language;
    if (data.default_call_duration) dbUpdates.default_call_duration = data.default_call_duration;
    if (data.auto_rematch !== undefined) dbUpdates.auto_rematch = data.auto_rematch;
    if (data.push_notifications !== undefined) dbUpdates.push_notifications = data.push_notifications;
    if (data.email_updates !== undefined) dbUpdates.email_updates = data.email_updates;
    if (data.marketing_emails !== undefined) dbUpdates.marketing_emails = data.marketing_emails;

    const { error: dbError } = await supabase
      .from('profiles')
      .update(dbUpdates)
      .eq('id', authUser.id);

    if (dbError) throw dbError;

    // Refresh local state
    await refreshProfile();

    return {
      success: true,
      ...dbUpdates,
      updated_at: new Date().toISOString()
    } as unknown as UpdateProfileResponse;
  }, [authUser, refreshProfile]);

  const checkDisplayName = useCallback(async (name: string): Promise<boolean> => {
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('display_name', name)
      .single();
    
    return !data; // available if not found
  }, []);

  // Fetch profile when auth state changes
  useEffect(() => {
    if (isAuthenticated) {
      refreshProfile();
    } else {
      setProfile(null);
      setError(null);
    }
  }, [isAuthenticated, refreshProfile]);

  return (
    <UserContext.Provider value={{ profile, isLoading, error, refreshProfile, updateProfile, checkDisplayName }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside UserProvider');
  return ctx;
}
