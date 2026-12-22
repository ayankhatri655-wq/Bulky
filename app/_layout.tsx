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
import { Workout } from '../src/types/hevy';

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
  const { theme, ready, onboardingDone, completeOnboarding, activeWorkout } = useHevy();
  const insets = useSafeAreaInsets();
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [finishedWorkout, setFinishedWorkout] = useState<Workout | null>(null);
  const [showSplashAnim, setShowSplashAnim] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.76)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
      Animated.sequence([
        Animated.parallel([
          Animated.spring(logoScale, {
            toValue: 1,
            tension: 65,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 320,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(380),
        Animated.timing(splashOpacity, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
      ]).start(() => setShowSplashAnim(false));
    }
  }, [ready, logoOpacity, logoScale, splashOpacity]);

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
        visible={ready && !onboardingDone}
        onDone={completeOnboarding}
      />

      {showSplashAnim && (
        <Animated.View
          pointerEvents="none"
          style={[styles.splashOverlay, { opacity: splashOpacity }]}
        >
          <Animated.View
            style={[
              styles.splashInner,
              { opacity: logoOpacity, transform: [{ scale: logoScale }] },
            ]}
          >
            <Image source={require('../assets/icon.png')} style={styles.splashLogo} />
            <Text style={styles.splashBrand}>BULKY</Text>
          </Animated.View>
        </Animated.View>
      )}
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
  splashInner: { alignItems: 'center', gap: 14 },
  splashLogo: { width: 96, height: 96, borderRadius: 24 },
  splashBrand: {
    color: '#F5F7FA',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 4,
  },
});
