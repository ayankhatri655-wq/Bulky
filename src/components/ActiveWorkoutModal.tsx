import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from '../data/exercises';
import { BAND_MAP, computeBandResistanceRange, formatBandLabels } from '../constants/bands';
import { Exercise, Workout } from '../types/hevy';
import {
  computeWorkoutCompletedSets,
  computeWorkoutVolumeKg,
  convertWeight,
  formatClock,
  formatWeight,
  getSetTypeBadge,
  toKg,
} from '../utils/format';
import { ExercisePickerModal } from './ExercisePickerModal';
import { BandPickerModal } from './BandPickerModal';
import { ExerciseDetailModal } from './ExerciseDetailModal';
import { BulkyDialogModal, DialogState } from './BulkyDialogModal';

interface Props {
  visible: boolean;
  onMinimize: () => void;
  onFinished: (workout: Workout) => void;
}

export function ActiveWorkoutModal({ visible, onMinimize, onFinished }: Props) {
  const {
    theme,
    settings,
    activeWorkout,
    pinnedNotes,
    restRemaining,
    isRestRunning,
    updateActiveWorkoutMeta,
    addPhotoToActiveWorkout,
    removePhotoFromActiveWorkout,
    addExerciseToActiveWorkout,
    removeExerciseFromActiveWorkout,
    addSetToActiveWorkout,
    removeSetFromActiveWorkout,
    updateSetInActiveWorkout,
    toggleSetComplete,
    cycleSetType,
    finishActiveWorkout,
    discardActiveWorkout,
    getExerciseById,
    getPreviousSetsForExercise,
    startRestTimer,
    adjustRestTimer,
    stopRestTimer,
  } = useHevy();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [bandTarget, setBandTarget] = useState<{
    workoutExerciseId: string;
    setId: string;
    colors?: ('yellow' | 'red' | 'green' | 'blue' | 'black')[];
    resistance?: string;
  } | null>(null);

  useEffect(() => {
    if (!activeWorkout) return;
    const updateElapsed = () => {
      const diff = Math.floor((Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000);
      setElapsedSeconds(Math.max(0, diff));
    };
    updateElapsed();
    const id = setInterval(updateElapsed, 1000);
    return () => clearInterval(id);
  }, [activeWorkout]);

  if (!activeWorkout) return null;

  const totalVolumeKg = computeWorkoutVolumeKg(activeWorkout);
  const completedSets = computeWorkoutCompletedSets(activeWorkout);

  const handleFinish = () => {
    if (completedSets === 0) {
      setDialog({
        title: 'No Completed Sets',
        message: 'Mark at least one set as completed (✓) before finishing, or discard this workout.',
      });
      return;
    }

    setDialog({
      title: 'Fitness Journey Photo?',
      message:
        'Would you like to take a fitness journey photo to save with today’s workout volume, exercises, reps, date, and time?',
      buttons: [
        {
          text: 'No, Finish',
          style: 'cancel',
          onPress: () => {
            const saved = finishActiveWorkout();
            if (saved) onFinished(saved);
          },
        },
        {
          text: 'Yes, Camera',
          style: 'default',
          onPress: async () => {
            try {
              const perm = await ImagePicker.requestCameraPermissionsAsync();
              if (!perm.granted) {
                const saved = finishActiveWorkout();
                if (saved) onFinished(saved);
                return;
              }
              const res = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                quality: 0.85,
              });
              const uri = !res.canceled ? res.assets[0]?.uri : undefined;
              const saved = finishActiveWorkout(uri);
              if (saved) onFinished(saved);
            } catch {
              const saved = finishActiveWorkout();
              if (saved) onFinished(saved);
            }
          },
        },
      ],
    });
  };

  const handleDiscard = () => {
    setDiscardConfirmOpen(true);
  };

  const handlePickPhoto = async (source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setDialog({
            title: 'Permission Needed',
            message: 'Camera access is required to take a workout photo.',
          });
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          addPhotoToActiveWorkout(res.assets[0].uri);
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setDialog({
            title: 'Permission Needed',
            message: 'Photo library access is required to attach a photo.',
          });
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          addPhotoToActiveWorkout(res.assets[0].uri);
        }
      }
    } catch {
      setDialog({
        title: 'Photo Error',
        message: 'Could not open camera or photo library.',
      });
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onMinimize}>
      <SafeAreaProvider>
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
        {/* Top Bar */}
        <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
          <Pressable onPress={onMinimize} hitSlop={10} style={styles.topBtn}>
            <Ionicons name="chevron-down" size={24} color={theme.text} />
          </Pressable>
          <View style={styles.topCenter}>
            <Text style={[styles.topTitle, { color: theme.text }]}>Log Workout</Text>
            <Text style={[styles.topClock, { color: theme.primary }]}>{formatClock(elapsedSeconds)}</Text>
          </View>
          <Pressable onPress={handleFinish} style={[styles.finishBtn, { backgroundColor: theme.primary }]}>
            <Text style={styles.finishText}>Finish</Text>
          </Pressable>
        </View>

        {/* Summary Strip */}
        <View style={[styles.statsStrip, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
          <View style={styles.stripItem}>
            <Text style={[styles.stripLabel, { color: theme.textMuted }]}>Duration</Text>
            <Text style={[styles.stripValue, { color: theme.primary }]}>{formatClock(elapsedSeconds)}</Text>
          </View>
          <View style={styles.stripItem}>
            <Text style={[styles.stripLabel, { color: theme.textMuted }]}>Volume</Text>
            <Text style={[styles.stripValue, { color: theme.text }]}>
              {formatWeight(totalVolumeKg, settings.weightUnit)}
            </Text>
          </View>
          <View style={styles.stripItem}>
            <Text style={[styles.stripLabel, { color: theme.textMuted }]}>Sets</Text>
            <Text style={[styles.stripValue, { color: theme.text }]}>{completedSets}</Text>
          </View>
          <Pressable
            onPress={() => (isRestRunning ? stopRestTimer() : startRestTimer())}
            style={[styles.timerChip, { backgroundColor: isRestRunning ? theme.primarySoft : theme.surfaceElevated }]}
          >
            <Ionicons name="timer-outline" size={16} color={theme.primary} />
            <Text style={[styles.timerChipText, { color: theme.primary }]}>
              {isRestRunning ? formatClock(restRemaining) : 'Rest'}
            </Text>
          </Pressable>
        </View>

        {/* Rest Timer Banner */}
        {isRestRunning && (
          <View style={[styles.restBanner, { backgroundColor: theme.surfaceElevated, borderBottomColor: theme.border }]}>
            <View style={styles.restLeft}>
              <Ionicons name="hourglass-outline" size={18} color={theme.primary} />
              <Text style={[styles.restLabel, { color: theme.text }]}>Rest Timer</Text>
              <Text style={[styles.restClock, { color: theme.primary }]}>{formatClock(restRemaining)}</Text>
            </View>
            <View style={styles.restActions}>
              <Pressable onPress={() => adjustRestTimer(-15)} style={[styles.restBtn, { backgroundColor: theme.surfaceHighlight }]}>
                <Text style={[styles.restBtnText, { color: theme.text }]}>-15s</Text>
              </Pressable>
              <Pressable onPress={() => adjustRestTimer(15)} style={[styles.restBtn, { backgroundColor: theme.surfaceHighlight }]}>
                <Text style={[styles.restBtnText, { color: theme.text }]}>+15s</Text>
              </Pressable>
              <Pressable onPress={stopRestTimer} style={[styles.restBtn, { backgroundColor: theme.primary }]}>
                <Text style={[styles.restBtnText, { color: '#FFF' }]}>Skip</Text>
              </Pressable>
            </View>
          </View>
        )}

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Workout Title & Notes */}
          <View style={[styles.metaCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TextInput
              value={activeWorkout.title}
              onChangeText={(title) => updateActiveWorkoutMeta({ title })}
              placeholder="Workout Title"
              placeholderTextColor={theme.textMuted}
              style={[styles.workoutTitleInput, { color: theme.text }]}
            />
            <TextInput
              value={activeWorkout.notes}
              onChangeText={(notes) => updateActiveWorkoutMeta({ notes })}
              placeholder="Workout notes (optional)..."
              placeholderTextColor={theme.textMuted}
              style={[styles.workoutNotesInput, { color: theme.textSecondary }]}
              multiline
            />

            {/* Workout Photos */}
            <View style={styles.photoActionsRow}>
              <Pressable
                onPress={() => handlePickPhoto('library')}
                style={[styles.photoBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              >
                <Ionicons name="image-outline" size={16} color={theme.primary} />
                <Text style={[styles.photoBtnText, { color: theme.primary }]}>Add Photo</Text>
              </Pressable>
              <Pressable
                onPress={() => handlePickPhoto('camera')}
                style={[styles.photoBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              >
                <Ionicons name="camera-outline" size={16} color={theme.primary} />
                <Text style={[styles.photoBtnText, { color: theme.primary }]}>Take Photo</Text>
              </Pressable>
            </View>

            {activeWorkout.photos && activeWorkout.photos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoStrip}>
                {activeWorkout.photos.map((uri) => (
                  <View key={uri} style={styles.photoThumbWrap}>
                    <Image source={{ uri }} style={styles.photoThumb} />
                    <Pressable
                      onPress={() => removePhotoFromActiveWorkout(uri)}
                      style={[styles.removePhotoBtn, { backgroundColor: theme.danger }]}
                    >
                      <Ionicons name="close" size={12} color="#FFF" />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Exercises */}
          {activeWorkout.exercises.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="barbell-outline" size={38} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Get Started</Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Add an exercise to start logging sets, reps, and personal records.
              </Text>
            </View>
          ) : (
            activeWorkout.exercises.map((wEx) => {
              const exInfo = getExerciseById(wEx.exerciseId);
              const prevSets = getPreviousSetsForExercise(wEx.exerciseId);
              const isBand = exInfo?.equipment === 'resistance_band';
              const pinnedNote = pinnedNotes[wEx.exerciseId];
              let normalCount = 0;

              return (
                <View key={wEx.id} style={[styles.exCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <View style={styles.exHeader}>
                    <Pressable
                      onPress={() => exInfo && setDetailExercise(exInfo)}
                      style={styles.exTitleRow}
                    >
                      <View style={[styles.exDot, { backgroundColor: theme.primary }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.exTitle, { color: theme.primary }]} numberOfLines={1}>
                          {exInfo?.name ?? wEx.exerciseId}
                        </Text>
                        {exInfo && (
                          <Text style={[styles.exMetaSub, { color: theme.textMuted }]}>
                            {MUSCLE_GROUP_LABELS[exInfo.primaryMuscle]} · {EQUIPMENT_LABELS[exInfo.equipment]} · Tap for How-to
                          </Text>
                        )}
                      </View>
                    </Pressable>
                    <Pressable onPress={() => removeExerciseFromActiveWorkout(wEx.id)} hitSlop={10}>
                      <Ionicons name="trash-outline" size={18} color={theme.textMuted} />
                    </Pressable>
                  </View>

                  {pinnedNote ? (
                    <View style={[styles.pinnedBanner, { backgroundColor: theme.primarySoft }]}>
                      <Ionicons name="pin" size={13} color={theme.primary} />
                      <Text style={[styles.pinnedBannerText, { color: theme.text }]}>{pinnedNote}</Text>
                    </View>
                  ) : null}

                  {/* Table Header */}
                  <View style={styles.tableHeader}>
                    <Text style={[styles.colSet, styles.colHeader, { color: theme.textMuted }]}>SET</Text>
                    <Text style={[styles.colPrev, styles.colHeader, { color: theme.textMuted }]}>PREVIOUS</Text>
                    <Text style={[isBand ? styles.colBand : styles.colInput, styles.colHeader, { color: theme.textMuted }]}>
                      {isBand ? 'BAND' : settings.weightUnit.toUpperCase()}
                    </Text>
                    <Text style={[styles.colInput, styles.colHeader, { color: theme.textMuted }]}>REPS</Text>
                    <Text style={[styles.colCheck, styles.colHeader, { color: theme.textMuted }]}>✓</Text>
                  </View>

                  {/* Sets */}
                  {wEx.sets.map((set, idx) => {
                    if (set.type === 'normal') normalCount += 1;
                    const badge = getSetTypeBadge(set.type, normalCount);
                    const prev = prevSets[idx];

                    const badgeColor =
                      set.type === 'warmup'
                        ? theme.warning
                        : set.type === 'failure'
                        ? theme.danger
                        : set.type === 'dropset'
                        ? theme.purple
                        : theme.text;

                    const displayWeight =
                      set.weight !== null && set.weight !== undefined
                        ? String(convertWeight(set.weight, settings.weightUnit))
                        : '';

                    return (
                      <View
                        key={set.id}
                        style={[
                          styles.setRow,
                          set.completed && { backgroundColor: theme.successSoft },
                        ]}
                      >
                        <Pressable
                          onPress={() => cycleSetType(wEx.id, set.id)}
                          onLongPress={() => removeSetFromActiveWorkout(wEx.id, set.id)}
                          style={[styles.colSet, styles.setBadgeBtn, { backgroundColor: theme.surfaceElevated }]}
                        >
                          <Text style={[styles.setBadgeText, { color: badgeColor }]}>{badge}</Text>
                        </Pressable>

                        <Text style={[styles.colPrev, styles.prevText, { color: theme.textMuted }]} numberOfLines={1}>
                          {isBand
                            ? prev?.bandColors?.length
                              ? `${formatBandLabels(prev.bandColors, true)} × ${prev.reps ?? 0}`
                              : '—'
                            : prev && prev.weight !== null && prev.reps !== null
                            ? `${convertWeight(prev.weight, settings.weightUnit)} × ${prev.reps}`
                            : '—'}
                        </Text>

                        {isBand ? (
                          <Pressable
                            onPress={() =>
                              setBandTarget({
                                workoutExerciseId: wEx.id,
                                setId: set.id,
                                colors: set.bandColors,
                                resistance: set.bandResistance,
                              })
                            }
                            style={[
                              styles.colBand,
                              styles.bandPillBtn,
                              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
                            ]}
                          >
                            {set.bandColors && set.bandColors.length > 0 ? (
                              <View style={styles.bandPillInner}>
                                <View style={styles.bandDots}>
                                  {set.bandColors.map((c) => (
                                    <View
                                      key={c}
                                      style={[
                                        styles.bandDot,
                                        {
                                          backgroundColor: BAND_MAP[c]?.color ?? '#888',
                                          borderColor: BAND_MAP[c]?.borderColor ?? 'transparent',
                                          borderWidth: BAND_MAP[c]?.borderColor ? 1 : 0,
                                        },
                                      ]}
                                    />
                                  ))}
                                </View>
                                <Text style={[styles.bandPillText, { color: theme.text }]} numberOfLines={1}>
                                  {formatBandLabels(set.bandColors, true)}
                                </Text>
                              </View>
                            ) : (
                              <Text style={[styles.bandPillText, { color: theme.textMuted }]}>Band</Text>
                            )}
                          </Pressable>
                        ) : (
                          <TextInput
                            value={displayWeight}
                            onChangeText={(txt) => {
                              const num = parseFloat(txt);
                              updateSetInActiveWorkout(wEx.id, set.id, {
                                weight: Number.isFinite(num) ? toKg(num, settings.weightUnit) : null,
                              });
                            }}
                            keyboardType="decimal-pad"
                            placeholder="0"
                            placeholderTextColor={theme.textMuted}
                            style={[
                              styles.colInput,
                              styles.numInput,
                              { backgroundColor: theme.surfaceElevated, color: theme.text },
                            ]}
                          />
                        )}

                        <TextInput
                          value={set.reps !== null && set.reps !== undefined ? String(set.reps) : ''}
                          onChangeText={(txt) => {
                            const num = parseInt(txt, 10);
                            updateSetInActiveWorkout(wEx.id, set.id, {
                              reps: Number.isFinite(num) ? num : null,
                            });
                          }}
                          keyboardType="number-pad"
                          placeholder="0"
                          placeholderTextColor={theme.textMuted}
                          style={[
                            styles.colInput,
                            styles.numInput,
                            { backgroundColor: theme.surfaceElevated, color: theme.text },
                          ]}
                        />

                        <Pressable
                          onPress={() => toggleSetComplete(wEx.id, set.id)}
                          style={[
                            styles.colCheck,
                            styles.checkBtn,
                            {
                              backgroundColor: set.completed ? theme.success : theme.surfaceElevated,
                            },
                          ]}
                        >
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={set.completed ? '#FFF' : theme.textMuted}
                          />
                        </Pressable>
                      </View>
                    );
                  })}

                  <Pressable
                    onPress={() => addSetToActiveWorkout(wEx.id)}
                    style={[styles.addSetBtn, { backgroundColor: theme.surfaceElevated }]}
                  >
                    <Ionicons name="add" size={16} color={theme.text} />
                    <Text style={[styles.addSetText, { color: theme.text }]}>Add Set</Text>
                  </Pressable>
                </View>
              );
            })
          )}

          {/* Action Buttons */}
          <Pressable
            onPress={() => setPickerVisible(true)}
            style={[styles.addExBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="add" size={20} color="#FFF" />
            <Text style={styles.addExText}>Add Exercise</Text>
          </Pressable>

          <Pressable
            onPress={handleDiscard}
            style={[styles.discardBtn, { backgroundColor: theme.dangerSoft }]}
          >
            <Text style={[styles.discardText, { color: theme.danger }]}>Discard Workout</Text>
          </Pressable>
        </ScrollView>
        </KeyboardAvoidingView>

        <ExercisePickerModal
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}
          onSelect={(ex) => addExerciseToActiveWorkout(ex.id)}
        />

        <BandPickerModal
          visible={!!bandTarget}
          initialColors={bandTarget?.colors}
          initialResistance={bandTarget?.resistance}
          onClose={() => setBandTarget(null)}
          onSave={(colors, resistance) => {
            if (!bandTarget) return;
            const range = computeBandResistanceRange(colors);
            updateSetInActiveWorkout(bandTarget.workoutExerciseId, bandTarget.setId, {
              bandColors: colors,
              bandResistance: resistance,
              weight: range.avgKg > 0 ? range.avgKg : null,
            });
          }}
        />

        <ExerciseDetailModal
          exercise={detailExercise}
          onClose={() => setDetailExercise(null)}
        />
        <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />

        {/* Custom Dark Discard Workout Modal */}
        <Modal
          visible={discardConfirmOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDiscardConfirmOpen(false)}
        >
          <View style={styles.discardBackdrop}>
            <View style={styles.discardCard}>
              <Text style={styles.discardModalTitle}>Discard Workout?</Text>
              <Text style={styles.discardModalMsg}>
                All logged sets, notes, and photos in this active session will be permanently lost.
              </Text>
              <View style={styles.discardActions}>
                <Pressable
                  onPress={() => setDiscardConfirmOpen(false)}
                  style={styles.discardCancelBtn}
                >
                  <Text style={styles.discardCancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setDiscardConfirmOpen(false);
                    discardActiveWorkout();
                    onMinimize();
                  }}
                  style={styles.discardConfirmBtn}
                >
                  <Text style={styles.discardConfirmText}>Discard</Text>
                </Pressable>
              </View>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topBtn: { width: 64 },
  topCenter: { alignItems: 'center' },
  topTitle: { fontSize: 16, fontWeight: '700' },
  topClock: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  finishBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  finishText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stripItem: { alignItems: 'flex-start' },
  stripLabel: { fontSize: 11, fontWeight: '600' },
  stripValue: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  timerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  timerChipText: { fontSize: 13, fontWeight: '700' },
  restBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  restLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  restLabel: { fontSize: 13, fontWeight: '600' },
  restClock: { fontSize: 15, fontWeight: '800' },
  restActions: { flexDirection: 'row', gap: 6 },
  restBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  restBtnText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 14, paddingBottom: 48 },
  metaCard: { borderRadius: 14, padding: 14, borderWidth: 1 },
  workoutTitleInput: { fontSize: 18, fontWeight: '700', paddingVertical: 4 },
  workoutNotesInput: { fontSize: 14, marginTop: 4, minHeight: 28 },
  photoActionsRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  photoBtnText: { fontSize: 13, fontWeight: '700' },
  photoStrip: { gap: 10, paddingTop: 12 },
  photoThumbWrap: { position: 'relative' },
  photoThumb: { width: 84, height: 84, borderRadius: 10 },
  removePhotoBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  exCard: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 8 },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  exTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 8 },
  exDot: { width: 8, height: 8, borderRadius: 4 },
  exTitle: { fontSize: 16, fontWeight: '700' },
  exMetaSub: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  tableHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 2, marginTop: 2 },
  colHeader: { fontSize: 11, fontWeight: '700', textAlign: 'center', letterSpacing: 0.4 },
  colSet: { width: 38 },
  colPrev: { flex: 1, textAlign: 'center' },
  colInput: { width: 68 },
  colBand: { width: 96 },
  colCheck: { width: 40 },
  pinnedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pinnedBannerText: { fontSize: 12, fontWeight: '600', flex: 1 },
  bandPillBtn: {
    height: 42,
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bandPillInner: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  bandDots: { flexDirection: 'row', gap: 3 },
  bandDot: { width: 8, height: 8, borderRadius: 4 },
  bandPillText: { fontSize: 11, fontWeight: '700' },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 5,
    paddingHorizontal: 2,
    borderRadius: 10,
  },
  setBadgeBtn: {
    height: 42,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBadgeText: { fontSize: 14, fontWeight: '800' },
  prevText: { fontSize: 12, fontWeight: '600' },
  numInput: {
    height: 42,
    borderRadius: 9,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingVertical: 0,
    paddingHorizontal: 4,
    includeFontPadding: false,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  checkBtn: {
    height: 42,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  addSetText: { fontSize: 14, fontWeight: '700' },
  addExBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addExText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  discardBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  discardText: { fontSize: 15, fontWeight: '700' },
  discardBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  discardCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#14171D',
    borderColor: '#252A34',
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    gap: 10,
  },
  discardModalTitle: {
    color: '#F5F7FA',
    fontSize: 18,
    fontWeight: '800',
  },
  discardModalMsg: {
    color: '#9BA3B0',
    fontSize: 14,
    lineHeight: 20,
  },
  discardActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  discardCancelBtn: {
    flex: 1,
    backgroundColor: '#1C2028',
    borderColor: '#252A34',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  discardCancelText: {
    color: '#F5F7FA',
    fontSize: 14,
    fontWeight: '700',
  },
  discardConfirmBtn: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  discardConfirmText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '800',
  },
});
