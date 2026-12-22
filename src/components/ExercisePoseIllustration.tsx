import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { Exercise } from '../types/hevy';
import { MuscleIllustration } from './MuscleIllustration';

const EXERCISE_IMAGES: Record<string, ImageSourcePropType> = {
  'squat-barbell': require('../../assets/exercises/squat-barbell.jpg'),
  'bench-press-barbell': require('../../assets/exercises/bench-press-barbell.jpg'),
  'deadlift-barbell': require('../../assets/exercises/deadlift-barbell.jpg'),
  'overhead-press-barbell': require('../../assets/exercises/overhead-press-barbell.jpg'),
  'pull-up': require('../../assets/exercises/pull-up.jpg'),
};

interface Props {
  exercise: Exercise;
}

export function ExercisePoseIllustration({ exercise }: Props) {
  const img = EXERCISE_IMAGES[exercise.id];

  if (img) {
    return (
      <View style={styles.container}>
        <Image source={img} style={styles.poseImage} resizeMode="contain" />
      </View>
    );
  }

  return (
    <MuscleIllustration
      primaryMuscle={exercise.primaryMuscle}
      secondaryMuscles={exercise.secondaryMuscles}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 220,
    backgroundColor: '#0A1128',
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  poseImage: {
    width: '100%',
    height: '100%',
  },
});
