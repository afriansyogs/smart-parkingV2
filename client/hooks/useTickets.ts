import { useState, useEffect, useCallback } from 'react';
import { getAuthToken, removeAuthToken } from '@/utils/auth';

export interface Ticket {
  id: string;
  user_id: string | null;
  slot_parking: string;
  entry_time: string;
  exit_time: string | null;
  duration_parking: number | null;
  price: number | null;
  status: 'PENDING' | 'PAID';
}

export interface PaginatedTicketResponse {
  items: Ticket[];
  total: number;
  skip: number;
  limit: number;
  page: number;
  pages: number;
}

export function useTickets(skip: number, limit: number, search: string, statusFilter: string, startDate: string, endDate: string) {
  const [data, setData] = useState<PaginatedTicketResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      if (!token) throw new Error('No authentication token');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: limit.toString(),
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status_filter', statusFilter);
      if (startDate) params.append('start_date', new Date(startDate).toISOString());
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        params.append('end_date', end.toISOString());
      }

      const res = await fetch(`${baseUrl}/api/v1/parking?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        removeAuthToken();
        window.location.href = '/login';
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to fetch tickets');
      }

      const json: PaginatedTicketResponse = await res.json();
      setData(json);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [skip, limit, search, statusFilter, startDate, endDate]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return { data, loading, error, refetch: fetchTickets };
}
