import React, { useMemo } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { ACCENT_THEMES } from '../../src/constants/theme';
import { AccentTheme } from '../../src/types/hevy';
import {
  computeWorkoutCompletedSets,
  computeWorkoutVolumeKg,
  convertWeight,
  formatDuration,
  formatWeight,
} from '../../src/utils/format';

const REST_PRESETS = [60, 90, 120, 180];

export default function ProfileScreen() {
  const { theme, settings, workouts, routines, updateSettings, resetAllData } = useHevy();

  const stats = useMemo(() => {
    let totalVolumeKg = 0;
    let totalSets = 0;
    let totalDuration = 0;

    for (const w of workouts) {
      totalVolumeKg += computeWorkoutVolumeKg(w);
      totalSets += computeWorkoutCompletedSets(w);
      totalDuration += w.durationSeconds;
    }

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

    return { totalVolumeKg, totalSets, totalDuration, days, maxVol };
  }, [workouts]);

  const handleReset = () => {
    Alert.alert(
      'Reset App Data?',
      'This will restore the default sample workouts, routines, and exercises.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetAllData() },
      ]
    );
  };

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

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Profile Header */}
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
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: theme.text }]}>{settings.name}</Text>
          <Text style={[styles.username, { color: theme.textSecondary }]}>@{settings.username}</Text>
          <Text style={[styles.bio, { color: theme.textMuted }]}>{settings.bio}</Text>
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

      {/* Settings */}
      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>SETTINGS</Text>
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

        {/* Theme */}
        <View style={[styles.settingRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <Text style={[styles.settingLabel, { color: theme.text }]}>Appearance</Text>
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

      <Pressable
        onPress={handleReset}
        style={[styles.resetBtn, { backgroundColor: theme.dangerSoft }]}
      >
        <Text style={[styles.resetText, { color: theme.danger }]}>Reset Sample Data</Text>
      </Pressable>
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
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarImage: { width: 60, height: 60, borderRadius: 30 },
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
  name: { fontSize: 19, fontWeight: '800' },
  username: { fontSize: 13, fontWeight: '600', marginTop: 1 },
  bio: { fontSize: 13, marginTop: 4 },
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
  resetBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  resetText: { fontSize: 15, fontWeight: '700' },
});
