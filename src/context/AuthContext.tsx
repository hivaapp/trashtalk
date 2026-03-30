import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export interface User {
  id: string;
  displayName: string;
  email: string;
  plan: 'free' | 'pro';
  memberSince: string;
  callsToday: number;
  languagePref: string;
  callDurationPref: '3' | '5' | '10';
  autoRematch: boolean;
  notifications: {
    push: boolean;
    email: boolean;
    marketing: boolean;
  };
}

interface CallRecord {
  id: string;
  strangerId: string;
  date: string;
  duration: string;
  durationSeconds: number;
  rating: number | null;
  planUsed: 'free' | 'pro';
  queueWait: string;
  startTime: string;
  endTime: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  deleteAccount: () => void;
  updateUser: (updates: Partial<User>) => void;
  callHistory: CallRecord[];
  addCallRecord: (record: CallRecord) => void;
  updateCallRating: (id: string, rating: number) => void;
  authIntent: string | null;
  setAuthIntent: (intent: string | null) => void;
  
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
  showAuthModal: boolean;
  authModalTab: 'login' | 'signup';
  openAuthModal: (tab?: 'login' | 'signup', intent?: string) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [callHistory, setCallHistory] = useState<CallRecord[]>(() => {
    const stored = localStorage.getItem('rr_calls');
    return stored ? JSON.parse(stored) : [];
  });
  const [authIntent, setAuthIntent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const clearAuthError = () => setAuthError(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login');
  
  const openAuthModal = (tab: 'login' | 'signup' = 'login', intent?: string) => {
    setAuthModalTab(tab);
    if (intent) setAuthIntent(intent);
    setShowAuthModal(true);
  };
  
  const closeAuthModal = () => setShowAuthModal(false);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user);
      } else {
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        await fetchProfile(session.user);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('rr_calls', JSON.stringify(callHistory));
  }, [callHistory]);

  const fetchProfile = async (supabaseUser: SupabaseUser) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      if (error) throw error;

      if (data) {
        const mappedUser: User = {
          id: data.id,
          displayName: data.display_name || supabaseUser.email?.split('@')[0] || 'User',
          email: data.email,
          plan: data.plan as 'free' | 'pro',
          memberSince: new Date(data.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
          callsToday: data.total_calls || 0,
          languagePref: data.preferred_language || 'en-US',
          callDurationPref: String(data.default_call_duration) as '3' | '5' | '10',
          autoRematch: data.auto_rematch,
          notifications: {
            push: data.push_notifications,
            email: data.email_updates,
            marketing: data.marketing_emails,
          },
        };
        setUser(mappedUser);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string): Promise<void> => {
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signUp = async (name: string, email: string, password: string): Promise<void> => {
    setAuthError(null);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
        },
      },
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const deleteAccount = async () => {
    // Note: Supabase deletion typically requires an edge function or admin API
    // For now we just logout and simulate it to match UI expectations if desired
    await signOut();
    setCallHistory([]);
    localStorage.removeItem('rr_calls');
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;

    // Database mapping
    const dbUpdates: any = {};
    if (updates.displayName) dbUpdates.display_name = updates.displayName;
    if (updates.languagePref) dbUpdates.preferred_language = updates.languagePref;
    if (updates.callDurationPref) dbUpdates.default_call_duration = parseInt(updates.callDurationPref);
    if (updates.autoRematch !== undefined) dbUpdates.auto_rematch = updates.autoRematch;
    if (updates.notifications) {
      if (updates.notifications.push !== undefined) dbUpdates.push_notifications = updates.notifications.push;
      if (updates.notifications.email !== undefined) dbUpdates.email_updates = updates.notifications.email;
      if (updates.notifications.marketing !== undefined) dbUpdates.marketing_emails = updates.notifications.marketing;
    }

    const { error } = await supabase
      .from('profiles')
      .update(dbUpdates)
      .eq('id', user.id);

    if (error) {
      console.error('Error updating profile:', error);
      throw error;
    } else {
      setUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const addCallRecord = (record: CallRecord) => {
    setCallHistory(prev => [record, ...prev]);
  };

  const updateCallRating = (id: string, rating: number) => {
    setCallHistory(prev => prev.map(c => c.id === id ? { ...c, rating } : c));
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login: signIn,
      signup: signUp,
      logout: signOut,
      deleteAccount,
      updateUser,
      callHistory,
      addCallRecord,
      updateCallRating,
      authIntent,
      setAuthIntent,
      isLoading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      authError,
      clearAuthError,
      showAuthModal,
      authModalTab,
      openAuthModal,
      closeAuthModal,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
