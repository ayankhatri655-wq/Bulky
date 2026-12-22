import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, G, Line, Path } from 'react-native-svg';
import { MuscleGroup } from '../types/hevy';

interface Props {
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
}

export function MuscleIllustration({ primaryMuscle, secondaryMuscles }: Props) {
  const cyanBase = '#18D6E8';
  const cyanShadow = '#10A9BA';
  const shortsWhite = '#F8FAFC';
  const shortsShadow = '#E2E8F0';
  const navy = '#0A1128';
  const primaryRed = '#FF4D4D';
  const secondaryOrange = '#FF9933';

  const fillFor = (muscles: MuscleGroup[], fallback = cyanBase) => {
    if (muscles.includes(primaryMuscle)) return primaryRed;
    if (muscles.some((m) => secondaryMuscles.includes(m))) return secondaryOrange;
    return fallback;
  };

  const isActive = (muscles: MuscleGroup[]) =>
    muscles.includes(primaryMuscle) || muscles.some((m) => secondaryMuscles.includes(m));

  return (
    <View style={styles.container}>
      <View style={styles.wrap}>
        {/* FRONT VIEW — Bulky Cyan Mannequin */}
        <View style={styles.figureCol}>
          <Svg width={142} height={228} viewBox="0 0 160 265">
            <Ellipse cx="80" cy="256" rx="42" ry="6" fill="rgba(0,0,0,0.45)" />

            <G stroke={navy} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round">
              {/* Faceless Head & Neck */}
              <Path
                d="M80 10 C69 10 64 18 65 29 C66 38 72 44 80 44 C88 44 94 38 95 29 C96 18 91 10 80 10 Z"
                fill={cyanBase}
              />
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
              {isActive(['chest']) && (
                <G stroke={navy} strokeWidth={1} opacity={0.45}>
                  <Line x1="54" y1="70" x2="75" y2="68" />
                  <Line x1="106" y1="70" x2="85" y2="68" />
                </G>
              )}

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

              {/* Abdominals (no bellybutton) */}
              <Path
                d="M61 84 L79 82 L79 126 L64 124 C61 111 60 97 61 84 Z"
                fill={fillFor(['abdominals'])}
              />
              <Path
                d="M99 84 L81 82 L81 126 L96 124 C99 111 100 97 99 84 Z"
                fill={fillFor(['abdominals'])}
              />
              <Path
                d="M52 82 L61 84 C60 100 61 113 64 124 L54 122 C51 109 50 96 52 82 Z"
                fill={fillFor(['abdominals'], cyanShadow)}
              />
              <Path
                d="M108 82 L99 84 C100 100 99 113 96 124 L106 122 C109 109 110 96 108 82 Z"
                fill={fillFor(['abdominals'], cyanShadow)}
              />
              <G stroke={navy} strokeWidth={1} opacity={0.45}>
                <Line x1="63" y1="97" x2="77" y2="97" />
                <Line x1="83" y1="97" x2="97" y2="97" />
                <Line x1="64" y1="110" x2="77" y2="110" />
                <Line x1="83" y1="110" x2="96" y2="110" />
              </G>

              {/* White Knee-Length Compression Shorts with Dark Navy Side Lines */}
              <Path
                d="M53 124 L107 124 L112 206 L86 206 L80 156 L74 206 L48 206 Z"
                fill={shortsWhite}
              />
              <Path d="M53 124 L107 124 L108 131 L52 131 Z" fill={shortsShadow} />
              {/* Dark Navy Side Stripes */}
              <Line x1="53" y1="131" x2="49" y2="205" stroke={navy} strokeWidth={2.4} />
              <Line x1="107" y1="131" x2="111" y2="205" stroke={navy} strokeWidth={2.4} />

              {/* Quadriceps Overlay (highlighted on shorts when active) */}
              {isActive(['quadriceps', 'full_body', 'cardio']) && (
                <>
                  <Path
                    d="M52 152 C49 169 51 187 56 199 L72 199 C75 184 75 168 73 154 Z"
                    fill={fillFor(['quadriceps', 'full_body', 'cardio'])}
                  />
                  <Path
                    d="M108 152 C111 169 109 187 104 199 L88 199 C85 184 85 168 87 154 Z"
                    fill={fillFor(['quadriceps', 'full_body', 'cardio'])}
                  />
                </>
              )}

              {/* Adductors */}
              {isActive(['adductors', 'abductors']) && (
                <Path
                  d="M74 156 L79 170 L73 194 Z M86 156 L81 170 L87 194 Z"
                  fill={fillFor(['adductors', 'abductors'])}
                />
              )}

              {/* Bare Cyan Calves & Feet */}
              <Path
                d="M52 206 C49 220 51 236 56 249 L68 249 C71 236 72 220 71 206 Z"
                fill={fillFor(['calves', 'cardio'])}
              />
              <Path
                d="M108 206 C111 220 109 236 104 249 L92 249 C89 236 88 220 89 206 Z"
                fill={fillFor(['calves', 'cardio'])}
              />
              <Path d="M56 249 L49 257 L69 257 L68 249 Z" fill={cyanShadow} />
              <Path d="M104 249 L111 257 L91 257 L92 249 Z" fill={cyanShadow} />
            </G>
          </Svg>
          <Text style={styles.viewLabel}>Front</Text>
        </View>

        {/* BACK VIEW — Bulky Cyan Mannequin */}
        <View style={styles.figureCol}>
          <Svg width={142} height={228} viewBox="0 0 160 265">
            <Ellipse cx="80" cy="256" rx="42" ry="6" fill="rgba(0,0,0,0.45)" />

            <G stroke={strokeColor(navy)} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round">
              {/* Faceless Head & Neck */}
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

              {/* White Knee-Length Compression Shorts with Dark Navy Side Lines */}
              <Path
                d="M53 124 L107 124 L112 206 L86 206 L80 156 L74 206 L48 206 Z"
                fill={shortsWhite}
              />
              <Path d="M53 124 L107 124 L108 131 L52 131 Z" fill={shortsShadow} />
              <Line x1="53" y1="131" x2="49" y2="205" stroke={navy} strokeWidth={2.4} />
              <Line x1="107" y1="131" x2="111" y2="205" stroke={navy} strokeWidth={2.4} />

              {/* Glutes Overlay */}
              {isActive(['glutes', 'abductors']) && (
                <>
                  <Path
                    d="M54 130 L79 132 L79 156 C66 158 55 152 52 142 Z"
                    fill={fillFor(['glutes', 'abductors'])}
                  />
                  <Path
                    d="M106 130 L81 132 L81 156 C94 158 105 152 108 142 Z"
                    fill={fillFor(['glutes', 'abductors'])}
                  />
                </>
              )}

              {/* Hamstrings Overlay */}
              {isActive(['hamstrings', 'full_body']) && (
                <>
                  <Path
                    d="M52 158 C49 174 51 190 56 201 L72 201 C75 186 75 170 74 158 Z"
                    fill={fillFor(['hamstrings', 'full_body'])}
                  />
                  <Path
                    d="M108 158 C111 174 109 190 104 201 L88 201 C85 186 85 170 86 158 Z"
                    fill={fillFor(['hamstrings', 'full_body'])}
                  />
                </>
              )}

              {/* Bare Cyan Calves & Feet */}
              <Path
                d="M52 206 C49 220 51 236 56 249 L68 249 C71 236 72 220 71 206 Z"
                fill={fillFor(['calves', 'cardio'])}
              />
              <Path
                d="M108 206 C111 220 109 236 104 249 L92 249 C89 236 88 220 89 206 Z"
                fill={fillFor(['calves', 'cardio'])}
              />
              <Path d="M56 249 L52 257 L69 257 L68 249 Z" fill={cyanShadow} />
              <Path d="M104 249 L108 257 L91 257 L92 249 Z" fill={cyanShadow} />
            </G>
          </Svg>
          <Text style={styles.viewLabel}>Back</Text>
        </View>
      </View>
    </View>
  );
}

function strokeColor(c: string) {
  return c;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#0A1128',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  wrap: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  figureCol: { alignItems: 'center', gap: 4 },
  viewLabel: { color: '#9BA3B0', fontSize: 11, fontWeight: '700' },
});
