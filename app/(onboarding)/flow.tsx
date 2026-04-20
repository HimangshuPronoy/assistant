// Onboarding Flow — 10-step psychological connection builder
// Uses progressive disclosure, personal questions, and affirmation to create
// an emotional bond before the user even reaches the dashboard.
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';

const { width } = Dimensions.get('window');

// ─── The 10 Steps ──────────────────────────────────────────────────
// Psychologically ordered: identity → vulnerability → aspiration → commitment
type StepType = 'welcome' | 'single' | 'multi' | 'text' | 'scale' | 'affirmation' | 'final';

interface Step {
  id: string;
  type: StepType;
  emoji?: string;
  headline: string;
  subtext: string;
  options?: { key: string; label: string; icon: string }[];
  placeholder?: string;
  scaleLabel?: [string, string];
}

const STEPS: Step[] = [
  {
    id: 'welcome',
    type: 'welcome',
    emoji: '👋',
    headline: "Let's get to know\neach other",
    subtext: "I'm not just another app. I want to understand who you really are — so I can actually help.",
  },
  {
    id: 'why',
    type: 'single',
    headline: "What brought you here today?",
    subtext: "Be honest. There are no wrong answers.",
    options: [
      { key: 'health', label: "I want to get healthier", icon: '🫀' },
      { key: 'accountability', label: "I need accountability", icon: '🤝' },
      { key: 'lost', label: "I feel lost and need structure", icon: '🧭' },
      { key: 'curious', label: "Just curious, honestly", icon: '🤷' },
    ],
  },
  {
    id: 'biggest_struggle',
    type: 'single',
    headline: "What's your biggest\nstruggle right now?",
    subtext: "This stays between us. Knowing this helps me support you better.",
    options: [
      { key: 'consistency', label: "Staying consistent", icon: '🔄' },
      { key: 'motivation', label: "Finding motivation", icon: '🔥' },
      { key: 'time', label: "Not enough time", icon: '⏰' },
      { key: 'overwhelm', label: "Feeling overwhelmed", icon: '😵‍💫' },
    ],
  },
  {
    id: 'affirmation_1',
    type: 'affirmation',
    emoji: '💛',
    headline: "That takes courage\nto admit",
    subtext: "Most people never get this far. You're already different.",
  },
  {
    id: 'health_conditions',
    type: 'multi',
    headline: "Any health conditions\nI should know about?",
    subtext: "Select all that apply. This helps me personalize your experience.",
    options: [
      { key: 'bp', label: 'Blood Pressure', icon: '🫀' },
      { key: 'diabetes', label: 'Diabetes', icon: '💉' },
      { key: 'anxiety', label: 'Anxiety / Stress', icon: '🧠' },
      { key: 'sleep_issues', label: 'Sleep Issues', icon: '😴' },
      { key: 'weight', label: 'Weight Management', icon: '⚖️' },
      { key: 'none', label: 'None of these', icon: '✨' },
    ],
  },
  {
    id: 'energy_level',
    type: 'scale',
    headline: "How's your energy\nbeen lately?",
    subtext: "1 = running on empty, 5 = unstoppable",
    scaleLabel: ['Exhausted', 'Thriving'],
  },
  {
    id: 'one_word',
    type: 'text',
    headline: "In one word, how do you want to feel\n3 months from now?",
    subtext: "Don't overthink it. First word that comes to mind.",
    placeholder: "e.g. Strong, Calm, Alive...",
  },
  {
    id: 'affirmation_2',
    type: 'affirmation',
    emoji: '🌱',
    headline: "I believe you\ncan get there",
    subtext: "And I'm going to help you, one day at a time.",
  },
  {
    id: 'commitment',
    type: 'single',
    headline: "How much time can you\ngive yourself daily?",
    subtext: "Even 5 minutes counts. Consistency beats intensity.",
    options: [
      { key: '5min', label: "5 minutes", icon: '⚡' },
      { key: '15min', label: "15 minutes", icon: '🎯' },
      { key: '30min', label: "30 minutes", icon: '💪' },
      { key: '60min', label: "60+ minutes", icon: '🏆' },
    ],
  },
  {
    id: 'final',
    type: 'final',
    emoji: '🚀',
    headline: "You're all set",
    subtext: "I've built your personalized experience. Let's make today count.",
  },
];

export default function OnboardingFlow() {
  const { user, completeOnboarding, updateProfile } = useUserStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [multiSelected, setMultiSelected] = useState<string[]>([]);
  const [textValue, setTextValue] = useState('');
  const [scaleValue, setScaleValue] = useState(3);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const current = STEPS[step];
  const progress = (step + 1) / STEPS.length;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
    ]).start();
  }, [step]);

  const goNext = (answer?: any) => {
    // Store answer
    if (answer !== undefined) {
      setAnswers(prev => ({ ...prev, [current.id]: answer }));
    }

    if (step < STEPS.length - 1) {
      setMultiSelected([]);
      setTextValue('');
      setScaleValue(3);
      setStep(step + 1);
    }
  };

  const handleFinish = async () => {
    // Extract structured data from answers
    const healthConditions = answers.health_conditions || [];
    await completeOnboarding({
      health_conditions: healthConditions,
      news_niches: ['general', 'health'],
      news_format: 'cards',
      workout_baseline: answers.commitment || '15min',
    });

    // Store the intention word if provided
    if (answers.one_word) {
      await updateProfile({ intention_word: answers.one_word });
    }

    router.replace('/(tabs)/home');
  };

  const handleMultiToggle = (key: string) => {
    if (key === 'none') {
      setMultiSelected(['none']);
      return;
    }
    setMultiSelected(prev => {
      const filtered = prev.filter(k => k !== 'none');
      return filtered.includes(key) ? filtered.filter(k => k !== key) : [...filtered, key];
    });
  };

  const canProceed = () => {
    if (current.type === 'multi') return multiSelected.length > 0;
    if (current.type === 'text') return textValue.trim().length > 0;
    return true;
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* Emoji */}
          {current.emoji && (
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{current.emoji}</Text>
            </View>
          )}

          {/* Headline */}
          <Text style={styles.headline}>{current.headline}</Text>
          <Text style={styles.subtext}>{current.subtext}</Text>

          {/* ─── WELCOME ─── */}
          {current.type === 'welcome' && (
            <TouchableOpacity style={styles.primaryBtn} onPress={() => goNext()} activeOpacity={0.8}>
              <Text style={styles.primaryBtnText}>Let's begin</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </TouchableOpacity>
          )}

          {/* ─── SINGLE SELECT ─── */}
          {current.type === 'single' && (
            <View style={styles.optionsList}>
              {current.options?.map(opt => (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.optionCard, Shadows.sm]}
                  onPress={() => goNext(opt.key)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.optionEmoji}>{opt.icon}</Text>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* ─── MULTI SELECT ─── */}
          {current.type === 'multi' && (
            <>
              <View style={styles.optionsList}>
                {current.options?.map(opt => {
                  const selected = multiSelected.includes(opt.key);
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[styles.optionCard, Shadows.sm, selected && styles.optionCardSelected]}
                      onPress={() => handleMultiToggle(opt.key)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.optionEmoji}>{opt.icon}</Text>
                      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{opt.label}</Text>
                      <View style={[styles.checkCircle, selected && styles.checkCircleActive]}>
                        {selected && <Ionicons name="checkmark" size={14} color="#FFF" />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TouchableOpacity
                style={[styles.primaryBtn, !canProceed() && styles.primaryBtnDisabled]}
                onPress={() => goNext(multiSelected)}
                disabled={!canProceed()}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ─── SCALE ─── */}
          {current.type === 'scale' && (
            <>
              <View style={styles.scaleContainer}>
                {[1, 2, 3, 4, 5].map(n => (
                  <TouchableOpacity
                    key={n}
                    style={[styles.scaleDot, scaleValue === n && styles.scaleDotActive]}
                    onPress={() => setScaleValue(n)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.scaleNum, scaleValue === n && styles.scaleNumActive]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {current.scaleLabel && (
                <View style={styles.scaleLabelRow}>
                  <Text style={styles.scaleLabelText}>{current.scaleLabel[0]}</Text>
                  <Text style={styles.scaleLabelText}>{current.scaleLabel[1]}</Text>
                </View>
              )}
              <TouchableOpacity style={styles.primaryBtn} onPress={() => goNext(scaleValue)} activeOpacity={0.8}>
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ─── TEXT INPUT ─── */}
          {current.type === 'text' && (
            <>
              <TextInput
                style={styles.textInput}
                value={textValue}
                onChangeText={setTextValue}
                placeholder={current.placeholder}
                placeholderTextColor={Colors.textMuted}
                autoFocus
                maxLength={30}
                autoCapitalize="words"
              />
              <TouchableOpacity
                style={[styles.primaryBtn, !canProceed() && styles.primaryBtnDisabled]}
                onPress={() => goNext(textValue.trim())}
                disabled={!canProceed()}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ─── AFFIRMATION ─── */}
          {current.type === 'affirmation' && (
            <TouchableOpacity style={styles.primaryBtn} onPress={() => goNext()} activeOpacity={0.8}>
              <Text style={styles.primaryBtnText}>Continue</Text>
            </TouchableOpacity>
          )}

          {/* ─── FINAL ─── */}
          {current.type === 'final' && (
            <TouchableOpacity style={styles.primaryBtn} onPress={handleFinish} activeOpacity={0.8}>
              <Text style={styles.primaryBtnText}>Enter my dashboard</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </TouchableOpacity>
          )}

        </Animated.View>
      </ScrollView>

      {/* Back button (hidden on first step) */}
      {step > 0 && current.type !== 'final' && (
        <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
          <Ionicons name="chevron-back" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  
  progressContainer: { paddingHorizontal: Spacing.xxl, paddingTop: 70 },
  progressTrack: { height: 4, backgroundColor: Colors.surfaceBorder, borderRadius: 2 },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },

  content: {
    paddingHorizontal: Spacing.xxl,
    paddingTop: 40,
    paddingBottom: 60,
  },

  emojiContainer: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xxl,
    ...Shadows.sm,
  },
  emoji: { fontSize: 36 },

  headline: {
    fontSize: 30,
    fontWeight: FontWeight.extrabold,
    color: Colors.text,
    letterSpacing: -0.8,
    lineHeight: 38,
    marginBottom: Spacing.md,
  },
  subtext: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.xxxl,
  },

  // Options
  optionsList: { gap: Spacing.md, marginBottom: Spacing.xxl },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  optionCardSelected: {
    backgroundColor: `${Colors.primary}08`,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  optionEmoji: { fontSize: 24 },
  optionLabel: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  optionLabelSelected: { color: Colors.primary },

  checkCircle: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: Colors.surfaceBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  checkCircleActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },

  // Scale
  scaleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  scaleDot: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...Shadows.sm,
  },
  scaleDotActive: { backgroundColor: Colors.primary },
  scaleNum: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textSecondary },
  scaleNumActive: { color: '#FFF' },
  scaleLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xxxl, paddingHorizontal: Spacing.lg },
  scaleLabelText: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.medium },

  // Text Input
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.xxxl,
    ...Shadows.sm,
  },

  // Primary Button
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  primaryBtnDisabled: { backgroundColor: Colors.surfaceBorder },
  primaryBtnText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: FontWeight.bold },

  // Back button
  backBtn: {
    position: 'absolute',
    top: 64,
    left: Spacing.lg,
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...Shadows.sm,
  },
});
