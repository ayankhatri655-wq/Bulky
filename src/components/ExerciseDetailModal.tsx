import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from '../data/exercises';
import { Exercise } from '../types/hevy';
import { BAND_MAP, formatBandLabels } from '../constants/bands';
import {
  computeExercisePR,
  convertWeight,
  estimate1RM,
  formatWeight,
} from '../utils/format';

interface Props {
  exercise: Exercise | null;
  onClose: () => void;
}

type DetailTab = 'summary' | 'history' | 'howto' | 'leaderboard';
type MetricKey = 'weight' | '1rm' | 'volume';
type PeriodKey = '3m' | '6m' | 'all';

export function ExerciseDetailModal({ exercise, onClose }: Props) {
  const { theme, settings, workouts, pinnedNotes, setPinnedNote } = useHevy();
  const [tab, setTab] = useState<DetailTab>('summary');
  const [metric, setMetric] = useState<MetricKey>('weight');
  const [period, setPeriod] = useState<PeriodKey>('3m');
  const [tipOpen, setTipOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');

  const pr = useMemo(
    () => (exercise ? computeExercisePR(workouts, exercise.id) : null),
    [exercise, workouts]
  );

  const historyEntries = useMemo(() => {
    if (!exercise) return [];
    return workouts
      .map((w) => {
        const match = w.exercises.find((ex) => ex.exerciseId === exercise.id);
        if (!match) return null;
        return { workout: w, sets: match.sets };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [exercise, workouts]);

  const chartPoints = useMemo(() => {
    const now = Date.now();
    const cutoff =
      period === '3m'
        ? now - 90 * 86400000
        : period === '6m'
        ? now - 180 * 86400000
        : 0;

    return historyEntries
      .filter((e) => new Date(e.workout.startedAt).getTime() >= cutoff)
      .slice(0, 8)
      .reverse()
      .map((e) => {
        let best = 0;
        for (const s of e.sets) {
          if (!s.completed) continue;
          const w = s.weight ?? 0;
          const r = s.reps ?? 0;
          const val =
            metric === 'weight'
              ? w
              : metric === '1rm'
              ? estimate1RM(w, r)
              : w * r;
          if (val > best) best = val;
        }
        return {
          id: e.workout.id,
          date: new Date(e.workout.startedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          }),
          val: convertWeight(best, settings.weightUnit),
        };
      });
  }, [historyEntries, period, metric, settings.weightUnit]);

  const bestSessionVolumeKg = useMemo(() => {
    let best = 0;
    for (const entry of historyEntries) {
      const vol = entry.sets.reduce(
        (acc, s) => acc + (s.completed ? (s.weight ?? 0) * (s.reps ?? 0) : 0),
        0
      );
      if (vol > best) best = vol;
    }
    return best;
  }, [historyEntries]);

  if (!exercise || !pr) return null;

  const currentPinnedNote = pinnedNotes[exercise.id] ?? '';
  const isBand = exercise.equipment === 'resistance_band';
  const equipLabelLower = EQUIPMENT_LABELS[exercise.equipment].toLowerCase();

  const strengthLevel =
    pr.best1RMKg >= 120
      ? { label: 'Elite', pct: 95 }
      : pr.best1RMKg >= 90
      ? { label: 'Advanced', pct: 75 }
      : pr.best1RMKg >= 60
      ? { label: 'Intermediate', pct: 50 }
      : { label: 'Beginner', pct: Math.max(12, Math.min(35, Math.round((pr.best1RMKg / 60) * 35))) };

  const maxChartVal = Math.max(1, ...chartPoints.map((p) => p.val));

  return (
    <Modal visible={!!exercise} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView
          style={[styles.container, { backgroundColor: theme.background }]}
          edges={['top', 'bottom']}
        >
          {/* Top Navigation Bar */}
          <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <Pressable onPress={onClose} hitSlop={12} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={theme.text} />
            </Pressable>
            <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
              {exercise.name}
            </Text>
            <View style={{ width: 32 }} />
          </View>

          {/* 4-Tab Switcher (Summary / History / How to / Leaderboard) */}
          <View style={[styles.tabBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            {(
              [
                { key: 'summary', label: 'Summary' },
                { key: 'history', label: 'History' },
                { key: 'howto', label: 'How to' },
                { key: 'leaderboard', label: 'Leaderboard' },
              ] as const
            ).map((t) => {
              const active = tab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTab(t.key)}
                  style={[
                    styles.tabItem,
                    active && { borderBottomColor: theme.primary, borderBottomWidth: 2.5 },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: active ? theme.primary : theme.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Exercise Header (Summary & How to) */}
            {(tab === 'summary' || tab === 'howto') && (
              <View style={[styles.heroCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={[styles.heroBadge, { backgroundColor: theme.primarySoft }]}>
                  <Ionicons
                    name={isBand ? 'fitness' : 'barbell'}
                    size={42}
                    color={theme.primary}
                  />
                </View>
                <Text style={[styles.heroTitle, { color: theme.text }]}>{exercise.name}</Text>
                <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
                  Primary: {MUSCLE_GROUP_LABELS[exercise.primaryMuscle]}
                  {exercise.secondaryMuscles.length > 0
                    ? `  ·  Secondary: ${exercise.secondaryMuscles.map((m) => MUSCLE_GROUP_LABELS[m]).join(', ')}`
                    : ''}
                </Text>
                <View style={[styles.equipPill, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
                  <Text style={[styles.equipText, { color: theme.textSecondary }]}>
                    {EQUIPMENT_LABELS[exercise.equipment]}
                  </Text>
                </View>

                {tab === 'summary' && (
                  <Pressable
                    onPress={() => setTipOpen(true)}
                    style={[styles.tipBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
                  >
                    <Ionicons name="bulb-outline" size={16} color={theme.primary} />
                    <Text style={[styles.tipBtnText, { color: theme.text }]}>
                      How to log {equipLabelLower} exercises
                    </Text>
                  </Pressable>
                )}
              </View>
            )}

            {/* SUMMARY TAB */}
            {tab === 'summary' && (
              <>
                {/* Time Period & Chart */}
                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <View style={styles.periodRow}>
                    {(
                      [
                        { key: '3m', label: 'Last 3 months' },
                        { key: '6m', label: 'Last 6 months' },
                        { key: 'all', label: 'All time' },
                      ] as const
                    ).map((p) => {
                      const active = period === p.key;
                      return (
                        <Pressable
                          key={p.key}
                          onPress={() => setPeriod(p.key)}
                          style={[
                            styles.periodChip,
                            { backgroundColor: active ? theme.primarySoft : theme.surfaceElevated },
                          ]}
                        >
                          <Text style={{ color: active ? theme.primary : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                            {p.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {chartPoints.length === 0 ? (
                    <View style={styles.chartEmpty}>
                      <Ionicons name="bar-chart-outline" size={30} color={theme.textMuted} />
                      <Text style={{ color: theme.textMuted, fontSize: 13 }}>No data in time period</Text>
                    </View>
                  ) : (
                    <View style={styles.chartRow}>
                      {chartPoints.map((pt) => {
                        const pct = Math.max(15, Math.round((pt.val / maxChartVal) * 100));
                        return (
                          <View key={pt.id} style={styles.barCol}>
                            <Text style={[styles.barVal, { color: theme.textMuted }]}>{pt.val}</Text>
                            <View style={styles.barTrack}>
                              <View style={[styles.barFill, { height: `${pct}%`, backgroundColor: theme.primary }]} />
                            </View>
                            <Text style={[styles.barDate, { color: theme.textSecondary }]}>{pt.date}</Text>
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {/* Metric Toggles */}
                  <View style={styles.metricToggles}>
                    {(
                      [
                        { key: 'weight', label: 'Heaviest Weight' },
                        { key: '1rm', label: 'One Rep Max' },
                        { key: 'volume', label: 'Best Set Volume' },
                      ] as const
                    ).map((m) => {
                      const active = metric === m.key;
                      return (
                        <Pressable
                          key={m.key}
                          onPress={() => setMetric(m.key)}
                          style={[
                            styles.metricPill,
                            {
                              backgroundColor: active ? theme.primary : theme.surfaceElevated,
                              borderColor: active ? theme.primary : theme.border,
                            },
                          ]}
                        >
                          <Text style={{ color: active ? '#FFF' : theme.textSecondary, fontSize: 11.5, fontWeight: '700' }}>
                            {m.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Personal Records */}
                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <View style={styles.cardHeaderRow}>
                    <Ionicons name="trophy" size={16} color={theme.warning} />
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Personal Records (All time)</Text>
                  </View>

                  <View style={styles.prRow}>
                    <Text style={[styles.prLabel, { color: theme.textSecondary }]}>Heaviest Weight</Text>
                    <Text style={[styles.prValue, { color: theme.primary }]}>
                      {pr.bestWeightKg > 0 ? formatWeight(pr.bestWeightKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                    <Text style={[styles.prLabel, { color: theme.textSecondary }]}>Best 1RM (Estimated)</Text>
                    <Text style={[styles.prValue, { color: theme.primary }]}>
                      {pr.best1RMKg > 0 ? formatWeight(pr.best1RMKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                    <Text style={[styles.prLabel, { color: theme.textSecondary }]}>Best Set Volume</Text>
                    <Text style={[styles.prValue, { color: theme.primary }]}>
                      {pr.bestSetVolumeKg > 0 ? formatWeight(pr.bestSetVolumeKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prRow, { borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                    <Text style={[styles.prLabel, { color: theme.textSecondary }]}>Best Session Volume</Text>
                    <Text style={[styles.prValue, { color: theme.primary }]}>
                      {bestSessionVolumeKg > 0 ? formatWeight(bestSessionVolumeKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                </View>

                {/* Strength Level */}
                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>Strength Level</Text>
                  <View style={styles.strengthTop}>
                    <View>
                      <Text style={[styles.strengthSub, { color: theme.textMuted }]}>Best 1RM</Text>
                      <Text style={[styles.strengthVal, { color: theme.text }]}>
                        {pr.best1RMKg > 0 ? formatWeight(pr.best1RMKg, settings.weightUnit) : '0 ' + settings.weightUnit}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.strengthSub, { color: theme.textMuted }]}>Level</Text>
                      <Text style={[styles.strengthVal, { color: theme.primary }]}>
                        {strengthLevel.label} ({strengthLevel.pct}%)
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.progressTrack, { backgroundColor: theme.surfaceHighlight }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${strengthLevel.pct}%`, backgroundColor: theme.primary },
                      ]}
                    />
                  </View>
                  <View style={styles.tierLabels}>
                    {['Beginner', 'Intermediate', 'Advanced', 'Elite'].map((tier) => (
                      <Text key={tier} style={[styles.tierText, { color: theme.textMuted }]}>
                        {tier}
                      </Text>
                    ))}
                  </View>
                </View>
              </>
            )}

            {/* HISTORY TAB */}
            {tab === 'history' && (
              <>
                {historyEntries.length === 0 ? (
                  <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Ionicons name="time-outline" size={38} color={theme.textMuted} />
                    <Text style={[styles.emptyTitle, { color: theme.text }]}>No History Yet</Text>
                    <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                      Log a workout with {exercise.name} to see your sets and PRs here.
                    </Text>
                  </View>
                ) : (
                  historyEntries.map(({ workout, sets }) => (
                    <View
                      key={workout.id}
                      style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                    >
                      <Text style={[styles.histWorkoutTitle, { color: theme.text }]}>{workout.title}</Text>
                      <Text style={[styles.histDate, { color: theme.textMuted }]}>
                        {new Date(workout.startedAt).toLocaleString()}
                      </Text>

                      <View style={styles.histHeaderRow}>
                        <Text style={[styles.histColSet, { color: theme.textMuted }]}>SET</Text>
                        <Text style={[styles.histColVal, { color: theme.textMuted }]}>
                          {isBand ? 'BAND & REPS' : 'WEIGHT & REPS'}
                        </Text>
                      </View>

                      {sets.map((s, idx) => {
                        const est1RM = estimate1RM(s.weight ?? 0, s.reps ?? 0);
                        return (
                          <View
                            key={s.id}
                            style={[
                              styles.histSetRow,
                              idx % 2 === 1 && { backgroundColor: theme.surfaceElevated },
                            ]}
                          >
                            <Text style={[styles.histSetNum, { color: theme.textSecondary }]}>{idx + 1}</Text>
                            <View style={{ flex: 1 }}>
                              {isBand && s.bandColors && s.bandColors.length > 0 ? (
                                <View style={styles.bandHistRow}>
                                  <View style={styles.dotsRow}>
                                    {s.bandColors.map((c) => (
                                      <View
                                        key={c}
                                        style={[
                                          styles.miniDot,
                                          {
                                            backgroundColor: BAND_MAP[c]?.color ?? '#888',
                                            borderColor: BAND_MAP[c]?.borderColor ?? 'transparent',
                                            borderWidth: BAND_MAP[c]?.borderColor ? 1 : 0,
                                          },
                                        ]}
                                      />
                                    ))}
                                  </View>
                                  <Text style={[styles.histSetText, { color: theme.text }]}>
                                    {formatBandLabels(s.bandColors)} × {s.reps ?? 0} reps
                                  </Text>
                                </View>
                              ) : (
                                <Text style={[styles.histSetText, { color: theme.text }]}>
                                  {s.weight !== null
                                    ? `${convertWeight(s.weight, settings.weightUnit)} ${settings.weightUnit}`
                                    : 'BW'}{' '}
                                  × {s.reps ?? 0}
                                  {est1RM > 0 ? `  (1RM: ${convertWeight(est1RM, settings.weightUnit)} ${settings.weightUnit})` : ''}
                                </Text>
                              )}

                              {s.isPR && (
                                <View style={styles.prBadgeRow}>
                                  <Ionicons name="trophy" size={12} color={theme.warning} />
                                  <Text style={[styles.prBadgeLabel, { color: theme.warning }]}>
                                    Weight · 1RM · Volume PR
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  ))
                )}
              </>
            )}

            {/* HOW TO TAB */}
            {tab === 'howto' && (
              <>
                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>How to Perform</Text>
                  <View style={styles.stepsList}>
                    {exercise.instructions.map((step, i) => (
                      <View key={i} style={styles.stepRow}>
                        <Text style={[styles.stepNum, { color: theme.primary }]}>{i + 1}.</Text>
                        <Text style={[styles.stepText, { color: theme.textSecondary }]}>{step}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <View style={styles.pinnedHeader}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Pinned exercise notes</Text>
                    <Pressable
                      onPress={() => {
                        setNoteDraft(currentPinnedNote);
                        setEditingNote(!editingNote);
                      }}
                    >
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>
                        {editingNote ? 'Cancel' : currentPinnedNote ? 'Edit Note' : 'Add Note'}
                      </Text>
                    </Pressable>
                  </View>

                  {editingNote ? (
                    <View style={{ gap: 10 }}>
                      <TextInput
                        value={noteDraft}
                        onChangeText={setNoteDraft}
                        placeholder="Add a cue, anchor height, or seat setting..."
                        placeholderTextColor={theme.textMuted}
                        multiline
                        style={[
                          styles.noteInput,
                          {
                            backgroundColor: theme.surfaceElevated,
                            color: theme.text,
                            borderColor: theme.border,
                          },
                        ]}
                      />
                      <Pressable
                        onPress={() => {
                          setPinnedNote(exercise.id, noteDraft);
                          setEditingNote(false);
                        }}
                        style={[styles.saveNoteBtn, { backgroundColor: theme.primary }]}
                      >
                        <Text style={{ color: '#FFF', fontWeight: '700' }}>Save Pinned Note</Text>
                      </Pressable>
                    </View>
                  ) : currentPinnedNote ? (
                    <Text style={[styles.pinnedNoteText, { color: theme.textSecondary }]}>
                      {currentPinnedNote}
                    </Text>
                  ) : (
                    <View style={styles.emptyNoteBox}>
                      <Ionicons name="document-text-outline" size={28} color={theme.textMuted} />
                      <Text style={[styles.emptyNoteText, { color: theme.textMuted }]}>
                        Add a note here to see it every time you log this exercise.
                      </Text>
                    </View>
                  )}
                </View>
              </>
            )}

            {/* LEADERBOARD TAB */}
            {tab === 'leaderboard' && (
              <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={[styles.leaderIcon, { backgroundColor: theme.primarySoft }]}>
                  <Ionicons name="podium-outline" size={34} color={theme.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>Leaderboard Coming Soon</Text>
                <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Compare your {exercise.name} PRs and estimated 1RM with friends in a future Bulky update.
                </Text>
              </View>
            )}
          </ScrollView>

          {/* How-to-log Tip Modal */}
          <Modal visible={tipOpen} transparent animationType="fade" onRequestClose={() => setTipOpen(false)}>
            <View style={styles.tipBackdrop}>
              <View style={[styles.tipModalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.tipModalTitle, { color: theme.text }]}>
                  Logging {EQUIPMENT_LABELS[exercise.equipment]} Exercises
                </Text>
                <Text style={[styles.tipModalBody, { color: theme.textSecondary }]}>
                  {isBand
                    ? 'Tap the BAND pill beside each set to choose a single color or stack multiple bands (e.g. Black + Red), then log your completed reps.'
                    : exercise.equipment === 'barbell'
                    ? 'Log the total weight on the bar (barbell + plates on both sides). For standard Olympic bars, include the 20 kg / 45 lbs bar weight.'
                    : 'Log the weight used per set and completed repetitions. Tap the set badge to mark Warmup (W), Failure (F), or Drop (D) sets.'}
                </Text>
                <Pressable onPress={() => setTipOpen(false)} style={[styles.tipCloseBtn, { backgroundColor: theme.primary }]}>
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>Got it</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 32 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  tabBar: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabText: { fontSize: 13, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 14, paddingBottom: 40 },
  heroCard: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  heroBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  heroSub: { fontSize: 13, textAlign: 'center' },
  equipPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 2,
  },
  equipText: { fontSize: 12, fontWeight: '700' },
  tipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  tipBtnText: { fontSize: 13, fontWeight: '600' },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  chartEmpty: { height: 110, alignItems: 'center', justifyContent: 'center', gap: 6 },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 115, paddingTop: 10 },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barVal: { fontSize: 10, fontWeight: '600', height: 14 },
  barTrack: { flex: 1, width: 16, justifyContent: 'flex-end', marginVertical: 4 },
  barFill: { width: '100%', borderRadius: 6 },
  barDate: { fontSize: 10, fontWeight: '600' },
  metricToggles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  metricPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1 },
  card: { borderRadius: 14, padding: 16, borderWidth: 1, gap: 10 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  prRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  prLabel: { fontSize: 14, fontWeight: '500' },
  prValue: { fontSize: 15, fontWeight: '800' },
  strengthTop: { flexDirection: 'row', justifyContent: 'space-between' },
  strengthSub: { fontSize: 12, fontWeight: '600' },
  strengthVal: { fontSize: 17, fontWeight: '800', marginTop: 2 },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', borderRadius: 4 },
  tierLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  tierText: { fontSize: 11, fontWeight: '600' },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, gap: 10 },
  leaderIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 17, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  histWorkoutTitle: { fontSize: 16, fontWeight: '800' },
  histDate: { fontSize: 12, marginTop: -4 },
  histHeaderRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  histColSet: { width: 32, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  histColVal: { flex: 1, fontSize: 11, fontWeight: '700' },
  histSetRow: { flexDirection: 'row', gap: 12, paddingVertical: 8, paddingHorizontal: 4, borderRadius: 8 },
  histSetNum: { width: 32, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  histSetText: { fontSize: 14, fontWeight: '600' },
  bandHistRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dotsRow: { flexDirection: 'row', gap: 3 },
  miniDot: { width: 10, height: 10, borderRadius: 5 },
  prBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  prBadgeLabel: { fontSize: 11, fontWeight: '800' },
  stepsList: { gap: 12, marginTop: 4 },
  stepRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stepNum: { fontSize: 15, fontWeight: '800', width: 20 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 21 },
  pinnedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  noteInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    minHeight: 76,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  saveNoteBtn: { paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  pinnedNoteText: { fontSize: 14, lineHeight: 20 },
  emptyNoteBox: { alignItems: 'center', paddingVertical: 14, gap: 8 },
  emptyNoteText: { fontSize: 13, textAlign: 'center' },
  tipBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 24,
  },
  tipModalCard: { borderRadius: 16, padding: 20, borderWidth: 1, gap: 12 },
  tipModalTitle: { fontSize: 17, fontWeight: '800' },
  tipModalBody: { fontSize: 14, lineHeight: 21 },
  tipCloseBtn: { paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 4 },
});
