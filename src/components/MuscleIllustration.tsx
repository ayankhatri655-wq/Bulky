import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { MuscleGroup } from '../types/hevy';

interface Props {
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
}

export function MuscleIllustration({ primaryMuscle, secondaryMuscles }: Props) {
  const fillFor = (muscles: MuscleGroup[]) => {
    if (muscles.includes(primaryMuscle)) return '#EF4444';
    if (muscles.some((m) => secondaryMuscles.includes(m))) return '#F97316';
    return '#2A303C';
  };

  return (
    <View style={styles.wrap}>
      {/* Front View */}
      <View style={styles.figureCol}>
        <Svg width={110} height={150} viewBox="0 0 110 150">
          {/* Head & Neck */}
          <Circle cx="55" cy="14" r="10" fill="#2A303C" />
          <Rect x="50" y="24" width="10" height="7" rx="3" fill="#2A303C" />
          {/* Shoulders */}
          <Ellipse cx="30" cy="38" rx="9" ry="7" fill={fillFor(['shoulders'])} />
          <Ellipse cx="80" cy="38" rx="9" ry="7" fill={fillFor(['shoulders'])} />
          {/* Chest */}
          <Path d="M36 33 Q55 31 74 33 L72 52 Q55 55 38 52 Z" fill={fillFor(['chest'])} />
          {/* Abdominals */}
          <Rect x="44" y="54" width="22" height="26" rx="5" fill={fillFor(['abdominals'])} />
          {/* Biceps */}
          <Ellipse cx="24" cy="54" rx="5.5" ry="12" fill={fillFor(['biceps'])} />
          <Ellipse cx="86" cy="54" rx="5.5" ry="12" fill={fillFor(['biceps'])} />
          {/* Forearms */}
          <Ellipse cx="21" cy="76" rx="4.5" ry="11" fill={fillFor(['forearms'])} />
          <Ellipse cx="89" cy="76" rx="4.5" ry="11" fill={fillFor(['forearms'])} />
          {/* Adductors / Abductors */}
          <Rect x="41" y="82" width="28" height="10" rx="4" fill={fillFor(['adductors', 'abductors', 'full_body'])} />
          {/* Quadriceps */}
          <Ellipse cx="44" cy="108" rx="8" ry="18" fill={fillFor(['quadriceps', 'full_body', 'cardio'])} />
          <Ellipse cx="66" cy="108" rx="8" ry="18" fill={fillFor(['quadriceps', 'full_body', 'cardio'])} />
          {/* Shins */}
          <Ellipse cx="44" cy="134" rx="5" ry="12" fill="#2A303C" />
          <Ellipse cx="66" cy="134" rx="5" ry="12" fill="#2A303C" />
        </Svg>
        <Text style={styles.viewLabel}>Front</Text>
      </View>

      {/* Back View */}
      <View style={styles.figureCol}>
        <Svg width={110} height={150} viewBox="0 0 110 150">
          {/* Head */}
          <Circle cx="55" cy="14" r="10" fill="#2A303C" />
          {/* Traps */}
          <Path d="M40 30 L55 24 L70 30 L64 42 L46 42 Z" fill={fillFor(['traps'])} />
          {/* Upper Back */}
          <Rect x="43" y="38" width="24" height="16" rx="4" fill={fillFor(['upper_back'])} />
          {/* Lats */}
          <Path d="M36 42 L45 46 L44 64 L38 60 Z" fill={fillFor(['lats'])} />
          <Path d="M74 42 L65 46 L66 64 L72 60 Z" fill={fillFor(['lats'])} />
          {/* Lower Back */}
          <Rect x="45" y="60" width="20" height="16" rx="4" fill={fillFor(['lower_back'])} />
          {/* Triceps */}
          <Ellipse cx="24" cy="54" rx="5.5" ry="12" fill={fillFor(['triceps'])} />
          <Ellipse cx="86" cy="54" rx="5.5" ry="12" fill={fillFor(['triceps'])} />
          {/* Glutes */}
          <Ellipse cx="46" cy="86" rx="9" ry="9" fill={fillFor(['glutes'])} />
          <Ellipse cx="64" cy="86" rx="9" ry="9" fill={fillFor(['glutes'])} />
          {/* Hamstrings */}
          <Ellipse cx="44" cy="108" rx="7.5" ry="16" fill={fillFor(['hamstrings'])} />
          <Ellipse cx="66" cy="108" rx="7.5" ry="16" fill={fillFor(['hamstrings'])} />
          {/* Calves */}
          <Ellipse cx="44" cy="133" rx="5.5" ry="12" fill={fillFor(['calves', 'cardio'])} />
          <Ellipse cx="66" cy="133" rx="5.5" ry="12" fill={fillFor(['calves', 'cardio'])} />
        </Svg>
        <Text style={styles.viewLabel}>Back</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'center', gap: 28, paddingVertical: 6 },
  figureCol: { alignItems: 'center', gap: 4 },
  viewLabel: { color: '#6E6E73', fontSize: 11, fontWeight: '700' },
});
