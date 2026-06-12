'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setAuthToken } from '@/utils/auth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setAuthToken(data.access_token);
        // Force refresh to trigger middleware and load user
        window.location.href = '/';
      } else {
        const data = await res.json();
        setError(data.detail || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
      <div className="w-full max-w-md rounded-lg border border-[#E6E8EC] bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-center text-2xl font-bold text-[#0047C2]">SmartPark Pro</h1>
        <p className="mb-6 text-center text-sm text-[#4B5563]">Sign in to your account</p>
        
        {error && (
          <div className="mb-4 rounded bg-[#FEE2E2] p-3 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[#374151]">Username or Email</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 outline-none focus:border-[#2563EB]"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[#374151]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 outline-none focus:border-[#2563EB]"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#2563EB] px-4 py-2 font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-70"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
