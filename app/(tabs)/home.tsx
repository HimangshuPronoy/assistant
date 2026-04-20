// Home Dashboard — Cal AI Inspired Light Theme
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, Shadows, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';
import { useHealthStore } from '../../stores/healthStore';

const { width } = Dimensions.get('window');

const AFFIRMATIONS = [
  'Focus on progress, not perfection.',
  'Your body hears everything your mind says.',
  'Small steps every day.',
  'Make today count.',
];

export default function HomeScreen() {
  const { user } = useUserStore();
  const { todayPoints, monthlyPoints, streaks, fetchTodayPoints, fetchMonthlyPoints, fetchStreaks } = usePointsStore();
  const { waterCount, mealCount, moodToday, sleepLogged, bpLogged, fetchTodayLogs } = useHealthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [affirmation] = useState(AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);

  const anim = useRef(new Animated.Value(0)).current;

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  })();

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    loadData();
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id) return;
    await Promise.all([
      fetchTodayPoints(user.id),
      fetchMonthlyPoints(user.id),
      fetchStreaks(user.id),
      fetchTodayLogs(user.id),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const workoutStreak = streaks?.find(s => s.type === 'workout');
  const progress = Math.min(todayPoints / 80, 1);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        <Animated.View style={{ opacity: anim }}>

          {/* ── Header ── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{greeting},</Text>
              <Text style={styles.subtitle}>{user?.name?.split(' ')[0] ?? '—'}</Text>
            </View>
          </View>

          {/* ── Daily Score Card ── */}
          <View style={[styles.scoreCard, Shadows.md]}>
            <View style={styles.scoreTop}>
              <View>
                <Text style={styles.scoreLabel}>DAILY SCORE</Text>
                <View style={styles.scoreNumRow}>
                  <Text style={styles.scoreNum}>{todayPoints}</Text>
                  <Text style={styles.scoreMax}>/ 80</Text>
                </View>
              </View>
              <View style={styles.calWrapper}>
                 <Ionicons name="flame" size={20} color={Colors.accentWarm} />
                 <Text style={styles.calText}>{monthlyPoints} this mo.</Text>
              </View>
            </View>

            {/* Clean Progress Bar (Cal AI style) */}
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
            </View>

            {workoutStreak && workoutStreak.current_count > 0 && (
              <View style={styles.streakRow}>
                <View style={styles.streakBadge}>
                  <Ionicons name="fitness" size={14} color="#FFF" />
                </View>
                <Text style={styles.streakTxt}>{workoutStreak.current_count} Day Workout Streak!</Text>
              </View>
            )}
          </View>

          {/* ── Health Log Area (Grid style) ── */}
          <Text style={styles.sectionTitle}>Daily Tracking</Text>
          <View style={styles.grid}>
            <SummaryTile 
              icon="water" color={Colors.secondary} 
              value={`${waterCount}`} target="/6" label="Water" 
              onPress={() => router.push('/modals/water-intake')} 
            />
            <SummaryTile 
              icon="restaurant" color={Colors.accentWarm} 
              value={`${mealCount}`} target="/3" label="Meals" 
              onPress={() => router.push('/modals/meal-checkin')} 
            />
            <SummaryTile 
              icon="moon" color={Colors.secondaryLight} 
              value={sleepLogged ? '✓' : '!'} target="" label="Sleep" 
              onPress={() => router.push('/modals/sleep-log')} 
            />
          </View>

          {/* ── Actions List ── */}
          <Text style={styles.sectionTitle}>Do More</Text>
          <View style={styles.listContainer}>
             <ActionRow 
               title="Today's Intention" sub={affirmation} icon="sparkles" color={Colors.warning}
               onPress={() => router.push('/modals/morning-routine')}
             />
             <ActionRow 
               title="Workout Verification" sub="+15 pts" icon="barbell" color={Colors.accent}
               onPress={() => router.push('/modals/workout-log')}
             />
             <ActionRow 
               title="Create Challenge" sub="Push your limits" icon="trophy" color={Colors.rankChampion}
               onPress={() => router.push('/modals/challenge-create')}
             />
             <ActionRow 
               title="Focus Mode" sub="+8 pts" icon="shield-checkmark" color={Colors.success}
               onPress={() => router.push('/modals/focus-mode')}
               hideBorder
             />
          </View>

        </Animated.View>
        <View style={{ height: 140 }} />
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ──────────────────────────────────────────────

const CELL = (width - Spacing.lg * 2 - 16) / 3;

const SummaryTile = ({
  icon, color, value, target, label, onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  value: string;
  target: string;
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={onPress}
    style={[styles.tile, Shadows.sm]}
  >
    <View style={styles.tileValRow}>
      <Text style={styles.tileValue}>{value}</Text>
      {target ? <Text style={styles.tileTarget}>{target}</Text> : null}
    </View>
    <Text style={styles.tileLabel}>{label}</Text>
    
    <View style={styles.ringWrapper}>
       {/* Pseudo-ring visualization */}
       <View style={[styles.pseudoRing, { borderColor: color }]} />
       <Ionicons name={icon} size={20} color={color} style={styles.ringIcon} />
    </View>
  </TouchableOpacity>
);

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

// ─── Styles ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingTop: 60, paddingBottom: 30 },

  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: FontWeight.medium, marginTop: 2 },

  // Score Card
  scoreCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  scoreTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  scoreLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.bold, textTransform: 'uppercase', letterSpacing: 0.5 },
  scoreNumRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4 },
  scoreNum: { fontSize: FontSize.display, fontWeight: FontWeight.extrabold, color: Colors.text, letterSpacing: -1.5 },
  scoreMax: { fontSize: FontSize.lg, color: Colors.textMuted, fontWeight: FontWeight.semibold, marginLeft: 2 },
  
  calWrapper: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  calText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.text },

  barTrack: { height: 12, backgroundColor: Colors.surfaceBorder, borderRadius: 6, marginTop: Spacing.xl, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 6 },
  
  streakRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.sm, gap: 10 },
  streakBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  streakTxt: { fontSize: FontSize.sm, color: Colors.text, fontWeight: FontWeight.semibold },

  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 8,
    marginBottom: Spacing.xl,
  },
  tile: {
    width: CELL,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    position: 'relative',
    height: 120,
  },
  tileValRow: { flexDirection: 'row', alignItems: 'baseline' },
  tileValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text },
  tileTarget: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, color: Colors.textMuted, marginLeft: 2 },
  tileLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2, fontWeight: FontWeight.medium },
  
  ringWrapper: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pseudoRing: {
    position: 'absolute',
    width: '100%', height: '100%',
    borderRadius: 18,
    borderWidth: 3,
    opacity: 0.2, // Gives the appearance of a background track
  },
  ringIcon: {},

  // List
  listContainer: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    ...Shadows.sm,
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
