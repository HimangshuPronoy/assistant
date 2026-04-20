// Sleep Log Modal
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';
import { usePointsStore } from '../../stores/pointsStore';

const BEDTIMES = ['9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM', '11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM', '1:00 AM', '1:30 AM', '2:00 AM'];
const WAKETIMES = ['5:00 AM', '5:30 AM', '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM'];

export default function SleepLogModal() {
  const { user } = useUserStore();
  const { sleepLogged, logSleep } = useHealthStore();
  const { addPoints } = usePointsStore();
  const [bedtime, setBedtime] = useState('11:00 PM');
  const [wakeTime, setWakeTime] = useState('7:00 AM');
  const [loading, setLoading] = useState(false);

  const handleLog = async () => {
    if (!user?.id) return;
    setLoading(true);
    await logSleep(user.id, bedtime, wakeTime);
    await addPoints('sleep_log', user.id);
    setLoading(false);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <View style={styles.content}>
        <Text style={styles.title}>😴 Sleep Log</Text>
        <Text style={styles.subtitle}>What time did you sleep?</Text>

        {/* Bedtime Selector */}
        <Text style={styles.label}>🌙 Bedtime</Text>
        <View style={styles.timeGrid}>
          {BEDTIMES.map((time) => (
            <TouchableOpacity
              key={time}
              onPress={() => setBedtime(time)}
              style={[styles.timeBtn, bedtime === time && styles.timeBtnActive]}
            >
              <Text style={[styles.timeText, bedtime === time && styles.timeTextActive]}>{time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Wake Time Selector */}
        <Text style={styles.label}>☀️ Wake Time</Text>
        <View style={styles.timeGrid}>
          {WAKETIMES.map((time) => (
            <TouchableOpacity
              key={time}
              onPress={() => setWakeTime(time)}
              style={[styles.timeBtn, wakeTime === time && styles.timeBtnActive]}
            >
              <Text style={[styles.timeText, wakeTime === time && styles.timeTextActive]}>{time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <GradientButton
          title={sleepLogged ? 'Already Logged ✓' : 'Log Sleep (+3 pts)'}
          onPress={handleLog}
          loading={loading}
          size="lg"
          gradient={[Colors.secondary, Colors.secondaryLight] as string[]}
          disabled={sleepLogged}
        />

        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'flex-end' },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceBorder, alignSelf: 'center', marginBottom: Spacing.lg },
  content: { paddingHorizontal: Spacing.xxl, paddingBottom: 40 },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: Spacing.xxl },
  label: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xxl },
  timeBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.surfaceBorder, backgroundColor: Colors.surface,
  },
  timeBtnActive: { borderColor: Colors.secondary, backgroundColor: `${Colors.secondary}15` },
  timeText: { fontSize: FontSize.xs, color: Colors.textMuted },
  timeTextActive: { color: Colors.text, fontWeight: FontWeight.semibold },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
