import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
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
import { useHevy } from '../../src/context/HevyContext';
import { convertWeight, formatWeight, toKg } from '../../src/utils/format';
import { BulkyDialogModal, DialogState } from '../../src/components/BulkyDialogModal';

type BodySubTab = 'measurements' | 'photos';

export default function BodyScreen() {
  const {
    theme,
    settings,
    measurements,
    progressPhotos,
    addMeasurement,
    deleteMeasurement,
    addProgressPhoto,
    deleteProgressPhoto,
  } = useHevy();

  const [subTab, setSubTab] = useState<BodySubTab>('measurements');
  const [addMeasOpen, setAddMeasOpen] = useState(false);

  // Measurement form state
  const [weightInput, setWeightInput] = useState('');
  const [bodyFatInput, setBodyFatInput] = useState('');
  const [chestInput, setChestInput] = useState('');
  const [waistInput, setWaistInput] = useState('');
  const [hipsInput, setHipsInput] = useState('');
  const [armsInput, setArmsInput] = useState('');
  const [thighsInput, setThighsInput] = useState('');
  const [measNotes, setMeasNotes] = useState('');

  // Progress Photos compare state
  const [compareOpen, setCompareOpen] = useState(false);
  const [beforeId, setBeforeId] = useState<string | null>(null);
  const [afterId, setAfterId] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [measDialog, setMeasDialog] = useState<DialogState | null>(null);

  const weightChart = useMemo(() => {
    const withWeight = measurements
      .filter((m) => m.weightKg !== null && m.weightKg !== undefined)
      .slice(0, 8)
      .reverse();
    if (withWeight.length === 0) return null;
    const vals = withWeight.map((m) => convertWeight(m.weightKg!, settings.weightUnit));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const latest = vals[vals.length - 1];
    const first = vals[0];
    const delta = Math.round((latest - first) * 10) / 10;
    return { items: withWeight, vals, min, max, latest, delta };
  }, [measurements, settings.weightUnit]);

  const groupedPhotos = useMemo(() => {
    const groups: Record<string, typeof progressPhotos> = {};
    for (const p of progressPhotos) {
      const dateKey = new Date(p.takenAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(p);
    }
    return Object.entries(groups);
  }, [progressPhotos]);

  const handleSaveMeasurement = () => {
    const parseNum = (s: string) => {
      const n = parseFloat(s);
      return Number.isFinite(n) && n > 0 ? n : null;
    };
    const wRaw = parseNum(weightInput);
    const weightKg = wRaw !== null ? toKg(wRaw, settings.weightUnit) : null;
    const bodyFatPct = parseNum(bodyFatInput);
    const chestCm = parseNum(chestInput);
    const waistCm = parseNum(waistInput);
    const hipsCm = parseNum(hipsInput);
    const armsCm = parseNum(armsInput);
    const thighsCm = parseNum(thighsInput);

    if (
      weightKg === null &&
      bodyFatPct === null &&
      chestCm === null &&
      waistCm === null &&
      hipsCm === null &&
      armsCm === null &&
      thighsCm === null
    ) {
      setMeasDialog({
        title: 'Empty Entry',
        message: 'Enter at least one measurement or bodyweight.',
      });
      return;
    }

    addMeasurement({
      recordedAt: new Date().toISOString(),
      weightKg,
      bodyFatPct,
      chestCm,
      waistCm,
      hipsCm,
      armsCm,
      thighsCm,
      notes: measNotes.trim() || undefined,
    });

    setWeightInput('');
    setBodyFatInput('');
    setChestInput('');
    setWaistInput('');
    setHipsInput('');
    setArmsInput('');
    setThighsInput('');
    setMeasNotes('');
    setAddMeasOpen(false);
  };

  const handleAddPhoto = async (source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setDialog({
            title: 'Permission Needed',
            message: 'Camera access is required to take a progress photo.',
          });
          return;
        }
        const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
        if (!res.canceled && res.assets[0]?.uri) {
          const latestW = measurements.find((m) => m.weightKg)?.weightKg ?? null;
          addProgressPhoto({
            takenAt: new Date().toISOString(),
            uri: res.assets[0].uri,
            weightKg: latestW,
          });
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setDialog({
            title: 'Permission Needed',
            message: 'Photo library access is required.',
          });
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
        if (!res.canceled && res.assets[0]?.uri) {
          const latestW = measurements.find((m) => m.weightKg)?.weightKg ?? null;
          addProgressPhoto({
            takenAt: new Date().toISOString(),
            uri: res.assets[0].uri,
            weightKg: latestW,
          });
        }
      }
    } catch {
      setDialog({
        title: 'Photo Error',
        message: 'Could not access camera or photo library.',
      });
    }
  };

  const openCompare = () => {
    if (progressPhotos.length < 2) {
      setDialog({
        title: 'Need 2+ Photos',
        message: 'Add at least two progress photos to compare Before & After.',
      });
      return;
    }
    setBeforeId(progressPhotos[progressPhotos.length - 1].id);
    setAfterId(progressPhotos[0].id);
    setCompareOpen(true);
  };

  const beforePhoto = progressPhotos.find((p) => p.id === beforeId) ?? progressPhotos[progressPhotos.length - 1];
  const afterPhoto = progressPhotos.find((p) => p.id === afterId) ?? progressPhotos[0];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Sub-tab switcher */}
      <View style={[styles.subTabBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        {(
          [
            { key: 'measurements', label: 'Measurements & Weight' },
            { key: 'photos', label: 'Progress Photos' },
          ] as const
        ).map((t) => {
          const active = subTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setSubTab(t.key)}
              style={[
                styles.subTabItem,
                active && { borderBottomColor: theme.primary, borderBottomWidth: 2.5 },
              ]}
            >
              <Text style={[styles.subTabText, { color: active ? theme.primary : theme.textSecondary }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {subTab === 'measurements' ? (
          <>
            <Pressable
              onPress={() => setAddMeasOpen(true)}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.primaryBtnText}>Log Body Measurement</Text>
            </Pressable>

            {/* Weight Progress Chart */}
            {weightChart && (
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>Bodyweight Trend</Text>
                  <Text style={[styles.deltaText, { color: theme.primary }]}>
                    {weightChart.latest} {settings.weightUnit} ({weightChart.delta >= 0 ? '+' : ''}
                    {weightChart.delta})
                  </Text>
                </View>

                <View style={styles.chartRow}>
                  {weightChart.items.map((m, idx) => {
                    const val = weightChart.vals[idx];
                    const span = Math.max(1, weightChart.max - weightChart.min);
                    const pct = Math.max(18, Math.round(((val - weightChart.min) / span) * 75 + 20));
                    return (
                      <View key={m.id} style={styles.barCol}>
                        <Text style={[styles.barVal, { color: theme.textMuted }]}>{val}</Text>
                        <View style={styles.barTrack}>
                          <View
                            style={[styles.barFill, { height: `${pct}%`, backgroundColor: theme.primary }]}
                          />
                        </View>
                        <Text style={[styles.barDate, { color: theme.textSecondary }]}>
                          {new Date(m.recordedAt).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Measurement History */}
            {measurements.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Ionicons name="body-outline" size={42} color={theme.textMuted} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No Measurements Yet</Text>
                <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Track your bodyweight, body fat %, chest, waist, arms, and thighs over time.
                </Text>
              </View>
            ) : (
              measurements.map((m) => (
                <View
                  key={m.id}
                  style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.cardHeader}>
                    <Text style={[styles.measDate, { color: theme.text }]}>
                      {new Date(m.recordedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                    <Pressable onPress={() => deleteMeasurement(m.id)} hitSlop={10}>
                      <Ionicons name="trash-outline" size={18} color={theme.textMuted} />
                    </Pressable>
                  </View>

                  <View style={styles.measGrid}>
                    {m.weightKg != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.primarySoft }]}>
                        <Text style={[styles.measPillText, { color: theme.primary }]}>
                          Weight: {formatWeight(m.weightKg, settings.weightUnit)}
                        </Text>
                      </View>
                    )}
                    {m.bodyFatPct != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.text }]}>
                          Body Fat: {m.bodyFatPct}%
                        </Text>
                      </View>
                    )}
                    {m.chestCm != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.textSecondary }]}>
                          Chest: {m.chestCm} cm
                        </Text>
                      </View>
                    )}
                    {m.waistCm != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.textSecondary }]}>
                          Waist: {m.waistCm} cm
                        </Text>
                      </View>
                    )}
                    {m.hipsCm != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.textSecondary }]}>
                          Hips: {m.hipsCm} cm
                        </Text>
                      </View>
                    )}
                    {m.armsCm != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.textSecondary }]}>
                          Arms: {m.armsCm} cm
                        </Text>
                      </View>
                    )}
                    {m.thighsCm != null && (
                      <View style={[styles.measPill, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={[styles.measPillText, { color: theme.textSecondary }]}>
                          Thighs: {m.thighsCm} cm
                        </Text>
                      </View>
                    )}
                  </View>
                  {m.notes ? (
                    <Text style={[styles.measNotes, { color: theme.textMuted }]}>{m.notes}</Text>
                  ) : null}
                </View>
              ))
            )}
          </>
        ) : (
          <>
            {/* Progress Photos Actions */}
            <View style={styles.photoActionRow}>
              <Pressable
                onPress={() => handleAddPhoto('camera')}
                style={[styles.photoActionBtn, { backgroundColor: theme.primary }]}
              >
                <Ionicons name="camera-outline" size={18} color="#FFF" />
                <Text style={styles.primaryBtnText}>Take Photo</Text>
              </Pressable>
              <Pressable
                onPress={() => handleAddPhoto('library')}
                style={[styles.photoActionBtn, { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: 1 }]}
              >
                <Ionicons name="images-outline" size={18} color={theme.primary} />
                <Text style={[styles.primaryBtnText, { color: theme.primary }]}>Gallery</Text>
              </Pressable>
            </View>

            {progressPhotos.length >= 2 && (
              <Pressable
                onPress={openCompare}
                style={[styles.compareBtn, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
              >
                <Ionicons name="git-compare-outline" size={18} color={theme.primary} />
                <Text style={[styles.compareText, { color: theme.primary }]}>Before & After Comparison</Text>
              </Pressable>
            )}

            {groupedPhotos.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Ionicons name="images-outline" size={42} color={theme.textMuted} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No Progress Photos Yet</Text>
                <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Take or pick photos to track your physique timeline and compare Before & After.
                </Text>
              </View>
            ) : (
              groupedPhotos.map(([dateLabel, items]) => (
                <View key={dateLabel} style={{ gap: 8 }}>
                  <Text style={[styles.dateGroupTitle, { color: theme.textSecondary }]}>{dateLabel}</Text>
                  <View style={styles.photoGrid}>
                    {items.map((p) => (
                      <Pressable
                        key={p.id}
                        onPress={() => setPreviewUri(p.uri)}
                        onLongPress={() =>
                          setDialog({
                            title: 'Delete Photo?',
                            message: 'Remove this progress photo?',
                            buttons: [
                              { text: 'Cancel', style: 'cancel' },
                              {
                                text: 'Delete',
                                style: 'destructive',
                                onPress: () => deleteProgressPhoto(p.id),
                              },
                            ],
                          })
                        }
                        style={[styles.photoTile, { backgroundColor: theme.surface, borderColor: theme.border }]}
                      >
                        <Image source={{ uri: p.uri }} style={styles.photoImg} />
                        {p.weightKg != null && (
                          <View style={styles.photoWeightTag}>
                            <Text style={styles.photoWeightText}>
                              {formatWeight(p.weightKg, settings.weightUnit)}
                            </Text>
                          </View>
                        )}
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Log Measurement Modal */}
      <Modal visible={addMeasOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAddMeasOpen(false)}>
        <SafeAreaProvider>
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setAddMeasOpen(false)}>
                <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Log Measurements</Text>
              <Pressable onPress={handleSaveMeasurement}>
                <Text style={{ color: theme.primary, fontSize: 15, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
              {[
                { label: `Bodyweight (${settings.weightUnit})`, val: weightInput, set: setWeightInput },
                { label: 'Body Fat % (optional)', val: bodyFatInput, set: setBodyFatInput },
                { label: 'Chest (cm)', val: chestInput, set: setChestInput },
                { label: 'Waist (cm)', val: waistInput, set: setWaistInput },
                { label: 'Hips (cm)', val: hipsInput, set: setHipsInput },
                { label: 'Arms (cm)', val: armsInput, set: setArmsInput },
                { label: 'Thighs (cm)', val: thighsInput, set: setThighsInput },
              ].map((f) => (
                <View key={f.label} style={styles.inputRow}>
                  <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>{f.label}</Text>
                  <TextInput
                    value={f.val}
                    onChangeText={f.set}
                    keyboardType="decimal-pad"
                    placeholder="—"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.numField,
                      { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
                    ]}
                  />
                </View>
              ))}
              <TextInput
                value={measNotes}
                onChangeText={setMeasNotes}
                placeholder="Notes (optional)..."
                placeholderTextColor={theme.textMuted}
                style={[styles.notesField, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
              />
            </ScrollView>
            <BulkyDialogModal dialog={measDialog} onDismiss={() => setMeasDialog(null)} />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      {/* Before & After Comparison Modal */}
      <Modal visible={compareOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setCompareOpen(false)}>
        <SafeAreaProvider>
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]} edges={['top', 'bottom']}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setCompareOpen(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Before & After</Text>
              <View style={{ width: 24 }} />
            </View>

            {beforePhoto && afterPhoto && (
              <ScrollView contentContainerStyle={styles.compareScroll}>
                <View style={styles.comparePair}>
                  <View style={styles.compareCol}>
                    <Text style={[styles.compareBadge, { color: theme.textSecondary }]}>BEFORE</Text>
                    <Image source={{ uri: beforePhoto.uri }} style={styles.compareImg} />
                    <Text style={[styles.compareDate, { color: theme.text }]}>
                      {new Date(beforePhoto.takenAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.compareCol}>
                    <Text style={[styles.compareBadge, { color: theme.primary }]}>AFTER</Text>
                    <Image source={{ uri: afterPhoto.uri }} style={styles.compareImg} />
                    <Text style={[styles.compareDate, { color: theme.text }]}>
                      {new Date(afterPhoto.takenAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.pickHint, { color: theme.textMuted }]}>
                  Tap a photo below to set Before (left) or After (right)
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                  {progressPhotos.map((p) => (
                    <View key={p.id} style={styles.thumbSelectCard}>
                      <Image source={{ uri: p.uri }} style={styles.thumbSelectImg} />
                      <View style={styles.thumbBtns}>
                        <Pressable
                          onPress={() => setBeforeId(p.id)}
                          style={[styles.thumbBtn, { backgroundColor: beforeId === p.id ? theme.primary : theme.surfaceElevated }]}
                        >
                          <Text style={{ color: beforeId === p.id ? '#FFF' : theme.textSecondary, fontSize: 10, fontWeight: '700' }}>
                            Before
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setAfterId(p.id)}
                          style={[styles.thumbBtn, { backgroundColor: afterId === p.id ? theme.primary : theme.surfaceElevated }]}
                        >
                          <Text style={{ color: afterId === p.id ? '#FFF' : theme.textSecondary, fontSize: 10, fontWeight: '700' }}>
                            After
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </ScrollView>
            )}
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      {/* Fullscreen Photo Preview */}
      <Modal visible={!!previewUri} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
        <Pressable style={styles.previewBackdrop} onPress={() => setPreviewUri(null)}>
          {previewUri && <Image source={{ uri: previewUri }} style={styles.previewImg} resizeMode="contain" />}
        </Pressable>
      </Modal>
      <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  subTabBar: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  subTabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  subTabText: { fontSize: 13, fontWeight: '700' },
  content: { padding: 14, gap: 14, paddingBottom: 100 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  card: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  deltaText: { fontSize: 14, fontWeight: '800' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 120, paddingTop: 10 },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barVal: { fontSize: 10, fontWeight: '600', height: 14 },
  barTrack: { flex: 1, width: 16, justifyContent: 'flex-end', marginVertical: 4 },
  barFill: { width: '100%', borderRadius: 6 },
  barDate: { fontSize: 10, fontWeight: '600' },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '700' },
  emptySub: { fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  measDate: { fontSize: 15, fontWeight: '700' },
  measGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  measPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  measPillText: { fontSize: 12, fontWeight: '700' },
  measNotes: { fontSize: 13 },
  photoActionRow: { flexDirection: 'row', gap: 10 },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  compareText: { fontSize: 14, fontWeight: '700' },
  dateGroupTitle: { fontSize: 13, fontWeight: '700' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoTile: {
    width: '31%',
    aspectRatio: 0.85,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  photoImg: { width: '100%', height: '100%' },
  photoWeightTag: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoWeightText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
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
  modalScroll: { padding: 16, gap: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  inputLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  numField: {
    width: 110,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingVertical: 0,
    includeFontPadding: false,
    fontSize: 15,
    fontWeight: '700',
  },
  notesField: { borderRadius: 10, borderWidth: 1, padding: 12, fontSize: 14, marginTop: 4 },
  compareScroll: { padding: 16, gap: 16 },
  comparePair: { flexDirection: 'row', gap: 10 },
  compareCol: { flex: 1, alignItems: 'center', gap: 6 },
  compareBadge: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  compareImg: { width: '100%', aspectRatio: 0.75, borderRadius: 14 },
  compareDate: { fontSize: 12, fontWeight: '600' },
  pickHint: { fontSize: 12, textAlign: 'center' },
  thumbSelectCard: { width: 96, gap: 6 },
  thumbSelectImg: { width: 96, height: 96, borderRadius: 10 },
  thumbBtns: { flexDirection: 'row', gap: 4 },
  thumbBtn: { flex: 1, paddingVertical: 4, borderRadius: 6, alignItems: 'center' },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  previewImg: { width: '100%', height: '85%' },
});
