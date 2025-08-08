import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { SelectedFile } from '../types';
import { getFileNameFromUri, formatFileSize } from '../utils/format';

interface FileCardProps {
  file: SelectedFile;
  onReplace: () => void;
  onRemove: () => void;
  testID?: string;
}

export function FileCard({ file, onReplace, onRemove, testID }: FileCardProps) {
  const fileName = getFileNameFromUri(file.name || file.uri);
  const fileSize = formatFileSize(file.size);

  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.fileInfo}>
        <Text style={styles.fileName} numberOfLines={2}>
          {fileName}
        </Text>
        {fileSize && (
          <Text style={styles.fileSize}>{fileSize}</Text>
        )}
      </View>
      
      <View style={styles.actions}>
        <Pressable
          onPress={onReplace}
          style={styles.actionButton}
          accessibilityRole="button"
          accessibilityLabel="Replace file"
        >
          <Text style={styles.actionText}>Replace</Text>
        </Pressable>
        
        <Pressable
          onPress={onRemove}
          style={[styles.actionButton, styles.removeButton]}
          accessibilityRole="button"
          accessibilityLabel="Remove file"
        >
          <Text style={[styles.actionText, styles.removeText]}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.light,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  fileInfo: {
    marginBottom: theme.spacing.sm,
  },
  fileName: {
    fontSize: theme.textSizes.md,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  fileSize: {
    fontSize: theme.textSizes.sm,
    color: theme.colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.bg,
  },
  removeButton: {
    borderColor: theme.colors.danger,
  },
  actionText: {
    fontSize: theme.textSizes.sm,
    fontWeight: '500',
    color: theme.colors.text,
  },
  removeText: {
    color: theme.colors.danger,
  },
});
