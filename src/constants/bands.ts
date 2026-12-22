import { BandColor } from '../types/hevy';

export interface BandInfo {
  key: BandColor;
  label: string;
  shortLabel: string;
  color: string;
  borderColor?: string;
  minLbs: number;
  maxLbs: number;
  avgKg: number;
}

export const BAND_COLORS: BandInfo[] = [
  {
    key: 'yellow',
    label: 'Yellow',
    shortLabel: 'Yel',
    color: '#FACC15',
    minLbs: 5,
    maxLbs: 15,
    avgKg: 4.5,
  },
  {
    key: 'red',
    label: 'Red',
    shortLabel: 'Red',
    color: '#EF4444',
    minLbs: 15,
    maxLbs: 35,
    avgKg: 11.5,
  },
  {
    key: 'green',
    label: 'Green',
    shortLabel: 'Grn',
    color: '#22C55E',
    minLbs: 25,
    maxLbs: 65,
    avgKg: 20.5,
  },
  {
    key: 'blue',
    label: 'Blue',
    shortLabel: 'Blu',
    color: '#3B82F6',
    minLbs: 35,
    maxLbs: 85,
    avgKg: 27.0,
  },
  {
    key: 'black',
    label: 'Black',
    shortLabel: 'Blk',
    color: '#18181B',
    borderColor: '#71717A',
    minLbs: 50,
    maxLbs: 125,
    avgKg: 40.0,
  },
];

export const BAND_MAP: Record<BandColor, BandInfo> = BAND_COLORS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<BandColor, BandInfo>
);

export function formatBandLabels(colors?: BandColor[], short = false): string {
  if (!colors || colors.length === 0) return 'Select Band';
  return colors
    .map((c) => (short ? BAND_MAP[c]?.shortLabel ?? c : BAND_MAP[c]?.label ?? c))
    .join(' + ');
}

export function computeBandResistanceRange(colors?: BandColor[]): {
  minLbs: number;
  maxLbs: number;
  avgKg: number;
  label: string;
} {
  if (!colors || colors.length === 0) {
    return { minLbs: 0, maxLbs: 0, avgKg: 0, label: '—' };
  }
  let minLbs = 0;
  let maxLbs = 0;
  let avgKg = 0;
  for (const c of colors) {
    const info = BAND_MAP[c];
    if (!info) continue;
    minLbs += info.minLbs;
    maxLbs += info.maxLbs;
    avgKg += info.avgKg;
  }
  return {
    minLbs,
    maxLbs,
    avgKg: Math.round(avgKg * 10) / 10,
    label: `${minLbs}–${maxLbs} lbs`,
  };
}
