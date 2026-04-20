import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, Shadows } from '../constants/theme';

const { width } = Dimensions.get('window');

interface BPNotificationSlideProps {
  onClose: () => void;
}

export default function BPNotificationSlide({ onClose }: BPNotificationSlideProps) {
  const slideAnim = useRef(new Animated.Value(-200)).current;

  useEffect(() => {
    // Slide in
    Animated.spring(slideAnim, {
      toValue: 60, // Position from top
      useNativeDriver: true,
      tension: 40,
      friction: 8,
    }).start();

    // Auto close after 10 seconds if no action
    const timer = setTimeout(() => {
      handleClose();
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: -200,
      duration: 300,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  const handleLog = () => {
    handleClose();
    router.push('/modals/bp-log');
  };

  return (
    <Animated.View 
      style={[
        styles.wrapper, 
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <BlurView tint="dark" intensity={80} style={styles.container}>
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="heart" size={24} color="#FF6B6B" />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>BP Check-in</Text>
          <Text style={styles.message}>Time for your scheduled reading, Eric. Ready to log it?</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={handleClose} style={styles.dismissBtn}>
            <Ionicons name="close" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLog} style={styles.actionBtn}>
            <Text style={styles.actionText}>Log Now</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 0,
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 9999,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    ...Shadows.medium,
  },
  iconContainer: {
    marginRight: Spacing.md,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,107,107,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
  },
  message: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dismissBtn: {
    padding: Spacing.xs,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  actionText: {
    fontSize: FontSize.xs,
    fontWeight: 'bold',
    color: '#000',
  },
});
