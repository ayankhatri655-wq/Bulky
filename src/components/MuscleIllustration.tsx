import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import { MuscleGroup } from '../types/hevy';

interface Props {
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
}

export function MuscleIllustration({ primaryMuscle, secondaryMuscles }: Props) {
  const cyanBase = '#1CD2F2';
  const cyanShadow = '#0FA6C4';
  const shortsWhite = '#F8FAFC';
  const shortsShadow = '#CBD5E1';
  const stroke = '#0A0E17';

  const fillFor = (muscles: MuscleGroup[], fallback = cyanBase) => {
    if (muscles.includes(primaryMuscle)) return '#EF4444';
    if (muscles.some((m) => secondaryMuscles.includes(m))) return '#F97316';
    return fallback;
  };

  return (
    <View style={styles.wrap}>
      {/* FRONT VIEW — Athletic Cyan & White Dummy */}
      <View style={styles.figureCol}>
        <Svg width={140} height={225} viewBox="0 0 160 265">
          {/* Ground Shadow */}
          <Ellipse cx="80" cy="256" rx="42" ry="6" fill="rgba(0,0,0,0.45)" />

          <G stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
            {/* Head & Ears */}
            <Path
              d="M80 10 C69 10 64 18 65 29 C66 38 72 44 80 44 C88 44 94 38 95 29 C96 18 91 10 80 10 Z"
              fill={cyanBase}
            />
            {/* Neck */}
            <Path d="M71 42 L68 53 L92 53 L89 42 Z" fill={cyanShadow} />

            {/* Traps */}
            <Path
              d="M68 51 L48 58 L62 61 L74 54 Z M92 51 L112 58 L98 61 L86 54 Z"
              fill={fillFor(['traps'])}
            />

            {/* Shoulders (Deltoids) */}
            <Path
              d="M48 58 C34 59 28 68 30 80 C35 82 42 79 46 72 L50 61 Z"
              fill={fillFor(['shoulders'])}
            />
            <Path
              d="M112 58 C126 59 132 68 130 80 C125 82 118 79 114 72 L110 61 Z"
              fill={fillFor(['shoulders'])}
            />

            {/* Chest (Pectorals) */}
            <Path
              d="M79 56 L50 60 C46 69 48 80 58 84 C67 87 76 84 79 79 Z"
              fill={fillFor(['chest'])}
            />
            <Path
              d="M81 56 L110 60 C114 69 112 80 102 84 C93 87 84 84 81 79 Z"
              fill={fillFor(['chest'])}
            />

            {/* Biceps */}
            <Path
              d="M30 80 C24 89 23 101 28 110 L39 110 C42 100 43 88 42 78 Z"
              fill={fillFor(['biceps'])}
            />
            <Path
              d="M130 80 C136 89 137 101 132 110 L121 110 C118 100 117 88 118 78 Z"
              fill={fillFor(['biceps'])}
            />

            {/* Forearms & Hands */}
            <Path
              d="M27 110 C21 121 20 133 22 143 L31 144 C34 133 38 121 39 110 Z"
              fill={fillFor(['forearms'])}
            />
            <Path
              d="M133 110 C139 121 140 133 138 143 L129 144 C126 133 122 121 121 110 Z"
              fill={fillFor(['forearms'])}
            />
            <Path d="M22 143 L18 158 L26 160 L31 145 Z" fill={cyanShadow} />
            <Path d="M138 143 L142 158 L134 160 L129 145 Z" fill={cyanShadow} />

            {/* Abdominals (6-pack + Obliques) */}
            <Path
              d="M61 84 L79 82 L79 128 L64 126 C61 112 60 98 61 84 Z"
              fill={fillFor(['abdominals'])}
            />
            <Path
              d="M99 84 L81 82 L81 128 L96 126 C99 112 100 98 99 84 Z"
              fill={fillFor(['abdominals'])}
            />
            <Path
              d="M52 82 L61 84 C60 100 61 114 64 126 L54 123 C51 110 50 96 52 82 Z"
              fill={fillFor(['abdominals'], cyanShadow)}
            />
            <Path
              d="M108 82 L99 84 C100 100 99 114 96 126 L106 123 C109 110 110 96 108 82 Z"
              fill={fillFor(['abdominals'], cyanShadow)}
            />

            {/* White Athletic Compression Shorts */}
            <Path
              d="M53 124 L107 124 L111 164 L86 166 L80 152 L74 166 L49 164 Z"
              fill={shortsWhite}
            />
            {/* Waistband */}
            <Path d="M53 124 L107 124 L108 131 L52 131 Z" fill={shortsShadow} />

            {/* Quadriceps */}
            <Path
              d="M49 164 C46 178 48 194 54 205 L73 205 C76 190 76 176 74 166 Z"
              fill={fillFor(['quadriceps', 'full_body', 'cardio'], shortsWhite)}
            />
            <Path
              d="M111 164 C114 178 112 194 106 205 L87 205 C84 190 84 176 86 166 Z"
              fill={fillFor(['quadriceps', 'full_body', 'cardio'], shortsWhite)}
            />

            {/* Inner Thighs (Adductors) */}
            <Path
              d="M74 166 L80 176 L73 196 Z M86 166 L80 176 L87 196 Z"
              fill={fillFor(['adductors', 'abductors'], shortsShadow)}
            />

            {/* Knees */}
            <Path d="M54 205 L73 205 L71 215 L56 215 Z" fill={shortsShadow} />
            <Path d="M106 205 L87 205 L89 215 L104 215 Z" fill={shortsShadow} />

            {/* Lower Legs / Calves */}
            <Path
              d="M56 215 C51 227 52 239 57 249 L68 249 C71 239 72 227 71 215 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            <Path
              d="M104 215 C109 227 108 239 103 249 L92 249 C89 239 88 227 89 215 Z"
              fill={fillFor(['calves', 'cardio'])}
            />

            {/* Feet */}
            <Path d="M57 249 L49 257 L69 257 L68 249 Z" fill={cyanShadow} />
            <Path d="M103 249 L111 257 L91 257 L92 249 Z" fill={cyanShadow} />
          </G>
        </Svg>
        <Text style={styles.viewLabel}>Front</Text>
      </View>

      {/* BACK VIEW — Athletic Cyan & White Dummy */}
      <View style={styles.figureCol}>
        <Svg width={140} height={225} viewBox="0 0 160 265">
          {/* Ground Shadow */}
          <Ellipse cx="80" cy="256" rx="42" ry="6" fill="rgba(0,0,0,0.45)" />

          <G stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
            {/* Head & Neck */}
            <Path
              d="M80 10 C69 10 64 18 65 29 C66 38 72 44 80 44 C88 44 94 38 95 29 C96 18 91 10 80 10 Z"
              fill={cyanBase}
            />
            <Path d="M71 42 L69 51 L91 51 L89 42 Z" fill={cyanShadow} />

            {/* Traps */}
            <Path
              d="M69 49 L48 58 L67 70 L80 78 L93 70 L112 58 L91 49 Z"
              fill={fillFor(['traps'])}
            />

            {/* Rear Delts */}
            <Path
              d="M48 58 C34 59 28 68 30 80 C35 82 42 79 46 72 L51 61 Z"
              fill={fillFor(['shoulders'])}
            />
            <Path
              d="M112 58 C126 59 132 68 130 80 C125 82 118 79 114 72 L109 61 Z"
              fill={fillFor(['shoulders'])}
            />

            {/* Upper Back */}
            <Path
              d="M51 61 L67 70 L80 78 L93 70 L109 61 L105 88 L80 92 L55 88 Z"
              fill={fillFor(['upper_back'])}
            />

            {/* Lats */}
            <Path
              d="M48 73 L55 88 L61 114 L50 105 C46 95 45 83 48 73 Z"
              fill={fillFor(['lats'], cyanShadow)}
            />
            <Path
              d="M112 73 L105 88 L99 114 L110 105 C114 95 115 83 112 73 Z"
              fill={fillFor(['lats'], cyanShadow)}
            />

            {/* Lower Back */}
            <Path
              d="M61 90 L80 92 L99 90 L96 124 L80 127 L64 124 Z"
              fill={fillFor(['lower_back'])}
            />

            {/* Triceps */}
            <Path
              d="M30 80 C24 89 23 101 28 110 L39 110 C42 100 43 88 42 78 Z"
              fill={fillFor(['triceps'])}
            />
            <Path
              d="M130 80 C136 89 137 101 132 110 L121 110 C118 100 117 88 118 78 Z"
              fill={fillFor(['triceps'])}
            />

            {/* Forearms & Hands */}
            <Path
              d="M27 110 C21 121 20 133 22 143 L31 144 C34 133 38 121 39 110 Z"
              fill={fillFor(['forearms'])}
            />
            <Path
              d="M133 110 C139 121 140 133 138 143 L129 144 C126 133 122 121 121 110 Z"
              fill={fillFor(['forearms'])}
            />
            <Path d="M22 143 L18 158 L26 160 L31 145 Z" fill={cyanShadow} />
            <Path d="M138 143 L142 158 L134 160 L129 145 Z" fill={cyanShadow} />

            {/* Glutes (White Shorts) */}
            <Path
              d="M53 124 L79 127 L79 158 C65 160 54 154 51 143 Z"
              fill={fillFor(['glutes', 'abductors'], shortsWhite)}
            />
            <Path
              d="M107 124 L81 127 L81 158 C95 160 106 154 109 143 Z"
              fill={fillFor(['glutes', 'abductors'], shortsWhite)}
            />
            <Path d="M53 124 L107 124 L108 131 L52 131 Z" fill={shortsShadow} />

            {/* Hamstrings */}
            <Path
              d="M51 152 C47 170 49 190 55 205 L73 205 C76 189 76 170 76 156 Z"
              fill={fillFor(['hamstrings', 'full_body'], shortsWhite)}
            />
            <Path
              d="M109 152 C113 170 111 190 105 205 L87 205 C84 189 84 170 84 156 Z"
              fill={fillFor(['hamstrings', 'full_body'], shortsWhite)}
            />

            {/* Calves */}
            <Path
              d="M55 208 C50 222 52 238 57 249 L68 249 C72 238 73 222 72 208 Z"
              fill={fillFor(['calves', 'cardio'])}
            />
            <Path
              d="M105 208 C110 222 108 238 103 249 L92 249 C88 238 87 222 88 208 Z"
              fill={fillFor(['calves', 'cardio'])}
            />

            {/* Feet */}
            <Path d="M57 249 L52 257 L69 257 L68 249 Z" fill={cyanShadow} />
            <Path d="M103 249 L108 257 L91 257 L92 249 Z" fill={cyanShadow} />
          </G>
        </Svg>
        <Text style={styles.viewLabel}>Back</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'center', gap: 16, paddingVertical: 4 },
  figureCol: { alignItems: 'center', gap: 4 },
  viewLabel: { color: '#9BA3B0', fontSize: 11, fontWeight: '700' },
});
