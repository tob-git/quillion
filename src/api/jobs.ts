import { apiRequest } from './client';
import { JobResult, JobStatus, SelectedFile } from '../types';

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
  return apiRequest(`/jobs/${jobId}`, {
    method: 'GET',
  });
}
