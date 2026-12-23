import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
import { CalisthenicsLevel, Equipment, Exercise, MuscleGroup } from '../types/hevy';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
}

const MUSCLE_FILTERS: Array<{ key: MuscleGroup | 'all'; label: string }> = [
  { key: 'all', label: 'All Muscles' },
  { key: 'chest', label: 'Chest' },
  { key: 'lats', label: 'Lats' },
  { key: 'upper_back', label: 'Upper Back' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'biceps', label: 'Biceps' },
  { key: 'triceps', label: 'Triceps' },
  { key: 'quadriceps', label: 'Quads' },
  { key: 'hamstrings', label: 'Hamstrings' },
  { key: 'glutes', label: 'Glutes' },
  { key: 'calves', label: 'Calves' },
  { key: 'abdominals', label: 'Abs' },
];

const EQUIPMENT_FILTERS: Array<{ key: Equipment | 'all'; label: string }> = [
  { key: 'all', label: 'All Equipment' },
  { key: 'resistance_band', label: 'Resistance Band' },
  { key: 'barbell', label: 'Barbell' },
  { key: 'dumbbell', label: 'Dumbbell' },
  { key: 'machine', label: 'Machine' },
  { key: 'none', label: 'Calisthenics' },
  { key: 'kettlebell', label: 'Kettlebell' },
];

export function ExercisePickerModal({ visible, onClose, onSelect }: Props) {
  const { exercises, theme } = useHevy();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');
  const [equipment, setEquipment] = useState<Equipment | 'all'>('all');
  const [calLevel, setCalLevel] = useState<CalisthenicsLevel | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscle !== 'all' && ex.primaryMuscle !== muscle) return false;
      if (equipment !== 'all' && ex.equipment !== equipment) return false;
      if (equipment === 'none' && calLevel !== 'all' && ex.calisthenicsLevel !== calLevel) {
        return false;
      }
      if (q && !ex.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exercises, query, muscle, equipment, calLevel]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.title, { color: theme.text }]}>Add Exercise</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={24} color={theme.textSecondary} />
          </Pressable>
        </View>

        <View style={[styles.searchBox, { backgroundColor: theme.surfaceElevated }]}>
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

        <View style={styles.filtersWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {MUSCLE_FILTERS.map((m) => {
              const active = muscle === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => setMuscle(m.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.surfaceElevated,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {EQUIPMENT_FILTERS.map((eq) => {
              const active = equipment === eq.key;
              return (
                <Pressable
                  key={eq.key}
                  onPress={() => {
                    setEquipment(eq.key);
                    if (eq.key !== 'none') setCalLevel('all');
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceElevated,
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

          {equipment === 'none' && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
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
                        backgroundColor: active ? theme.warningSoft : theme.surfaceElevated,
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

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={[styles.row, { borderBottomColor: theme.border }]}
            >
              <View style={[styles.iconCircle, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name="barbell-outline" size={20} color={theme.primary} />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.exName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.exSub, { color: theme.textSecondary }]}>
                  {MUSCLE_GROUP_LABELS[item.primaryMuscle]} · {EQUIPMENT_LABELS[item.equipment]}
                </Text>
              </View>
              <Ionicons name="add-circle-outline" size={22} color={theme.primary} />
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ color: theme.textMuted }}>No matching exercises found.</Text>
            </View>
          }
        />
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
  title: { fontSize: 18, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15 },
  filtersWrap: { gap: 8, paddingVertical: 10 },
  chipRow: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  exName: { fontSize: 15, fontWeight: '600' },
  exSub: { fontSize: 13, marginTop: 2 },
  empty: { padding: 40, alignItems: 'center' },
});
