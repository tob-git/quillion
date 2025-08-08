import { useState, useEffect, useRef, useCallback } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { postUpload, getJob } from '../api/jobs';
import { JobResult, UploadStatus, SelectedFile } from '../types';
import { POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from '../constants';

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
}

export function useUploadJob(options: UseUploadJobOptions = {}): UseUploadJobReturn {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [data, setData] = useState<JobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollAttemptsRef = useRef(0);
  const currentJobIdRef = useRef<string | null>(null);

  const clearPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    pollAttemptsRef.current = 0;
  }, []);

  const pollJobStatus = useCallback(async (jobId: string) => {
    try {
      const result = await getJob(jobId);
      
      // Check if this is still the current job
      if (currentJobIdRef.current !== jobId) {
        return;
      }

      setData(result);

      if (result.status === 'done') {
        setStatus('ready');
        clearPolling();
        options.onDone?.(result);
      } else if (result.status === 'error') {
        setStatus('error');
        setError(result.error || 'Job failed');
        clearPolling();
        options.onError?.(result.error || 'Job failed');
      } else if (result.status === 'processing') {
        pollAttemptsRef.current++;
        
        if (pollAttemptsRef.current >= MAX_POLL_ATTEMPTS) {
          setStatus('error');
          setError('Request timed out. Please try again.');
          clearPolling();
          options.onError?.('Request timed out. Please try again.');
        }
      }
    } catch (err) {
      // Only handle error if this is still the current job
      if (currentJobIdRef.current === jobId) {
        setStatus('error');
        const message = err instanceof Error ? err.message : 'Failed to check job status';
        setError(message);
        clearPolling();
        options.onError?.(message);
      }
    }
  }, [clearPolling, options]);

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
      setSelectedFile({
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
        size: file.size,
      });
      setStatus('idle');
    } catch (err) {
      setStatus('error');
      const message = err instanceof Error ? err.message : 'Failed to pick file';
      setError(message);
      options.onError?.(message);
    }
  }, [options]);

  const startUpload = useCallback(async () => {
    if (!selectedFile) {
      setError('No file selected');
      return;
    }

    try {
      setStatus('uploading');
      setError(null);
      
      const response = await postUpload(selectedFile);
      
      setData({
        jobId: response.jobId,
        status: response.status,
      });
      
      setStatus('processing');
      startPolling(response.jobId);
    } catch (err) {
      setStatus('error');
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      options.onError?.(message);
    }
  }, [selectedFile, startPolling, options]);

  const reset = useCallback(() => {
    clearPolling();
    currentJobIdRef.current = null;
    setStatus('idle');
    setData(null);
    setError(null);
    setSelectedFile(null);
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
  };
}
