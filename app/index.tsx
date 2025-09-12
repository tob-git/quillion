import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { theme } from '../src/theme';
import { useUploadJob } from '../src/hooks/useUploadJob';
import { Button } from '../src/components/Button';
import { FileCard } from '../src/components/FileCard';
import { ErrorBanner } from '../src/components/ErrorBanner';
import { LoadingSkeleton } from '../src/components/LoadingSkeleton';
// Import cache utils for development
import '../src/utils/cacheUtils';

export default function UploadScreen() {
  const {
    status,
    data,
    error,
    selectedFile,
    pickFile,
    startUpload,
    reset,
    isBackgroundReady,
  } = useUploadJob({
    onDone: (result) => {
      router.push(`/questions/${result.jobId}`);
    },
  });

  const isProcessing = status === 'uploading' || status === 'processing';
  const canGenerateQuestions = selectedFile && !isProcessing;

  const handlePickFile = async () => {
    await pickFile();
  };

  const handleGenerateQuestions = async () => {
    await startUpload();
  };

  const handleReplaceFile = async () => {
    await pickFile();
  };

  const handleRemoveFile = () => {
    reset();
  };

  const handleRetryError = () => {
    reset();
  };

  if (status === 'uploading' || status === 'processing') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.processingContainer}>
            <Text style={styles.processingText}>
              {status === 'uploading' ? 'Uploading your file...' : 'Preparing your quiz...'}
            </Text>
            <LoadingSkeleton variant="upload" />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Upload PDF or PPT</Text>
          <Text style={styles.subtitle}>
            We'll generate practice questions for you to study with.
          </Text>
        </View>

        {error && (
          <ErrorBanner
            message={error}
            onRetry={handleRetryError}
            testID="error-banner"
          />
        )}

        <View style={styles.main}>
          {selectedFile ? (
            <FileCard
              file={selectedFile}
              onReplace={handleReplaceFile}
              onRemove={handleRemoveFile}
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>📄</Text>
              <Text style={styles.placeholderText}>
                No file selected
              </Text>
              <Text style={styles.placeholderSubtext}>
                Choose a PDF or PowerPoint file to get started
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            {!selectedFile ? (
              <Button
                title="Pick File"
                onPress={handlePickFile}
                testID="pick-file"
                loading={status === 'picking'}
              />
            ) : (
              <Button
                title={isBackgroundReady ? "View Questions ⚡" : "Generate Questions"}
                onPress={handleGenerateQuestions}
                disabled={!canGenerateQuestions}
                loading={isProcessing}
                testID="generate-btn"
              />
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  content: {
    flexGrow: 1,
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl,
  },
  title: {
    fontSize: theme.textSizes.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.textSizes.md,
    color: theme.colors.muted,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  main: {
    flex: 1,
    gap: theme.spacing.xl,
  },
  placeholder: {
    backgroundColor: theme.colors.light,
    borderRadius: theme.radii.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    padding: theme.spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md,
  },
  placeholderText: {
    fontSize: theme.textSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  placeholderSubtext: {
    fontSize: theme.textSizes.md,
    color: theme.colors.muted,
    textAlign: 'center',
  },
  actions: {
    marginTop: 'auto',
    paddingTop: theme.spacing.lg,
  },
  statusContainer: {
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  statusText: {
    fontSize: theme.textSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  statusSubtext: {
    fontSize: theme.textSizes.md,
    color: theme.colors.muted,
    textAlign: 'center',
  },
  processingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  processingText: {
    fontSize: theme.textSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
  },
});
