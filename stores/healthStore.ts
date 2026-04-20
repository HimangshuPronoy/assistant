// Health store - manages all health tracking features
import { create } from 'zustand';
import { HealthLog, MealLog, MoodLevel } from '../types';
import { supabase } from '../lib/supabase';

interface SleepLog {
  duration: number;
  bedtime: string;
  wakeTime: string;
  timestamp: string;
}

interface HealthState {
  todayLogs: HealthLog[];
  sleepLogs: SleepLog[];
  waterCount: number;
  mealCount: number;
  moodToday: MoodLevel | null;
  sleepLogged: boolean;
  bpLogged: boolean;
  
  // Actions
  logBP: (userId: string, systolic: number, diastolic: number, pulse: number) => Promise<void>;
  logSugar: (userId: string, level: number, timing: string) => Promise<void>;
  logMeal: (userId: string, meal: MealLog) => Promise<void>;
  logWater: (userId: string) => Promise<void>;
  logSleep: (userId: string, bedtime: string, wakeTime: string) => Promise<void>;
  logMood: (userId: string, mood: MoodLevel) => Promise<void>;
  logWeight: (userId: string, weight: number) => Promise<void>;
  fetchTodayLogs: (userId: string) => Promise<void>;
  getHealthSummary: (userId: string, month: string) => Promise<any>;
}

export const useHealthStore = create<HealthState>((set, get) => ({
  todayLogs: [],
  sleepLogs: [],
  waterCount: 0,
  mealCount: 0,
  moodToday: null,
  sleepLogged: false,
  bpLogged: false,

  logBP: async (userId, systolic, diastolic, pulse) => {
    const value = JSON.stringify({ systolic, diastolic, pulse });
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'bp',
      value,
      points_earned: 10,
    }]);

    if (!error) {
      set({ bpLogged: true });
      await get().fetchTodayLogs(userId);
    }
  },

  logSugar: async (userId, level, timing) => {
    const value = JSON.stringify({ level, timing });
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'sugar',
      value,
      points_earned: 10,
    }]);

    if (!error) {
      await get().fetchTodayLogs(userId);
    }
  },

  logMeal: async (userId, meal) => {
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'meal',
      value: JSON.stringify(meal),
      points_earned: 15,
    }]);

    if (!error) {
      set((state) => ({ mealCount: state.mealCount + 1 }));
      await get().fetchTodayLogs(userId);
    }
  },

  logWater: async (userId) => {
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'water',
      value: '1',
      points_earned: 5,
    }]);

    if (!error) {
      set((state) => ({ waterCount: state.waterCount + 1 }));
      await get().fetchTodayLogs(userId);
    }
  },

  logSleep: async (userId, bedtime, wakeTime) => {
    const value = JSON.stringify({ bedtime, wakeTime });
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'sleep',
      value,
      points_earned: 20,
    }]);

    if (!error) {
      set({ sleepLogged: true });
      await get().fetchTodayLogs(userId);
    }
  },

  logMood: async (userId, mood) => {
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'mood',
      value: mood,
      points_earned: 5,
    }]);

    if (!error) {
      set({ moodToday: mood });
      await get().fetchTodayLogs(userId);
    }
  },

  logWeight: async (userId, weight) => {
    const { error } = await supabase.from('health_logs').insert([{
      user_id: userId,
      type: 'weight',
      value: weight.toString(),
      points_earned: 10,
    }]);

    if (!error) {
      await get().fetchTodayLogs(userId);
    }
  },

  fetchTodayLogs: async (userId) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const { data, error } = await supabase
      .from('health_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('timestamp', startOfDay.toISOString());

    if (!error && data) {
      // Derive counts from logs
      const waterCount = data.filter(l => l.type === 'water').length;
      const mealCount = data.filter(l => l.type === 'meal').length;
      const moodLog = data.find(l => l.type === 'mood');
      const sleepLogged = data.some(l => l.type === 'sleep');
      const bpLogged = data.some(l => l.type === 'bp');

      // Build structured sleep logs
      const sleepLogs = data
        .filter(l => l.type === 'sleep')
        .map(l => {
          try {
            const parsed = JSON.parse(l.value);
            // Calculate duration in hours from bedtime/wakeTime strings
            const [bH, bM] = (parsed.bedtime || '22:00').split(':').map(Number);
            const [wH, wM] = (parsed.wakeTime || '06:00').split(':').map(Number);
            const bedMins = bH * 60 + bM;
            const wakeMins = wH * 60 + wM;
            const duration = ((wakeMins < bedMins ? wakeMins + 1440 : wakeMins) - bedMins) / 60;
            return { duration, bedtime: parsed.bedtime, wakeTime: parsed.wakeTime, timestamp: l.timestamp };
          } catch {
            return { duration: 7, bedtime: '22:00', wakeTime: '05:00', timestamp: l.timestamp };
          }
        });

      set({ 
        todayLogs: data,
        sleepLogs,
        waterCount,
        mealCount,
        moodToday: (moodLog?.value as MoodLevel) || null,
        sleepLogged,
        bpLogged
      });
    }
  },

  getHealthSummary: async (userId, month) => {
    // This would normally be a complex RPC call or aggregated query
    return null;
  },
}));
