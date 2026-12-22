import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';

interface Props {
  visible: boolean;
  onDone: () => void;
}

const SLIDES = [
  {
    key: 'welcome',
    title: 'Welcome to Bulky',
    subtitle: 'Your sleek, local-first strength & resistance band workout tracker.',
    icon: null as null | keyof typeof Ionicons.glyphMap,
    bullets: [
      'Track barbell, dumbbell, machine, and resistance band sets',
      '100% usable offline with optional Supabase cloud sync',
    ],
  },
  {
    key: 'features',
    title: 'Train Smarter Every Day',
    subtitle: 'Everything you need to stay consistent and hit new PRs.',
    icon: 'barbell' as const,
    bullets: [
      'Log workouts fast with live rest timers & PR detection',
      'Build custom routines or follow the 6-day Band Split',
      'Track body measurements, weight, and progress photos',
    ],
  },
  {
    key: 'permissions',
    title: 'Camera & Photo Access',
    subtitle: 'Capture gym progress photos and attach workout media.',
    icon: 'camera' as const,
    bullets: [
      'Camera is used only when you tap Take Photo',
      'Photo library is used only when you pick a photo',
      'All photos stay private on your device',
    ],
  },
  {
    key: 'start',
    title: 'Ready to Lift?',
    subtitle: 'Your routines, exercises, and progress are ready to go.',
    icon: 'flame' as const,
    bullets: [
      'Switch between Dark & Light mode + 6 accent themes anytime',
      'Export JSON or CSV backups whenever you want',
    ],
  },
];

export function OnboardingModal({ visible, onDone }: Props) {
  const { theme } = useHevy();
  const [index, setIndex] = useState(0);
  const [permsGranted, setPermsGranted] = useState(false);

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const handleGrantPerms = async () => {
    try {
      await ImagePicker.requestCameraPermissionsAsync();
      await ImagePicker.requestMediaLibraryPermissionsAsync();
      setPermsGranted(true);
    } catch {
      setPermsGranted(true);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen">
      <SafeAreaProvider>
        <SafeAreaView
          style={[styles.container, { backgroundColor: theme.background }]}
          edges={['top', 'bottom']}
        >
          <View style={styles.topRow}>
            <Text style={[styles.brand, { color: theme.primary }]}>BULKY</Text>
            {!isLast && (
              <Pressable onPress={onDone} hitSlop={12}>
                <Text style={[styles.skipText, { color: theme.textSecondary }]}>Skip</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.center}>
            {slide.icon === null ? (
              <Image
                source={require('../../assets/icon.png')}
                style={styles.logoImg}
              />
            ) : (
              <View style={[styles.iconCircle, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name={slide.icon} size={52} color={theme.primary} />
              </View>
            )}

            <Text style={[styles.title, { color: theme.text }]}>{slide.title}</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{slide.subtitle}</Text>

            <View style={styles.bullets}>
              {slide.bullets.map((b, i) => (
                <View key={i} style={[styles.bulletRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Ionicons name="checkmark-circle" size={18} color={theme.primary} />
                  <Text style={[styles.bulletText, { color: theme.text }]}>{b}</Text>
                </View>
              ))}
            </View>

            {slide.key === 'permissions' && (
              <Pressable
                onPress={handleGrantPerms}
                style={[
                  styles.permBtn,
                  {
                    backgroundColor: permsGranted ? theme.successSoft : theme.primarySoft,
                    borderColor: permsGranted ? theme.success : theme.primary,
                  },
                ]}
              >
                <Ionicons
                  name={permsGranted ? 'checkmark-circle' : 'shield-checkmark-outline'}
                  size={18}
                  color={permsGranted ? theme.success : theme.primary}
                />
                <Text
                  style={{
                    color: permsGranted ? theme.success : theme.primary,
                    fontWeight: '700',
                    fontSize: 14,
                  }}
                >
                  {permsGranted ? 'Permissions Checked' : 'Allow Camera & Photos'}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.bottom}>
            <View style={styles.dots}>
              {SLIDES.map((s, i) => (
                <View
                  key={s.key}
                  style={[
                    styles.dot,
                    {
                      width: i === index ? 22 : 8,
                      backgroundColor: i === index ? theme.primary : theme.surfaceHighlight,
                    },
                  ]}
                />
              ))}
            </View>

            <Pressable
              onPress={() => {
                if (isLast) onDone();
                else setIndex((prev) => prev + 1);
              }}
              style={[styles.nextBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.nextText}>{isLast ? 'Get Started' : 'Continue'}</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </Pressable>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22, justifyContent: 'space-between' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  brand: { fontSize: 16, fontWeight: '900', letterSpacing: 1.5 },
  skipText: { fontSize: 15, fontWeight: '600' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 },
  logoImg: { width: 108, height: 108, borderRadius: 26, marginBottom: 6 },
  iconCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },
  bullets: { width: '100%', gap: 10, marginTop: 8 },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  bulletText: { flex: 1, fontSize: 13.5, fontWeight: '600', lineHeight: 19 },
  permBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  bottom: { gap: 18, paddingBottom: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  nextText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});
