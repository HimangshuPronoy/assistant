// Morning Routine Modal — no mock data, correct store calls
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';
import { useHealthStore } from '../../stores/healthStore';

const { width } = Dimensions.get('window');

const MOODS = [
  { id: 'great', icon: 'happy' as const, label: 'Great', color: '#30D158' },
  { id: 'good', icon: 'happy-outline' as const, label: 'Good', color: '#0A84FF' },
  { id: 'okay', icon: 'analytics' as const, label: 'Okay', color: '#FF9500' },
  { id: 'sad', icon: 'sad-outline' as const, label: 'Rough', color: '#5E5CE6' },
];

const INTENTIONS = [
  'Progress over perfection',
  'One day at a time',
  'Stay hydrated',
  'Be present',
];

export default function MorningRoutineModal() {
  const { user } = useUserStore();
  const { addPoints } = usePointsStore();
  const { logMood } = useHealthStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [intention, setIntention] = useState(INTENTIONS[0]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 40, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleNext = async () => {
    if (!user?.id) return;

    if (step === 1 && selectedMood) {
      await logMood(user.id, selectedMood as any);
      setStep(2);
    } else if (step === 2) {
      await addPoints('morning_greeting', user.id);
      setStep(3);
      setTimeout(() => router.back(), 2000);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'Friend';
  const hour = new Date().getHours();
  const greetText = hour < 12 ? `Good morning, ${firstName}!` : hour < 17 ? `Good afternoon, ${firstName}!` : `Good evening, ${firstName}!`;

  return (
    <BlurView tint="light" intensity={40} style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close-circle" size={30} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Step 1: Mood */}
        {step === 1 && (
          <View style={styles.stepWrap}>
            <View style={styles.iconCircle}>
              <Ionicons name="sunny" size={44} color="#FF9500" />
            </View>
            <Text style={styles.greeting}>{greetText}</Text>
            <Text style={styles.sub}>How are you feeling?</Text>

            <View style={styles.moodGrid}>
              {MOODS.map(m => (
                <TouchableOpacity
                  key={m.id}
                  style={[
                    styles.moodBtn,
                    selectedMood === m.id && { backgroundColor: m.color + '18' },
                  ]}
                  onPress={() => setSelectedMood(m.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={m.icon}
                    size={34}
                    color={selectedMood === m.id ? m.color : Colors.textMuted}
                  />
                  <Text style={[styles.moodLabel, selectedMood === m.id && { color: m.color }]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 2: Intention */}
        {step === 2 && (
          <View style={styles.stepWrap}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(10,132,255,0.1)' }]}>
              <Ionicons name="sparkles" size={44} color="#0A84FF" />
            </View>
            <Text style={styles.greeting}>Set an Intention</Text>
            <Text style={styles.sub}>What's your focus today?</Text>

            <View style={styles.intentionList}>
              {INTENTIONS.map(opt => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.intentionBtn, intention === opt && styles.intentionBtnActive]}
                  onPress={() => setIntention(opt)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.intentionText, intention === opt && styles.intentionTextActive]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <View style={[styles.stepWrap, { justifyContent: 'center' }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(48,209,88,0.1)' }]}>
              <Ionicons name="checkmark-circle" size={56} color="#30D158" />
            </View>
            <Text style={styles.greeting}>You're set!</Text>
            <Text style={styles.rewardText}>+3 pts earned</Text>
          </View>
        )}

        {/* CTA */}
        {step < 3 && (
          <TouchableOpacity
            style={[styles.ctaBtn, (!selectedMood && step === 1) && styles.ctaBtnDisabled]}
            onPress={handleNext}
            disabled={!selectedMood && step === 1}
            activeOpacity={0.7}
          >
            <Text style={styles.ctaBtnText}>
              {step === 1 ? 'Next' : 'Complete Routine'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </Animated.View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    width: width * 0.9,
    backgroundColor: Colors.surface,
    borderRadius: 32,
    padding: Spacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 20,
  },
  closeBtn: { position: 'absolute', top: 16, right: 16, zIndex: 10 },

  stepWrap: { width: '100%', alignItems: 'center', minHeight: 260 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,149,0,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginTop: Spacing.lg, marginBottom: Spacing.xl,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.text, letterSpacing: -0.4, textAlign: 'center' },
  sub: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.xl, textAlign: 'center' },

  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, width: '100%' },
  moodBtn: {
    width: '45%', aspectRatio: 1,
    backgroundColor: Colors.background,
    borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  moodLabel: { marginTop: 8, fontSize: 13, fontWeight: '700', color: Colors.textSecondary },

  intentionList: { width: '100%', gap: 10 },
  intentionBtn: {
    width: '100%', padding: Spacing.lg,
    backgroundColor: Colors.background,
    borderRadius: 12,
  },
  intentionBtnActive: { backgroundColor: 'rgba(0,0,0,0.05)' },
  intentionText: { fontSize: 15, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
  intentionTextActive: { color: Colors.text, fontWeight: '700' },

  rewardText: { fontSize: 20, color: Colors.success, fontWeight: '800', marginTop: Spacing.md },

  ctaBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.primary, // Black
    width: '100%', padding: Spacing.lg,
    borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: Spacing.xl,
  },
  ctaBtnDisabled: { backgroundColor: Colors.surfaceBorder },
  ctaBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
