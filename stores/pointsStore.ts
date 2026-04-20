// Points store — live Supabase data, no mock values
import { create } from 'zustand';
import { PointsLog, PointAction, Streak } from '../types';
import { PointsConfig, StreakMultipliers } from '../constants/theme';
import { supabase } from '../lib/supabase';

interface PointsState {
  todayPoints: number;
  monthlyPoints: number;
  streaks: Streak[];
  todayLog: PointsLog[];

  addPoints: (action: PointAction, userId: string) => Promise<number>;
  fetchTodayPoints: (userId: string) => Promise<void>;
  fetchMonthlyPoints: (userId: string) => Promise<void>;
  fetchStreaks: (userId: string) => Promise<void>;
  getStreakMultiplier: (type: string) => number;
}

const getPointsForAction = (action: PointAction): number => {
  const map: Record<PointAction, number> = {
    morning_greeting: PointsConfig.morningGreeting,
    news_read: PointsConfig.newsRead,
    bp_log: PointsConfig.bpLog,
    sugar_log: PointsConfig.sugarLog,
    meal_log: PointsConfig.mealLog,
    water_confirmation: PointsConfig.waterConfirmation,
    sleep_log: PointsConfig.sleepLog,
    mood_checkin: PointsConfig.moodCheckIn,
    workout_selfie: PointsConfig.workoutWithSelfie,
    focus_mode: PointsConfig.focusMode,
    night_lock: PointsConfig.nightLockRespected,
    streak_bonus_7: PointsConfig.sevenDayStreak,
    streak_bonus_14: PointsConfig.sevenDayStreak,
    challenge_3day: PointsConfig.challenge3Day,
    challenge_7day: PointsConfig.challenge7Day,
    challenge_30day: PointsConfig.challenge30Day,
    skip_workout: PointsConfig.skipWorkout,
    dismiss_7h_warning: PointsConfig.dismiss7hWarning,
    miss_health_logs: PointsConfig.miss3HealthLogs,
    abandon_challenge: PointsConfig.abandonChallenge,
  };
  return map[action] || 0;
};

const getCurrentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const usePointsStore = create<PointsState>((set, get) => ({
  todayPoints: 0,
  monthlyPoints: 0,
  streaks: [],
  todayLog: [],

  addPoints: async (action, userId) => {
    const basePoints = getPointsForAction(action);
    const multiplier = get().getStreakMultiplier('workout');
    const finalPoints = Math.round(basePoints * multiplier);

    const { error } = await supabase.from('points_logs').insert([{
      user_id: userId,
      action,
      points: finalPoints,
      multiplier,
      month_period: getCurrentMonth(),
    }]);

    if (!error) {
      set((state) => ({
        todayPoints: state.todayPoints + finalPoints,
        monthlyPoints: state.monthlyPoints + finalPoints,
      }));
    }

    return finalPoints;
  },

  fetchTodayPoints: async (userId) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('points_logs')
      .select('points')
      .eq('user_id', userId)
      .gte('timestamp', start.toISOString());

    if (!error && data) {
      const total = data.reduce((sum, r) => sum + (r.points || 0), 0);
      set({ todayPoints: total });
    }
  },

  fetchMonthlyPoints: async (userId) => {
    const { data, error } = await supabase
      .from('points_logs')
      .select('points')
      .eq('user_id', userId)
      .eq('month_period', getCurrentMonth());

    if (!error && data) {
      const total = data.reduce((sum, r) => sum + (r.points || 0), 0);
      set({ monthlyPoints: total });
    }
  },

  fetchStreaks: async (userId) => {
    const { data, error } = await supabase
      .from('streaks')
      .select('*')
      .eq('user_id', userId);

    if (!error && data) {
      set({ streaks: data });
    }
  },

  getStreakMultiplier: (type) => {
    const streak = get().streaks.find((s) => s.type === type);
    if (!streak) return 1;
    if (streak.current_count >= 14) return StreakMultipliers[14];
    if (streak.current_count >= 7) return StreakMultipliers[7];
    return 1;
  },
}));
