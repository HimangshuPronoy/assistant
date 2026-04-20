// Health Progress Tracking (Cal AI Light Theme)
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize, Shadows, BorderRadius, FontWeight } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';

export default function HealthScreen() {
  const { user } = useUserStore();
  const { waterCount, mealCount, moodToday, sleepLogged, bpLogged, fetchTodayLogs } = useHealthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    if (user?.id) fetchTodayLogs(user.id);
  }, [user?.id]);

  const healthCards: {
    id: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    title: string;
    subtitle: string;
    points: string;
    done: boolean;
    route: string;
  }[] = [
    {
      id: 'bp',
      icon: 'pulse',
      iconBg: Colors.accent,
      title: 'Blood Pressure',
      subtitle: bpLogged ? 'Logged today' : 'Not logged yet',
      points: '+4 pts',
      done: bpLogged,
      route: '/modals/bp-log',
    },
    {
      id: 'meals',
      icon: 'restaurant',
      iconBg: Colors.accentWarm,
      title: 'Meals',
      subtitle: `${mealCount}/3 logged`,
      points: '+3 pts',
      done: mealCount >= 3,
      route: '/modals/meal-checkin',
    },
    {
      id: 'water',
      icon: 'water',
      iconBg: Colors.secondary,
      title: 'Water',
      subtitle: `${waterCount}/6 glasses`,
      points: '+2 pts',
      done: waterCount >= 6,
      route: '/modals/water-intake',
    },
    {
      id: 'sleep',
      icon: 'moon',
      iconBg: Colors.secondaryLight,
      title: 'Sleep',
      subtitle: sleepLogged ? 'Logged' : 'Pending',
      points: '+3 pts',
      done: sleepLogged,
      route: '/modals/sleep-log',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Progress</Text>
          </View>

          {/* Hydration Main Card */}
          <View style={[styles.mainCard, Shadows.md]}>
            <View style={styles.cardHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="water" size={18} color={Colors.secondary} />
              </View>
              <Text style={styles.cardTitle}>Daily Average Hydration</Text>
            </View>
            
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLarge}>{waterCount}</Text>
              <Text style={styles.scoreSub}> glasses <Text style={{ color: Colors.secondary }}>{(waterCount/6*100).toFixed(0)}%</Text></Text>
            </View>

            <View style={styles.glassRow}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <View key={i} style={[styles.glass, i <= waterCount && styles.glassFilled]}>
                  {i <= waterCount && <Ionicons name="water" size={16} color={Colors.secondary} />}
                </View>
              ))}
            </View>
            
            <TouchableOpacity 
              style={styles.logBtn}
              onPress={() => router.push('/modals/water-intake')}
              activeOpacity={0.7}
            >
              <Text style={styles.logBtnText}>Log Water  →</Text>
            </TouchableOpacity>
          </View>

          {/* Health Grid */}
          <Text style={styles.sectionTitle}>Track Progress</Text>
          <View style={styles.grid}>
            {healthCards.map((card) => (
              <TouchableOpacity
                key={card.id}
                onPress={() => router.push(card.route as any)}
                style={[styles.gridTile, Shadows.sm]}
                activeOpacity={0.7}
              >
                <View style={styles.tileTop}>
                  <Text style={styles.tileVal}>{card.title === 'Water' ? waterCount : card.title === 'Meals' ? mealCount : card.done ? '1' : '0'}</Text>
                  <Text style={styles.tileTarget}>{card.title === 'Water' ? '/6' : card.title === 'Meals' ? '/3' : ''}</Text>
                </View>
                <Text style={styles.tileLabel}>{card.title}</Text>
                
                {/* Ring Visual */}
                <View style={styles.ringWrapper}>
                  <View style={[styles.ringTrack, { borderColor: card.iconBg }]} />
                  <Ionicons name={card.icon} size={16} color={card.iconBg} />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Export Report */}
          <TouchableOpacity
            style={[styles.exportCard, Shadows.sm]}
            activeOpacity={0.7}
            onPress={() => {
              Alert.alert(
                'Export Health Report',
                'Generate a PDF summary of your health logs to share with your doctor.\n\nThis will include:\n• Blood pressure readings\n• Sleep patterns\n• Mood history\n• Hydration & nutrition',
                [
                  { text: 'Generate PDF', onPress: () => Alert.alert('Coming Soon', 'PDF export will be available in the next update.') },
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          >
            <View style={[styles.iconCircle, { backgroundColor: Colors.surfaceBorder }]}>
              <Ionicons name="document-text" size={18} color={Colors.text} />
            </View>
            <View style={styles.exportContent}>
              <Text style={styles.exportTitle}>Export to Doctor</Text>
              <Text style={styles.exportDesc}>Generate a PDF of health logs</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </TouchableOpacity>

        </Animated.View>
        <View style={{ height: 140 }} />
      </ScrollView>
    </View>
  );
}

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
  
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: Spacing.xl },
  scoreLarge: { fontSize: 40, fontWeight: FontWeight.extrabold, color: Colors.text, letterSpacing: -1 },
  scoreSub: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textMuted, marginLeft: 4 },
  
  glassRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xl },
  glass: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.background, // Gray indent
    justifyContent: 'center', alignItems: 'center',
  },
  glassFilled: { backgroundColor: Colors.surface },
  
  logBtn: {
    backgroundColor: '#000',
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logBtnText: { color: '#FFF', fontSize: FontSize.md, fontWeight: FontWeight.bold },

  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  gridTile: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.lg,
    height: 140,
    position: 'relative',
  },
  tileTop: { flexDirection: 'row', alignItems: 'baseline' },
  tileVal: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text },
  tileTarget: { fontSize: FontSize.sm, color: Colors.textMuted, marginLeft: 2, fontWeight: FontWeight.medium },
  tileLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, fontWeight: FontWeight.medium },
  
  ringWrapper: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center',
  },
  ringTrack: {
    position: 'absolute',
    width: '100%', height: '100%',
    borderRadius: 20,
    borderWidth: 4,
    opacity: 0.2, // Subtle ring color
  },

  exportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  exportContent: { flex: 1, marginLeft: Spacing.sm },
  exportTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  exportDesc: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
});
