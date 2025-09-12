import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  FlatList,
  ListRenderItem,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { theme } from '../../src/theme';
import { getJob } from '../../src/api/jobs';
import { JobResult, Mcq, ShortQ } from '../../src/types';
import { Button } from '../../src/components/Button';
import { Section } from '../../src/components/Section';
import { MCQItem } from '../../src/components/MCQItem';
import { ShortAnswerItem } from '../../src/components/ShortAnswerItem';
import { EmptyState } from '../../src/components/EmptyState';
import { ErrorBanner } from '../../src/components/ErrorBanner';
import { LoadingSkeleton } from '../../src/components/LoadingSkeleton';
import { POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from '../../src/constants';
import { pluralize } from '../../src/utils/format';

export default function QuestionsScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const [jobResult, setJobResult] = useState<JobResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  const fetchJob = useCallback(async () => {
    if (!jobId) return;

    try {
      console.log('🔍 Questions screen fetching job with ID:', jobId);
      const result = await getJob(jobId);
      setJobResult(result);
      setError(null);

      if (result.status === 'done') {
        console.log('✅ Job completed, stopping polling for:', jobId);
        setLoading(false);
      } else if (result.status === 'error') {
        console.log('❌ Job failed, stopping polling for:', jobId);
        setLoading(false);
        setError(result.error || 'Job failed');
      } else if (result.status === 'processing') {
        console.log('🔄 Job still processing, will continue polling:', jobId);
        // Continue polling
        setPollCount(prev => prev + 1);
        
        if (pollCount >= MAX_POLL_ATTEMPTS) {
          console.log('⏰ Polling timeout reached for:', jobId);
          setLoading(false);
          setError('Request timed out. Please try again.');
        }
      }
    } catch (err) {
      console.log('💥 Error fetching job:', jobId, err);
      setLoading(false);
      const message = err instanceof Error ? err.message : 'Failed to load questions';
      setError(message);
    }
  }, [jobId, pollCount]);

  useEffect(() => {
    if (!jobId) return;

    // Initial fetch
    fetchJob();

    // Only set up polling if job is still processing after initial fetch
    if (loading && jobResult?.status === 'processing') {
      console.log('🔄 Setting up polling interval for processing job:', jobId);
      const interval = setInterval(fetchJob, POLL_INTERVAL_MS);
      return () => {
        console.log('🛑 Clearing polling interval for:', jobId);
        clearInterval(interval);
      };
    } else if (jobResult?.status === 'done' || jobResult?.status === 'error') {
      console.log('🚫 Skipping polling setup - job already completed:', jobId, 'status:', jobResult.status);
    }
  }, [jobId, fetchJob, loading, jobResult?.status]);

  const handleNewUpload = () => {
    router.push('/');
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setPollCount(0);
    fetchJob();
  };

  const renderMCQItem: ListRenderItem<Mcq> = ({ item, index }) => (
    <MCQItem item={item} testID={`mcq-item-${index}`} />
  );

  const renderShortItem: ListRenderItem<ShortQ> = ({ item, index }) => (
    <ShortAnswerItem item={item} testID={`short-item-${index}`} />
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.processingContainer} testID="processing-state">
            <Text style={styles.processingText}>Preparing your quiz...</Text>
            <LoadingSkeleton variant="questions" />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <ErrorBanner
            message={error}
            onRetry={handleRetry}
            testID="error-banner"
          />
          <View style={styles.footer}>
            <Button
              title="New Upload"
              onPress={handleNewUpload}
              variant="secondary"
              testID="new-upload-btn"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const questions = jobResult?.questions;
  const mcqList = questions?.mcq || [];
  const shortList = questions?.short || [];
  const hasQuestions = mcqList.length > 0 || shortList.length > 0;

  if (!hasQuestions) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <EmptyState
            title="No questions generated"
            subtitle="We couldn't generate questions from your document. Try uploading a different file."
            testID="empty-state"
          />
          <View style={styles.footer}>
            <Button
              title="New Upload"
              onPress={handleNewUpload}
              testID="new-upload-btn"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {jobResult?.meta?.sourceFile && (
          <View style={styles.header}>
            <Text style={styles.sourceFile}>
              Generated from: {jobResult.meta.sourceFile}
            </Text>
            {jobResult.meta.pages && (
              <Text style={styles.pageCount}>
                {jobResult.meta.pages} {pluralize(jobResult.meta.pages, 'page')}
              </Text>
            )}
          </View>
        )}

        {mcqList.length > 0 && (
          <Section title={`Multiple Choice (${mcqList.length})`}>
            <FlatList
              data={mcqList}
              renderItem={renderMCQItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              testID="mcq-list"
            />
          </Section>
        )}

        {shortList.length > 0 && (
          <Section title={`Short Answer (${shortList.length})`}>
            <FlatList
              data={shortList}
              renderItem={renderShortItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              testID="short-list"
            />
          </Section>
        )}

        <View style={styles.footer}>
          <Button
            title="New Upload"
            onPress={handleNewUpload}
            variant="secondary"
            testID="new-upload-btn"
          />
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
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.light,
    borderRadius: theme.radii.lg,
  },
  sourceFile: {
    fontSize: theme.textSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  pageCount: {
    fontSize: theme.textSizes.sm,
    color: theme.colors.muted,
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
  footer: {
    marginTop: theme.spacing.xl,
    alignItems: 'center',
  },
});
