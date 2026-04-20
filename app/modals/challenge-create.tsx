// Challenge Create Modal
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton } from '../../components/ui';

const CHALLENGE_TYPES = [
  { key: 'junk_food', label: 'No Junk Food', icon: '🚫🍔', desc: 'Avoid fast food and sweets' },
  { key: 'alcohol', label: 'No Alcohol', icon: '🚫🍺', desc: 'Stay sober for the duration' },
  { key: 'steps', label: '10K Steps', icon: '🚶', desc: 'Walk 10,000 steps daily' },
  { key: 'sleep_time', label: 'Sleep Early', icon: '😴', desc: 'In bed before 11pm' },
  { key: 'water', label: '8 Glasses', icon: '💧', desc: 'Drink 8 glasses of water daily' },
  { key: 'custom', label: 'Custom', icon: '✏️', desc: 'Create your own challenge' },
];

const DURATIONS = [
  { days: 3, label: '3 days', reward: '+25 pts' },
  { days: 7, label: '7 days', reward: '+50 pts' },
  { days: 14, label: '14 days', reward: '+75 pts' },
  { days: 30, label: '30 days', reward: '+100 pts' },
];

export default function ChallengeCreateModal() {
  const [type, setType] = useState('');
  const [duration, setDuration] = useState(7);
  const [isGroup, setIsGroup] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    // Create challenge in Supabase
    setTimeout(() => {
      setLoading(false);
      router.back();
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>🎯 Create Challenge</Text>
        <Text style={styles.subtitle}>Challenge yourself or your group</Text>

        {/* Scope Toggle */}
        <View style={styles.scopeRow}>
          <TouchableOpacity
            onPress={() => setIsGroup(false)}
            style={[styles.scopeBtn, !isGroup && styles.scopeBtnActive]}
          >
            <Text style={[styles.scopeText, !isGroup && styles.scopeTextActive]}>👤 Personal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setIsGroup(true)}
            style={[styles.scopeBtn, isGroup && styles.scopeBtnActive]}
          >
            <Text style={[styles.scopeText, isGroup && styles.scopeTextActive]}>👥 Group</Text>
          </TouchableOpacity>
        </View>

        {/* Challenge Type */}
        <Text style={styles.sectionLabel}>Challenge Type</Text>
        <View style={styles.typeGrid}>
          {CHALLENGE_TYPES.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setType(t.key)}
              style={[styles.typeCard, type === t.key && styles.typeCardActive]}
            >
              <Text style={styles.typeIcon}>{t.icon}</Text>
              <Text style={[styles.typeLabel, type === t.key && { color: Colors.text }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {type === 'custom' && (
          <TextInput
            value={customTitle}
            onChangeText={setCustomTitle}
            placeholder="Challenge title..."
            placeholderTextColor={Colors.textMuted}
            style={styles.customInput}
          />
        )}

        {/* Duration */}
        <Text style={styles.sectionLabel}>Duration</Text>
        <View style={styles.durationRow}>
          {DURATIONS.map((d) => (
            <TouchableOpacity
              key={d.days}
              onPress={() => setDuration(d.days)}
              style={[styles.durationBtn, duration === d.days && styles.durationBtnActive]}
            >
              <Text style={[styles.durationDays, duration === d.days && { color: Colors.text }]}>{d.label}</Text>
              <Text style={[styles.durationReward, duration === d.days && { color: Colors.success }]}>{d.reward}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Warning */}
        <View style={styles.warningCard}>
          <Text style={styles.warningText}>⚠️ Abandoning costs -15 pts. Complete it!</Text>
        </View>

        <GradientButton
          title="Start Challenge"
          onPress={handleCreate}
          loading={loading}
          size="lg"
          gradient={Colors.gradientSecondary as string[]}
          disabled={!type}
        />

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
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: Spacing.xxl },
  scopeRow: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: 4, marginBottom: Spacing.xxl },
  scopeBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md },
  scopeBtnActive: { backgroundColor: Colors.primary },
  scopeText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.semibold },
  scopeTextActive: { color: Colors.text },
  sectionLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.semibold, marginBottom: Spacing.md },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.xxl },
  typeCard: {
    width: '30%', backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', gap: 4,
  },
  typeCardActive: { borderColor: Colors.secondary, backgroundColor: `${Colors.secondary}15` },
  typeIcon: { fontSize: 24 },
  typeLabel: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.medium, textAlign: 'center' },
  customInput: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder, borderRadius: BorderRadius.md,
    padding: Spacing.lg, color: Colors.text, fontSize: FontSize.md, marginBottom: Spacing.xxl,
  },
  durationRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  durationBtn: {
    flex: 1, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center',
  },
  durationBtnActive: { borderColor: Colors.secondary, backgroundColor: `${Colors.secondary}15` },
  durationDays: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.bold },
  durationReward: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  warningCard: {
    backgroundColor: `${Colors.warning}10`, borderRadius: BorderRadius.md, padding: Spacing.md,
    borderLeftWidth: 3, borderLeftColor: Colors.warning, marginBottom: Spacing.xxl,
  },
  warningText: { fontSize: FontSize.sm, color: Colors.warning },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
