import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { BulkyPayload } from './sync';
import { Exercise, Workout } from '../types/hevy';
import { formatBandLabels } from '../constants/bands';

export async function exportAllAsJson(data: BulkyPayload): Promise<void> {
  const filename = `bulky-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File(Paths.cache, filename);
  file.write(JSON.stringify({ app: 'Bulky', version: '1.1.0', exportedAt: new Date().toISOString(), ...data }, null, 2));
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export Bulky Data (JSON)' });
  }
}

export async function exportWorkoutsAsCsv(workouts: Workout[], exercises: Exercise[]): Promise<void> {
  const exMap = new Map(exercises.map((e) => [e.id, e.name]));
  const rows: string[] = [
    'workout_id,workout_title,started_at,duration_seconds,exercise,set_number,set_type,weight_kg,reps,band_colors,is_pr',
  ];

  const esc = (v: string | number | boolean | null | undefined) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  for (const w of workouts) {
    for (const ex of w.exercises) {
      const exName = exMap.get(ex.exerciseId) ?? ex.exerciseId;
      ex.sets.forEach((s, idx) => {
        rows.push(
          [
            esc(w.id),
            esc(w.title),
            esc(w.startedAt),
            esc(w.durationSeconds),
            esc(exName),
            esc(idx + 1),
            esc(s.type),
            esc(s.weight ?? ''),
            esc(s.reps ?? ''),
            esc(s.bandColors?.length ? formatBandLabels(s.bandColors) : ''),
            esc(!!s.isPR),
          ].join(',')
        );
      });
    }
  }

  const filename = `bulky-workouts-${new Date().toISOString().slice(0, 10)}.csv`;
  const file = new File(Paths.cache, filename);
  file.write(rows.join('\n'));
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Export Workouts (CSV)' });
  }
}

export async function pickAndParseImportJson(): Promise<Partial<BulkyPayload> | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (res.canceled || !res.assets[0]?.uri) return null;

  const file = new File(res.assets[0].uri);
  const raw = await file.text();
  const parsed = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Invalid JSON backup format.');
  }
  return parsed as Partial<BulkyPayload>;
}
