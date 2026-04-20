// Water Intake Modal
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { GradientButton } from '../../components/ui';
import { useUserStore } from '../../stores/userStore';
import { useHealthStore } from '../../stores/healthStore';
import { usePointsStore } from '../../stores/pointsStore';

export default function WaterIntakeModal() {
  const { user } = useUserStore();
  const { waterCount, logWater } = useHealthStore();
  const { addPoints } = usePointsStore();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const splashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }).start();
  }, []);

  const handleDrink = async () => {
    if (waterCount >= 6 || !user?.id) return;

    // Splash animation
    Animated.sequence([
      Animated.timing(splashAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(splashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();

    await logWater(user.id);
    await addPoints('water_confirmation', user.id);
  };

  const remaining = 6 - waterCount;

  return (
    <View style={styles.container}>
      {/* Handle Bar */}
      <View style={styles.handleBar} />

      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.title}>💧 Water Intake</Text>
        <Text style={styles.subtitle}>Stay hydrated! Every 2 hours counts.</Text>

        {/* Water Visualization */}
        <View style={styles.waterVisual}>
          <Animated.Text
            style={[
              styles.waterEmoji,
              {
                transform: [
                  { scale: splashAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) },
                ],
              },
            ]}
          >
            💧
          </Animated.Text>
          <Text style={styles.waterCount}>{waterCount}/6</Text>
          <Text style={styles.waterLabel}>glasses today</Text>
        </View>

        {/* Glass Grid */}
        <View style={styles.glassGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <View
              key={i}
              style={[
                styles.glass,
                i <= waterCount && styles.glassFilled,
              ]}
            >
              <Text style={styles.glassText}>
                {i <= waterCount ? '💧' : `${i}`}
              </Text>
            </View>
          ))}
        </View>

        {/* Points Info */}
        <View style={styles.pointsInfo}>
          <Text style={styles.pointsText}>+2 pts per glass • {remaining} remaining</Text>
          <Text style={styles.maxText}>Max +12 pts/day from water</Text>
        </View>

        {/* Action Buttons */}
        <GradientButton
          title={waterCount >= 6 ? 'All Done! 🎉' : `Drank Water (+2 pts)`}
          onPress={handleDrink}
          size="lg"
          gradient={waterCount >= 6 ? [Colors.success, Colors.secondaryLight] as string[] : Colors.gradientPrimary as string[]}
          disabled={waterCount >= 6}
        />

        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'flex-end' },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.surfaceBorder,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  content: { paddingHorizontal: Spacing.xxl, paddingBottom: 40 },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: Spacing.xxl },
  waterVisual: { alignItems: 'center', marginBottom: Spacing.xxl },
  waterEmoji: { fontSize: 64, marginBottom: Spacing.md },
  waterCount: { fontSize: FontSize.display, fontWeight: FontWeight.extrabold, color: Colors.info },
  waterLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  glassGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xxl },
  glass: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassFilled: { backgroundColor: `${Colors.info}20`, borderColor: Colors.info },
  glassText: { fontSize: 18 },
  pointsInfo: { alignItems: 'center', marginBottom: Spacing.xxl },
  pointsText: { fontSize: FontSize.sm, color: Colors.success, fontWeight: FontWeight.medium },
  maxText: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
