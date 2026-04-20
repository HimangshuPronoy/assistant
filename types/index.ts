// Type definitions for the Wellness app

export interface User {
  id: string;
  name: string;
  email: string;
  photo_url: string | null;
  health_conditions: string[];
  news_niches: string[];
  news_format: 'audio' | 'cards';
  workout_baseline: string;
  timezone: string;
  intention_word_enabled: boolean;
  night_lock_time: string | null; // "22:00" format
  grace_days_used: number;
  bonus_grace_days: number;
  onboarding_completed: boolean;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  invite_code: string;
  max_members: number;
  created_by: string;
  created_at: string;
  members?: GroupMember[];
}

export interface GroupMember {
  group_id: string;
  user_id: string;
  user_name: string;
  user_photo: string | null;
  monthly_points: number;
  rank: number;
  rank_status: RankStatus;
  joined_at: string;
  last_active: string;
  grace_day_active: boolean;
}

export type RankStatus = 'Champion' | 'Elite' | 'Contender' | 'Active' | 'Slipping' | 'Ghost';

export interface PointsLog {
  id: string;
  user_id: string;
  action: PointAction;
  points: number;
  multiplier: number;
  timestamp: string;
  month_period: string; // "2026-04"
}

export type PointAction =
  | 'morning_greeting'
  | 'news_read'
  | 'bp_log'
  | 'sugar_log'
  | 'meal_log'
  | 'water_confirmation'
  | 'sleep_log'
  | 'mood_checkin'
  | 'workout_selfie'
  | 'focus_mode'
  | 'night_lock'
  | 'streak_bonus_7'
  | 'streak_bonus_14'
  | 'challenge_3day'
  | 'challenge_7day'
  | 'challenge_30day'
  | 'skip_workout'
  | 'dismiss_7h_warning'
  | 'miss_health_logs'
  | 'abandon_challenge';

export interface HealthLog {
  id: string;
  user_id: string;
  type: HealthLogType;
  value: string; // JSON string for complex values
  timestamp: string;
  points_earned: number;
}

export type HealthLogType = 'bp' | 'sugar' | 'meal' | 'water' | 'sleep' | 'mood' | 'weight';

export interface MealLog {
  meal_type: 'breakfast' | 'lunch' | 'dinner';
  description: string;
  is_junk: boolean;
  tags: string[];
}

export type MoodLevel = 'sad' | 'okay' | 'good' | 'great';

export interface Workout {
  id: string;
  user_id: string;
  pushups: number | null;
  weight_lifted: number | null;
  duration_minutes: number;
  type: string;
  selfie_url: string | null;
  selfie_verified: boolean;
  scene_detected: string | null;
  timestamp: string;
}

export interface Challenge {
  id: string;
  group_id: string | null; // null = personal
  creator_id: string;
  title: string;
  type: ChallengeType;
  duration_days: number;
  start_date: string;
  end_date: string;
  status: 'active' | 'completed' | 'abandoned';
  participants?: ChallengeParticipant[];
}

export type ChallengeType = 'junk_food' | 'alcohol' | 'steps' | 'sleep_time' | 'water' | 'custom';

export interface ChallengeParticipant {
  challenge_id: string;
  user_id: string;
  user_name: string;
  status: 'active' | 'completed' | 'abandoned';
  days_completed: number;
  proof_url: string | null;
  completed_at: string | null;
}

export interface Streak {
  user_id: string;
  type: string; // 'workout', 'water', 'sleep', etc.
  current_count: number;
  last_date: string;
  best_count: number;
}

export interface GraceDay {
  user_id: string;
  month_period: string;
  used_count: number;
  bonus_earned: boolean;
  last_used_date: string | null;
}

export interface ActivityFeedItem {
  id: string;
  group_id: string;
  user_id: string;
  user_name: string;
  user_photo: string | null;
  action: string;
  detail: string;
  points: number;
  timestamp: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  duration_minutes: 25 | 45 | 60;
  completed: boolean;
  started_at: string;
  ended_at: string | null;
}

export interface MonthlyReport {
  id: string;
  user_id: string;
  month: string;
  health_summary: {
    bp_readings: number;
    avg_meals_per_day: number;
    avg_water_per_day: number;
    avg_sleep_hours: number;
    mood_average: number;
    hydration_score: number;
  };
  fitness_summary: {
    total_workouts: number;
    total_pushups: number;
    avg_duration: number;
    weight_change: number | null;
  };
  screen_summary: {
    avg_daily_hours: number;
    focus_sessions: number;
    night_locks_respected: number;
    trend: 'up' | 'down' | 'stable';
  };
  points_summary: {
    total_earned: number;
    total_lost: number;
    net_points: number;
    rank: number;
    rank_status: RankStatus;
  };
  ai_insight: string;
  pdf_url: string | null;
}

export interface Badge {
  user_id: string;
  type: 'champion' | 'elite' | 'contender';
  month_period: string;
  group_name: string;
}

export interface NotificationSchedule {
  id: string;
  user_id: string;
  type: string;
  time: string; // "HH:MM"
  enabled: boolean;
  days: number[]; // 0-6 (Sun-Sat)
}

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  image_url: string | null;
  published_at: string;
  niche: string;
}
