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
import { FlashList } from '@shopify/flash-list';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from '../../src/data/exercises';
import { CalisthenicsLevel, Equipment, Exercise, MuscleGroup } from '../../src/types/hevy';
import { ExerciseDetailModal } from '../../src/components/ExerciseDetailModal';
import { BulkyDialogModal, DialogState } from '../../src/components/BulkyDialogModal';

const MUSCLE_OPTIONS: MuscleGroup[] = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'lats',
  'upper_back',
  'lower_back',
  'quadriceps',
  'hamstrings',
  'glutes',
  'calves',
  'abdominals',
  'full_body',
  'cardio',
];

const EQUIPMENT_OPTIONS: Equipment[] = [
  'resistance_band',
  'barbell',
  'dumbbell',
  'machine',
  'none',
  'kettlebell',
  'plate',
];

const MUSCLE_ICONS: Partial<Record<MuscleGroup, keyof typeof Ionicons.glyphMap>> = {
  chest: 'shield-outline',
  shoulders: 'triangle-outline',
  biceps: 'fitness-outline',
  triceps: 'flash-outline',
  forearms: 'hand-left-outline',
  lats: 'git-branch-outline',
  upper_back: 'layers-outline',
  lower_back: 'accessibility-outline',
  quadriceps: 'walk-outline',
  hamstrings: 'footsteps-outline',
  glutes: 'flame-outline',
  calves: 'trending-up-outline',
  abdominals: 'grid-outline',
  full_body: 'body-outline',
  cardio: 'heart-outline',
};

export default function ExercisesScreen() {
  const { theme, exercises, addCustomExercise } = useHevy();
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<Equipment | 'all'>('all');
  const [calLevel, setCalLevel] = useState<CalisthenicsLevel | 'all'>('all');
  const [selectedEx, setSelectedEx] = useState<Exercise | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('chest');
  const [newEquipment, setNewEquipment] = useState<Equipment>('barbell');
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'all' && ex.primaryMuscle !== muscleFilter) return false;
      if (equipmentFilter !== 'all' && ex.equipment !== equipmentFilter) return false;
      if (equipmentFilter === 'none' && calLevel !== 'all' && ex.calisthenicsLevel !== calLevel) {
        return false;
      }
      if (q && !ex.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exercises, query, muscleFilter, equipmentFilter, calLevel]);

  const handleCreate = () => {
    if (!newName.trim()) {
      setDialog({ title: 'Missing Name', message: 'Please enter an exercise name.' });
      return;
    }
    addCustomExercise({
      name: newName.trim(),
      primaryMuscle: newMuscle,
      secondaryMuscles: [],
      equipment: newEquipment,
      exerciseType: newEquipment === 'none' ? 'bodyweight_reps' : 'weight_reps',
      instructions: ['Custom exercise created by you.'],
    });
    setNewName('');
    setCreateOpen(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topControls}>
        <View style={[styles.searchBox, { backgroundColor: theme.surface }]}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search exercises..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={() => setCreateOpen(true)}
          style={[styles.createBtn, { backgroundColor: theme.primary }]}
        >
          <Ionicons name="add" size={22} color="#FFF" />
        </Pressable>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          <Pressable
            onPress={() => setMuscleFilter('all')}
            style={[
              styles.chip,
              {
                backgroundColor: muscleFilter === 'all' ? theme.primary : theme.surface,
                borderColor: muscleFilter === 'all' ? theme.primary : theme.border,
              },
            ]}
          >
            <Text style={[styles.chipText, { color: muscleFilter === 'all' ? '#FFF' : theme.textSecondary }]}>
              All ({exercises.length})
            </Text>
          </Pressable>
          {MUSCLE_OPTIONS.map((m) => {
            const active = muscleFilter === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMuscleFilter(m)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                  {MUSCLE_GROUP_LABELS[m]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eqChipsRow}>
          {(
            [
              { key: 'all', label: 'All Equipment' },
              { key: 'resistance_band', label: 'Resistance Band' },
              { key: 'barbell', label: 'Barbell' },
              { key: 'dumbbell', label: 'Dumbbell' },
              { key: 'machine', label: 'Machine' },
              { key: 'none', label: 'Calisthenics' },
            ] as const
          ).map((eq) => {
            const active = equipmentFilter === eq.key;
            return (
              <Pressable
                key={eq.key}
                onPress={() => {
                  setEquipmentFilter(eq.key);
                  if (eq.key !== 'none') setCalLevel('all');
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primarySoft : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? theme.primary : theme.textSecondary }]}>
                  {eq.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {equipmentFilter === 'none' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eqChipsRow}>
            {(
              [
                { key: 'all', label: 'All Levels' },
                { key: 'beginner', label: 'Beginner' },
                { key: 'intermediate', label: 'Intermediate' },
                { key: 'advanced', label: 'Advanced' },
                { key: 'elite', label: 'Elite' },
                { key: 'special', label: 'Special' },
              ] as const
            ).map((lvl) => {
              const active = calLevel === lvl.key;
              return (
                <Pressable
                  key={lvl.key}
                  onPress={() => setCalLevel(lvl.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.warningSoft : theme.surface,
                      borderColor: active ? theme.warning : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? theme.warning : theme.textSecondary }]}>
                    {lvl.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <FlashList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedEx(item)}
            style={[styles.row, { borderBottomColor: theme.border }]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.primarySoft }]}>
              <Ionicons
                name={
                  item.equipment === 'resistance_band'
                    ? 'fitness-outline'
                    : MUSCLE_ICONS[item.primaryMuscle] ?? 'barbell-outline'
                }
                size={20}
                color={theme.primary}
              />
            </View>
            <View style={styles.rowText}>
              <View style={styles.nameRow}>
                <Text style={[styles.exName, { color: theme.text }]}>{item.name}</Text>
                {item.isCustom && (
                  <View style={[styles.customBadge, { backgroundColor: theme.purpleSoft }]}>
                    <Text style={[styles.customText, { color: theme.purple }]}>Custom</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.exSub, { color: theme.textSecondary }]}>
                {MUSCLE_GROUP_LABELS[item.primaryMuscle]} · {EQUIPMENT_LABELS[item.equipment]}
                {item.calisthenicsLevel
                  ? ` · ${item.calisthenicsLevel.charAt(0).toUpperCase() + item.calisthenicsLevel.slice(1)}`
                  : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </Pressable>
        )}
      />

      <ExerciseDetailModal exercise={selectedEx} onClose={() => setSelectedEx(null)} />

      {/* Create Custom Exercise Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCreateOpen(false)}
      >
        <SafeAreaProvider>
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Pressable onPress={() => setCreateOpen(false)}>
              <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '600' }}>Cancel</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: theme.text }]}>New Exercise</Text>
            <Pressable onPress={handleCreate}>
              <Text style={{ color: theme.primary, fontSize: 15, fontWeight: '700' }}>Save</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Exercise Name (e.g. Cable Lateral Raise)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />

            <Text style={[styles.sectionTitle, { color: theme.textMuted, marginTop: 8 }]}>PRIMARY MUSCLE</Text>
            <View style={styles.wrapChips}>
              {MUSCLE_OPTIONS.map((m) => {
                const active = newMuscle === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setNewMuscle(m)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                      {MUSCLE_GROUP_LABELS[m]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionTitle, { color: theme.textMuted, marginTop: 8 }]}>EQUIPMENT</Text>
            <View style={styles.wrapChips}>
              {EQUIPMENT_OPTIONS.map((eq) => {
                const active = newEquipment === eq;
                return (
                  <Pressable
                    key={eq}
                    onPress={() => setNewEquipment(eq)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                      {EQUIPMENT_LABELS[eq]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15 },
  createBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6, gap: 8 },
  eqChipsRow: { paddingHorizontal: 14, paddingBottom: 10, gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 100 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  iconBox: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  exName: { fontSize: 15, fontWeight: '600' },
  customBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  customText: { fontSize: 10, fontWeight: '700' },
  exSub: { fontSize: 13, marginTop: 2 },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  modalScroll: { padding: 16, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  metaLine: { fontSize: 14, fontWeight: '500' },
  prGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  prBox: { width: '48%', padding: 12, borderRadius: 10 },
  prLabel: { fontSize: 11, fontWeight: '600' },
  prVal: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  instructionLine: { fontSize: 14, lineHeight: 20 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
