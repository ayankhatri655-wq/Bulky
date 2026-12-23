import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { ACCENT_THEMES } from '../../src/constants/theme';
import { MUSCLE_GROUP_LABELS } from '../../src/data/exercises';
import { AccentTheme, WidgetTypeId } from '../../src/types/hevy';
import { AuthModal } from '../../src/components/AuthModal';
import { BulkyDialogModal, DialogState } from '../../src/components/BulkyDialogModal';
import { VolumeTrendChart, VolumeBarItem } from '../../src/components/VolumeTrendChart';
import { formatBandLabels } from '../../src/constants/bands';
import { buildWidgetSnapshot, syncAndroidWidgets } from '../../src/services/widgetBridge';
import {
  exportAllAsJson,
  exportWorkoutsAsCsv,
  pickAndParseImportJson,
} from '../../src/services/exportImport';
import {
  computeWorkoutCompletedSets,
  computeWorkoutVolumeKg,
  convertWeight,
  formatDuration,
  formatWeight,
  getSetTypeBadge,
} from '../../src/utils/format';

const REST_PRESETS = [60, 90, 120, 180];
const GOAL_PRESETS = [2, 3, 4, 5, 6, 7];
const STEP_GOAL_PRESETS = [6000, 8000, 10000, 12000];
const WIDGET_COLOR_SWATCHES = [
  { label: 'Default', hex: '' },
  { label: 'Blue', hex: '#3B82F6' },
  { label: 'Emerald', hex: '#10B981' },
  { label: 'Crimson', hex: '#EF4444' },
  { label: 'Amber', hex: '#F59E0B' },
  { label: 'Violet', hex: '#8B5CF6' },
  { label: 'Cyan', hex: '#06B6D4' },
];

type StatsPeriod = 'week' | 'month' | '3m' | '6m' | '1y';

const PERIOD_OPTIONS: Array<{ key: StatsPeriod; label: string }> = [
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: '3m', label: '3 Months' },
  { key: '6m', label: '6 Months' },
  { key: '1y', label: '1 Year' },
];

export default function ProfileScreen() {
  const navigation = useNavigation();
  const {
    theme,
    settings,
    workouts,
    routines,
    exercises,
    measurements,
    progressPhotos,
    pinnedNotes,
    todaySteps,
    authUser,
    syncStatus,
    getExerciseById,
    updateSettings,
    setTodaySteps,
    addTodaySteps,
    syncPhoneSteps,
    syncNow,
    signOut,
    importBackupData,
    resetAllData,
  } = useHevy();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [stepsDraft, setStepsDraft] = useState('');
  const [statsPeriod, setStatsPeriod] = useState<StatsPeriod>('week');
  const [chartMode, setChartMode] = useState<'line' | 'bar'>('line');
  const [selectedPeriodBar, setSelectedPeriodBar] = useState<VolumeBarItem | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [widgetsPreviewOpen, setWidgetsPreviewOpen] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<WidgetTypeId | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [settingsDialog, setSettingsDialog] = useState<DialogState | null>(null);

  const widgetSnapshot = useMemo(
    () =>
      buildWidgetSnapshot({
        settings,
        workouts,
        routines,
        measurements,
        exercises,
        activeWorkout: null,
        todaySteps,
      }),
    [settings, workouts, routines, measurements, exercises, todaySteps]
  );
  const [nameDraft, setNameDraft] = useState(settings.name);
  const [usernameDraft, setUsernameDraft] = useState(settings.username);
  const [bioDraft, setBioDraft] = useState(settings.bio);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => setSettingsOpen(true)}
          hitSlop={12}
          style={{ marginRight: 16 }}
        >
          <Ionicons name="settings-outline" size={23} color={theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, theme.text]);

  const openEditProfile = () => {
    setNameDraft(settings.name);
    setUsernameDraft(settings.username);
    setBioDraft(settings.bio);
    setEditProfileOpen(true);
  };

  const handleSaveProfile = () => {
    updateSettings({
      name: nameDraft.trim() || 'Athlete',
      username: usernameDraft.trim().replace(/^@+/, '') || 'hevy_lifter',
      bio: bioDraft.trim(),
    });
    setEditProfileOpen(false);
  };

  const stats = useMemo(() => {
    let totalVolumeKg = 0;
    let totalSets = 0;
    let totalDuration = 0;
    const muscleCounts: Record<string, number> = {};

    const now = Date.now();
    const weekAgo = now - 7 * 86400000;
    let weeklyWorkouts = 0;

    for (const w of workouts) {
      totalVolumeKg += computeWorkoutVolumeKg(w);
      totalSets += computeWorkoutCompletedSets(w);
      totalDuration += w.durationSeconds;
      if (new Date(w.startedAt).getTime() >= weekAgo) {
        weeklyWorkouts += 1;
      }
      for (const ex of w.exercises) {
        const info = getExerciseById(ex.exerciseId);
        if (info) {
          const completedCount = ex.sets.filter((s) => s.completed).length;
          muscleCounts[info.primaryMuscle] = (muscleCounts[info.primaryMuscle] ?? 0) + completedCount;
        }
      }
    }

    const topMuscles = Object.entries(muscleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxMuscleSets = Math.max(1, ...topMuscles.map((m) => m[1]));

    // Period-based volume & workout tracking
    const today = new Date();
    let periodBars: Array<VolumeBarItem & { workoutIds: string[]; photoUris: string[] }> = [];
    let periodStartMs = 0;

    if (statsPeriod === 'week') {
      const toLocalKey = (dt: Date) =>
        `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
          dt.getDate()
        ).padStart(2, '0')}`;
      periodStartMs = today.getTime() - 6 * 86400000;
      periodBars = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (6 - i));
        const key = toLocalKey(d);
        const label = d.toLocaleDateString(undefined, { weekday: 'narrow' });
        const fullLabel = d.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
        const dayWorkouts = workouts.filter((w) => toLocalKey(new Date(w.startedAt)) === key);
        const vol = dayWorkouts.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
        const dayPhotos = [
          ...dayWorkouts.flatMap((w) => w.photos ?? []),
          ...progressPhotos
            .filter((p) => toLocalKey(new Date(p.takenAt)) === key)
            .map((p) => p.uri),
        ];
        return {
          key,
          label,
          fullLabel,
          vol,
          workoutIds: dayWorkouts.map((w) => w.id),
          photoUris: Array.from(new Set(dayPhotos)),
        };
      });
    } else if (statsPeriod === 'month') {
      const year = today.getFullYear();
      const month = today.getMonth();
      const monthStart = new Date(year, month, 1);
      periodStartMs = monthStart.getTime();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const weeks = [
        [1, 7],
        [8, 14],
        [15, 21],
        [22, daysInMonth],
      ];
      periodBars = weeks.map(([startDay, endDay], idx) => {
        const matchesDate = (iso: string) => {
          const d = new Date(iso);
          return (
            d.getFullYear() === year &&
            d.getMonth() === month &&
            d.getDate() >= startDay &&
            d.getDate() <= endDay
          );
        };
        const wkWorkouts = workouts.filter((w) => matchesDate(w.startedAt));
        const vol = wkWorkouts.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
        const wkPhotos = [
          ...wkWorkouts.flatMap((w) => w.photos ?? []),
          ...progressPhotos.filter((p) => matchesDate(p.takenAt)).map((p) => p.uri),
        ];
        return {
          key: `w-${idx}`,
          label: `W${idx + 1}`,
          fullLabel: `${monthStart.toLocaleDateString(undefined, { month: 'short' })} ${startDay}–${endDay}`,
          vol,
          workoutIds: wkWorkouts.map((w) => w.id),
          photoUris: Array.from(new Set(wkPhotos)),
        };
      });
    } else {
      const numMonths = statsPeriod === '3m' ? 3 : statsPeriod === '6m' ? 6 : 12;
      const startMonth = new Date(today.getFullYear(), today.getMonth() - (numMonths - 1), 1);
      periodStartMs = startMonth.getTime();
      periodBars = Array.from({ length: numMonths }, (_, i) => {
        const d = new Date(today.getFullYear(), today.getMonth() - (numMonths - 1 - i), 1);
        const y = d.getFullYear();
        const m = d.getMonth();
        const label = d.toLocaleDateString(undefined, { month: 'short' });
        const fullLabel = d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        const matchesMonth = (iso: string) => {
          const wd = new Date(iso);
          return wd.getFullYear() === y && wd.getMonth() === m;
        };
        const mWorkouts = workouts.filter((w) => matchesMonth(w.startedAt));
        const vol = mWorkouts.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
        const mPhotos = [
          ...mWorkouts.flatMap((w) => w.photos ?? []),
          ...progressPhotos.filter((p) => matchesMonth(p.takenAt)).map((p) => p.uri),
        ];
        return {
          key: `${y}-${m}`,
          label: numMonths === 12 ? label.slice(0, 1) : label,
          fullLabel,
          vol,
          workoutIds: mWorkouts.map((w) => w.id),
          photoUris: Array.from(new Set(mPhotos)),
        };
      });
    }

    const periodWorkouts = workouts.filter(
      (w) => new Date(w.startedAt).getTime() >= periodStartMs
    );
    const periodVolumeKg = periodWorkouts.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
    const periodDuration = periodWorkouts.reduce((acc, w) => acc + w.durationSeconds, 0);
    const maxVol = Math.max(1, ...periodBars.map((d) => d.vol));

    return {
      totalVolumeKg,
      totalSets,
      totalDuration,
      weeklyWorkouts,
      topMuscles,
      maxMuscleSets,
      periodBars,
      periodWorkoutsCount: periodWorkouts.length,
      periodVolumeKg,
      periodDuration,
      maxVol,
    };
  }, [workouts, progressPhotos, getExerciseById, statsPeriod]);

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setDialog({
          title: 'Permission Needed',
          message: 'Photo library access is required to set a profile photo.',
        });
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        updateSettings({ avatarUri: res.assets[0].uri });
      }
    } catch {
      setDialog({
        title: 'Photo Error',
        message: 'Could not open photo library.',
      });
    }
  };

  const handleReset = () => {
    setSettingsDialog({
      title: 'Reset Data?',
      message:
        'This will clear all logged workouts, PRs, volume, measurements, photos, and steps, making the app fresh while keeping workout routines.',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAllData();
            setSettingsOpen(false);
          },
        },
      ],
    });
  };

  const goalPct = Math.min(
    100,
    Math.round((stats.weeklyWorkouts / Math.max(1, settings.weeklyGoalWorkouts)) * 100)
  );
  const stepGoal = settings.dailyStepsGoal ?? 10000;
  const stepPct = Math.min(100, Math.round((todaySteps / Math.max(1, stepGoal)) * 100));
  const estKcal = Math.round(todaySteps * 0.04);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Profile Header Card */}
      <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable onPress={handlePickAvatar} style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
          {settings.avatarUri ? (
            <Image source={{ uri: settings.avatarUri }} style={styles.avatarImage} />
          ) : (
            <Ionicons name="person" size={30} color={theme.primary} />
          )}
          <View style={[styles.avatarEditBadge, { backgroundColor: theme.primary }]}>
            <Ionicons name="camera" size={11} color="#FFF" />
          </View>
        </Pressable>

        <Pressable onPress={openEditProfile} style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {settings.name}
            </Text>
            <Pressable
              onPress={openEditProfile}
              style={[styles.editChip, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            >
              <Ionicons name="pencil" size={12} color={theme.primary} />
              <Text style={[styles.editChipText, { color: theme.primary }]}>Edit</Text>
            </Pressable>
          </View>
          <Text style={[styles.username, { color: theme.textSecondary }]}>@{settings.username}</Text>
          <Text style={[styles.bio, { color: theme.textMuted }]}>
            {settings.bio || 'Tap Edit to add a bio...'}
          </Text>
        </Pressable>
      </View>

      {/* Weekly Goal Progress */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View style={styles.goalLeft}>
            <Ionicons name="flame" size={18} color={theme.warning} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly Goal</Text>
          </View>
          <Text style={[styles.goalVal, { color: theme.primary }]}>
            {stats.weeklyWorkouts} / {settings.weeklyGoalWorkouts} workouts
          </Text>
        </View>
        <View style={[styles.goalTrack, { backgroundColor: theme.surfaceHighlight }]}>
          <View style={[styles.goalFill, { width: `${goalPct}%`, backgroundColor: theme.primary }]} />
        </View>
      </View>

      {/* Daily Steps Card */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View style={styles.goalLeft}>
            <Ionicons name="footsteps" size={18} color={theme.success} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Daily Steps</Text>
          </View>
          <Text style={[styles.goalVal, { color: theme.success }]}>
            {todaySteps.toLocaleString()} / {stepGoal.toLocaleString()}
          </Text>
        </View>

        <View style={[styles.goalTrack, { backgroundColor: theme.surfaceHighlight }]}>
          <View style={[styles.goalFill, { width: `${stepPct}%`, backgroundColor: theme.success }]} />
        </View>

        <View style={styles.stepFooter}>
          <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600' }}>
            ~{estKcal} kcal · {stepPct}% of goal
          </Text>
          <View style={styles.stepActions}>
            <Pressable
              onPress={() => addTodaySteps(500)}
              style={[styles.stepMiniBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}>+500</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setStepsDraft(String(todaySteps));
                setStepModalOpen(true);
              }}
              style={[styles.stepMiniBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Edit</Text>
            </Pressable>
            {settings.stepSyncEnabled && (
              <Pressable
                onPress={async () => {
                  const ok = await syncPhoneSteps();
                  if (!ok) {
                    setDialog({
                      title: 'Step Sync',
                      message: 'Phone pedometer sensor is unavailable or permission was denied.',
                    });
                  }
                }}
                style={[styles.stepMiniBtn, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
              >
                <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Sync</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* Summary Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statVal, { color: theme.primary }]}>{workouts.length}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Workouts</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statVal, { color: theme.text }]}>
            {formatWeight(stats.totalVolumeKg, settings.weightUnit)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Volume</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statVal, { color: theme.text }]}>{stats.totalSets}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Sets</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statVal, { color: theme.text }]}>{routines.length}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Routines</Text>
        </View>
      </View>

      {/* Volume & Activity Tracker (This Week / This Month / 3M / 6M / 1Y) */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Training Volume</Text>
            <Text style={[styles.cardSub, { color: theme.textMuted }]}>
              {stats.periodWorkoutsCount} workouts · {formatDuration(stats.periodDuration)}
            </Text>
          </View>
          <View style={[styles.chartToggle, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
            {(['line', 'bar'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setChartMode(m)}
                style={[
                  styles.chartToggleBtn,
                  chartMode === m && { backgroundColor: theme.primary },
                ]}
              >
                <Ionicons
                  name={m === 'line' ? 'trending-up' : 'bar-chart'}
                  size={14}
                  color={chartMode === m ? '#FFF' : theme.textSecondary}
                />
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periodRow}>
          {PERIOD_OPTIONS.map((p) => {
            const active = statsPeriod === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setStatsPeriod(p.key)}
                style={[
                  styles.periodChip,
                  {
                    backgroundColor: active ? theme.primary : theme.surfaceElevated,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={[styles.periodTotalText, { color: theme.primary }]}>
          {formatWeight(stats.periodVolumeKg, settings.weightUnit)} total volume
        </Text>

        <VolumeTrendChart
          bars={stats.periodBars}
          maxVol={stats.maxVol}
          mode={chartMode}
          selectedKey={selectedPeriodBar?.key}
          onSelectBar={(item) => setSelectedPeriodBar(item)}
        />
        <Text style={{ color: theme.textMuted, fontSize: 11, textAlign: 'center' }}>
          Tap any day or period above to view workouts & photos
        </Text>

        {/* Smart Training Suggestion */}
        <View style={[styles.suggestionBox, { backgroundColor: theme.primarySoft, borderColor: theme.border }]}>
          <Ionicons name="sparkles" size={16} color={theme.primary} />
          <Text style={[styles.suggestionText, { color: theme.text }]}>
            {stats.periodWorkoutsCount === 0
              ? 'No workouts logged in this period yet — start a quick Push, Pull, or Calisthenics session to build momentum.'
              : stats.weeklyWorkouts >= settings.weeklyGoalWorkouts
              ? 'Weekly goal hit! Focus on progressive overload (+2.5% weight or +1 rep) and quality recovery.'
              : `You’ve logged ${stats.periodWorkoutsCount} session${
                  stats.periodWorkoutsCount === 1 ? '' : 's'
                } (${formatWeight(
                  stats.periodVolumeKg,
                  settings.weightUnit
                )}). Aim for 1 more workout this week to stay on track.`}
          </Text>
        </View>
      </View>

      {/* Top Muscles Trained */}
      {stats.topMuscles.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Top Muscles Trained</Text>
          <View style={{ gap: 10 }}>
            {stats.topMuscles.map(([muscleKey, setCount]) => {
              const pct = Math.round((setCount / stats.maxMuscleSets) * 100);
              const label =
                MUSCLE_GROUP_LABELS[muscleKey as keyof typeof MUSCLE_GROUP_LABELS] ?? muscleKey;
              return (
                <View key={muscleKey} style={{ gap: 4 }}>
                  <View style={styles.muscleRow}>
                    <Text style={[styles.muscleLabel, { color: theme.textSecondary }]}>{label}</Text>
                    <Text style={[styles.muscleCount, { color: theme.text }]}>{setCount} sets</Text>
                  </View>
                  <View style={[styles.goalTrack, { backgroundColor: theme.surfaceHighlight }]}>
                    <View style={[styles.goalFill, { width: `${pct}%`, backgroundColor: theme.primary }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Edit Profile Modal */}
      <Modal
        visible={editProfileOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditProfileOpen(false)}
      >
        <SafeAreaProvider>
          <SafeAreaView
            style={[styles.modalContainer, { backgroundColor: theme.background }]}
            edges={['top', 'bottom']}
          >
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setEditProfileOpen(false)}>
                <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Edit Profile</Text>
              <Pressable onPress={handleSaveProfile}>
                <Text style={{ color: theme.primary, fontSize: 15, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>DISPLAY NAME</Text>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Your Name"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.fieldInput,
                  { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>USERNAME</Text>
              <TextInput
                value={usernameDraft}
                onChangeText={setUsernameDraft}
                placeholder="username"
                autoCapitalize="none"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.fieldInput,
                  { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>BIO</Text>
              <TextInput
                value={bioDraft}
                onChangeText={setBioDraft}
                placeholder="Tell us about your training..."
                placeholderTextColor={theme.textMuted}
                multiline
                style={[
                  styles.fieldInput,
                  styles.bioInput,
                  { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
                ]}
              />
            </ScrollView>
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      {/* Dedicated Settings Modal */}
      <Modal
        visible={settingsOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <SafeAreaProvider>
          <SafeAreaView
            style={[styles.modalContainer, { backgroundColor: theme.background }]}
            edges={['top', 'bottom']}
          >
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setSettingsOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Settings</Text>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>APPEARANCE & THEME</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {/* Light / Dark Mode */}
                <View style={styles.settingRow}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Mode</Text>
                  <View style={styles.segRow}>
                    {(['dark', 'light'] as const).map((mode) => {
                      const active = settings.theme === mode;
                      return (
                        <Pressable
                          key={mode}
                          onPress={() => updateSettings({ theme: mode })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700' }}>
                            {mode === 'dark' ? 'Dark' : 'Light'}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Accent Color Theme */}
                <View style={[styles.themeSection, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Accent Theme</Text>
                  <View style={styles.themeGrid}>
                    {(Object.keys(ACCENT_THEMES) as AccentTheme[]).map((key) => {
                      const cfg = ACCENT_THEMES[key];
                      const color = settings.theme === 'dark' ? cfg.darkPrimary : cfg.lightPrimary;
                      const active = settings.accentTheme === key;
                      return (
                        <Pressable
                          key={key}
                          onPress={() => updateSettings({ accentTheme: key })}
                          style={[
                            styles.themeChip,
                            {
                              backgroundColor: active ? theme.primarySoft : theme.surfaceElevated,
                              borderColor: active ? color : theme.border,
                            },
                          ]}
                        >
                          <View style={[styles.themeSwatch, { backgroundColor: color }]} />
                          <Text style={[styles.themeChipText, { color: active ? theme.text : theme.textSecondary }]}>
                            {cfg.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>WORKOUT PREFERENCES</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {/* Weight Unit */}
                <View style={styles.settingRow}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Weight Unit</Text>
                  <View style={styles.segRow}>
                    {(['kg', 'lbs'] as const).map((u) => {
                      const active = settings.weightUnit === u;
                      return (
                        <Pressable
                          key={u}
                          onPress={() => updateSettings({ weightUnit: u })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700' }}>
                            {u.toUpperCase()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Default Rest Timer */}
                <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Default Rest</Text>
                  <View style={styles.segRow}>
                    {REST_PRESETS.map((sec) => {
                      const active = settings.defaultRestSeconds === sec;
                      return (
                        <Pressable
                          key={sec}
                          onPress={() => updateSettings({ defaultRestSeconds: sec })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700', fontSize: 12 }}>
                            {sec}s
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Weekly Goal */}
                <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Weekly Goal</Text>
                  <View style={styles.segRow}>
                    {GOAL_PRESETS.map((g) => {
                      const active = settings.weeklyGoalWorkouts === g;
                      return (
                        <Pressable
                          key={g}
                          onPress={() => updateSettings({ weeklyGoalWorkouts: g })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700', fontSize: 12 }}>
                            {g}d
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>STEP TRACKING</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.settingRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.settingLabel, { color: theme.text }]}>Sync Steps with Phone</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                      {settings.stepSyncEnabled
                        ? 'Using phone pedometer sensor'
                        : 'Manual step tracking only'}
                    </Text>
                  </View>
                  <Switch
                    value={!!settings.stepSyncEnabled}
                    onValueChange={async (val) => {
                      updateSettings({ stepSyncEnabled: val });
                      if (val) {
                        const ok = await syncPhoneSteps();
                        if (!ok) {
                          setSettingsDialog({
                            title: 'Step Permission / Sensor',
                            message:
                              'Could not read phone step sensor. You can still log steps manually.',
                          });
                        }
                      }
                    }}
                    trackColor={{ false: theme.surfaceHighlight, true: theme.primarySoft }}
                    thumbColor={settings.stepSyncEnabled ? theme.primary : theme.textMuted}
                  />
                </View>

                <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Daily Step Goal</Text>
                  <View style={styles.segRow}>
                    {STEP_GOAL_PRESETS.map((g) => {
                      const active = stepGoal === g;
                      return (
                        <Pressable
                          key={g}
                          onPress={() => updateSettings({ dailyStepsGoal: g })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700', fontSize: 12 }}>
                            {g / 1000}k
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <Pressable
                  onPress={() =>
                    setSettingsDialog({
                      title: 'Reset Today’s Steps?',
                      message: `Reset today’s recorded steps (${todaySteps.toLocaleString()}) back to 0?`,
                      buttons: [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Reset',
                          style: 'destructive',
                          onPress: () => setTodaySteps(0),
                        },
                      ],
                    })
                  }
                  style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={[styles.settingLabel, { color: theme.danger }]}>Reset Today’s Steps</Text>
                  <Ionicons name="refresh-outline" size={18} color={theme.danger} />
                </Pressable>
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>HOME SCREEN WIDGETS</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.settingRow}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Widget Theme</Text>
                  <View style={styles.segRow}>
                    {(['auto', 'dark', 'light'] as const).map((wt) => {
                      const active = (settings.widgetTheme ?? 'auto') === wt;
                      return (
                        <Pressable
                          key={wt}
                          onPress={() => updateSettings({ widgetTheme: wt })}
                          style={[
                            styles.segBtn,
                            { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700', fontSize: 12 }}>
                            {wt.charAt(0).toUpperCase() + wt.slice(1)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'column', alignItems: 'flex-start', gap: 10 }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Widget Accent Color</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {WIDGET_COLOR_SWATCHES.map((sw) => {
                      const active = (settings.widgetAccentColor ?? '') === sw.hex;
                      const dotColor = sw.hex || theme.primary;
                      return (
                        <Pressable
                          key={sw.label}
                          onPress={() => updateSettings({ widgetAccentColor: sw.hex || undefined })}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 5,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 9,
                            borderWidth: 1,
                            borderColor: active ? dotColor : theme.border,
                            backgroundColor: active ? theme.surfaceElevated : theme.surface,
                          }}
                        >
                          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dotColor }} />
                          <Text style={{ color: active ? theme.text : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                            {sw.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Show Bulky Badge</Text>
                  <Switch
                    value={settings.widgetShowLabels !== false}
                    onValueChange={(val) => updateSettings({ widgetShowLabels: val })}
                    trackColor={{ false: theme.surfaceHighlight, true: theme.primarySoft }}
                    thumbColor={settings.widgetShowLabels !== false ? theme.primary : theme.textMuted}
                  />
                </View>

                <Pressable
                  onPress={() => setWidgetsPreviewOpen(true)}
                  style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={[styles.settingLabel, { color: theme.primary }]}>Preview & Customize All 12 Widgets</Text>
                  <Ionicons name="apps-outline" size={18} color={theme.primary} />
                </Pressable>

                <Pressable
                  onPress={() => {
                    syncAndroidWidgets(widgetSnapshot);
                    setSettingsDialog({
                      title: 'Widgets Refreshed',
                      message: 'Synced your live workouts, steps, streak, and PRs to all home-screen widgets.',
                    });
                  }}
                  style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Sync Widgets Now</Text>
                  <Ionicons name="sync-outline" size={18} color={theme.primary} />
                </Pressable>
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>CLOUD SYNC & ACCOUNT</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.settingRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.settingLabel, { color: theme.text }]}>Enable Cloud Sync</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                      {settings.cloudSyncEnabled
                        ? 'Cloud backup & account sync enabled'
                        : 'Local-only offline mode (AsyncStorage)'}
                    </Text>
                  </View>
                  <Switch
                    value={!!settings.cloudSyncEnabled}
                    onValueChange={(val) => updateSettings({ cloudSyncEnabled: val })}
                    trackColor={{ false: theme.surfaceHighlight, true: theme.primarySoft }}
                    thumbColor={settings.cloudSyncEnabled ? theme.primary : theme.textMuted}
                  />
                </View>

                {settings.cloudSyncEnabled && (
                  <View style={{ borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, gap: 10 }}>
                    {authUser ? (
                      <>
                        <View style={styles.settingRow}>
                          <View>
                            <Text style={[styles.settingLabel, { color: theme.text }]}>{authUser.email ?? 'Signed In'}</Text>
                            <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                              Status: {syncStatus}
                            </Text>
                          </View>
                          <Pressable
                            onPress={syncNow}
                            style={[styles.segBtn, { backgroundColor: theme.primary }]}
                          >
                            <Text style={{ color: '#FFF', fontWeight: '700' }}>Sync Now</Text>
                          </Pressable>
                        </View>
                        <Pressable
                          onPress={signOut}
                          style={[styles.resetBtn, { backgroundColor: theme.surfaceElevated, marginTop: 0 }]}
                        >
                          <Text style={{ color: theme.danger, fontWeight: '700' }}>Sign Out</Text>
                        </Pressable>
                      </>
                    ) : (
                      <Pressable
                        onPress={() => setAuthOpen(true)}
                        style={[styles.resetBtn, { backgroundColor: theme.primarySoft, marginTop: 0 }]}
                      >
                        <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 15 }}>
                          Sign In / Create Account (Cloud Sync)
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>BACKUP & EXPORT / IMPORT</Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Pressable
                  onPress={() =>
                    exportAllAsJson({
                      settings,
                      exercises,
                      routines,
                      workouts,
                      measurements,
                      progressPhotos,
                      pinnedNotes,
                    }).catch(() =>
                      setSettingsDialog({ title: 'Export Error', message: 'Could not export JSON backup.' })
                    )
                  }
                  style={styles.settingRow}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Export All Data (JSON)</Text>
                  <Ionicons name="download-outline" size={20} color={theme.primary} />
                </Pressable>

                <Pressable
                  onPress={() =>
                    exportWorkoutsAsCsv(workouts, exercises).catch(() =>
                      setSettingsDialog({ title: 'Export Error', message: 'Could not export CSV.' })
                    )
                  }
                  style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Export Workouts (CSV)</Text>
                  <Ionicons name="document-text-outline" size={20} color={theme.primary} />
                </Pressable>

                <Pressable
                  onPress={async () => {
                    try {
                      const data = await pickAndParseImportJson();
                      if (!data) return;
                      importBackupData(data);
                      setSettingsDialog({
                        title: 'Import Complete',
                        message: 'Your Bulky backup has been restored.',
                      });
                    } catch {
                      setSettingsDialog({
                        title: 'Import Failed',
                        message: 'Selected file is not a valid Bulky JSON backup.',
                      });
                    }
                  }}
                  style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Import Backup (JSON)</Text>
                  <Ionicons name="cloud-upload-outline" size={20} color={theme.primary} />
                </Pressable>
              </View>

              <Pressable
                onPress={handleReset}
                style={[styles.resetBtn, { backgroundColor: theme.dangerSoft }]}
              >
                <Text style={[styles.resetText, { color: theme.danger }]}>Reset Data</Text>
              </Pressable>
            </ScrollView>
            <BulkyDialogModal dialog={settingsDialog} onDismiss={() => setSettingsDialog(null)} />

            {/* Live Home-Screen Widgets Preview Modal */}
            <Modal
              visible={widgetsPreviewOpen}
              animationType="slide"
              presentationStyle="pageSheet"
              onRequestClose={() => setWidgetsPreviewOpen(false)}
            >
              <SafeAreaProvider>
                <SafeAreaView
                  style={[styles.modalContainer, { backgroundColor: theme.background }]}
                  edges={['top', 'bottom']}
                >
                  <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                    <Pressable onPress={() => setWidgetsPreviewOpen(false)} hitSlop={10}>
                      <Ionicons name="close" size={24} color={theme.text} />
                    </Pressable>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>Home Screen Widgets</Text>
                    <View style={{ width: 24 }} />
                  </View>

                  <ScrollView contentContainerStyle={styles.modalScroll}>
                    <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>
                      Long-press your Android home screen → Widgets → Bulky to add any of these 12 resizable widgets (1×1 to 4×4). Tap any widget below to customize its independent theme & color:
                    </Text>

                    <View style={styles.widgetPreviewGrid}>
                      {(
                        [
                          {
                            id: 'daily_activity',
                            title: 'Daily Activity',
                            val: `${widgetSnapshot.todaySteps.toLocaleString()} steps`,
                            sub: `~${widgetSnapshot.todayKcal} kcal · ${widgetSnapshot.todayActiveMin}m active`,
                          },
                          {
                            id: 'quick_start',
                            title: 'Quick Start',
                            val: widgetSnapshot.activeWorkoutTitle || 'Start Workout',
                            sub: `Routine: ${widgetSnapshot.topRoutineName}`,
                          },
                          {
                            id: 'workout_timer',
                            title: 'Workout Timer',
                            val: widgetSnapshot.activeElapsedFormatted,
                            sub: widgetSnapshot.activeWorkoutTitle ? 'Active session' : 'Last session duration',
                          },
                          {
                            id: 'streak',
                            title: 'Workout Streak',
                            val: `${widgetSnapshot.currentStreak} days`,
                            sub: `Best: ${widgetSnapshot.bestStreak}d · ${widgetSnapshot.weekActiveDays}/7 wk`,
                          },
                          {
                            id: 'set_tracker',
                            title: 'Set Tracker',
                            val: widgetSnapshot.setTrackerPrimary,
                            sub: widgetSnapshot.setTrackerSub,
                          },
                          {
                            id: 'weekly_goal',
                            title: 'Weekly Statistics',
                            val: `${widgetSnapshot.weeklyWorkouts} / ${widgetSnapshot.weeklyGoal}`,
                            sub: `${widgetSnapshot.weeklyDuration} · ~${widgetSnapshot.weeklyCalories} kcal`,
                          },
                          {
                            id: 'muscle_recovery',
                            title: 'Muscle Recovery',
                            val: widgetSnapshot.recoveryHeadline,
                            sub: widgetSnapshot.recoveryDetail,
                          },
                          {
                            id: 'prs',
                            title: 'Personal Records',
                            val: `${widgetSnapshot.totalPRs} PRs`,
                            sub: widgetSnapshot.latestPR,
                          },
                          {
                            id: 'weight',
                            title: 'Weight Tracker',
                            val: widgetSnapshot.latestWeight,
                            sub: widgetSnapshot.weightDelta,
                          },
                          {
                            id: 'workout_schedule',
                            title: 'Workout Schedule',
                            val: widgetSnapshot.scheduleToday,
                            sub: widgetSnapshot.scheduleUpcoming,
                          },
                          {
                            id: 'volume',
                            title: 'Training Volume',
                            val: widgetSnapshot.weeklyVolume,
                            sub: `${widgetSnapshot.weeklySets} sets this week`,
                          },
                          {
                            id: 'last_workout',
                            title: 'Last Workout',
                            val: widgetSnapshot.lastWorkoutTitle,
                            sub: widgetSnapshot.lastWorkoutMeta,
                          },
                        ] as const
                      ).map((w) => {
                        const ov = widgetSnapshot.overrides[w.id];
                        const isLightW = (ov?.widgetTheme ?? widgetSnapshot.widgetTheme) === 'light';
                        const badgeColor = ov?.accentColor ?? widgetSnapshot.accentColor;
                        const showBadge = ov?.showLabels ?? widgetSnapshot.showLabels;
                        const isSelected = selectedWidgetId === w.id;
                        return (
                          <Pressable
                            key={w.id}
                            onPress={() => setSelectedWidgetId(isSelected ? null : w.id)}
                            style={[
                              styles.widgetPreviewCard,
                              {
                                backgroundColor: isLightW ? '#FFFFFF' : '#14171D',
                                borderColor: isSelected ? badgeColor : isLightW ? '#E5E7EB' : '#252A34',
                                borderWidth: isSelected ? 2 : 1,
                              },
                            ]}
                          >
                            {showBadge && (
                              <Text
                                style={{
                                  color: badgeColor,
                                  fontSize: 10,
                                  fontWeight: '800',
                                  letterSpacing: 1,
                                }}
                              >
                                BULKY
                              </Text>
                            )}
                            <Text
                              style={{
                                color: isLightW ? '#475569' : '#9BA3B0',
                                fontSize: 12,
                                fontWeight: '700',
                                marginTop: 3,
                              }}
                            >
                              {w.title}
                            </Text>
                            <Text
                              style={{
                                color: isLightW ? '#0F172A' : '#F5F7FA',
                                fontSize: 18,
                                fontWeight: '800',
                                marginTop: 2,
                              }}
                              numberOfLines={1}
                            >
                              {w.val}
                            </Text>
                            <Text
                              style={{
                                color: isLightW ? '#64748B' : '#6E6E73',
                                fontSize: 11,
                                marginTop: 3,
                              }}
                              numberOfLines={2}
                            >
                              {w.sub}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {selectedWidgetId && (
                      <View
                        style={[
                          styles.card,
                          {
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                            marginTop: 14,
                            padding: 14,
                            gap: 12,
                          },
                        ]}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>
                            Customize: {selectedWidgetId.replace(/_/g, ' ').toUpperCase()}
                          </Text>
                          <Pressable
                            onPress={() => {
                              const next = { ...(settings.widgetOverrides ?? {}) };
                              delete next[selectedWidgetId];
                              updateSettings({ widgetOverrides: next });
                            }}
                          >
                            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Reset</Text>
                          </Pressable>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Theme</Text>
                          <View style={styles.segRow}>
                            {(['auto', 'dark', 'light'] as const).map((wt) => {
                              const curOv = settings.widgetOverrides?.[selectedWidgetId];
                              const active = (curOv?.theme ?? 'auto') === wt;
                              return (
                                <Pressable
                                  key={wt}
                                  onPress={() =>
                                    updateSettings({
                                      widgetOverrides: {
                                        ...(settings.widgetOverrides ?? {}),
                                        [selectedWidgetId]: { ...curOv, theme: wt },
                                      },
                                    })
                                  }
                                  style={[
                                    styles.segBtn,
                                    { backgroundColor: active ? theme.primary : theme.surfaceElevated },
                                  ]}
                                >
                                  <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontWeight: '700', fontSize: 11 }}>
                                    {wt === 'auto' ? 'Global' : wt.charAt(0).toUpperCase() + wt.slice(1)}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>

                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {WIDGET_COLOR_SWATCHES.map((sw) => {
                            const curOv = settings.widgetOverrides?.[selectedWidgetId];
                            const active = (curOv?.accentColor ?? '') === sw.hex;
                            const dotColor = sw.hex || theme.primary;
                            return (
                              <Pressable
                                key={sw.label}
                                onPress={() =>
                                  updateSettings({
                                    widgetOverrides: {
                                      ...(settings.widgetOverrides ?? {}),
                                      [selectedWidgetId]: { ...curOv, accentColor: sw.hex || undefined },
                                    },
                                  })
                                }
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 4,
                                  paddingHorizontal: 8,
                                  paddingVertical: 5,
                                  borderRadius: 8,
                                  borderWidth: 1,
                                  borderColor: active ? dotColor : theme.border,
                                }}
                              >
                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
                                <Text style={{ color: active ? theme.text : theme.textSecondary, fontSize: 11, fontWeight: '700' }}>
                                  {sw.label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Show Bulky Badge</Text>
                          <Switch
                            value={settings.widgetOverrides?.[selectedWidgetId]?.showLabels ?? (settings.widgetShowLabels !== false)}
                            onValueChange={(val) => {
                              const curOv = settings.widgetOverrides?.[selectedWidgetId];
                              updateSettings({
                                widgetOverrides: {
                                  ...(settings.widgetOverrides ?? {}),
                                  [selectedWidgetId]: { ...curOv, showLabels: val },
                                },
                              });
                            }}
                            trackColor={{ false: theme.surfaceHighlight, true: theme.primarySoft }}
                            thumbColor={
                              (settings.widgetOverrides?.[selectedWidgetId]?.showLabels ?? (settings.widgetShowLabels !== false))
                                ? theme.primary
                                : theme.textMuted
                            }
                          />
                        </View>
                      </View>
                    )}
                  </ScrollView>
                </SafeAreaView>
              </SafeAreaProvider>
            </Modal>
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      <AuthModal visible={authOpen} onClose={() => setAuthOpen(false)} />
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />

      {/* Day / Period Training Details Modal */}
      <Modal
        visible={!!selectedPeriodBar}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedPeriodBar(null)}
      >
        {selectedPeriodBar && (() => {
          const barData = stats.periodBars.find((b) => b.key === selectedPeriodBar.key);
          const dayWorkouts = workouts.filter((w) => barData?.workoutIds.includes(w.id));
          const photos = barData?.photoUris ?? [];
          const dayDuration = dayWorkouts.reduce((acc, w) => acc + w.durationSeconds, 0);
          return (
            <SafeAreaProvider>
              <SafeAreaView
                style={[styles.modalContainer, { backgroundColor: theme.background }]}
                edges={['top', 'bottom']}
              >
                <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                  <Pressable onPress={() => setSelectedPeriodBar(null)} hitSlop={10}>
                    <Ionicons name="close" size={24} color={theme.text} />
                  </Pressable>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    {selectedPeriodBar.fullLabel}
                  </Text>
                  <View style={{ width: 24 }} />
                </View>

                <ScrollView contentContainerStyle={styles.modalScroll}>
                  <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <View style={styles.cardHeader}>
                      <Text style={[styles.cardTitle, { color: theme.text }]}>
                        {dayWorkouts.length} {dayWorkouts.length === 1 ? 'Workout' : 'Workouts'}
                      </Text>
                      <Text style={[styles.goalVal, { color: theme.primary }]}>
                        {formatWeight(selectedPeriodBar.vol, settings.weightUnit)}
                      </Text>
                    </View>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                      Total Duration: {formatDuration(dayDuration)}
                    </Text>
                  </View>

                  {photos.length > 0 && (
                    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                      <Text style={[styles.cardTitle, { color: theme.text }]}>Fitness Journey Photos</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                        {photos.map((uri) => (
                          <Pressable key={uri} onPress={() => setPreviewPhoto(uri)}>
                            <Image source={{ uri }} style={{ width: 120, height: 120, borderRadius: 12 }} />
                          </Pressable>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  {dayWorkouts.length === 0 ? (
                    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, alignItems: 'center', padding: 28 }]}>
                      <Ionicons name="barbell-outline" size={34} color={theme.textMuted} />
                      <Text style={{ color: theme.textMuted, fontSize: 14 }}>
                        No workouts recorded on {selectedPeriodBar.fullLabel}.
                      </Text>
                    </View>
                  ) : (
                    dayWorkouts.map((w) => (
                      <View
                        key={w.id}
                        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                      >
                        <View style={styles.cardHeader}>
                          <Text style={[styles.cardTitle, { color: theme.text }]}>{w.title}</Text>
                          <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                            {new Date(w.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Text>
                        </View>
                        {w.exercises.map((ex) => {
                          const info = getExerciseById(ex.exerciseId);
                          let nIdx = 0;
                          return (
                            <View key={ex.id} style={{ gap: 4, paddingTop: 4 }}>
                              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>
                                {info?.name ?? ex.exerciseId}
                              </Text>
                              {ex.sets.map((s) => {
                                if (s.type === 'normal') nIdx += 1;
                                const badge = getSetTypeBadge(s.type, nIdx);
                                return (
                                  <Text key={s.id} style={{ color: theme.textSecondary, fontSize: 13 }}>
                                    {badge}.{' '}
                                    {s.bandColors?.length
                                      ? `${formatBandLabels(s.bandColors)} × ${s.reps ?? 0} reps`
                                      : `${
                                          s.weight !== null
                                            ? `${convertWeight(s.weight, settings.weightUnit)} ${settings.weightUnit}`
                                            : 'BW'
                                        } × ${s.reps ?? 0} reps`}
                                    {s.isPR ? '  🏆 PR' : ''}
                                  </Text>
                                );
                              })}
                            </View>
                          );
                        })}
                      </View>
                    ))
                  )}
                </ScrollView>
              </SafeAreaView>
            </SafeAreaProvider>
          );
        })()}
      </Modal>

      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center', padding: 16 }}
          onPress={() => setPreviewPhoto(null)}
        >
          {previewPhoto && (
            <Image source={{ uri: previewPhoto }} style={{ width: '100%', height: '85%' }} resizeMode="contain" />
          )}
        </Pressable>
      </Modal>

      {/* Edit Today Steps Modal */}
      <Modal
        visible={stepModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStepModalOpen(false)}
      >
        <View style={styles.stepBackdrop}>
          <View style={[styles.stepModalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Update Today’s Steps</Text>
            <TextInput
              value={stepsDraft}
              onChangeText={setStepsDraft}
              keyboardType="number-pad"
              placeholder="e.g. 8500"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.fieldInput,
                { backgroundColor: theme.surfaceElevated, color: theme.text, borderColor: theme.border },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => setStepModalOpen(false)}
                style={[styles.stepModalBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const n = parseInt(stepsDraft, 10);
                  if (Number.isFinite(n) && n >= 0) setTodaySteps(n);
                  setStepModalOpen(false);
                }}
                style={[styles.stepModalBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, gap: 14, paddingBottom: 100 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarImage: { width: 62, height: 62, borderRadius: 31 },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 19, fontWeight: '800', flex: 1 },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  editChipText: { fontSize: 12, fontWeight: '700' },
  username: { fontSize: 13, fontWeight: '600', marginTop: 1 },
  bio: { fontSize: 13, marginTop: 4, lineHeight: 18 },
  goalLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalVal: { fontSize: 13, fontWeight: '800' },
  goalTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  goalFill: { height: '100%', borderRadius: 4 },
  stepFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stepActions: { flexDirection: 'row', gap: 6 },
  stepMiniBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  stepBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 24,
  },
  stepModalCard: { borderRadius: 16, padding: 18, borderWidth: 1, gap: 12 },
  stepModalBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  widgetPreviewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  widgetPreviewCard: {
    width: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    minHeight: 108,
    justifyContent: 'center',
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '48.5%', padding: 14, borderRadius: 14, borderWidth: 1 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  card: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 12, fontWeight: '600' },
  periodRow: { gap: 6 },
  periodChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1 },
  periodTotalText: { fontSize: 13, fontWeight: '800' },
  chartToggle: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    padding: 2,
    gap: 2,
  },
  chartToggleBtn: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 },
  suggestionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  suggestionText: { flex: 1, fontSize: 12.5, lineHeight: 18, fontWeight: '600' },
  muscleRow: { flexDirection: 'row', justifyContent: 'space-between' },
  muscleLabel: { fontSize: 13, fontWeight: '600' },
  muscleCount: { fontSize: 13, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  modalScroll: { padding: 16, gap: 12, paddingBottom: 40 },
  fieldLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 4 },
  fieldInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  bioInput: { minHeight: 84, textAlignVertical: 'top' },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, marginTop: 4 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  segRow: { flexDirection: 'row', gap: 6 },
  segBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  themeSection: { paddingTop: 12, gap: 10 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  themeSwatch: { width: 12, height: 12, borderRadius: 6 },
  themeChipText: { fontSize: 12, fontWeight: '700' },
  resetBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  resetText: { fontSize: 15, fontWeight: '700' },
});
