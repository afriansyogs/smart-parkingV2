import { useState, useEffect, useCallback } from 'react';
import { getAuthToken } from '@/utils/auth';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'staff';
  created_at: string;
  updated_at: string;
}

export interface PaginatedUserResponse {
  items: User[];
  total: number;
  skip: number;
  limit: number;
  page: number;
  pages: number;
}

export function useUsers(skip: number, limit: number, role: string, search: string) {
  const [data, setData] = useState<PaginatedUserResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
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
      if (role) params.append('role', role);
      if (search) params.append('search', search);

      const res = await fetch(`${baseUrl}/api/v1/users?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error('Failed to fetch users');
      }

      const json: PaginatedUserResponse = await res.json();
      setData(json);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [skip, limit, role, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { data, loading, error, refetch: fetchUsers };
}
