import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { MuscleGroup } from '../types/hevy';

interface Props {
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
}

export function MuscleIllustration({ primaryMuscle, secondaryMuscles }: Props) {
  const fillFor = (muscles: MuscleGroup[]) => {
    if (muscles.includes(primaryMuscle)) return '#EF4444';
    if (muscles.some((m) => secondaryMuscles.includes(m))) return '#F97316';
    return '#26303D';
  };

  const stroke = '#0B0E14';
  const bodyBase = '#1E2530';

  return (
    <View style={styles.wrap}>
      {/* FRONT ANATOMICAL VIEW */}
      <View style={styles.figureCol}>
        <Svg width={132} height={210} viewBox="0 0 160 260">
          <G stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
            {/* Head & Neck */}
            <Path
              d="M80 10 C70 10 65 18 66 28 C67 36 72 42 80 42 C88 42 93 36 94 28 C95 18 90 10 80 10 Z"
              fill={bodyBase}
            />
            <Path d="M72 40 L70 52 L90 52 L88 40 Z" fill={bodyBase} />

            {/* Traps (Front collar) */}
            <Path
              d="M70 50 L50 56 L62 60 L74 54 Z M90 50 L110 56 L98 60 L86 54 Z"
              fill={fillFor(['traps'])}
            />

            {/* Shoulders (Deltoids) */}
            <Path
              d="M50 56 C38 56 32 64 33 76 C37 78 44 76 48 70 L52 60 Z"
              fill={fillFor(['shoulders'])}
            />
            <Path
              d="M110 56 C122 56 128 64 127 76 C123 78 116 76 112 70 L108 60 Z"
              fill={fillFor(['shoulders'])}
            />

            {/* Chest (Pectorals) */}
            <Path
              d="M79 56 L52 59 C49 67 50 78 58 82 C66 85 75 83 79 78 Z"
              fill={fillFor(['chest'])}
            />
            <Path
              d="M81 56 L108 59 C111 67 110 78 102 82 C94 85 85 83 81 78 Z"
              fill={fillFor(['chest'])}
            />

            {/* Biceps */}
            <Path
              d="M33 76 C28 84 27 96 31 105 L41 105 C44 96 45 84 44 75 Z"
              fill={fillFor(['biceps'])}
            />
            <Path
              d="M127 76 C132 84 133 96 129 105 L119 105 C116 96 115 84 116 75 Z"
              fill={fillFor(['biceps'])}
            />

            {/* Forearms & Hands */}
            <Path
              d="M30 105 C25 116 24 128 26 138 L34 139 C37 128 40 116 41 105 Z"
              fill={fillFor(['forearms'])}
            />
            <Path
              d="M130 105 C135 116 136 128 134 138 L126 139 C123 128 120 116 119 105 Z"
              fill={fillFor(['forearms'])}
            />
            <Path d="M26 138 L22 152 L29 154 L34 140 Z" fill={bodyBase} />
            <Path d="M134 138 L138 152 L131 154 L126 140 Z" fill={bodyBase} />

            {/* Abdominals & Obliques */}
            <Path
              d="M62 83 L79 81 L79 132 L66 130 C63 115 61 98 62 83 Z"
              fill={fillFor(['abdominals'])}
            />
            <Path
              d="M98 83 L81 81 L81 132 L94 130 C97 115 99 98 98 83 Z"
              fill={fillFor(['abdominals'])}
            />
            <Path
              d="M54 81 L62 83 C61 100 62 116 65 130 L56 126 C53 112 52 96 54 81 Z"
              fill={fillFor(['abdominals'])}
            />
            <Path
              d="M106 81 L98 83 C99 100 98 116 95 130 L104 126 C107 112 108 96 106 81 Z"
              fill={fillFor(['abdominals'])}
            />

            {/* Pelvis / Shorts */}
            <Path
              d="M56 128 L104 128 L108 150 L84 152 L80 144 L76 152 L52 150 Z"
              fill="#171C24"
            />

            {/* Quadriceps */}
            <Path
              d="M52 150 C48 168 49 188 55 202 L72 202 C75 186 76 168 76 152 Z"
              fill={fillFor(['quadriceps', 'full_body', 'cardio'])}
            />
            <Path
              d="M108 150 C112 168 111 188 105 202 L88 202 C85 186 84 168 84 152 Z"
              fill={fillFor(['quadriceps', 'full_body', 'cardio'])}
            />

            {/* Inner Thighs (Adductors) */}
            <Path
              d="M76 152 L80 166 L74 190 L72 174 Z M84 152 L80 166 L86 190 L88 174 Z"
              fill={fillFor(['adductors', 'abductors'])}
            />

            {/* Knees & Shins / Calves */}
            <Path d="M55 202 L72 202 L70 214 L57 214 Z" fill={bodyBase} />
            <Path d="M105 202 L88 202 L90 214 L103 214 Z" fill={bodyBase} />
            <Path
              d="M57 214 C53 226 54 238 58 248 L67 248 C70 238 71 226 70 214 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            <Path
              d="M103 214 C107 226 106 238 102 248 L93 248 C90 238 89 226 90 214 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            {/* Feet */}
            <Path d="M58 248 L52 256 L68 256 L67 248 Z" fill={bodyBase} />
            <Path d="M102 248 L108 256 L92 256 L93 248 Z" fill={bodyBase} />
          </G>
        </Svg>
        <Text style={styles.viewLabel}>Front</Text>
      </View>

      {/* BACK ANATOMICAL VIEW */}
      <View style={styles.figureCol}>
        <Svg width={132} height={210} viewBox="0 0 160 260">
          <G stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
            {/* Head & Neck */}
            <Path
              d="M80 10 C70 10 65 18 66 28 C67 36 72 42 80 42 C88 42 93 36 94 28 C95 18 90 10 80 10 Z"
              fill={bodyBase}
            />
            <Path d="M72 40 L70 50 L90 50 L88 40 Z" fill={bodyBase} />

            {/* Traps */}
            <Path
              d="M70 48 L50 56 L68 68 L80 76 L92 68 L110 56 L90 48 Z"
              fill={fillFor(['traps'])}
            />

            {/* Rear Delts (Shoulders) */}
            <Path
              d="M50 56 C38 56 32 64 33 76 C37 78 44 76 48 70 L53 60 Z"
              fill={fillFor(['shoulders'])}
            />
            <Path
              d="M110 56 C122 56 128 64 127 76 C123 78 116 76 112 70 L107 60 Z"
              fill={fillFor(['shoulders'])}
            />

            {/* Upper Back */}
            <Path
              d="M53 60 L68 68 L80 76 L92 68 L107 60 L103 86 L80 90 L57 86 Z"
              fill={fillFor(['upper_back'])}
            />

            {/* Lats */}
            <Path
              d="M50 72 L57 86 L62 112 L52 104 C48 94 47 82 50 72 Z"
              fill={fillFor(['lats'])}
            />
            <Path
              d="M110 72 L103 86 L98 112 L108 104 C112 94 113 82 110 72 Z"
              fill={fillFor(['lats'])}
            />

            {/* Lower Back */}
            <Path
              d="M62 88 L80 90 L98 88 L95 124 L80 128 L65 124 Z"
              fill={fillFor(['lower_back'])}
            />

            {/* Triceps */}
            <Path
              d="M33 76 C28 84 27 96 31 105 L41 105 C44 96 45 84 44 75 Z"
              fill={fillFor(['triceps'])}
            />
            <Path
              d="M127 76 C132 84 133 96 129 105 L119 105 C116 96 115 84 116 75 Z"
              fill={fillFor(['triceps'])}
            />

            {/* Forearms & Hands */}
            <Path
              d="M30 105 C25 116 24 128 26 138 L34 139 C37 128 40 116 41 105 Z"
              fill={fillFor(['forearms'])}
            />
            <Path
              d="M130 105 C135 116 136 128 134 138 L126 139 C123 128 120 116 119 105 Z"
              fill={fillFor(['forearms'])}
            />
            <Path d="M26 138 L22 152 L29 154 L34 140 Z" fill={bodyBase} />
            <Path d="M134 138 L138 152 L131 154 L126 140 Z" fill={bodyBase} />

            {/* Glutes */}
            <Path
              d="M54 124 L79 128 L79 156 C66 158 55 152 52 142 Z"
              fill={fillFor(['glutes', 'abductors'])}
            />
            <Path
              d="M106 124 L81 128 L81 156 C94 158 105 152 108 142 Z"
              fill={fillFor(['glutes', 'abductors'])}
            />

            {/* Hamstrings */}
            <Path
              d="M52 150 C49 168 50 188 55 202 L73 202 C75 186 76 168 76 154 Z"
              fill={fillFor(['hamstrings', 'full_body'])}
            />
            <Path
              d="M108 150 C111 168 110 188 105 202 L87 202 C85 186 84 168 84 154 Z"
              fill={fillFor(['hamstrings', 'full_body'])}
            />

            {/* Calves */}
            <Path
              d="M55 206 C51 220 53 236 58 248 L67 248 C71 236 72 220 71 206 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            <Path
              d="M105 206 C109 220 107 236 102 248 L93 248 C89 236 88 220 89 206 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            {/* Feet */}
            <Path d="M58 248 L54 256 L68 256 L67 248 Z" fill={bodyBase} />
            <Path d="M102 248 L106 256 L92 256 L93 248 Z" fill={bodyBase} />
          </G>
        </Svg>
        <Text style={styles.viewLabel}>Back</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingVertical: 4 },
  figureCol: { alignItems: 'center', gap: 4 },
  viewLabel: { color: '#6E6E73', fontSize: 11, fontWeight: '700' },
});
