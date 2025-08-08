import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  testID?: string;
}

export function EmptyState({ title, subtitle, testID }: EmptyStateProps) {
  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.icon}>
        <Text style={styles.iconText}>📄</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xxl,
  },
  icon: {
    marginBottom: theme.spacing.md,
  },
  iconText: {
    fontSize: 48,
  },
  title: {
    fontSize: theme.textSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.textSizes.md,
    color: theme.colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
