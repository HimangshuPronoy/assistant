// Reusable UI Components for the Wellness App
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ActivityIndicator,
  TextInput,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ============================================
// GRADIENT BUTTON
// ============================================
interface GradientButtonProps {
  title: string;
  onPress: () => void;
  gradient?: string[];
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  gradient = Colors.gradientPrimary as string[],
  disabled = false,
  loading = false,
  size = 'md',
  icon,
  style,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const heights = { sm: 40, md: 52, lg: 60 };
  const fontSizes = { sm: FontSize.sm, md: FontSize.md, lg: FontSize.lg };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={disabled ? [Colors.surfaceLight, Colors.surface] : gradient as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradientButton,
            { height: heights[size] },
            Shadows.md,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <View style={styles.buttonContent}>
              {icon && <View style={{ marginRight: Spacing.sm }}>{icon}</View>}
              <Text style={[styles.buttonText, { fontSize: fontSizes[size] }]}>
                {title}
              </Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================
// GLASS CARD
// ============================================
interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  gradient?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  onPress,
  gradient = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (onPress) {
      Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
    }
  };

  const content = gradient ? (
    <LinearGradient
      colors={Colors.gradientCard as [string, string, ...string[]]}
      style={[styles.glassCard, style]}
    >
      {children}
    </LinearGradient>
  ) : (
    <View style={[styles.glassCard, style]}>{children}</View>
  );

  if (onPress) {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
        >
          {content}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return content;
};

// ============================================
// POINTS BADGE
// ============================================
interface PointsBadgeProps {
  points: number;
  size?: 'sm' | 'md' | 'lg';
  showPlus?: boolean;
}

export const PointsBadge: React.FC<PointsBadgeProps> = ({
  points,
  size = 'md',
  showPlus = true,
}) => {
  const isPositive = points >= 0;
  const sizes = { sm: 24, md: 32, lg: 44 };
  const fontSizes = { sm: FontSize.xs, md: FontSize.sm, lg: FontSize.lg };

  return (
    <View
      style={[
        styles.pointsBadge,
        {
          backgroundColor: isPositive
            ? `${Colors.pointsPositive}20`
            : `${Colors.pointsNegative}20`,
          height: sizes[size],
          paddingHorizontal: size === 'sm' ? Spacing.sm : Spacing.md,
        },
      ]}
    >
      <Text
        style={[
          styles.pointsText,
          {
            color: isPositive ? Colors.pointsPositive : Colors.pointsNegative,
            fontSize: fontSizes[size],
          },
        ]}
      >
        {showPlus && isPositive ? '+' : ''}
        {points} pts
      </Text>
    </View>
  );
};

// ============================================
// STREAK INDICATOR
// ============================================
interface StreakIndicatorProps {
  count: number;
  type: string;
  multiplier?: number;
}

export const StreakIndicator: React.FC<StreakIndicatorProps> = ({
  count,
  type,
  multiplier = 1,
}) => {
  const fireAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (count >= 7) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(fireAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(fireAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [count]);

  return (
    <View style={styles.streakContainer}>
      <Animated.Text
        style={[
          styles.streakEmoji,
          count >= 7 && {
            transform: [
              { scale: fireAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
            ],
          },
        ]}
      >
        🔥
      </Animated.Text>
      <Text style={styles.streakCount}>{count}</Text>
      {multiplier > 1 && (
        <View style={styles.multiplierBadge}>
          <Text style={styles.multiplierText}>{multiplier}×</Text>
        </View>
      )}
    </View>
  );
};

// ============================================
// STAT CARD
// ============================================
interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color?: string;
  subtitle?: string;
  onPress?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  color = Colors.primary,
  subtitle,
  onPress,
}) => {
  return (
    <GlassCard onPress={onPress} style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
        <Text style={styles.statIconText}>{icon}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </GlassCard>
  );
};

// ============================================
// INPUT FIELD
// ============================================
interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  style?: ViewStyle;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  style,
}) => {
  return (
    <View style={[styles.inputContainer, style]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={[styles.inputField, error && styles.inputError]}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

// ============================================
// PROGRESS RING
// ============================================
interface ProgressRingProps {
  progress: number; // 0-1
  size?: number;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 80,
  strokeWidth = 6,
  color = Colors.primary,
  children,
}) => {
  const animatedProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={[styles.progressRing, { width: size, height: size }]}>
      <View
        style={[
          styles.progressRingTrack,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: `${color}20`,
          },
        ]}
      />
      <View
        style={[
          styles.progressRingFill,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: color,
            borderTopColor: 'transparent',
            borderRightColor: progress > 0.25 ? color : 'transparent',
            borderBottomColor: progress > 0.5 ? color : 'transparent',
            borderLeftColor: progress > 0.75 ? color : 'transparent',
            transform: [{ rotate: `${progress * 360 - 90}deg` }],
          },
        ]}
      />
      <View style={styles.progressRingContent}>{children}</View>
    </View>
  );
};

// ============================================
// SECTION HEADER
// ============================================
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
}) => {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
      </View>
      {action && (
        <TouchableOpacity onPress={action.onPress}>
          <Text style={styles.sectionAction}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// ============================================
// CHIP / TAG
// ============================================
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  icon?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  color = Colors.primary,
  icon,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        selected && { backgroundColor: `${color}30`, borderColor: color },
      ]}
    >
      {icon && <Text style={styles.chipIcon}>{icon}</Text>}
      <Text style={[styles.chipText, selected && { color }]}>{label}</Text>
    </TouchableOpacity>
  );
};

// ============================================
// RANK BADGE
// ============================================
interface RankBadgeProps {
  rank: number;
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RankBadge: React.FC<RankBadgeProps> = ({
  rank,
  status,
  size = 'md',
}) => {
  const colorMap: Record<string, string> = {
    Champion: Colors.rankChampion,
    Elite: Colors.rankElite,
    Contender: Colors.rankContender,
    Active: Colors.rankActive,
    Slipping: Colors.rankSlipping,
    Ghost: Colors.rankGhost,
  };

  const color = colorMap[status] || Colors.textMuted;
  const sizes = { sm: 28, md: 36, lg: 48 };
  const s = sizes[size];

  return (
    <View style={[styles.rankBadge, { width: s, height: s, borderColor: color }]}>
      <Text style={[styles.rankNumber, { color, fontSize: size === 'lg' ? FontSize.lg : FontSize.sm }]}>
        {rank}
      </Text>
    </View>
  );
};

// ============================================
// MOOD EMOJI SELECTOR
// ============================================
interface MoodSelectorProps {
  selected: string | null;
  onSelect: (mood: string) => void;
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({ selected, onSelect }) => {
  const moods = [
    { key: 'sad', emoji: '😢', label: 'Sad', color: Colors.moodSad },
    { key: 'okay', emoji: '😐', label: 'Okay', color: Colors.moodOkay },
    { key: 'good', emoji: '😊', label: 'Good', color: Colors.moodGood },
    { key: 'great', emoji: '🤩', label: 'Great', color: Colors.moodGreat },
  ];

  return (
    <View style={styles.moodContainer}>
      {moods.map((mood) => (
        <TouchableOpacity
          key={mood.key}
          onPress={() => onSelect(mood.key)}
          style={[
            styles.moodItem,
            selected === mood.key && {
              backgroundColor: `${mood.color}20`,
              borderColor: mood.color,
            },
          ]}
        >
          <Text style={styles.moodEmoji}>{mood.emoji}</Text>
          <Text
            style={[
              styles.moodLabel,
              selected === mood.key && { color: mood.color },
            ]}
          >
            {mood.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ============================================
// STYLES
// ============================================
const styles = StyleSheet.create({
  gradientButton: {
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.text,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  glassCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    padding: Spacing.lg,
    ...Shadows.sm,
  },
  pointsBadge: {
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsText: {
    fontWeight: FontWeight.bold,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  streakEmoji: {
    fontSize: 20,
  },
  streakCount: {
    color: Colors.accentWarm,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  multiplierBadge: {
    backgroundColor: `${Colors.accentWarm}30`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  multiplierText: {
    color: Colors.accentWarm,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  statCard: {
    width: (SCREEN_WIDTH - Spacing.lg * 3) / 2,
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statIconText: {
    fontSize: 22,
  },
  statValue: {
    color: Colors.text,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  statSubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  inputField: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    color: Colors.text,
    fontSize: FontSize.md,
    height: 52,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
  progressRing: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRingTrack: {
    position: 'absolute',
  },
  progressRingFill: {
    position: 'absolute',
  },
  progressRingContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  sectionSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  sectionAction: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
    gap: Spacing.xs,
  },
  chipIcon: {
    fontSize: 16,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  rankBadge: {
    borderWidth: 2,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankNumber: {
    fontWeight: FontWeight.bold,
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  moodItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  moodLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
});
