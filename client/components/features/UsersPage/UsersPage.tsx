'use client';

import type { ReactNode } from 'react';
import { USERS } from '@/constants/users';
import type { UserRow } from '@/types/user';

function RoleBadge({ role }: { role: UserRow['role'] }) {
  return (
    <span
      className={`inline-flex min-w-16 justify-center rounded-full px-3 py-1 text-sm font-medium ${
        role === 'Admin' ? 'bg-[#DEE5FF] text-[#1D2F7A]' : 'bg-[#E1E5EF] text-[#4B5563]'
      }`}
    >
      {role}
    </span>
  );
}

function IconButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button aria-label={label} className="text-[#4B5563] transition-colors hover:text-[#0047C2]">
      {children}
    </button>
  );
}

export default function UsersPage() {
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
              className="w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
              placeholder="Search users..."
            />
          </label>
          <button className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]">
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
              {USERS.map((user) => (
                <tr key={user.email} className="text-base text-[#111827]">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${user.avatarClass}`}>
                        {user.initials}
                      </span>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-[#374151]">{user.email}</td>
                  <td className="px-8 py-5">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-8 py-5 text-[#374151]">{user.createdAt}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-5">
                      <IconButton label={`Edit ${user.name}`}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                          <path d="m16 3 5 5L8 21H3v-5L16 3Z" />
                        </svg>
                      </IconButton>
                      <IconButton label={`Delete ${user.name}`}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                          <path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6" />
                        </svg>
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#E0E4EC] bg-[#F7F8FB] px-8 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>Showing 1 to 5 of 12 entries</p>
          <div className="flex items-center gap-3">
            <button aria-label="Previous page" className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#9AA3B2]">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button className="h-12 w-12 rounded-lg bg-[#2563EB] font-semibold text-white">1</button>
            <button className="h-12 w-12 rounded-lg border border-[#E0E4EC] bg-white text-[#111827]">2</button>
            <button className="h-12 w-12 rounded-lg border border-[#E0E4EC] bg-white text-[#111827]">3</button>
            <button aria-label="Next page" className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563]">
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
