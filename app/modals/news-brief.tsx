// News Brief Modal — placeholder, no mock articles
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
import { router } from 'expo-router';
import { Colors, Spacing } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';

const { width } = Dimensions.get('window');

export default function NewsBriefModal() {
  const { user } = useUserStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const niches = user?.news_niches || [];

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close-circle" size={30} color={Colors.textMuted} />
          </TouchableOpacity>
          <Text style={styles.title}>24h News Brief</Text>
          <View style={{ width: 30 }} />
        </View>

        {/* Empty State */}
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="newspaper-outline" size={48} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>News Feed Coming Soon</Text>
          <Text style={styles.emptyText}>
            We're building your personalized news brief. Once connected, you'll get a
            curated summary of the last 24 hours based on your interests.
          </Text>

          {niches.length > 0 && (
            <View style={styles.nicheRow}>
              <Text style={styles.nicheLabel}>Your interests:</Text>
              <View style={styles.nicheTags}>
                {niches.map(n => (
                  <View key={n} style={styles.nicheTag}>
                    <Text style={styles.nicheTagText}>{n}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* CTA */}
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={styles.doneBtnText}>Close</Text>
        </TouchableOpacity>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, paddingTop: 60 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  emptyIcon: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  nicheRow: { marginTop: Spacing.xl, alignItems: 'center' },
  nicheLabel: { fontSize: 12, color: Colors.textMuted, fontWeight: '600', marginBottom: 8 },
  nicheTags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  nicheTag: {
    backgroundColor: 'rgba(10,132,255,0.12)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  nicheTagText: { fontSize: 13, color: '#0A84FF', fontWeight: '600' },

  doneBtn: {
    marginHorizontal: Spacing.lg,
    marginBottom: 40,
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  doneBtnText: { fontSize: 16, fontWeight: '700', color: Colors.text },
});
