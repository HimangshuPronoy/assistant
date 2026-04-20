// Fitness Tracking (Cal AI Light Theme)
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize, Shadows, BorderRadius, FontWeight } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';

export default function FitnessScreen() {
  const { user } = useUserStore();
  const { streaks, fetchStreaks } = usePointsStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    if (user?.id) fetchStreaks(user.id);
  }, [user?.id]);

  const workoutStreak = streaks.find(s => s.type === 'workout');

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Fitness</Text>
          </View>

          {/* Activity Main Card */}
          <View style={[styles.mainCard, Shadows.md]}>
            <View style={styles.cardHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="flame" size={18} color={Colors.accentWarm} />
              </View>
              <Text style={styles.cardTitle}>Activity Streak</Text>
            </View>
            
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLarge}>{workoutStreak?.current_count || 0}</Text>
              <Text style={styles.scoreSub}> days</Text>
            </View>

            <View style={styles.streakWeek}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => {
                // Mock visual indicator for streak
                const isDone = i < (workoutStreak?.current_count || 0) % 7; 
                return (
                  <View key={i} style={styles.dayCol}>
                    <Text style={styles.dayTxt}>{day}</Text>
                    <View style={[styles.dayDot, isDone && styles.dayDotActive]}>
                      {isDone && <Ionicons name="checkmark" size={12} color="#FFF" />}
                    </View>
                  </View>
                );
              })}
            </View>
            
            <TouchableOpacity 
              style={styles.logBtn}
              onPress={() => router.push('/modals/workout-log')}
              activeOpacity={0.7}
            >
              <Text style={styles.logBtnText}>Log Workout  →</Text>
            </TouchableOpacity>
          </View>

          {/* Actions List */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={[styles.listContainer, Shadows.sm]}>
            <ActionRow 
              title="Add Workout Selfie" sub="Verification required" icon="camera" color={Colors.primary}
              onPress={() => router.push('/modals/selfie-verify')}
            />
            <ActionRow 
              title="Join Challenge" sub="Push yourself" icon="trophy" color={Colors.rankChampion}
              onPress={() => router.push('/modals/challenge-create')}
              hideBorder
            />
          </View>

        </Animated.View>
        <View style={{ height: 140 }} />
      </ScrollView>
    </View>
  );
}

const ActionRow = ({ title, sub, icon, color, onPress, hideBorder }: any) => (
  <TouchableOpacity activeOpacity={0.6} onPress={onPress} style={[styles.actionRow, !hideBorder && styles.actionRowBorder]}>
    <View style={[styles.rowIconWrapper, { backgroundColor: color + '15' }]}>
       <Ionicons name={icon} size={18} color={color} />
    </View>
    <View style={styles.rowContent}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={styles.rowSub}>{sub}</Text>
    </View>
    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingTop: 60, paddingHorizontal: Spacing.lg },
  
  header: { marginBottom: Spacing.xl, paddingTop: Spacing.sm },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text, letterSpacing: -0.8 },

  mainCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  iconCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.surfaceBorder,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  cardTitle: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: Spacing.lg },
  scoreLarge: { fontSize: 40, fontWeight: FontWeight.extrabold, color: Colors.text, letterSpacing: -1 },
  scoreSub: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textMuted, marginLeft: 4 },
  
  streakWeek: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xl, paddingHorizontal: Spacing.sm },
  dayCol: { alignItems: 'center', gap: 6 },
  dayTxt: { fontSize: 11, color: Colors.textMuted, fontWeight: FontWeight.semibold },
  dayDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  dayDotActive: { backgroundColor: Colors.accentWarm },
  
  logBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logBtnText: { color: '#FFF', fontSize: FontSize.md, fontWeight: FontWeight.bold },

  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },

  listContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  actionRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.surfaceBorder,
  },
  rowIconWrapper: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md,
  },
  rowContent: { flex: 1 },
  rowTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text, marginBottom: 2 },
  rowSub: { fontSize: FontSize.xs, color: Colors.textSecondary },
});
