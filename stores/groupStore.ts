// Group store — live Supabase data, no mock values
import { create } from 'zustand';
import { Group, GroupMember, ActivityFeedItem, Challenge } from '../types';
import { supabase } from '../lib/supabase';

interface GroupState {
  currentGroup: Group | null;
  members: GroupMember[];
  activityFeed: ActivityFeedItem[];
  challenges: Challenge[];
  isLoading: boolean;

  createGroup: (userId: string, name: string) => Promise<string>;
  joinGroup: (userId: string, inviteCode: string) => Promise<{ error: string | null }>;
  fetchGroupData: (groupId: string) => Promise<void>;
  fetchUserGroup: (userId: string) => Promise<void>;
}

const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

export const useGroupStore = create<GroupState>((set, get) => ({
  currentGroup: null,
  members: [],
  activityFeed: [],
  challenges: [],
  isLoading: false,

  createGroup: async (userId, name) => {
    const code = generateCode();
    const { data, error } = await supabase
      .from('groups')
      .insert([{ name, invite_code: code, created_by: userId, max_members: 10 }])
      .select()
      .single();

    if (error || !data) {
      console.error('Create group error:', error);
      return '';
    }

    // Auto-join the creator
    await supabase.from('group_members').insert([{
      group_id: data.id,
      user_id: userId,
      user_name: 'You',
      monthly_points: 0,
      rank: 1,
      rank_status: 'Active',
    }]);

    set({ currentGroup: data });
    await get().fetchGroupData(data.id);
    return code;
  },

  joinGroup: async (userId, inviteCode) => {
    const { data: group, error: groupErr } = await supabase
      .from('groups')
      .select('*')
      .eq('invite_code', inviteCode.toUpperCase())
      .single();

    if (groupErr || !group) {
      return { error: 'Invalid invite code. Please try again.' };
    }

    const { error: joinErr } = await supabase.from('group_members').insert([{
      group_id: group.id,
      user_id: userId,
      user_name: 'You',
      monthly_points: 0,
      rank: 0,
      rank_status: 'Active',
    }]);

    if (joinErr) {
      return { error: joinErr.message };
    }

    set({ currentGroup: group });
    await get().fetchGroupData(group.id);
    return { error: null };
  },

  fetchGroupData: async (groupId) => {
    set({ isLoading: true });

    const [membersRes, activityRes] = await Promise.all([
      supabase
        .from('group_members')
        .select('*')
        .eq('group_id', groupId)
        .order('monthly_points', { ascending: false }),
      supabase
        .from('activity_feed')
        .select('*')
        .eq('group_id', groupId)
        .order('timestamp', { ascending: false })
        .limit(30),
    ]);

    set({
      members: membersRes.data || [],
      activityFeed: activityRes.data || [],
      isLoading: false,
    });
  },

  fetchUserGroup: async (userId) => {
    const { data: membership } = await supabase
      .from('group_members')
      .select('group_id')
      .eq('user_id', userId)
      .single();

    if (!membership) {
      set({ currentGroup: null, members: [], activityFeed: [] });
      return;
    }

    const { data: group } = await supabase
      .from('groups')
      .select('*')
      .eq('id', membership.group_id)
      .single();

    if (group) {
      set({ currentGroup: group });
      await get().fetchGroupData(group.id);
    }
  },
}));
