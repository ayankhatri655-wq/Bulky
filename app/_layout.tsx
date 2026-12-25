import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { HevyProvider, useHevy } from '../src/context/HevyContext';
import { ActiveWorkoutModal } from '../src/components/ActiveWorkoutModal';
import { WorkoutSummaryModal } from '../src/components/WorkoutSummaryModal';
import { OnboardingModal } from '../src/components/OnboardingModal';
import { UpdateModal } from '../src/components/UpdateModal';
import { Workout } from '../src/types/hevy';

SplashScreen.preventAutoHideAsync().catch(() => {});

const BRAND_LETTERS = ['B', 'U', 'L', 'K', 'Y'] as const;

function AppShell() {
  const { theme, ready, onboardingDone, completeOnboarding, activeWorkout } = useHevy();
  const insets = useSafeAreaInsets();
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [finishedWorkout, setFinishedWorkout] = useState<Workout | null>(null);
  const [showSplashAnim, setShowSplashAnim] = useState(true);

  const splashOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(1)).current;
  const logoTranslateX = useRef(new Animated.Value(0)).current;
  const letterAnims = useRef(BRAND_LETTERS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
      Animated.sequence([
        // 1. Logo blink
        Animated.timing(logoOpacity, { toValue: 0.2, duration: 130, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 130, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 0.2, duration: 120, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 140, useNativeDriver: true }),
        // 2. Slide logo to left side
        Animated.spring(logoTranslateX, {
          toValue: -74,
          tension: 65,
          friction: 9,
          useNativeDriver: true,
        }),
        // 3. Reveal B U L K Y one by one
        Animated.stagger(
          85,
          letterAnims.map((anim) =>
            Animated.timing(anim, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            })
          )
        ),
        // 4. Hold briefly & fade out
        Animated.delay(450),
        Animated.timing(splashOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setShowSplashAnim(false));
    }
  }, [ready, letterAnims, logoOpacity, logoTranslateX, splashOpacity]);

  React.useEffect(() => {
    if (activeWorkout) {
      setWorkoutModalOpen(true);
    }
  }, [activeWorkout?.id]);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>

      {activeWorkout && !workoutModalOpen && (
        <Pressable
          onPress={() => setWorkoutModalOpen(true)}
          style={[
            styles.floatingBar,
            {
              bottom: 72 + insets.bottom,
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.primary,
            },
          ]}
        >
          <View style={styles.floatingLeft}>
            <View style={[styles.pulseDot, { backgroundColor: theme.success }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.floatingTitle, { color: theme.text }]} numberOfLines={1}>
                {activeWorkout.title || 'Workout in Progress'}
              </Text>
              <Text style={[styles.floatingSub, { color: theme.textSecondary }]}>
                Tap to resume logging
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-up" size={20} color={theme.primary} />
        </Pressable>
      )}

      <ActiveWorkoutModal
        visible={!!activeWorkout && workoutModalOpen}
        onMinimize={() => setWorkoutModalOpen(false)}
        onFinished={(w) => {
          setWorkoutModalOpen(false);
          setFinishedWorkout(w);
        }}
      />

      <WorkoutSummaryModal
        workout={finishedWorkout}
        onClose={() => setFinishedWorkout(null)}
      />

      <OnboardingModal
        visible={ready && !onboardingDone && !showSplashAnim}
        onDone={completeOnboarding}
      />

      {showSplashAnim && (
        <Animated.View
          pointerEvents="none"
          style={[styles.splashOverlay, { opacity: splashOpacity }]}
        >
          <View style={styles.splashRow}>
            <Animated.View
              style={{
                opacity: logoOpacity,
                transform: [{ translateX: logoTranslateX }],
              }}
            >
              <Image source={require('../assets/icon.png')} style={styles.splashLogo} />
            </Animated.View>

            <View style={styles.lettersWrap}>
              {BRAND_LETTERS.map((ch, idx) => (
                <Animated.Text
                  key={ch}
                  style={[
                    styles.splashLetter,
                    {
                      opacity: letterAnims[idx],
                      transform: [
                        {
                          translateY: letterAnims[idx].interpolate({
                            inputRange: [0, 1],
                            outputRange: [8, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  {ch}
                </Animated.Text>
              ))}
            </View>
          </View>
        </Animated.View>
      )}
      <UpdateModal ready={ready} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <HevyProvider>
        <AppShell />
      </HevyProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  floatingBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  pulseDot: { width: 10, height: 10, borderRadius: 5 },
  floatingTitle: { fontSize: 14, fontWeight: '700' },
  floatingSub: { fontSize: 12 },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0A0A0C',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  splashRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: 260,
    height: 84,
  },
  splashLogo: { width: 64, height: 64, borderRadius: 16 },
  lettersWrap: {
    position: 'absolute',
    left: 108,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  splashLetter: {
    color: '#F5F7FA',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
