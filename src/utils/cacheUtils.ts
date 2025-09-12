import { JobCache } from '../utils/jobCache';

/**
 * Development utilities for managing job cache
 */
export const CacheUtils = {
  /**
   * Clear all cached jobs (useful for debugging)
   */
  async clearAll(): Promise<void> {
    await JobCache.clearAllJobs();
  },

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ count: number; totalSize: number; sizeInKB: number }> {
    const stats = await JobCache.getCacheStats();
    return {
      ...stats,
      sizeInKB: Math.round(stats.totalSize / 1024),
    };
  },

  /**
   * Log cache statistics to console
   */
  async logStats(): Promise<void> {
    const stats = await this.getStats();
    console.log('📊 Cache Stats:', {
      'Cached Jobs': stats.count,
      'Total Size': `${stats.sizeInKB} KB`,
      'Avg Size per Job': stats.count > 0 ? `${Math.round(stats.sizeInKB / stats.count)} KB` : '0 KB',
    });
  },
};

// For development - expose to global scope
if (__DEV__) {
  (global as any).CacheUtils = CacheUtils;
}
