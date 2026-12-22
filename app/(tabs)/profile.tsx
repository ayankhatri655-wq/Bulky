import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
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
import { AccentTheme } from '../../src/types/hevy';
import { AuthModal } from '../../src/components/AuthModal';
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
} from '../../src/utils/format';

const REST_PRESETS = [60, 90, 120, 180];
const GOAL_PRESETS = [2, 3, 4, 5, 6];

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
    authUser,
    syncStatus,
    getExerciseById,
    updateSettings,
    syncNow,
    signOut,
    importBackupData,
    resetAllData,
  } = useHevy();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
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

    // Last 7 days volume bars
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: 'narrow' });
      const vol = workouts
        .filter((w) => w.startedAt.slice(0, 10) === key)
        .reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
      return { key, label, vol };
    });

    const maxVol = Math.max(1, ...days.map((d) => d.vol));

    return {
      totalVolumeKg,
      totalSets,
      totalDuration,
      weeklyWorkouts,
      topMuscles,
      maxMuscleSets,
      days,
      maxVol,
    };
  }, [workouts, getExerciseById]);

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Photo library access is required to set a profile photo.');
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
      Alert.alert('Photo Error', 'Could not open photo library.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset App Data?',
      'This will restore the default sample workouts, routines, and exercises.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAllData();
            setSettingsOpen(false);
          },
        },
      ]
    );
  };

  const goalPct = Math.min(
    100,
    Math.round((stats.weeklyWorkouts / Math.max(1, settings.weeklyGoalWorkouts)) * 100)
  );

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

      {/* 7-Day Volume Chart */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Last 7 Days Volume</Text>
          <Text style={[styles.cardSub, { color: theme.textMuted }]}>
            Total Time: {formatDuration(stats.totalDuration)}
          </Text>
        </View>
        <View style={styles.chartRow}>
          {stats.days.map((d) => {
            const pct = Math.max(6, Math.round((d.vol / stats.maxVol) * 100));
            return (
              <View key={d.key} style={styles.barCol}>
                <Text style={[styles.barVal, { color: theme.textMuted }]}>
                  {d.vol > 0 ? Math.round(convertWeight(d.vol, settings.weightUnit)) : ''}
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${pct}%`,
                        backgroundColor: d.vol > 0 ? theme.primary : theme.surfaceHighlight,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: theme.textSecondary }]}>{d.label}</Text>
              </View>
            );
          })}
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
                    }).catch(() => Alert.alert('Export Error', 'Could not export JSON backup.'))
                  }
                  style={styles.settingRow}
                >
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Export All Data (JSON)</Text>
                  <Ionicons name="download-outline" size={20} color={theme.primary} />
                </Pressable>

                <Pressable
                  onPress={() =>
                    exportWorkoutsAsCsv(workouts, exercises).catch(() =>
                      Alert.alert('Export Error', 'Could not export CSV.')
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
                      Alert.alert('Import Complete', 'Your Bulky backup has been restored.');
                    } catch {
                      Alert.alert('Import Failed', 'Selected file is not a valid Bulky JSON backup.');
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
                <Text style={[styles.resetText, { color: theme.danger }]}>Reset Sample Data</Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      <AuthModal visible={authOpen} onClose={() => setAuthOpen(false)} />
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
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '48.5%', padding: 14, borderRadius: 14, borderWidth: 1 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  card: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 12, fontWeight: '600' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130, paddingTop: 10 },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barVal: { fontSize: 10, fontWeight: '600', height: 14 },
  barTrack: { flex: 1, width: 18, justifyContent: 'flex-end', marginVertical: 4 },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 12, fontWeight: '700' },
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
