// Wellness App Design System - Theme Constants (Cal AI Light Aesthetic)

export const Colors = {
  // Primary / Core
  primary: '#000000',         // True black for modern light theme primary buttons
  primaryLight: '#333333',
  primaryDark: '#000000',
  
  // Accents representing the data rings (Cal AI style)
  accent: '#FF4C4C',          // Soft punchy red (protein/workout)
  accentWarm: '#F5A623',      // Soft orange (carbs/fire)
  secondary: '#4A90E2',       // Soft blue (fat/water)
  secondaryLight: '#50E3C2',  // Soft teal/green (sleep/recovery)
  
  // Backgrounds
  background: '#F9F9FB',      // Very light gray/blue off-white background
  surface: '#FFFFFF',         // Pure white cards
  surfaceLight: '#F2F2F7',    // Slightly gray for secondary elements (like segmented control)
  surfaceBorder: '#E5E5EA',   // iOS light border separator
  
  // Text
  text: '#1C1C1E',            // Charcoal black (primary text)
  textSecondary: '#8E8E93',   // Medium gray (secondary text)
  textMuted: '#C7C7CC',       // Light gray (tertiary/placeholders)
  textInverse: '#FFFFFF',     // White text on black buttons
  
  // Status
  success: '#34C759',         // iOS Light Green
  warning: '#FF9500',         // iOS Light Orange
  error: '#FF3B30',           // iOS Light Red
  info: '#5AC8FA',            // iOS Light Blue
  
  // Points
  pointsPositive: '#34C759',
  pointsNegative: '#FF3B30',
  
  // Rank colors
  rankChampion: '#FFD60A',
  rankElite: '#8E8E93',
  rankContender: '#A2845E',
  rankActive: '#000000',
  rankSlipping: '#FF9500',
  rankGhost: '#C7C7CC',
  
  // Mood colors
  moodSad: '#4A90E2',
  moodOkay: '#F5A623',
  moodGood: '#34C759',
  moodGreat: '#FFD60A',
  
  // Overlays
  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(255, 255, 255, 0.8)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
};

export const BorderRadius = {
  sm: 8,
  md: 12, 
  lg: 16,
  xl: 20,
  xxl: 24, // Main aesthetic driver
  xxxxl: 32, // For ultra pill shapes
  full: 999,
};

export const FontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40, // Expanded for big tracker numbers
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

// Cal AI aesthetic relies heavily on extremely soft, diffused drop shadows on pure white cards
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 8,
  },
  glow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const PointsConfig = {
  morningGreeting: 3,
  newsRead: 5,
  bpLog: 4,
  sugarLog: 4,
  mealLog: 3,
  waterConfirmation: 2,
  sleepLog: 3,
  moodCheckIn: 3,
  workoutWithSelfie: 15,
  focusMode: 8,
  nightLockRespected: 5,
  sevenDayStreak: 30,
  challenge3Day: 25,
  challenge7Day: 50,
  challenge30Day: 100,
  skipWorkout: -10,
  dismiss7hWarning: -8,
  miss3HealthLogs: -5,
  abandonChallenge: -15,
  dailySoftCap: 80,
  maxWaterPerDay: 6,
  maxMealsPerDay: 3,
};

export const StreakMultipliers = {
  7: 1.5,
  14: 2.0,
};

export const RankThresholds = {
  champion: 1,
  elite: 2,
  contender: 3,
  activeMin: 4,
  activeMax: 7,
  slippingMin: 8,
  slippingMax: 9,
  ghost: 10,
};
