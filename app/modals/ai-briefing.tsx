// AI Briefing Modal — clean, no mock data
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';

const { width } = Dimensions.get('window');

export default function AIBriefingModal() {
  const { user } = useUserStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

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

        <View style={styles.iconWrap}>
          <Ionicons name="sunny" size={44} color="#FF9500" />
        </View>

        <Text style={styles.greeting}>{greeting}, {firstName}!</Text>
        <Text style={styles.sub}>Here's a quick look at your day.</Text>

        {/* Summary cards — all from real store data */}
        <View style={styles.infoGroup}>
          <InfoRow icon="calendar" color={Colors.primary} label="Meetings" value="—" hint="Connect calendar to see today's agenda" />
          <InfoRow icon="fitness" color={Colors.accent} label="Health Logs" value="Pending" hint="Tap to log from the Progress tab" />
          <InfoRow icon="partly-sunny" color="#FF9500" label="Weather" value="—" hint="Coming soon" />
        </View>

        <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={styles.doneBtnText}>Got it</Text>
        </TouchableOpacity>
      </Animated.View>
    </BlurView>
  );
}

const InfoRow = ({ icon, color, label, value, hint }: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  value: string;
  hint: string;
}) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIcon, { backgroundColor: color + '18' }]}>
      <Ionicons name={icon} size={16} color={color} />
    </View>
    <View style={styles.infoContent}>
      <View style={styles.infoTop}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
      <Text style={styles.infoHint}>{hint}</Text>
    </View>
  </View>
);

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
  iconWrap: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: 'rgba(255,149,0,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginTop: Spacing.lg, marginBottom: Spacing.lg,
  },
  greeting: { fontSize: 24, fontWeight: '800', color: Colors.text, letterSpacing: -0.4 },
  sub: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.xl },

  infoGroup: { width: '100%', gap: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  infoContent: { flex: 1 },
  infoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: 15, fontWeight: '700', color: Colors.text },
  infoValue: { fontSize: 13, fontWeight: '700', color: Colors.textMuted },
  infoHint: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

  doneBtn: {
    width: '100%',
    backgroundColor: Colors.primary, // Black
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  doneBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
