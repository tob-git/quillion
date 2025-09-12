import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobResult } from '../types';

const JOB_CACHE_PREFIX = 'job_cache_';
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface CachedJob {
  data: JobResult;
  timestamp: number;
}

export class JobCache {
  private static getKey(jobId: string): string {
    return `${JOB_CACHE_PREFIX}${jobId}`;
  }

  static async saveJob(jobId: string, jobData: JobResult): Promise<void> {
    try {
      const cachedJob: CachedJob = {
        data: jobData,
        timestamp: Date.now(),
      };
      
      await AsyncStorage.setItem(
        this.getKey(jobId),
        JSON.stringify(cachedJob)
      );
      
      console.log('💾 Cached job data for:', jobId);
    } catch (error) {
      console.warn('Failed to cache job:', error);
    }
  }

  static async getJob(jobId: string): Promise<JobResult | null> {
    try {
      const cachedData = await AsyncStorage.getItem(this.getKey(jobId));
      
      if (!cachedData) {
        console.log('🔍 No cached data found for job:', jobId);
        return null;
      }

      const cachedJob: CachedJob = JSON.parse(cachedData);
      
      // Check if cache has expired
      const isExpired = Date.now() - cachedJob.timestamp > CACHE_EXPIRY_MS;
      if (isExpired) {
        console.log('⏰ Cached data expired for job:', jobId);
        await this.removeJob(jobId);
        return null;
      }

      console.log('✅ Retrieved cached data for job:', jobId);
      return cachedJob.data;
    } catch (error) {
      console.warn('Failed to retrieve cached job:', error);
      return null;
    }
  }

  static async removeJob(jobId: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.getKey(jobId));
      console.log('🗑️ Removed cached data for job:', jobId);
    } catch (error) {
      console.warn('Failed to remove cached job:', error);
    }
  }

  static async clearAllJobs(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const jobKeys = keys.filter(key => key.startsWith(JOB_CACHE_PREFIX));
      
      if (jobKeys.length > 0) {
        await AsyncStorage.multiRemove(jobKeys);
        console.log('🧹 Cleared all cached jobs:', jobKeys.length);
      }
    } catch (error) {
      console.warn('Failed to clear cached jobs:', error);
    }
  }

  static async getCacheStats(): Promise<{ count: number; totalSize: number }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const jobKeys = keys.filter(key => key.startsWith(JOB_CACHE_PREFIX));
      
      let totalSize = 0;
      for (const key of jobKeys) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          totalSize += data.length;
        }
      }

      return {
        count: jobKeys.length,
        totalSize,
      };
    } catch (error) {
      console.warn('Failed to get cache stats:', error);
      return { count: 0, totalSize: 0 };
    }
  }
}
