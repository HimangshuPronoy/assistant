// Mood Check-in Modal
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton, MoodSelector } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';
import { usePointsStore } from '../../stores/pointsStore';
import { MoodLevel } from '../../types';

export default function MoodCheckinModal() {
  const { user } = useUserStore();
  const { moodToday, logMood } = useHealthStore();
  const { addPoints } = usePointsStore();
  const [selected, setSelected] = useState<string | null>(moodToday);
  const [loading, setLoading] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }).start();
  }, []);

  const handleLog = async () => {
    if (!selected || !user?.id) return;
    setLoading(true);
    await logMood(user.id, selected as MoodLevel);
    await addPoints('mood_checkin', user.id);
    setLoading(false);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.title}>🎭 How are you feeling?</Text>
        <Text style={styles.subtitle}>Your nightly mood check-in</Text>

        <View style={styles.moodSection}>
          <MoodSelector selected={selected} onSelect={setSelected} />
        </View>

        {selected && (
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedText}>
              {selected === 'sad' && "It's okay to have tough days. Tomorrow is a new start. 💙"}
              {selected === 'okay' && "Steady days count too. You showed up! 🌟"}
              {selected === 'good' && "Great to hear! Keep the momentum going! ✨"}
              {selected === 'great' && "Amazing! Your energy is contagious! 🔥"}
            </Text>
          </View>
        )}

        <GradientButton
          title={moodToday ? 'Already Logged ✓' : `Log Mood (+3 pts)`}
          onPress={handleLog}
          loading={loading}
          size="lg"
          disabled={!selected || !!moodToday}
        />

        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'flex-end' },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceBorder, alignSelf: 'center', marginBottom: Spacing.lg },
  content: { paddingHorizontal: Spacing.xxl, paddingBottom: 40 },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: Spacing.xxxl },
  moodSection: { marginBottom: Spacing.xxl },
  selectedInfo: {
    backgroundColor: `${Colors.primary}10`, borderRadius: BorderRadius.md, padding: Spacing.lg,
    marginBottom: Spacing.xxl, borderLeftWidth: 3, borderLeftColor: Colors.primary,
  },
  selectedText: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
