// BP / Sugar Log Modal
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';
import { usePointsStore } from '../../stores/pointsStore';

export default function BPLogModal() {
  const { user } = useUserStore();
  const { logBP, logSugar } = useHealthStore();
  const { addPoints } = usePointsStore();
  const [activeTab, setActiveTab] = useState<'bp' | 'sugar'>('bp');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [sugarLevel, setSugarLevel] = useState('');
  const [timing, setTiming] = useState<'fasting' | 'after_meal' | 'random'>('fasting');
  const [loading, setLoading] = useState(false);

  const handleLogBP = async () => {
    if (!user?.id || !systolic || !diastolic) return;
    setLoading(true);
    await logBP(user.id, parseInt(systolic), parseInt(diastolic), parseInt(pulse || '0'));
    await addPoints('bp_log', user.id);
    setLoading(false);
    router.back();
  };

  const handleLogSugar = async () => {
    if (!user?.id || !sugarLevel) return;
    setLoading(true);
    await logSugar(user.id, parseInt(sugarLevel), timing);
    await addPoints('sugar_log', user.id);
    setLoading(false);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>🫀 Health Log</Text>

        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setActiveTab('bp')}
            style={[styles.tab, activeTab === 'bp' && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === 'bp' && styles.tabTextActive]}>Blood Pressure</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('sugar')}
            style={[styles.tab, activeTab === 'sugar' && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === 'sugar' && styles.tabTextActive]}>Blood Sugar</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'bp' ? (
          <View style={styles.form}>
            <View style={styles.row}>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Systolic</Text>
                <TextInput
                  value={systolic}
                  onChangeText={setSystolic}
                  placeholder="120"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <Text style={styles.slash}>/</Text>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Diastolic</Text>
                <TextInput
                  value={diastolic}
                  onChangeText={setDiastolic}
                  placeholder="80"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.inputFull}>
              <Text style={styles.label}>Pulse (optional)</Text>
              <TextInput
                value={pulse}
                onChangeText={setPulse}
                placeholder="72"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>

            <GradientButton
              title="Log BP (+4 pts)"
              onPress={handleLogBP}
              loading={loading}
              size="lg"
              gradient={[Colors.error, Colors.accent] as string[]}
              disabled={!systolic || !diastolic}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <View style={styles.inputFull}>
              <Text style={styles.label}>Sugar Level (mg/dL)</Text>
              <TextInput
                value={sugarLevel}
                onChangeText={setSugarLevel}
                placeholder="100"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>

            <Text style={styles.label}>Timing</Text>
            <View style={styles.timingRow}>
              {(['fasting', 'after_meal', 'random'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setTiming(t)}
                  style={[styles.timingBtn, timing === t && styles.timingBtnActive]}
                >
                  <Text style={[styles.timingText, timing === t && styles.timingTextActive]}>
                    {t === 'fasting' ? 'Fasting' : t === 'after_meal' ? 'After Meal' : 'Random'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <GradientButton
              title="Log Sugar (+4 pts)"
              onPress={handleLogSugar}
              loading={loading}
              size="lg"
              gradient={[Colors.secondary, Colors.secondaryLight] as string[]}
              disabled={!sugarLevel}
            />
          </View>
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
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center', marginBottom: Spacing.xl },
  tabRow: {
    flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: 4, marginBottom: Spacing.xxl,
  },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.semibold },
  tabTextActive: { color: Colors.text },
  form: { gap: Spacing.xl },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.md },
  inputHalf: { flex: 1 },
  inputFull: {},
  label: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.surfaceBorder, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg, color: Colors.text, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, height: 56, textAlign: 'center',
  },
  slash: { fontSize: FontSize.xxl, color: Colors.textMuted, marginBottom: Spacing.md },
  timingRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  timingBtn: {
    flex: 1, paddingVertical: Spacing.md, alignItems: 'center', backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.surfaceBorder, borderRadius: BorderRadius.md,
  },
  timingBtnActive: { borderColor: Colors.secondary, backgroundColor: `${Colors.secondary}15` },
  timingText: { fontSize: FontSize.sm, color: Colors.textMuted },
  timingTextActive: { color: Colors.text, fontWeight: FontWeight.medium },
  closeBtn: { alignItems: 'center', marginTop: Spacing.xl, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
