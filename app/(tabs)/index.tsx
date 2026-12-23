import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { formatBandLabels } from '../../src/constants/bands';
import { BulkyDialogModal, DialogState } from '../../src/components/BulkyDialogModal';
import { Workout } from '../../src/types/hevy';
import {
  computeWorkoutCompletedSets,
  computeWorkoutPRCount,
  computeWorkoutVolumeKg,
  convertWeight,
  formatDuration,
  formatWeight,
  formatWorkoutDate,
  getSetTypeBadge,
} from '../../src/utils/format';

export default function HomeScreen() {
  const { theme, settings, workouts, activeWorkout, getExerciseById, deleteWorkout, startEmptyWorkout, startRoutineWorkout } = useHevy();
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const handleDelete = (id: string) => {
    setDialog({
      title: 'Delete Workout?',
      message: 'This will permanently remove this workout from history.',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteWorkout(id);
            setSelectedWorkout(null);
          },
        },
      ],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.feedHeader}>
            <Text style={[styles.feedTitle, { color: theme.text }]}>Workout History</Text>
            <Text style={[styles.feedSub, { color: theme.textSecondary }]}>
              {workouts.length} {workouts.length === 1 ? 'workout' : 'workouts'} logged
            </Text>
            {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
        }
        renderItem={({ item }) => {
          const volumeKg = computeWorkoutVolumeKg(item);
          const sets = computeWorkoutCompletedSets(item);
          const prs = computeWorkoutPRCount(item);

          return (
            <Pressable
              onPress={() => setSelectedWorkout(item)}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardTitleWrap}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                  <Text style={[styles.cardDate, { color: theme.textMuted }]}>
                    {formatWorkoutDate(item.startedAt)}
                  </Text>
                  {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                {prs > 0 && (
                  <View style={[styles.prBadge, { backgroundColor: theme.warningSoft }]}>
                    <Ionicons name="trophy" size={12} color={theme.warning} />
                    <Text style={[styles.prText, { color: theme.warning }]}>{prs} PR</Text>
                    {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                )}
                {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>

              {item.notes ? (
                <Text style={[styles.notes, { color: theme.textSecondary }]} numberOfLines={2}>
                  {item.notes}
                </Text>
              ) : null}

              {item.photos && item.photos.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.feedPhotoStrip}>
                  {item.photos.map((uri) => (
                    <Image key={uri} source={{ uri }} style={styles.feedPhoto} />
                  ))}
                </ScrollView>
              )}

              <View style={[styles.metricsRow, { borderBottomColor: theme.border }]}>
                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Time</Text>
                  <Text style={[styles.metricVal, { color: theme.text }]}>
                    {formatDuration(item.durationSeconds)}
                  </Text>
                  {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Volume</Text>
                  <Text style={[styles.metricVal, { color: theme.text }]}>
                    {formatWeight(volumeKg, settings.weightUnit)}
                  </Text>
                  {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Sets</Text>
                  <Text style={[styles.metricVal, { color: theme.text }]}>{sets}</Text>
                  {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>

              <View style={styles.exSummaryList}>
                {item.exercises.slice(0, 4).map((ex) => {
                  const info = getExerciseById(ex.exerciseId);
                  return (
                    <Text key={ex.id} style={[styles.exSummaryLine, { color: theme.textSecondary }]} numberOfLines={1}>
                      {ex.sets.length} × {info?.name ?? ex.exerciseId}
                    </Text>
                  );
                })}
                {item.exercises.length > 4 && (
                  <Text style={[styles.moreText, { color: theme.primary }]}>
                    +{item.exercises.length - 4} more exercises
                  </Text>
                )}
                {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="barbell-outline" size={44} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No Workouts Yet</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Start your first workout to track sets, volume, and personal records.
            </Text>
            <Pressable
              onPress={() => startEmptyWorkout()}
              style={[styles.startBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.startBtnText}>Start Workout</Text>
            </Pressable>
            {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
        }
      />

      {/* Workout Detail Modal */}
      <Modal
        visible={!!selectedWorkout}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedWorkout(null)}
      >
        {selectedWorkout && (
          <SafeAreaProvider>
            <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setSelectedWorkout(null)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]} numberOfLines={1}>
                {selectedWorkout.title}
              </Text>
              <Pressable onPress={() => handleDelete(selectedWorkout.id)} hitSlop={10}>
                <Ionicons name="trash-outline" size={22} color={theme.danger} />
              </Pressable>
              {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={[styles.detailDate, { color: theme.textMuted }]}>
                {new Date(selectedWorkout.startedAt).toLocaleString()}
              </Text>

              <Pressable
                onPress={() => {
                  if (activeWorkout) {
                    setDialog({
                      title: 'Workout in Progress',
                      message: 'Finish or discard your active workout first.',
                    });
                    return;
                  }
                  startRoutineWorkout({
                    id: selectedWorkout.routineId ?? selectedWorkout.id,
                    title: selectedWorkout.title,
                    updatedAt: new Date().toISOString(),
                    exercises: selectedWorkout.exercises.map((ex) => ({
                      id: ex.id,
                      exerciseId: ex.exerciseId,
                      restSeconds: ex.restSeconds,
                      sets: ex.sets.map((s) => ({
                        id: s.id,
                        type: s.type,
                        targetWeight: s.weight,
                        targetReps: s.reps,
                        bandColors: s.bandColors,
                      })),
                    })),
                  });
                  setSelectedWorkout(null);
                }}
                style={[styles.repeatBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Ionicons name="refresh" size={16} color={theme.primary} />
                <Text style={[styles.repeatBtnText, { color: theme.primary }]}>Repeat This Workout</Text>
              </Pressable>

              {selectedWorkout.photos && selectedWorkout.photos.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.feedPhotoStrip}>
                  {selectedWorkout.photos.map((uri) => (
                    <Pressable key={uri} onPress={() => setPreviewPhoto(uri)}>
                      <Image source={{ uri }} style={styles.detailPhoto} />
                    </Pressable>
                  ))}
                </ScrollView>
              )}

              {selectedWorkout.exercises.map((ex) => {
                const info = getExerciseById(ex.exerciseId);
                let normalIdx = 0;
                return (
                  <View
                    key={ex.id}
                    style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.detailExName, { color: theme.primary }]}>
                      {info?.name ?? ex.exerciseId}
                    </Text>
                    {ex.sets.map((s) => {
                      if (s.type === 'normal') normalIdx += 1;
                      const badge = getSetTypeBadge(s.type, normalIdx);
                      return (
                        <View key={s.id} style={styles.detailSetRow}>
                          <Text style={[styles.detailSetBadge, { color: theme.textMuted }]}>{badge}</Text>
                          <Text style={[styles.detailSetVal, { color: theme.text }]}>
                            {s.bandColors && s.bandColors.length > 0
                              ? `${formatBandLabels(s.bandColors)} × ${s.reps ?? 0} reps`
                              : `${s.weight !== null ? `${convertWeight(s.weight, settings.weightUnit)} ${settings.weightUnit}` : 'BW'} × ${s.reps ?? 0} reps`}
                          </Text>
                          {s.isPR && (
                            <View style={[styles.prBadge, { backgroundColor: theme.warningSoft }]}>
                              <Text style={[styles.prText, { color: theme.warning }]}>PR</Text>
                              {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                          )}
                          {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                      );
                    })}
                    {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
                );
              })}
            </ScrollView>
            </SafeAreaView>
          </SafeAreaProvider>
        )}
      </Modal>
      {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewPhoto} transparent animationType="fade" onRequestClose={() => setPreviewPhoto(null)}>
        <Pressable style={styles.photoBackdrop} onPress={() => setPreviewPhoto(null)}>
          {previewPhoto && <Image source={{ uri: previewPhoto }} style={styles.fullPhoto} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 14, gap: 12, paddingBottom: 100 },
  feedHeader: { marginBottom: 4 },
  feedTitle: { fontSize: 22, fontWeight: '800' },
  feedSub: { fontSize: 13, marginTop: 2 },
  card: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitleWrap: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardDate: { fontSize: 12, marginTop: 2 },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  prText: { fontSize: 11, fontWeight: '800' },
  notes: { fontSize: 13, lineHeight: 18 },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  metric: { flex: 1 },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricVal: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  exSummaryList: { gap: 4 },
  exSummaryLine: { fontSize: 13, fontWeight: '500' },
  moreText: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  emptyBox: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    gap: 10,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  startBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, marginTop: 6 },
  startBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  modalScroll: { padding: 16, gap: 12, paddingBottom: 40 },
  detailDate: { fontSize: 13, marginBottom: 4 },
  repeatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  repeatBtnText: { fontSize: 14, fontWeight: '700' },
  feedPhotoStrip: { gap: 8 },
  feedPhoto: { width: 92, height: 92, borderRadius: 10 },
  detailPhoto: { width: 130, height: 130, borderRadius: 12 },
  photoBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  fullPhoto: { width: '100%', height: '85%' },
  detailCard: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 8 },
  detailExName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  detailSetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 3 },
  detailSetBadge: { width: 20, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  detailSetVal: { flex: 1, fontSize: 14, fontWeight: '600' },
});
