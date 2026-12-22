import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';
import { BAND_COLORS, computeBandResistanceRange, formatBandLabels } from '../constants/bands';
import { BandColor } from '../types/hevy';

interface Props {
  visible: boolean;
  initialColors?: BandColor[];
  initialResistance?: string;
  onClose: () => void;
  onSave: (colors: BandColor[], resistance: string) => void;
}

export function BandPickerModal({
  visible,
  initialColors = [],
  initialResistance = '',
  onClose,
  onSave,
}: Props) {
  const { theme } = useHevy();
  const [selected, setSelected] = useState<BandColor[]>(initialColors);
  const [customResistance, setCustomResistance] = useState(initialResistance);

  useEffect(() => {
    if (visible) {
      setSelected(initialColors);
      setCustomResistance(initialResistance);
    }
  }, [visible, initialColors, initialResistance]);

  const toggleColor = (c: BandColor) => {
    setSelected((prev) =>
      prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]
    );
  };

  const range = computeBandResistanceRange(selected);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Select Resistance Band</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Tap one or combine multiple bands (e.g. Red + Black)
          </Text>

          <View style={styles.list}>
            {BAND_COLORS.map((b) => {
              const active = selected.includes(b.key);
              return (
                <Pressable
                  key={b.key}
                  onPress={() => toggleColor(b.key)}
                  style={[
                    styles.bandRow,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceElevated,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <View style={styles.bandLeft}>
                    <View
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: b.color,
                          borderColor: b.borderColor ?? 'transparent',
                          borderWidth: b.borderColor ? 1.5 : 0,
                        },
                      ]}
                    />
                    <View>
                      <Text style={[styles.bandName, { color: theme.text }]}>{b.label}</Text>
                      <Text style={[styles.bandRange, { color: theme.textMuted }]}>
                        {b.minLbs}–{b.maxLbs} lbs
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={active ? theme.primary : theme.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.summaryBox, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
            <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>COMBINED</Text>
            <Text style={[styles.summaryText, { color: theme.text }]}>
              {selected.length > 0 ? `${formatBandLabels(selected)} (${range.label})` : 'No band selected'}
            </Text>
          </View>

          <TextInput
            value={customResistance}
            onChangeText={setCustomResistance}
            placeholder="Optional custom resistance (e.g. 45 lbs)"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.customInput,
              { backgroundColor: theme.surfaceElevated, color: theme.text, borderColor: theme.border },
            ]}
          />

          <View style={styles.footer}>
            <Pressable
              onPress={() => setSelected([])}
              style={[styles.clearBtn, { backgroundColor: theme.surfaceElevated }]}
            >
              <Text style={[styles.clearText, { color: theme.textSecondary }]}>Clear</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onSave(selected, customResistance.trim() || (selected.length > 0 ? range.label : ''));
                onClose();
              }}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.saveText}>Apply Band</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 13 },
  list: { gap: 8 },
  bandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  bandLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 22, height: 22, borderRadius: 11 },
  bandName: { fontSize: 15, fontWeight: '700' },
  bandRange: { fontSize: 12 },
  summaryBox: { padding: 12, borderRadius: 10, borderWidth: 1, gap: 3 },
  summaryLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  summaryText: { fontSize: 14, fontWeight: '700' },
  customInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  footer: { flexDirection: 'row', gap: 10, marginTop: 4 },
  clearBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  clearText: { fontSize: 14, fontWeight: '700' },
  saveBtn: { flex: 2, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  saveText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
