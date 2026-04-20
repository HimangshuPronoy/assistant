// Meal Check-in Modal
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Switch } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';
import { usePointsStore } from '../../stores/pointsStore';

const MEAL_TAGS = ['🥗 Healthy', '🍗 Protein', '🥦 Veggies', '🍚 Carbs', '🍎 Fruits', '🍕 Fast Food', '🍰 Sweets'];

export default function MealCheckinModal() {
  const { user } = useUserStore();
  const { mealCount, logMeal } = useHealthStore();
  const { addPoints } = usePointsStore();
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner'>(
    mealCount === 0 ? 'breakfast' : mealCount === 1 ? 'lunch' : 'dinner'
  );
  const [description, setDescription] = useState('');
  const [isJunk, setIsJunk] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    if (tag.includes('Fast Food') || tag.includes('Sweets')) {
      setIsJunk(true);
    }
  };

  const handleLog = async () => {
    if (!user?.id) return;
    setLoading(true);
    await logMeal(user.id, {
      meal_type: mealType,
      description: description || selectedTags.join(', '),
      is_junk: isJunk,
      tags: selectedTags,
    });
    await addPoints('meal_log', user.id);
    setLoading(false);
    router.back();
  };

  const meals = [
    { key: 'breakfast' as const, icon: '🌅', label: 'Breakfast' },
    { key: 'lunch' as const, icon: '☀️', label: 'Lunch' },
    { key: 'dinner' as const, icon: '🌙', label: 'Dinner' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>🍽️ Meal Check-in</Text>
        <Text style={styles.subtitle}>{mealCount}/3 meals logged today</Text>

        {/* Meal Type */}
        <View style={styles.mealTypeRow}>
          {meals.map((m) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMealType(m.key)}
              style={[styles.mealTypeBtn, mealType === m.key && styles.mealTypeBtnActive]}
            >
              <Text style={styles.mealTypeEmoji}>{m.icon}</Text>
              <Text style={[styles.mealTypeLabel, mealType === m.key && styles.mealTypeLabelActive]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Tags */}
        <Text style={styles.sectionLabel}>Quick Tags</Text>
        <View style={styles.tagGrid}>
          {MEAL_TAGS.map((tag) => (
            <TouchableOpacity
              key={tag}
              onPress={() => toggleTag(tag)}
              style={[styles.tag, selectedTags.includes(tag) && styles.tagSelected]}
            >
              <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextSelected]}>
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Description */}
        <Text style={styles.sectionLabel}>What did you eat? (optional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="e.g., Grilled chicken with rice"
          placeholderTextColor={Colors.textMuted}
          style={styles.textInput}
          multiline
        />

        {/* Junk Food Toggle */}
        <View style={styles.junkRow}>
          <View>
            <Text style={styles.junkLabel}>🚫 Mark as junk food?</Text>
            <Text style={styles.junkHint}>Links to junk food challenge tracking</Text>
          </View>
          <Switch
            value={isJunk}
            onValueChange={setIsJunk}
            trackColor={{ false: Colors.surfaceBorder, true: Colors.warning }}
            thumbColor={Colors.text}
          />
        </View>

        <GradientButton
          title={`Log ${mealType.charAt(0).toUpperCase() + mealType.slice(1)} (+3 pts)`}
          onPress={handleLog}
          loading={loading}
          size="lg"
          gradient={Colors.gradientAccent as string[]}
          disabled={mealCount >= 3}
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
  mealTypeRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  mealTypeBtn: {
    flex: 1, alignItems: 'center', backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: 4,
  },
  mealTypeBtnActive: { borderColor: Colors.accentOrange, backgroundColor: `${Colors.accentOrange}15` },
  mealTypeEmoji: { fontSize: 28 },
  mealTypeLabel: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.medium },
  mealTypeLabelActive: { color: Colors.text },
  sectionLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.semibold, marginBottom: Spacing.md },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xxl },
  tag: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: Colors.surfaceBorder, backgroundColor: Colors.surface,
  },
  tagSelected: { borderColor: Colors.accentOrange, backgroundColor: `${Colors.accentOrange}15` },
  tagText: { fontSize: FontSize.sm, color: Colors.textMuted },
  tagTextSelected: { color: Colors.text },
  textInput: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder, borderRadius: BorderRadius.md,
    padding: Spacing.lg, color: Colors.text, fontSize: FontSize.md, minHeight: 80, textAlignVertical: 'top', marginBottom: Spacing.xxl,
  },
  junkRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.xxl,
  },
  junkLabel: { fontSize: FontSize.md, color: Colors.text, fontWeight: FontWeight.medium },
  junkHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
