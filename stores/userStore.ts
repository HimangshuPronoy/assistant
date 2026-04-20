// User store - manages auth state, profile, and onboarding
import { create } from 'zustand';
import { User } from '../types';
import { supabase } from '../lib/supabase';

interface UserState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  signup: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  completeOnboarding: (data: {
    health_conditions: string[];
    news_niches: string[];
    news_format: 'audio' | 'cards';
    workout_baseline: string;
  }) => Promise<void>;
  fetchUser: () => Promise<void>;
}



export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

  login: async (email, password) => {
    set({ isLoading: true });
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      set({ isLoading: false });
      return { error: error.message };
    }
    
    await get().fetchUser();
    return { error: null };
  },

  signup: async (email, password, name) => {
    set({ isLoading: true });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error) {
      set({ isLoading: false });
      return { error: error.message };
    }

    // Use upsert so we never get a duplicate key error,
    // even if the DB trigger already created the row.
    if (data.user) {
      await supabase.from('profiles').upsert([{
        id: data.user.id,
        name,
        email,
        health_conditions: [],
        news_niches: [],
        onboarding_completed: false,
      }], { onConflict: 'id', ignoreDuplicates: true });
    }

    await get().fetchUser();
    return { error: null };
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return;
    
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);
      
    if (error) {
      console.error('Update profile error:', error);
      return;
    }
    
    set({ user: { ...user, ...updates } });
  },

  completeOnboarding: async (data) => {
    const { user } = get();
    if (!user) return;
    
    const updates = { ...data, onboarding_completed: true };
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);
      
    if (error) {
      console.error('Complete onboarding error:', error);
      return;
    }
    
    set({ user: { ...user, ...updates } });
  },

  fetchUser: async () => {
    set({ isLoading: true });
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (error) {
      console.error('Fetch profile error:', error);
      set({ isLoading: false });
      return;
    }

    set({ 
      user: profile, 
      isAuthenticated: true, 
      isLoading: false 
    });
  },
}));
