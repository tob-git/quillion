import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { Button } from './Button';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  testID?: string;
}

export function ErrorBanner({ message, onRetry, testID }: ErrorBannerProps) {
  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.content}>
        <Text style={styles.icon}>⚠️</Text>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
      
      {onRetry && (
        <Button
          title="Try Again"
          onPress={onRetry}
          variant="secondary"
          style={styles.retryButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fef2f2',
    borderColor: theme.colors.danger,
    borderWidth: 1,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    marginVertical: theme.spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  icon: {
    fontSize: 20,
    marginRight: theme.spacing.sm,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: theme.textSizes.md,
    fontWeight: '600',
    color: theme.colors.danger,
    marginBottom: theme.spacing.xs,
  },
  message: {
    fontSize: theme.textSizes.sm,
    color: theme.colors.text,
    lineHeight: 18,
  },
  retryButton: {
    alignSelf: 'flex-start',
  },
});
