// Profile Screen — Cal AI Light Aesthetic
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadows } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { usePointsStore } from '../../stores/pointsStore';

const SETTINGS = [
  { icon: 'notifications-outline' as const, label: 'Notification Schedule', action: 'notifications' },
  { icon: 'moon-outline' as const, label: 'Night Lock Settings', action: 'nightlock' },
  { icon: 'sparkles-outline' as const, label: 'Daily Intention Word', action: 'intention' },
  { icon: 'newspaper-outline' as const, label: 'News Preferences', action: 'news' },
  { icon: 'heart-outline' as const, label: 'Health Conditions', action: 'health' },
  { icon: 'card-outline' as const, label: 'Subscription · $5/mo', action: 'subscription' },
];

export default function ProfileScreen() {
  const { user, logout } = useUserStore();
  const { monthlyPoints, streaks, fetchStreaks, fetchMonthlyPoints } = usePointsStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    if (user?.id) {
      fetchStreaks(user.id);
      fetchMonthlyPoints(user.id);
    }
  }, [user?.id]);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        }
      },
    ]);
  };

  const handleSettingPress = (action: string) => {
    switch (action) {
      case 'notifications':
        Alert.alert('Notification Schedule', 'Configure when you receive reminders for health logs, workouts, and hydration.', [
          { text: 'Morning (8 AM)', onPress: () => {} },
          { text: 'Custom', onPress: () => {} },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
      case 'nightlock':
        Alert.alert('Night Lock', 'Lock the app between 10 PM – 6 AM to promote healthy sleep habits.\n\nThis feature earns you +5 pts when respected.', [
          { text: 'Enable', onPress: () => Alert.alert('Enabled', 'Night Lock is now active from 10 PM to 6 AM.') },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
      case 'intention':
        Alert.alert('Daily Intention', 'Set a word or phrase that guides your focus today.', [
          { text: 'Progress', onPress: () => Alert.alert('Set!', '"Progress" is your intention for today.') },
          { text: 'Balance', onPress: () => Alert.alert('Set!', '"Balance" is your intention for today.') },
          { text: 'Strength', onPress: () => Alert.alert('Set!', '"Strength" is your intention for today.') },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
      case 'news':
        Alert.alert('News Preferences', 'Choose topics for your daily AI briefing.\n\nCurrently: General news, Health, Tech', [
          { text: 'Edit Topics', onPress: () => {} },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
      case 'health':
        Alert.alert('Health Conditions', 'Track specific conditions so the AI assistant can give personalized advice.\n\nNo conditions set.', [
          { text: 'Add Condition', onPress: () => {} },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
      case 'subscription':
        Alert.alert('Subscription', 'You are on the Free plan.\n\nUpgrade to Pro ($5/mo) for:\n• Unlimited AI briefings\n• Advanced health analytics\n• Priority support', [
          { text: 'Upgrade', onPress: () => Alert.alert('Coming Soon', 'In-app purchases will be available in the next update.') },
          { text: 'Cancel', style: 'cancel' },
        ]);
        break;
    }
  };

  const initials = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const graceDaysRemaining = 2 - (user?.grace_days_used || 0);

  // Build streaks list from real store data
  const streakItems = [
    { type: 'Workout', icon: 'barbell', color: Colors.accent, count: streaks.find(s => s.type === 'workout')?.current_count ?? 0 },
    { type: 'Water', icon: 'water', color: Colors.secondary, count: streaks.find(s => s.type === 'water')?.current_count ?? 0 },
    { type: 'Sleep', icon: 'moon', color: Colors.secondaryLight, count: streaks.find(s => s.type === 'sleep')?.current_count ?? 0 },
  ].filter(s => s.count > 0);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Profile</Text>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Avatar & Name */}
          <View style={styles.avatarSection}>
            <View style={[styles.avatar, Shadows.sm]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>

          {/* Stats Row */}
          <View style={[styles.statsCard, Shadows.md]}>
            <StatCell label="Monthly Pts" value={monthlyPoints.toString()} />
            <View style={styles.statDivider} />
            <StatCell label="Streaks" value={streaks.length.toString()} />
            <View style={styles.statDivider} />
            <StatCell label="Grace Days" value={graceDaysRemaining.toString()} />
          </View>

          {/* Streaks Display */}
          {streakItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Active Streaks</Text>
              <View style={[styles.streakContainer, Shadows.sm]}>
                {streakItems.map((s, i) => (
                  <View key={i} style={styles.streakBadge}>
                    <View style={[styles.streakIconWrapper, { backgroundColor: s.color + '20' }]}>
                       <Ionicons name={s.icon as any} size={18} color={s.color} />
                    </View>
                    <View style={styles.streakTextCol}>
                       <Text style={styles.streakCount}>{s.count}</Text>
                       <Text style={styles.streakLabel}>{s.type}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Settings Group */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>
            <View style={[styles.settingsCard, Shadows.sm]}>
              {SETTINGS.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.6}
                  onPress={() => handleSettingPress(item.action)}
                  style={[
                    styles.settingRow,
                    index < SETTINGS.length - 1 && styles.settingDivider
                  ]}
                >
                  <View style={styles.settingIconBg}>
                    <Ionicons name={item.icon} size={18} color={Colors.text} />
                  </View>
                  <Text style={styles.settingText}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

        </Animated.View>

        <View style={{ height: 140 }} />
      </ScrollView>
    </View>
  );
}

const StatCell = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.statCell}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingTop: 60, paddingHorizontal: Spacing.lg },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text, letterSpacing: -0.8 },
  logoutBtn: { width: 40, height: 40, alignItems: 'flex-end', justifyContent: 'center' },

  avatarSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.primary },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 2 },
  userEmail: { fontSize: FontSize.sm, color: Colors.textSecondary },

  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 4 },
  statLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  statDivider: { width: StyleSheet.hairlineWidth, backgroundColor: Colors.surfaceBorder, height: '60%', alignSelf: 'center' },

  section: { marginBottom: Spacing.xxl },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textSecondary, textTransform: 'uppercase', marginBottom: Spacing.md, marginLeft: Spacing.sm },

  streakContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.md,
    flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md,
  },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center',
    width: '47%',
    padding: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
  },
  streakIconWrapper: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  streakTextCol: { flex: 1 },
  streakCount: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text },
  streakLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },

  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.lg,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.lg },
  settingDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.surfaceBorder },
  settingIconBg: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md,
  },
  settingText: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
});
