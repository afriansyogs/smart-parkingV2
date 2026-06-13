import { useState, useEffect } from 'react';
import { getAuthToken, removeAuthToken } from '@/utils/auth';

export function useUser() {
  const [username, setUsername] = useState<string>('Admin User');
  const [initials, setInitials] = useState<string>('AU');
  const [role, setRole] = useState<string>('admin');

  useEffect(() => {
    const fetchUser = async () => {
      const token = getAuthToken();
      if (!token) return;

      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${baseUrl}/api/v1/users/me/username`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 401) {
          removeAuthToken();
          window.location.href = '/login';
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (data.username) {
            setUsername(data.username);
            setInitials(data.username.slice(0, 2).toUpperCase());
          }
          if (data.role) {
            setRole(data.role);
          }
        }
      } catch (err) {
        console.error('Failed to fetch user', err);
      }
    };

    fetchUser();
  }, []);

  return { username, initials, role };
}
