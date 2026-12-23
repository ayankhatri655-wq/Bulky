import React, { useState } from 'react';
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
import { useHevy } from '../../src/context/HevyContext';
import { Routine, RoutineExercise } from '../../src/types/hevy';
import { generateId } from '../../src/utils/format';
import { ExercisePickerModal } from '../../src/components/ExercisePickerModal';
import { BulkyDialogModal, DialogState } from '../../src/components/BulkyDialogModal';

export default function WorkoutScreen() {
  const {
    theme,
    routines,
    activeWorkout,
    startEmptyWorkout,
    startRoutineWorkout,
    saveRoutine,
    deleteRoutine,
    getExerciseById,
  } = useHevy();

  const [builderOpen, setBuilderOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [routineTitle, setRoutineTitle] = useState('');
  const [routineFolder, setRoutineFolder] = useState('My Routines');
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>([]);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [builderDialog, setBuilderDialog] = useState<DialogState | null>(null);

  const openNewRoutine = () => {
    setEditingRoutineId(null);
    setRoutineTitle('');
    setRoutineFolder('My Routines');
    setRoutineExercises([]);
    setBuilderOpen(true);
  };

  const openEditRoutine = (r: Routine) => {
    setEditingRoutineId(r.id);
    setRoutineTitle(r.title);
    setRoutineFolder(r.folder ?? 'My Routines');
    setRoutineExercises(r.exercises);
    setBuilderOpen(true);
  };

  const handleSaveRoutine = () => {
    if (!routineTitle.trim()) {
      setBuilderDialog({ title: 'Missing Title', message: 'Please enter a routine name.' });
      return;
    }
    if (routineExercises.length === 0) {
      setBuilderDialog({
        title: 'No Exercises',
        message: 'Add at least one exercise to save this routine.',
      });
      return;
    }
    saveRoutine({
      id: editingRoutineId ?? generateId('routine'),
      title: routineTitle.trim(),
      folder: routineFolder.trim() || 'My Routines',
      exercises: routineExercises,
      updatedAt: new Date().toISOString(),
    });
    setBuilderOpen(false);
  };

  const handleStartRoutine = (r: Routine) => {
    if (activeWorkout) {
      setDialog({
        title: 'Workout in Progress',
        message: 'Finish or discard your current workout before starting a new routine.',
      });
      return;
    }
    startRoutineWorkout(r);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      {/* Quick Start */}
      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>QUICK START</Text>
      <Pressable
        onPress={() => startEmptyWorkout()}
        style={[styles.quickStartBtn, { backgroundColor: theme.primary }]}
      >
        <Ionicons name="add" size={22} color="#FFF" />
        <Text style={styles.quickStartText}>
          {activeWorkout ? 'Resume Active Workout' : 'Start Empty Workout'}
        </Text>
      </Pressable>

      {/* Routines Header */}
      <View style={styles.routinesHeader}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          ROUTINES ({routines.length})
        </Text>
        <Pressable
          onPress={openNewRoutine}
          style={[styles.newRoutineBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
        >
          <Ionicons name="add" size={16} color={theme.primary} />
          <Text style={[styles.newRoutineText, { color: theme.primary }]}>New Routine</Text>
        </Pressable>
      </View>

      {/* Routine Cards */}
      {routines.map((r) => (
        <View
          key={r.id}
          style={[styles.routineCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={styles.routineTop}>
            <View style={{ flex: 1 }}>
              {r.folder ? (
                <Text style={[styles.folderTag, { color: theme.primary }]}>{r.folder}</Text>
              ) : null}
              <Text style={[styles.routineTitle, { color: theme.text }]}>{r.title}</Text>
            </View>
            <View style={styles.routineIcons}>
              <Pressable onPress={() => openEditRoutine(r)} hitSlop={10}>
                <Ionicons name="create-outline" size={20} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() =>
                  setDialog({
                    title: 'Delete Routine?',
                    message: `Delete "${r.title}"?`,
                    buttons: [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => deleteRoutine(r.id) },
                    ],
                  })
                }
                hitSlop={10}
              >
                <Ionicons name="trash-outline" size={20} color={theme.textMuted} />
              </Pressable>
            </View>
          </View>

          <Text style={[styles.routineExPreview, { color: theme.textSecondary }]} numberOfLines={2}>
            {r.exercises
              .map((ex) => `${ex.sets.length}× ${getExerciseById(ex.exerciseId)?.name ?? ex.exerciseId}`)
              .join(' · ')}
          </Text>

          <Pressable
            onPress={() => handleStartRoutine(r)}
            style={[styles.startRoutineBtn, { backgroundColor: theme.primarySoft }]}
          >
            <Ionicons name="play" size={16} color={theme.primary} />
            <Text style={[styles.startRoutineText, { color: theme.primary }]}>Start Routine</Text>
          </Pressable>
        </View>
      ))}

      {/* Routine Builder Modal */}
      <Modal
        visible={builderOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setBuilderOpen(false)}
      >
        <SafeAreaProvider>
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Pressable onPress={() => setBuilderOpen(false)}>
              <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingRoutineId ? 'Edit Routine' : 'Create Routine'}
            </Text>
            <Pressable onPress={handleSaveRoutine}>
              <Text style={[styles.saveText, { color: theme.primary }]}>Save</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll}>
            <TextInput
              value={routineTitle}
              onChangeText={setRoutineTitle}
              placeholder="Routine Title (e.g. Upper Body A)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
            <TextInput
              value={routineFolder}
              onChangeText={setRoutineFolder}
              placeholder="Folder (e.g. PPL Split)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />

            {routineExercises.map((re) => {
              const info = getExerciseById(re.exerciseId);
              return (
                <View
                  key={re.id}
                  style={[styles.builderExCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.builderExTop}>
                    <Text style={[styles.builderExName, { color: theme.text }]}>
                      {info?.name ?? re.exerciseId}
                    </Text>
                    <Pressable
                      onPress={() =>
                        setRoutineExercises((prev) => prev.filter((item) => item.id !== re.id))
                      }
                    >
                      <Ionicons name="close-circle" size={20} color={theme.textMuted} />
                    </Pressable>
                  </View>
                  <View style={styles.setsControl}>
                    <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
                      Target Sets: {re.sets.length}
                    </Text>
                    <View style={styles.setBtnsRow}>
                      <Pressable
                        onPress={() =>
                          setRoutineExercises((prev) =>
                            prev.map((item) =>
                              item.id === re.id && item.sets.length > 1
                                ? { ...item, sets: item.sets.slice(0, -1) }
                                : item
                            )
                          )
                        }
                        style={[styles.stepBtn, { backgroundColor: theme.surfaceElevated }]}
                      >
                        <Text style={{ color: theme.text, fontWeight: '700' }}>-</Text>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setRoutineExercises((prev) =>
                            prev.map((item) =>
                              item.id === re.id
                                ? {
                                    ...item,
                                    sets: [
                                      ...item.sets,
                                      {
                                        id: generateId('rs'),
                                        type: 'normal',
                                        targetWeight: null,
                                        targetReps: 10,
                                      },
                                    ],
                                  }
                                : item
                            )
                          )
                        }
                        style={[styles.stepBtn, { backgroundColor: theme.surfaceElevated }]}
                      >
                        <Text style={{ color: theme.text, fontWeight: '700' }}>+</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}

            <Pressable
              onPress={() => setPickerOpen(true)}
              style={[styles.addExBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.addExText}>Add Exercise</Text>
            </Pressable>
          </ScrollView>

          <ExercisePickerModal
            visible={pickerOpen}
            onClose={() => setPickerOpen(false)}
            onSelect={(ex) =>
              setRoutineExercises((prev) => [
                ...prev,
                {
                  id: generateId('re'),
                  exerciseId: ex.id,
                  restSeconds: 90,
                  sets: [
                    { id: generateId('rs'), type: 'normal', targetWeight: null, targetReps: 10 },
                    { id: generateId('rs'), type: 'normal', targetWeight: null, targetReps: 10 },
                    { id: generateId('rs'), type: 'normal', targetWeight: null, targetReps: 10 },
                  ],
                },
              ])
            }
          />
          <BulkyDialogModal dialog={builderDialog} onDismiss={() => setBuilderDialog(null)} />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, gap: 12, paddingBottom: 100 },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  quickStartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 12,
  },
  quickStartText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  routinesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  newRoutineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  newRoutineText: { fontSize: 13, fontWeight: '700' },
  routineCard: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 10 },
  routineTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  folderTag: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  routineTitle: { fontSize: 17, fontWeight: '700' },
  routineIcons: { flexDirection: 'row', gap: 12 },
  routineExPreview: { fontSize: 13, lineHeight: 19 },
  startRoutineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  startRoutineText: { fontSize: 14, fontWeight: '700' },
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
  cancelText: { fontSize: 15, fontWeight: '600' },
  saveText: { fontSize: 15, fontWeight: '700' },
  modalScroll: { padding: 16, gap: 12 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  builderExCard: { borderRadius: 12, padding: 12, borderWidth: 1, gap: 8 },
  builderExTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  builderExName: { fontSize: 15, fontWeight: '700', flex: 1 },
  setsControl: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  setBtnsRow: { flexDirection: 'row', gap: 8 },
  stepBtn: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  addExBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 6,
  },
  addExText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
