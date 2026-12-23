import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Polygon, Polyline, Stop } from 'react-native-svg';
import { useHevy } from '../context/HevyContext';
import { convertWeight } from '../utils/format';

export interface VolumeBarItem {
  key: string;
  label: string;
  fullLabel: string;
  vol: number;
}

interface Props {
  bars: VolumeBarItem[];
  maxVol: number;
  mode: 'line' | 'bar';
  selectedKey?: string | null;
  onSelectBar?: (item: VolumeBarItem) => void;
}

export function VolumeTrendChart({ bars, maxVol, mode, selectedKey, onSelectBar }: Props) {
  const { theme, settings } = useHevy();
  const hasVolume = bars.some((b) => b.vol > 0);

  if (mode === 'bar') {
    return (
      <View style={styles.chartRow}>
        {bars.map((d) => {
          const pct = d.vol > 0 ? Math.max(8, Math.round((d.vol / maxVol) * 100)) : 4;
          const isSelected = selectedKey === d.key;
          return (
            <Pressable
              key={d.key}
              onPress={() => onSelectBar?.(d)}
              style={styles.barCol}
            >
              <Text style={[styles.barVal, { color: theme.textMuted }]} numberOfLines={1}>
                {d.vol > 0 ? Math.round(convertWeight(d.vol, settings.weightUnit)) : ''}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${pct}%`,
                      backgroundColor: d.vol > 0 ? theme.primary : theme.surfaceHighlight,
                      borderWidth: isSelected ? 1.5 : 0,
                      borderColor: isSelected ? theme.text : 'transparent',
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.barLabel,
                  { color: isSelected || d.vol > 0 ? theme.primary : theme.textSecondary },
                ]}
              >
                {d.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  // Smooth SVG Line + Gradient Area Chart aligned 1:1 with equal-width Day/Month/Year columns
  const width = 300;
  const height = 110;
  const padY = 14;
  const innerH = height - padY * 2;
  const count = Math.max(1, bars.length);

  const points = bars.map((b, i) => {
    const x = ((i + 0.5) / count) * width;
    const ratio = maxVol > 0 && hasVolume ? b.vol / maxVol : 0;
    const y = padY + innerH - ratio * innerH;
    return { x, y, ...b };
  });

  const polyPoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPoints =
    hasVolume && points.length > 0
      ? `${points[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} ${polyPoints} ${points[
          points.length - 1
        ].x.toFixed(1)},${(padY + innerH).toFixed(1)}`
      : '';

  return (
    <View style={styles.lineWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.primary} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={theme.primary} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>

        {/* Subtle horizontal gridlines */}
        {[0.25, 0.5, 0.75, 1].map((g) => {
          const gy = padY + innerH * (1 - g);
          return (
            <Line
              key={g}
              x1={8}
              y1={gy}
              x2={width - 8}
              y2={gy}
              stroke={theme.border}
              strokeWidth={1}
              strokeDasharray="4,4"
            />
          );
        })}

        {areaPoints ? <Polygon points={areaPoints} fill="url(#volGrad)" /> : null}
        {polyPoints ? (
          <Polyline
            points={polyPoints}
            fill="none"
            stroke={hasVolume ? theme.primary : theme.surfaceHighlight}
            strokeWidth={hasVolume ? 2.5 : 1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}

        {points.map((p) => {
          const isSelected = selectedKey === p.key;
          return (
            <Circle
              key={p.key}
              cx={p.x}
              cy={p.y}
              r={isSelected ? 5 : p.vol > 0 ? 4 : 2.5}
              fill={p.vol > 0 || isSelected ? theme.primary : theme.surfaceHighlight}
              stroke={theme.surface}
              strokeWidth={1.5}
            />
          );
        })}
      </Svg>

      <View style={styles.xLabelsRow}>
        {bars.map((b) => {
          const isSelected = selectedKey === b.key;
          return (
            <Pressable
              key={b.key}
              onPress={() => onSelectBar?.(b)}
              hitSlop={6}
              style={styles.xLabelBtn}
            >
              <Text
                style={[
                  styles.barLabel,
                  { color: isSelected || b.vol > 0 ? theme.primary : theme.textSecondary },
                ]}
                numberOfLines={1}
              >
                {b.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130, paddingTop: 10 },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barVal: { fontSize: 10, fontWeight: '600', height: 14 },
  barTrack: { flex: 1, width: 18, justifyContent: 'flex-end', marginVertical: 4 },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 11, fontWeight: '700' },
  lineWrap: { gap: 4 },
  xLabelsRow: { flexDirection: 'row', alignItems: 'center' },
  xLabelBtn: { flex: 1, alignItems: 'center', paddingVertical: 4 },
});
