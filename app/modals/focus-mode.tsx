// Focus Mode Modal - 25/45/60 min timer
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Vibration } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';

const DURATIONS = [
  { minutes: 25, label: '25 min', desc: 'Quick focus' },
  { minutes: 45, label: '45 min', desc: 'Deep work' },
  { minutes: 60, label: '60 min', desc: 'Full session' },
];

export default function FocusModeModal() {
  const { user } = useUserStore();
  const { addPoints } = usePointsStore();
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [completed, setCompleted] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ])
      ).start();

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            setCompleted(true);
            Vibration.vibrate([0, 500, 200, 500]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const startTimer = () => {
    setTimeLeft(selectedDuration * 60);
    setIsRunning(true);
    setCompleted(false);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setTimeLeft(selectedDuration * 60);
  };

  const handleComplete = async () => {
    if (!user?.id) return;
    await addPoints('focus_mode', user.id);
    router.back();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progress = 1 - timeLeft / (selectedDuration * 60);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.background, '#0D0D1A'] as [string, string]}
        style={styles.gradient}
      >
        {/* Close Button */}
        {!isRunning && (
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.title}>🎯 Focus Mode</Text>
        <Text style={styles.subtitle}>
          {isRunning
            ? 'Stay focused. You got this.'
            : completed
              ? 'Session complete!'
              : 'Block distractions. Earn points.'}
        </Text>

        {/* Timer Display */}
        <Animated.View
          style={[
            styles.timerContainer,
            isRunning && { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <View style={styles.timerRing}>
            <View style={[styles.timerProgress, { /* rotation based on progress */ }]} />
            <View style={styles.timerInner}>
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              {isRunning && (
                <Text style={styles.timerLabel}>remaining</Text>
              )}
            </View>
          </View>
        </Animated.View>

        {/* Duration Selector (when not running) */}
        {!isRunning && !completed && (
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d.minutes}
                onPress={() => {
                  setSelectedDuration(d.minutes);
                  setTimeLeft(d.minutes * 60);
                }}
                style={[styles.durationBtn, selectedDuration === d.minutes && styles.durationBtnActive]}
              >
                <Text style={[styles.durationText, selectedDuration === d.minutes && styles.durationTextActive]}>
                  {d.label}
                </Text>
                <Text style={styles.durationDesc}>{d.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          {!isRunning && !completed && (
            <GradientButton
              title="Start Focus 🎯"
              onPress={startTimer}
              size="lg"
            />
          )}

          {isRunning && (
            <TouchableOpacity onPress={stopTimer} style={styles.stopBtn}>
              <Text style={styles.stopBtnText}>Give Up (no points)</Text>
            </TouchableOpacity>
          )}

          {completed && (
            <>
              <Text style={styles.completedText}>🎉 Amazing focus session!</Text>
              <GradientButton
                title="Claim +8 Points"
                onPress={handleComplete}
                size="lg"
                gradient={Colors.gradientSuccess as string[]}
              />
            </>
          )}
        </View>

        <Text style={styles.hint}>
          {isRunning
            ? "Don't leave the app — stay focused!"
            : '+8 pts for completing a session'}
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingHorizontal: Spacing.xxl, paddingTop: 60 },
  closeBtn: { position: 'absolute', top: 60, right: Spacing.xxl, zIndex: 10 },
  closeText: { fontSize: FontSize.xxl, color: Colors.textMuted },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center', marginTop: Spacing.xxl },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
  timerContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: Spacing.huge },
  timerRing: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 4,
    borderColor: `${Colors.primary}30`,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.glow,
  },
  timerProgress: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 4,
    borderColor: Colors.primary,
    borderTopColor: 'transparent',
  },
  timerInner: { alignItems: 'center' },
  timerText: {
    fontSize: 52,
    fontWeight: FontWeight.extrabold,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  timerLabel: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 4 },
  durationRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  durationBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  durationBtnActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}15` },
  durationText: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: FontWeight.bold },
  durationTextActive: { color: Colors.text },
  durationDesc: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  actionSection: { alignItems: 'center', gap: Spacing.lg },
  stopBtn: {
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  stopBtnText: { fontSize: FontSize.md, color: Colors.error, fontWeight: FontWeight.semibold },
  completedText: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.success,
    marginBottom: Spacing.lg,
  },
  hint: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl },
});
