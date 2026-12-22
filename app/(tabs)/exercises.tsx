import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from '../../src/data/exercises';
import { Equipment, Exercise, MuscleGroup } from '../../src/types/hevy';
import { computeExercisePR, formatWeight } from '../../src/utils/format';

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
  'barbell',
  'dumbbell',
  'machine',
  'none',
  'kettlebell',
  'plate',
  'resistance_band',
];

export default function ExercisesScreen() {
  const { theme, settings, exercises, workouts, addCustomExercise } = useHevy();
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [selectedEx, setSelectedEx] = useState<Exercise | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('chest');
  const [newEquipment, setNewEquipment] = useState<Equipment>('barbell');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'all' && ex.primaryMuscle !== muscleFilter) return false;
      if (q && !ex.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exercises, query, muscleFilter]);

  const handleCreate = () => {
    if (!newName.trim()) {
      Alert.alert('Missing Name', 'Please enter an exercise name.');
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

  const selectedPR = selectedEx ? computeExercisePR(workouts, selectedEx.id) : null;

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
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedEx(item)}
            style={[styles.row, { borderBottomColor: theme.border }]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="barbell-outline" size={20} color={theme.primary} />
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
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </Pressable>
        )}
      />

      {/* Exercise Detail Modal */}
      <Modal
        visible={!!selectedEx}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedEx(null)}
      >
        {selectedEx && selectedPR && (
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setSelectedEx(null)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]} numberOfLines={1}>
                {selectedEx.name}
              </Text>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>MUSCLES & EQUIPMENT</Text>
                <Text style={[styles.metaLine, { color: theme.text }]}>
                  Primary: {MUSCLE_GROUP_LABELS[selectedEx.primaryMuscle]}
                </Text>
                {selectedEx.secondaryMuscles.length > 0 && (
                  <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
                    Secondary: {selectedEx.secondaryMuscles.map((m) => MUSCLE_GROUP_LABELS[m]).join(', ')}
                  </Text>
                )}
                <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
                  Equipment: {EQUIPMENT_LABELS[selectedEx.equipment]}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>PERSONAL RECORDS</Text>
                <View style={styles.prGrid}>
                  <View style={[styles.prBox, { backgroundColor: theme.surfaceElevated }]}>
                    <Text style={[styles.prLabel, { color: theme.textMuted }]}>Heaviest Weight</Text>
                    <Text style={[styles.prVal, { color: theme.primary }]}>
                      {selectedPR.bestWeightKg > 0 ? formatWeight(selectedPR.bestWeightKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prBox, { backgroundColor: theme.surfaceElevated }]}>
                    <Text style={[styles.prLabel, { color: theme.textMuted }]}>Best 1RM (Est.)</Text>
                    <Text style={[styles.prVal, { color: theme.warning }]}>
                      {selectedPR.best1RMKg > 0 ? formatWeight(selectedPR.best1RMKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prBox, { backgroundColor: theme.surfaceElevated }]}>
                    <Text style={[styles.prLabel, { color: theme.textMuted }]}>Best Set Volume</Text>
                    <Text style={[styles.prVal, { color: theme.success }]}>
                      {selectedPR.bestSetVolumeKg > 0 ? formatWeight(selectedPR.bestSetVolumeKg, settings.weightUnit) : '—'}
                    </Text>
                  </View>
                  <View style={[styles.prBox, { backgroundColor: theme.surfaceElevated }]}>
                    <Text style={[styles.prLabel, { color: theme.textMuted }]}>Most Reps</Text>
                    <Text style={[styles.prVal, { color: theme.text }]}>
                      {selectedPR.bestReps > 0 ? `${selectedPR.bestReps} reps` : '—'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>INSTRUCTIONS</Text>
                {selectedEx.instructions.map((step, i) => (
                  <Text key={i} style={[styles.instructionLine, { color: theme.textSecondary }]}>
                    {i + 1}. {step}
                  </Text>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* Create Custom Exercise Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCreateOpen(false)}
      >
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
        </SafeAreaView>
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
  chipsRow: { paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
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
