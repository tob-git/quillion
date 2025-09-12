import { apiRequest } from './client';
import { JobResult, JobStatus, SelectedFile } from '../types';
import { JobCache } from '../utils/jobCache';

export async function postUpload(file: SelectedFile): Promise<{ jobId: string; status: JobStatus }> {
  const formData = new FormData();
  
  // Create a blob-like object for React Native
  const fileBlob = {
    uri: file.uri,
    type: file.type,
    name: file.name,
  } as any;
  
  formData.append('file', fileBlob);

  return apiRequest('/uploads', {
    method: 'POST',
    body: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export async function getJob(jobId: string): Promise<JobResult> {
  // First check cache
  console.log('🔍 Checking cache for job:', jobId);
  const cachedJob = await JobCache.getJob(jobId);
  
  if (cachedJob) {
    console.log('⚡ Using cached job data for:', jobId, 'status:', cachedJob.status);
    return cachedJob;
  }

  // If not in cache, fetch from API
  console.log('🌐 Fetching job from API (cache miss):', jobId);
  const jobResult = await apiRequest<JobResult>(`/jobs/${jobId}`, {
    method: 'GET',
  });

  // Cache the result if it's completed (done or error status)
  if (jobResult.status === 'done' || jobResult.status === 'error') {
    console.log('💾 Caching completed job:', jobId, 'status:', jobResult.status);
    await JobCache.saveJob(jobId, jobResult);
  } else {
    console.log('🔄 Not caching processing job:', jobId, 'status:', jobResult.status);
  }

  return jobResult;
}
