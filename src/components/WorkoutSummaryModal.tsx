import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';
import { Workout } from '../types/hevy';
import {
  computeWorkoutCompletedSets,
  computeWorkoutPRCount,
  computeWorkoutVolumeKg,
  formatDuration,
  formatWeight,
} from '../utils/format';

interface Props {
  workout: Workout | null;
  onClose: () => void;
}

export function WorkoutSummaryModal({ workout, onClose }: Props) {
  const { theme, settings } = useHevy();
  if (!workout) return null;

  const volumeKg = computeWorkoutVolumeKg(workout);
  const sets = computeWorkoutCompletedSets(workout);
  const prs = computeWorkoutPRCount(workout);

  return (
    <Modal visible={!!workout} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
          <View style={[styles.trophyCircle, { backgroundColor: theme.successSoft }]}>
            <Ionicons name="trophy" size={34} color={theme.success} />
          </View>
          <Text style={[styles.heading, { color: theme.text }]}>Workout Complete!</Text>
          <Text style={[styles.sub, { color: theme.textSecondary }]}>{workout.title}</Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: theme.surface }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Duration</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>
                {formatDuration(workout.durationSeconds)}
              </Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.surface }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Volume</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>
                {formatWeight(volumeKg, settings.weightUnit)}
              </Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.surface }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Sets</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>{sets}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.surface }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>PRs</Text>
              <Text style={[styles.statVal, { color: prs > 0 ? theme.warning : theme.text }]}>
                {prs}
              </Text>
            </View>
          </View>

          <Pressable onPress={onClose} style={[styles.doneBtn, { backgroundColor: theme.primary }]}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heading: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 15, marginTop: 4, marginBottom: 20, textAlign: 'center' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    width: '100%',
    marginBottom: 20,
  },
  statBox: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statLabel: { fontSize: 12, fontWeight: '600' },
  statVal: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  doneBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
