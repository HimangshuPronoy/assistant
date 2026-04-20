// Groups & Leaderboard Screen (Cal AI Light Aesthetic)
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { useUserStore } from '../../stores/userStore';
import { useGroupStore } from '../../stores/groupStore';

export default function GroupsScreen() {
  const { user } = useUserStore();
  const { currentGroup, fetchUserGroup, createGroup, joinGroup } = useGroupStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'feed'>('leaderboard');
  const [showJoin, setShowJoin] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();
    if (user?.id) fetchUserGroup(user.id);
  }, [user?.id]);

  const handleCreateGroup = async () => {
    if (!user?.id) return;
    const code = await createGroup(user.id, `${user.name?.split(' ')[0]}'s Crew`);
    if (code) Alert.alert('Group Created! 🎉', `Share this invite code:\n\n${code}`, [{ text: 'OK' }]);
  };

  const handleJoinGroup = async () => {
    if (!user?.id || !inviteCode) return;
    const result = await joinGroup(user.id, inviteCode);
    if (result.error) {
      Alert.alert('Error', result.error);
    } else {
      Alert.alert('Joined!', 'Welcome to the group!');
      setShowJoin(false);
      setInviteCode('');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Large Title Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.largeTitle}>Groups</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleCreateGroup} style={styles.headerBtn}>
              <Text style={styles.headerBtnText}>+ Create</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowJoin(!showJoin)} style={styles.headerBtnIcon}>
              <Ionicons name="person-add" size={20} color="#000" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim }}>
          {showJoin && (
            <View style={styles.joinRow}>
              <View style={styles.inputContainer}>
                <Ionicons name="key-outline" size={20} color={Colors.textMuted} style={{ marginLeft: 12 }} />
                <TextInput
                  value={inviteCode}
                  onChangeText={setInviteCode}
                  placeholder="Invite code"
                  placeholderTextColor={Colors.textMuted}
                  style={styles.joinInput}
                  autoCapitalize="characters"
                  maxLength={6}
                />
              </View>
              <TouchableOpacity onPress={handleJoinGroup} style={styles.joinBtn}>
                <Text style={styles.joinBtnText}>Join</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Solid Light Rewards Banner */}
          <View style={[styles.rewardsContainer, Shadows.sm]}>
            <View style={styles.rewardsTitleRow}>
              <Ionicons name="gift" size={20} color={Colors.warning} />
              <Text style={styles.rewardsTitle}>MONTHLY REWARDS</Text>
            </View>
            <View style={styles.rewardsRow}>
              <RewardIcon rank="1st" reward="1m free" color={Colors.rankChampion} icon="medal" />
              <RewardIcon rank="2nd" reward="2w free" color={Colors.rankElite} icon="medal-outline" />
              <RewardIcon rank="3rd" reward="1w free" color={Colors.rankContender} icon="ribbon" />
            </View>
          </View>

          {/* Light Segmented Control */}
          <View style={styles.segmentedControl}>
            <TouchableOpacity
              onPress={() => setActiveTab('leaderboard')}
              style={[styles.segmentBtn, activeTab === 'leaderboard' && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, activeTab === 'leaderboard' && styles.segmentTextActive]}>
                Leaderboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('feed')}
              style={[styles.segmentBtn, activeTab === 'feed' && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, activeTab === 'feed' && styles.segmentTextActive]}>
                Activity Feed
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content Area */}
          <View style={[styles.listContainer, Shadows.sm]}>
            <View style={[styles.insetGroup, styles.emptyState]}>
              <Ionicons name={activeTab === 'leaderboard' ? "people-outline" : "chatbubble-ellipses-outline"} size={36} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No {activeTab === 'leaderboard' ? 'Members' : 'Activity'} Yet</Text>
              <Text style={styles.emptySubtext}>
                {activeTab === 'leaderboard' ? 'Create or join a group to see the leaderboard.' : 'Start logging your habits to see the feed.'}
              </Text>
            </View>
          </View>

        </Animated.View>

        <View style={{ height: 140 }} />
      </ScrollView>
    </View>
  );
}

const RewardIcon = ({ rank, reward, color, icon }: any) => (
  <View style={styles.rewardItem}>
    <Ionicons name={icon} size={28} color={color} style={{ marginBottom: 4 }} />
    <Text style={[styles.rewardRank, { color }]}>{rank}</Text>
    <Text style={styles.rewardText}>{reward}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingTop: 60, paddingBottom: 30 },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  largeTitle: { fontSize: FontSize.display, fontWeight: FontWeight.bold, color: Colors.text, letterSpacing: -1.2 },
  headerActions: { flexDirection: 'row', gap: Spacing.sm },
  headerBtn: {
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.surfaceBorder,
    borderRadius: 20,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  headerBtnText: { fontSize: FontSize.md, color: Colors.text, fontWeight: FontWeight.semibold },
  headerBtnIcon: {
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.surfaceBorder,
    borderRadius: 20,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },

  joinRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.md, marginBottom: Spacing.lg },
  inputContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 12 },
  joinInput: { flex: 1, paddingHorizontal: Spacing.md, color: Colors.text, fontSize: FontSize.md, height: 44 },
  joinBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: Spacing.lg, justifyContent: 'center' },
  joinBtnText: { color: Colors.textInverse, fontWeight: FontWeight.bold, fontSize: FontSize.md },

  rewardsContainer: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.xl,
  },
  rewardsTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, gap: 8 },
  rewardsTitle: { fontSize: 13, fontWeight: FontWeight.extrabold, color: Colors.textSecondary, letterSpacing: 1 },
  rewardsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.md },
  rewardItem: { alignItems: 'center' },
  rewardRank: { fontSize: FontSize.md, fontWeight: FontWeight.extrabold, letterSpacing: -0.5 },
  rewardText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium, marginTop: 2 },

  // Light Segmented Control
  segmentedControl: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 10,
    padding: 2,
    marginBottom: Spacing.xl,
  },
  segmentBtn: { flex: 1, paddingVertical: 6, alignItems: 'center', borderRadius: 8 },
  segmentBtnActive: { 
    backgroundColor: Colors.surface, 
    ...Shadows.sm,
  },
  segmentText: { fontSize: 13, color: Colors.textSecondary, fontWeight: FontWeight.semibold },
  segmentTextActive: { color: Colors.text, fontWeight: FontWeight.bold },

  listContainer: { paddingHorizontal: Spacing.lg },
  insetGroup: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
  },
  emptyState: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.md },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textSecondary },
  emptySubtext: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
