'use client';

import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useUsers } from '@/hooks/useUsers';
import { EditIcon, Trash2Icon, EyeIcon } from 'lucide-react';

function RoleBadge({ role }: { role: string }) {
  return (
    <span
      className={`inline-flex min-w-16 justify-center rounded-full px-3 py-1 text-sm font-medium ${
        role.toLowerCase() === 'admin' ? 'bg-[#DEE5FF] text-[#1D2F7A]' : 'bg-[#E1E5EF] text-[#4B5563]'
      }`}
    >
      {role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()}
    </span>
  );
}

function IconButton({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <button aria-label={label} className="text-[#4B5563] transition-colors hover:text-[#0047C2]">
      {children}
    </button>
  );
}

export default function UsersPage() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);
  
  const [skip, setSkip] = useState(0);
  const limit = 5;
  const [roleFilter, setRoleFilter] = useState('');

  const { data, loading, error } = useUsers(skip, limit, roleFilter, debouncedSearch);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    setSkip(0); // Reset pagination on new search
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
    setSkip(0);
  };

  const handlePageChange = (newSkip: number) => {
    setSkip(newSkip);
  };

  const totalEntries = data?.total || 0;
  const currentPage = data?.page || 1;
  const totalPages = data?.pages || 1;
  const items = data?.items || [];

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange((i - 1) * limit)}
          className={`h-12 w-12 rounded-lg font-semibold ${
            currentPage === i
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E0E4EC] bg-white text-[#111827]'
          } cursor-pointer`}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#111827]">User Management</h1>
          <p className="mt-2 text-base text-[#4B5563]">Manage system administrators and operational staff access.</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <label className="flex h-12 min-w-[320px] items-center gap-3 rounded-lg border border-[#E0E4EC] bg-white px-4 text-[#6B7280] shadow-sm">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
              <path d="m21 21-5.5-5.5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
            </svg>
            <input
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
              placeholder="Search users..."
            />
          </label>
          <select 
            value={roleFilter}
            onChange={handleRoleChange}
            className="h-12 rounded-lg border border-[#E0E4EC] bg-white px-5 text-sm text-[#111827] outline-none shadow-sm cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="STAFF">Staff</option>
          </select>
          <button className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] cursor-pointer">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
              <circle cx="9.5" cy="7" r="4" />
              <path d="M19 8v6M16 11h6" />
            </svg>
            Add New User
          </button>
        </div>
      </div>

      <article className="overflow-hidden rounded-xl border border-[#E0E4EC] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left">
            <thead className="bg-[#F7F8FB] text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <tr>
                {['User', 'Email', 'Role', 'Created At', 'Actions'].map((column) => (
                  <th key={column} className="border-b border-[#E0E4EC] px-8 py-5">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E4EC]">
              {loading ? (
                Array.from({ length: limit }).map((_, index) => (
                  <tr key={index} className="animate-pulse bg-white">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                        <div className="h-4 w-24 rounded bg-gray-200"></div>
                      </div>
                    </td>
                    <td className="px-8 py-5"><div className="h-4 w-32 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-6 w-16 rounded-full bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-4 w-24 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-5">
                        <div className="h-5 w-5 rounded bg-gray-200"></div>
                        <div className="h-5 w-5 rounded bg-gray-200"></div>
                        <div className="h-5 w-5 rounded bg-gray-200"></div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : items.length > 0 ? (
                items.map((user) => (
                  <tr key={user.id} className="text-base text-[#111827]">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-[#E8F0FE] text-[#1D4ED8]`}>
                          {getInitials(user.username)}
                        </span>
                        <span className="font-medium">{user.username}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[#374151]">{user.email}</td>
                    <td className="px-8 py-5">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-8 py-5 text-[#374151]">
                      {new Date(user.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-5">
                        <IconButton label={`View ${user.username}`}>
                          <EyeIcon className="h-5 w-5" />
                        </IconButton>
                        <IconButton label={`Edit ${user.username}`}>
                          <EditIcon className="h-5 w-5 text-blue-500" />
                        </IconButton>
                        <IconButton label={`Delete ${user.username}`}>
                          <Trash2Icon className="h-5 w-5 text-red-500" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-gray-500">
                    {error || 'No users found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#E0E4EC] bg-[#F7F8FB] px-8 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {totalEntries > 0 ? skip + 1 : 0} to {Math.min(skip + limit, totalEntries)} of {totalEntries} entries
          </p>
          <div className="flex items-center gap-3">
            <button
              aria-label="Previous page"
              disabled={currentPage === 1 || totalPages === 0}
              onClick={() => handlePageChange(Math.max(0, skip - limit))}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#9AA3B2] cursor-pointer disabled:opacity-50"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            {renderPagination()}
            <button
              aria-label="Next page"
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => handlePageChange(skip + limit)}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] cursor-pointer disabled:opacity-50"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
