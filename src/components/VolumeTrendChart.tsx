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
  onSelectBar?: (item: VolumeBarItem) => void;
}

export function VolumeTrendChart({ bars, maxVol, mode, onSelectBar }: Props) {
  const { theme, settings } = useHevy();

  if (mode === 'bar') {
    return (
      <View style={styles.chartRow}>
        {bars.map((d) => {
          const pct = Math.max(6, Math.round((d.vol / maxVol) * 100));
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
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: theme.textSecondary }]}>{d.label}</Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  // Smooth SVG Line + Gradient Area Chart
  const width = 300;
  const height = 110;
  const padX = 14;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = bars.map((b, i) => {
    const x =
      bars.length <= 1 ? width / 2 : padX + (i / (bars.length - 1)) * innerW;
    const ratio = maxVol > 0 ? b.vol / maxVol : 0;
    const y = padY + innerH - ratio * innerH;
    return { x, y, ...b };
  });

  const polyPoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPoints =
    points.length > 0
      ? `${points[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} ${polyPoints} ${points[
          points.length - 1
        ].x.toFixed(1)},${(padY + innerH).toFixed(1)}`
      : '';

  return (
    <View style={styles.lineWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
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
              x1={padX}
              y1={gy}
              x2={width - padX}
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
            stroke={theme.primary}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}

        {points.map((p) => (
          <Circle
            key={p.key}
            cx={p.x}
            cy={p.y}
            r={p.vol > 0 ? 4 : 2.5}
            fill={p.vol > 0 ? theme.primary : theme.surfaceHighlight}
            stroke={theme.surface}
            strokeWidth={1.5}
          />
        ))}
      </Svg>

      <View style={styles.xLabelsRow}>
        {bars.map((b) => (
          <Pressable key={b.key} onPress={() => onSelectBar?.(b)} hitSlop={8} style={styles.xLabelBtn}>
            <Text style={[styles.barLabel, { color: b.vol > 0 ? theme.primary : theme.textSecondary }]}>
              {b.label}
            </Text>
          </Pressable>
        ))}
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
  xLabelsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6 },
  xLabelBtn: { paddingHorizontal: 4, paddingVertical: 4 },
});
