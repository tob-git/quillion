import React from 'react';
import { View, StyleSheet } from 'react-native';
import { theme } from '../theme';

interface LoadingSkeletonProps {
  variant: 'upload' | 'questions';
  testID?: string;
}

export function LoadingSkeleton({ variant, testID }: LoadingSkeletonProps) {
  if (variant === 'upload') {
    return (
      <View style={styles.container} testID={testID}>
        <View style={[styles.skeleton, styles.fileCardSkeleton]} />
        <View style={[styles.skeleton, styles.buttonSkeleton]} />
      </View>
    );
  }

  return (
    <View style={styles.container} testID={testID}>
      {/* MCQ skeletons */}
      {Array.from({ length: 3 }).map((_, index) => (
        <View key={`mcq-${index}`} style={styles.questionContainer}>
          <View style={[styles.skeleton, styles.questionSkeleton]} />
          <View style={styles.optionsContainer}>
            {Array.from({ length: 4 }).map((_, optionIndex) => (
              <View
                key={`option-${optionIndex}`}
                style={[styles.skeleton, styles.optionSkeleton]}
              />
            ))}
          </View>
        </View>
      ))}
      
      {/* Short answer skeletons */}
      {Array.from({ length: 2 }).map((_, index) => (
        <View key={`short-${index}`} style={styles.questionContainer}>
          <View style={[styles.skeleton, styles.questionSkeleton]} />
          <View style={[styles.skeleton, styles.textInputSkeleton]} />
          <View style={[styles.skeleton, styles.smallButtonSkeleton]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  skeleton: {
    backgroundColor: theme.colors.border,
    borderRadius: theme.radii.md,
    opacity: 0.6,
  },
  fileCardSkeleton: {
    height: 80,
  },
  buttonSkeleton: {
    height: 48,
  },
  questionContainer: {
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  questionSkeleton: {
    height: 20,
    width: '85%',
  },
  optionsContainer: {
    gap: theme.spacing.xs,
  },
  optionSkeleton: {
    height: 40,
    width: '100%',
  },
  textInputSkeleton: {
    height: 100,
    width: '100%',
  },
  smallButtonSkeleton: {
    height: 32,
    width: 80,
  },
});
