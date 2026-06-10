import { useState, useEffect, useCallback } from 'react';
import type { AnalyticsDataPoint, AnalyticsResponse } from '@/types/dashboard';
import { getAuthToken } from '@/utils/auth';

export function useAnalytics() {
  const [data, setData] = useState<AnalyticsDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const token = getAuthToken();
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const res = await fetch(`${baseUrl}/api/v1/analytics/chart/7-days`, { headers });
      if (!res.ok) {
        throw new Error(`Failed to fetch analytics: ${res.status}`);
      }
      
      const json: AnalyticsResponse = await res.json();
      if (json.status === 'success') {
        setData(json.data);
      }
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { data, isLoading, error, refetch: fetchAnalytics };
}
