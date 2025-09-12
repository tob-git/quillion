import { useState, useEffect, useRef, useCallback } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { postUpload, getJob } from '../api/jobs';
import { JobResult, UploadStatus, SelectedFile } from '../types';
import { POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from '../constants';
import { JobCache } from '../utils/jobCache';

interface UseUploadJobOptions {
  onDone?: (result: JobResult) => void;
  onError?: (message: string) => void;
}

interface UseUploadJobReturn {
  status: UploadStatus;
  data: JobResult | null;
  error: string | null;
  selectedFile: SelectedFile | null;
  pickFile: () => Promise<void>;
  startUpload: () => Promise<void>;
  reset: () => void;
  isBackgroundReady: boolean; // New: indicates if background upload is complete
}

export function useUploadJob(options: UseUploadJobOptions = {}): UseUploadJobReturn {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [data, setData] = useState<JobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [isBackgroundReady, setIsBackgroundReady] = useState(false);
  
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollAttemptsRef = useRef(0);
  const currentJobIdRef = useRef<string | null>(null);
  const backgroundDataRef = useRef<JobResult | null>(null);

  const clearPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    pollAttemptsRef.current = 0;
  }, []);

  const pollJobStatus = useCallback(async (jobId: string) => {
    try {
      console.log('🔍 Polling job status for jobId:', jobId);
      const result = await getJob(jobId);
      
      // Check if this is still the current job
      if (currentJobIdRef.current !== jobId) {
        console.log('⚠️ Job ID mismatch - expected:', currentJobIdRef.current, 'got:', jobId);
        return;
      }

      setData(result);
      console.log('📊 Job status update:', { jobId, status: result.status });

      if (result.status === 'done') {
        console.log('🎉 Foreground job completed:', jobId);
        setStatus('ready');
        clearPolling();
        // Cache the completed job
        await JobCache.saveJob(jobId, result);
        options.onDone?.(result);
      } else if (result.status === 'error') {
        console.log('❌ Foreground job failed:', jobId);
        setStatus('error');
        setError(result.error || 'Job failed');
        clearPolling();
        options.onError?.(result.error || 'Job failed');
      } else if (result.status === 'processing') {
        console.log('🔄 Foreground job still processing:', jobId);
        pollAttemptsRef.current++;
        
        if (pollAttemptsRef.current >= MAX_POLL_ATTEMPTS) {
          console.log('⏰ Foreground polling timeout:', jobId);
          setStatus('error');
          setError('Request timed out. Please try again.');
          clearPolling();
          options.onError?.('Request timed out. Please try again.');
        }
      }
    } catch (err) {
      // Only handle error if this is still the current job
      if (currentJobIdRef.current === jobId) {
        console.log('💥 Foreground polling error:', jobId, err);
        setStatus('error');
        const message = err instanceof Error ? err.message : 'Failed to check job status';
        setError(message);
        clearPolling();
        options.onError?.(message);
      }
    }
  }, [clearPolling, options]);

  const startBackgroundPolling = useCallback((jobId: string) => {
    currentJobIdRef.current = jobId;
    pollAttemptsRef.current = 0;
    
    // Background polling that doesn't update UI status
    const pollBackground = async () => {
      try {
        console.log('🔍 Background polling job status for jobId:', jobId);
        const result = await getJob(jobId);
        
        if (currentJobIdRef.current !== jobId) {
          return;
        }

        backgroundDataRef.current = {
          ...backgroundDataRef.current!,
          ...result,
        };
        
        console.log('📊 Background job status update:', { jobId, status: result.status });

        if (result.status === 'done') {
          setIsBackgroundReady(true);
          clearPolling();
          console.log('🎉 Background upload completed for jobId:', jobId);
          // Cache the completed job
          await JobCache.saveJob(jobId, result);
        } else if (result.status === 'error') {
          clearPolling();
          console.log('❌ Background upload failed for jobId:', jobId);
        } else if (result.status === 'processing') {
          pollAttemptsRef.current++;
          
          if (pollAttemptsRef.current >= MAX_POLL_ATTEMPTS) {
            clearPolling();
            console.log('⏰ Background polling timed out for jobId:', jobId);
          }
        }
      } catch (err) {
        if (currentJobIdRef.current === jobId) {
          clearPolling();
          console.log('💥 Background polling error for jobId:', jobId, err);
        }
      }
    };
    
    // Initial poll
    pollBackground();
    
    // Start interval polling
    pollIntervalRef.current = setInterval(pollBackground, POLL_INTERVAL_MS);
  }, [clearPolling]);

  const startPolling = useCallback((jobId: string) => {
    currentJobIdRef.current = jobId;
    pollAttemptsRef.current = 0;
    
    // Initial poll
    pollJobStatus(jobId);
    
    // Start interval polling
    pollIntervalRef.current = setInterval(() => {
      pollJobStatus(jobId);
    }, POLL_INTERVAL_MS);
  }, [pollJobStatus]);

  const startUploadWithFile = useCallback(async (file: SelectedFile, isBackground = false) => {
    try {
      if (!isBackground) {
        setStatus('uploading');
        setError(null);
      }
      
      console.log('📤 Starting upload for file:', file.name, isBackground ? '(background)' : '(foreground)');
      const response = await postUpload(file);
      console.log('✅ Upload response received:', response);
      
      const jobData = {
        jobId: response.jobId,
        status: response.status,
      };
      
      if (isBackground) {
        backgroundDataRef.current = jobData;
        console.log('🔄 Starting background polling for jobId:', response.jobId);
        
        // Check if job is already completed in cache before starting polling
        const cachedJob = await JobCache.getJob(response.jobId);
        if (cachedJob && (cachedJob.status === 'done' || cachedJob.status === 'error')) {
          console.log('🎯 Job already completed in cache, skipping background polling:', response.jobId);
          backgroundDataRef.current = cachedJob;
          setIsBackgroundReady(true);
        } else {
          startBackgroundPolling(response.jobId);
        }
      } else {
        setData(jobData);
        console.log('🔄 Starting foreground polling for jobId:', response.jobId);
        setStatus('processing');
        startPolling(response.jobId);
      }
    } catch (err) {
      console.log('❌ Upload failed:', err);
      if (!isBackground) {
        setStatus('error');
        const message = err instanceof Error ? err.message : 'Upload failed';
        setError(message);
        options.onError?.(message);
      }
    }
  }, [startBackgroundPolling, startPolling, options]);

  const pickFile = useCallback(async () => {
    try {
      setStatus('picking');
      setError(null);

      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setStatus('idle');
        return;
      }

      const file = result.assets[0];
      const selectedFileData = {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
        size: file.size,
      };
      
      setSelectedFile(selectedFileData);
      
      // Auto-start background upload immediately after file selection
      console.log('📤 Auto-starting background upload for file:', selectedFileData.name);
      await startUploadWithFile(selectedFileData, true);
      
    } catch (err) {
      setStatus('error');
      const message = err instanceof Error ? err.message : 'Failed to pick file';
      setError(message);
      options.onError?.(message);
    }
  }, [startUploadWithFile, options]);

  const startUpload = useCallback(async () => {
    if (!selectedFile) {
      setError('No file selected');
      return;
    }

    // If background upload is ready, use that data
    if (isBackgroundReady && backgroundDataRef.current) {
      console.log('🚀 Using pre-loaded background data:', backgroundDataRef.current);
      setData(backgroundDataRef.current);
      setStatus('ready');
      options.onDone?.(backgroundDataRef.current);
      return;
    }

    // Otherwise, start a new upload
    await startUploadWithFile(selectedFile, false);
  }, [selectedFile, startUploadWithFile, isBackgroundReady, options]);

  const reset = useCallback(() => {
    clearPolling();
    currentJobIdRef.current = null;
    backgroundDataRef.current = null;
    setStatus('idle');
    setData(null);
    setError(null);
    setSelectedFile(null);
    setIsBackgroundReady(false);
    // Note: We don't clear the cache here to preserve completed jobs
  }, [clearPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPolling();
    };
  }, [clearPolling]);

  return {
    status,
    data,
    error,
    selectedFile,
    pickFile,
    startUpload,
    reset,
    isBackgroundReady,
  };
}
