// Selfie Verification Modal
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '../../constants/theme';
import { GradientButton } from '../../components/ui';

export default function SelfieVerifyModal() {
  const [image, setImage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [scene, setScene] = useState('');

  const takeSelfie = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: false,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
      // Simulate AI verification
      setVerifying(true);
      setTimeout(() => {
        const scenes = ['gym', 'outdoor', 'yoga studio', 'home gym'];
        setScene(scenes[Math.floor(Math.random() * scenes.length)]);
        setVerified(true);
        setVerifying(false);
      }, 2000);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <View style={styles.content}>
        <Text style={styles.title}>📸 Selfie Verification</Text>
        <Text style={styles.subtitle}>Take a photo to verify your workout</Text>

        <View style={styles.photoArea}>
          {image ? (
            <Image source={{ uri: image }} style={styles.photo} />
          ) : (
            <TouchableOpacity onPress={takeSelfie} style={styles.photoPlaceholder}>
              <Text style={styles.cameraIcon}>📷</Text>
              <Text style={styles.tapText}>Tap to take selfie</Text>
            </TouchableOpacity>
          )}
        </View>

        {verifying && (
          <View style={styles.verifyingBadge}>
            <Text style={styles.verifyingText}>🔍 Analyzing scene...</Text>
          </View>
        )}

        {verified && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✅ Scene detected: {scene}</Text>
            <Text style={styles.verifiedHint}>No face ID used — scene only</Text>
          </View>
        )}

        <Text style={styles.info}>
          🤖 AI detects the scene (gym, outdoor, yoga) — not your face. One per day.
        </Text>

        {image && !verified && !verifying && (
          <TouchableOpacity onPress={takeSelfie} style={styles.retakeBtn}>
            <Text style={styles.retakeText}>Retake Photo</Text>
          </TouchableOpacity>
        )}

        {verified && (
          <GradientButton
            title="Verified! ✓"
            onPress={() => router.back()}
            size="lg"
            gradient={[Colors.success, Colors.secondaryLight] as string[]}
          />
        )}

        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>{verified ? 'Done' : 'Skip'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceBorder, alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.lg },
  content: { paddingHorizontal: Spacing.xxl, paddingBottom: 40, flex: 1 },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: Spacing.xxl },
  photoArea: { alignItems: 'center', marginBottom: Spacing.xxl },
  photo: { width: 250, height: 250, borderRadius: BorderRadius.xl, ...Shadows.md },
  photoPlaceholder: {
    width: 250, height: 250, borderRadius: BorderRadius.xl, backgroundColor: Colors.surface,
    borderWidth: 2, borderColor: Colors.surfaceBorder, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', gap: Spacing.md,
  },
  cameraIcon: { fontSize: 48 },
  tapText: { fontSize: FontSize.md, color: Colors.textMuted },
  verifyingBadge: {
    backgroundColor: `${Colors.info}15`, borderRadius: BorderRadius.md, padding: Spacing.md,
    alignItems: 'center', marginBottom: Spacing.lg,
  },
  verifyingText: { fontSize: FontSize.md, color: Colors.info },
  verifiedBadge: {
    backgroundColor: `${Colors.success}15`, borderRadius: BorderRadius.md, padding: Spacing.lg,
    alignItems: 'center', marginBottom: Spacing.lg,
  },
  verifiedText: { fontSize: FontSize.md, color: Colors.success, fontWeight: FontWeight.semibold },
  verifiedHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  info: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.xl, lineHeight: 20 },
  retakeBtn: { alignItems: 'center', paddingVertical: Spacing.md, marginBottom: Spacing.lg },
  retakeText: { fontSize: FontSize.md, color: Colors.primary },
  closeBtn: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.md },
  closeText: { fontSize: FontSize.md, color: Colors.textMuted },
});
