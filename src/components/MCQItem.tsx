import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { Mcq } from '../types';

interface MCQItemProps {
  item: Mcq;
  testID?: string;
}

export function MCQItem({ item, testID }: MCQItemProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const hasSelected = selectedIndex !== null;

  const handleOptionPress = (index: number) => {
    setSelectedIndex(index);
  };

  const getOptionStyle = (index: number) => {
    if (!hasSelected) {
      return styles.option;
    }

    if (index === item.answerIndex) {
      return [styles.option, styles.correctOption];
    }

    if (index === selectedIndex && index !== item.answerIndex) {
      return [styles.option, styles.incorrectOption];
    }

    return [styles.option, styles.disabledOption];
  };

  const getOptionTextStyle = (index: number) => {
    if (!hasSelected) {
      return styles.optionText;
    }

    if (index === item.answerIndex) {
      return [styles.optionText, styles.correctText];
    }

    if (index === selectedIndex && index !== item.answerIndex) {
      return [styles.optionText, styles.incorrectText];
    }

    return [styles.optionText, styles.disabledText];
  };

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.question}>{item.question}</Text>
      
      <View style={styles.options}>
        {item.options.map((option, index) => (
          <Pressable
            key={index}
            onPress={() => handleOptionPress(index)}
            style={getOptionStyle(index)}
            disabled={hasSelected}
            accessibilityRole="button"
            accessibilityLabel={`Option ${index + 1}: ${option}`}
            accessibilityState={{
              selected: selectedIndex === index,
              disabled: hasSelected,
            }}
          >
            <View style={styles.optionHeader}>
              <View style={styles.optionBullet}>
                <Text style={styles.optionLetter}>
                  {String.fromCharCode(65 + index)}
                </Text>
              </View>
              <Text style={getOptionTextStyle(index)}>{option}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {hasSelected && item.explanation && (
        <View style={styles.explanation}>
          <Text style={styles.explanationTitle}>Explanation:</Text>
          <Text style={styles.explanationText}>{item.explanation}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  question: {
    fontSize: theme.textSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    lineHeight: 22,
  },
  options: {
    gap: theme.spacing.sm,
  },
  option: {
    borderRadius: theme.radii.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.light,
    overflow: 'hidden',
  },
  correctOption: {
    borderColor: theme.colors.success,
    backgroundColor: '#f0f9f4',
  },
  incorrectOption: {
    borderColor: theme.colors.danger,
    backgroundColor: '#fef2f2',
  },
  disabledOption: {
    opacity: 0.6,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  optionBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetter: {
    fontSize: theme.textSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  optionText: {
    fontSize: theme.textSizes.md,
    color: theme.colors.text,
    flex: 1,
    lineHeight: 20,
  },
  correctText: {
    color: theme.colors.success,
    fontWeight: '500',
  },
  incorrectText: {
    color: theme.colors.danger,
    fontWeight: '500',
  },
  disabledText: {
    opacity: 0.7,
  },
  explanation: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.light,
    borderRadius: theme.radii.md,
  },
  explanationTitle: {
    fontSize: theme.textSizes.sm,
    fontWeight: '600',
    color: theme.colors.accent,
    marginBottom: theme.spacing.xs,
  },
  explanationText: {
    fontSize: theme.textSizes.sm,
    color: theme.colors.text,
    lineHeight: 18,
  },
});
