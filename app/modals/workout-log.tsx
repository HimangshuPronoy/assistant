// Workout Log Modal - Max 4 taps
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';

const WORKOUT_TYPES = [
  { key: 'gym', label: 'Gym', icon: '🏋️' },
  { key: 'run', label: 'Run', icon: '🏃' },
  { key: 'yoga', label: 'Yoga', icon: '🧘' },
  { key: 'swim', label: 'Swim', icon: '🏊' },
  { key: 'cycle', label: 'Cycle', icon: '🚴' },
  { key: 'home', label: 'Home', icon: '🏠' },
];

const DURATIONS = ['15', '30', '45', '60', '90', '120'];
const PUSHUP_COUNTS = ['0', '10', '20', '30', '50', '75', '100'];

export default function WorkoutLogModal() {
  const { user } = useUserStore();
  const { addPoints } = usePointsStore();
  const [step, setStep] = useState(1);
  const [workoutType, setWorkoutType] = useState('');
  const [duration, setDuration] = useState('');
  const [pushups, setPushups] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLog = async () => {
    if (!user?.id) return;
    setLoading(true);
    // Log workout, then navigate to selfie
    await addPoints('workout_selfie', user.id);
    setLoading(false);
    router.back();
    // Optionally navigate to selfie: router.push('/modals/selfie-verify');
  };

  const canProceed = () => {
    if (step === 1) return !!workoutType;
    if (step === 2) return !!duration;
    return true;
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>💪 Log Workout</Text>
        <Text style={styles.stepText}>Step {step} of 4 • Max 4 taps</Text>

        {/* Step Progress */}
        <View style={styles.stepRow}>
          {[1, 2, 3, 4].map((s) => (
            <View key={s} style={[styles.stepDot, s <= step && styles.stepDotActive]} />
          ))}
        </View>

        {step === 1 && (
          <>
            <Text style={styles.question}>What type of workout?</Text>
            <View style={styles.typeGrid}>
              {WORKOUT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.key}
                  onPress={() => { setWorkoutType(type.key); setStep(2); }}
                  style={[styles.typeCard, workoutType === type.key && styles.typeCardActive]}
                >
                  <Text style={styles.typeIcon}>{type.icon}</Text>
                  <Text style={styles.typeLabel}>{type.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.question}>How long? (minutes)</Text>
            <View style={styles.optionGrid}>
              {DURATIONS.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => { setDuration(d); setStep(3); }}
                  style={[styles.optionBtn, duration === d && styles.optionBtnActive]}
                >
                  <Text style={[styles.optionText, duration === d && styles.optionTextActive]}>{d}</Text>
                  <Text style={styles.optionUnit}>min</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.question}>Pushups? (optional)</Text>
            <View style={styles.optionGrid}>
              {PUSHUP_COUNTS.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => { setPushups(p); setStep(4); }}
                  style={[styles.optionBtn, pushups === p && styles.optionBtnActive]}
                >
                  <Text style={[styles.optionText, pushups === p && styles.optionTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={() => setStep(4)} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip →</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.question}>Weight lifted? (optional, kg)</Text>
            <TextInput
              value={weight}
              onChangeText={setWeight}
              placeholder="e.g., 50"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              style={styles.input}
            />

            {/* Summary */}
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Workout Summary</Text>
              <Text style={styles.summaryItem}>🏋️ Type: {workoutType}</Text>
              <Text style={styles.summaryItem}>⏱️ Duration: {duration} min</Text>
              {pushups && <Text style={styles.summaryItem}>💪 Pushups: {pushups}</Text>}
              {weight && <Text style={styles.summaryItem}>🏗️ Weight: {weight} kg</Text>}
            </View>

            <GradientButton
              title="Log Workout (+15 pts) 🔥"
              onPress={handleLog}
              loading={loading}
              size="lg"
              gradient={Colors.gradientAccent as string[]}
            />

            <TouchableOpacity
              onPress={() => {
                handleLog();
                // router.push('/modals/selfie-verify');
              }}
              style={styles.selfieBtn}
            >
              <Text style={styles.selfieBtnText}>📸 Add Selfie Verification</Text>
            </TouchableOpacity>
          </>
        )}

        {step > 1 && step < 4 && (
          <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.backStepBtn}>
            <Text style={styles.backStepText}>← Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceBorder, alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.lg },
  content: { paddingHorizontal: Spacing.xxl, paddingBottom: 40 },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center' },
  stepText: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: Spacing.lg },
  stepRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.xxl },
  stepDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.surfaceLight },
  stepDotActive: { backgroundColor: Colors.primary },
  question: { fontSize: FontSize.lg, color: Colors.text, fontWeight: FontWeight.semibold, marginBottom: Spacing.xl },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  typeCard: {
    width: '30%', aspectRatio: 1, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg, justifyContent: 'center', alignItems: 'center', gap: Spacing.sm,
  },
  typeCardActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}15` },
  typeIcon: { fontSize: 32 },
  typeLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  optionBtn: {
    width: '30%', paddingVertical: Spacing.xl, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg, alignItems: 'center',
  },
  optionBtnActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}15` },
  optionText: { fontSize: FontSize.xxl, color: Colors.textSecondary, fontWeight: FontWeight.bold },
  optionTextActive: { color: Colors.text },
  optionUnit: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  skipBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  skipText: { fontSize: FontSize.md, color: Colors.primary },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg, color: Colors.text, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, height: 56, textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  summary: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.xxl,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  summaryTitle: { fontSize: FontSize.md, color: Colors.text, fontWeight: FontWeight.semibold, marginBottom: Spacing.md },
  summaryItem: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4 },
  selfieBtn: {
    alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: `${Colors.secondary}15`, borderRadius: BorderRadius.md,
  },
  selfieBtnText: { fontSize: FontSize.md, color: Colors.secondary, fontWeight: FontWeight.semibold },
  backStepBtn: { alignItems: 'flex-start', marginTop: Spacing.lg },
  backStepText: { fontSize: FontSize.md, color: Colors.textMuted },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
