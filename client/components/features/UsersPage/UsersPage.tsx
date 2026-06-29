'use client';

import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useUsers } from '@/hooks/useUsers';
import type { User } from '@/hooks/useUsers';
import { Pagination } from '@/components/common/Pagination';
import { EditIcon, Trash2Icon, EyeIcon, XIcon, PlusIcon, UserIcon, MailIcon, LockIcon, AlertCircleIcon, UserPlusIcon, SaveIcon, ShieldIcon, CalendarIcon } from 'lucide-react';
import { getAuthToken } from '@/utils/auth';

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

function IconButton({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      aria-label={label} 
      className="text-[#4B5563] transition-colors hover:text-[#0047C2] cursor-pointer"
    >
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

  const { data, loading, error, refetch } = useUsers(skip, limit, roleFilter, debouncedSearch);

  // Modal states
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [addUsername, setAddUsername] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [addLoading, setAddLoading] = useState(false);

  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    setSkip(0);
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

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddLoading(true);

    try {
      const token = getAuthToken();
      if (!token) throw new Error('Token otentikasi tidak ditemukan');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/auth/add-staff`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: addUsername,
          email: addEmail,
          password: addPassword,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Gagal menambahkan staff baru');
      }

      setAddUsername('');
      setAddEmail('');
      setAddPassword('');
      setIsAddModalOpen(false);
      refetch();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setAddError(message);
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setEditError(null);
    setEditLoading(true);

    try {
      const token = getAuthToken();
      if (!token) throw new Error('Token otentikasi tidak ditemukan');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const params = new URLSearchParams();
      if (editUsername) params.append('username', editUsername);
      if (editEmail) params.append('email', editEmail);

      const res = await fetch(`${baseUrl}/api/v1/users/${selectedUser.id}?${params.toString()}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Gagal memperbarui staff');
      }

      setIsEditModalOpen(false);
      setSelectedUser(null);
      refetch();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setEditError(message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUserSubmit = async () => {
    if (!selectedUser) return;
    setDeleteError(null);
    setDeleteLoading(true);

    try {
      const token = getAuthToken();
      if (!token) throw new Error('Token otentikasi tidak ditemukan');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Gagal menghapus user');
      }

      setIsDeleteModalOpen(false);
      setSelectedUser(null);
      refetch();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setDeleteError(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditError(null);
    setIsEditModalOpen(true);
  };

  const openViewModal = (user: User) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setDeleteError(null);
    setIsDeleteModalOpen(true);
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
            <svg className="h-5 w-5 animate-pulse" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
              <path d="m21 21-5.5-5.5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
            </svg>
            <input
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
              placeholder="Search users by name or email..."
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
          <button 
            onClick={() => {
              setAddError(null);
              setIsAddModalOpen(true);
            }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            <PlusIcon className="h-5 w-5" />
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
            <tbody className={`divide-y divide-[#E0E4EC] transition-opacity duration-200 ${loading ? 'opacity-55' : ''}`}>
              {loading && !data ? (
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
                  <tr key={user.id} className="text-base text-[#111827] hover:bg-[#F9FAFB] transition-colors">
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
                        <IconButton onClick={() => openViewModal(user)} label={`View ${user.username}`}>
                          <EyeIcon className="h-5 w-5 text-gray-500 hover:text-[#0047C2]" />
                        </IconButton>
                        <IconButton onClick={() => openEditModal(user)} label={`Edit ${user.username}`}>
                          <EditIcon className="h-5 w-5 text-blue-500 hover:text-[#1D4ED8]" />
                        </IconButton>
                        <IconButton onClick={() => openDeleteModal(user)} label={`Delete ${user.username}`}>
                          <Trash2Icon className="h-5 w-5 text-red-500 hover:text-[#991B1B]" />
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

        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          totalEntries={totalEntries}
          skip={skip}
          limit={limit}
          onPageChange={handlePageChange}
        />
      </article>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[#E6E8EC] bg-[#F9FAFB]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <UserPlusIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-[#1F2937]">Add New Staff</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 p-2 rounded-lg transition-colors cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {addError && (
                <div className="mb-5 flex items-center gap-2 rounded-xl bg-[#FEE2E2] p-4 text-sm text-[#991B1B] border border-[#FCA5A5]">
                  <AlertCircleIcon className="h-5 w-5 shrink-0" />
                  <p>{addError}</p>
                </div>
              )}

              <form onSubmit={handleAddUserSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[#374151] mb-1.5">Username</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                      <UserIcon className="h-5 w-5 text-[#9CA3AF]" />
                    </div>
                    <input
                      type="text"
                      required
                      value={addUsername}
                      onChange={(e) => setAddUsername(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 bg-[#F9FAFB] border border-[#E0E4EC] rounded-xl text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
                      placeholder="e.g. jondoe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#374151] mb-1.5">Email Address</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                      <MailIcon className="h-5 w-5 text-[#9CA3AF]" />
                    </div>
                    <input
                      type="email"
                      required
                      value={addEmail}
                      onChange={(e) => setAddEmail(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 bg-[#F9FAFB] border border-[#E0E4EC] rounded-xl text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
                      placeholder="e.g. jondoe@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#374151] mb-1.5">Password</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                      <LockIcon className="h-5 w-5 text-[#9CA3AF]" />
                    </div>
                    <input
                      type="password"
                      required
                      value={addPassword}
                      onChange={(e) => setAddPassword(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 bg-[#F9FAFB] border border-[#E0E4EC] rounded-xl text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#E6E8EC]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 bg-white border border-[#E6E8EC] py-2.5 rounded-xl text-sm font-semibold text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors cursor-pointer text-center shadow-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="flex-1 bg-[#2563EB] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1D4ED8] hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer text-center flex items-center justify-center gap-2"
                  >
                    {addLoading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                    ) : (
                      <>
                        <SaveIcon className="h-4 w-4" />
                        Save Staff
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[#E6E8EC] bg-[#F9FAFB]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <EditIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-[#1F2937]">Edit Staff</h3>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 p-2 rounded-lg transition-colors cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {editError && (
                <div className="mb-5 flex items-center gap-2 rounded-xl bg-[#FEE2E2] p-4 text-sm text-[#991B1B] border border-[#FCA5A5]">
                  <AlertCircleIcon className="h-5 w-5 shrink-0" />
                  <p>{editError}</p>
                </div>
              )}

              <form onSubmit={handleEditUserSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[#374151] mb-1.5">Username</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                      <UserIcon className="h-5 w-5 text-[#9CA3AF]" />
                    </div>
                    <input
                      type="text"
                      required
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 bg-[#F9FAFB] border border-[#E0E4EC] rounded-xl text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#374151] mb-1.5">Email Address</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                      <MailIcon className="h-5 w-5 text-[#9CA3AF]" />
                    </div>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 bg-[#F9FAFB] border border-[#E0E4EC] rounded-xl text-sm text-[#111827] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#E6E8EC]">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 bg-white border border-[#E6E8EC] py-2.5 rounded-xl text-sm font-semibold text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors cursor-pointer text-center shadow-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="flex-1 bg-[#2563EB] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1D4ED8] hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer text-center flex items-center justify-center gap-2"
                  >
                    {editLoading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                    ) : (
                      <>
                        <SaveIcon className="h-4 w-4" />
                        Update Staff
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View User Modal */}
      {isViewModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[#E6E8EC] bg-[#F9FAFB]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <UserIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-[#1F2937]">Profile Details</h3>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 p-2 rounded-lg transition-colors cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-col items-center justify-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold bg-[#E8F0FE] text-[#1D4ED8] border-4 border-[#D6E0F2] shadow-sm">
                  {getInitials(selectedUser.username)}
                </span>
                <h4 className="mt-4 text-xl font-bold text-[#1F2937]">{selectedUser.username}</h4>
                <p className="text-sm text-[#6B7280]">{selectedUser.email}</p>
                <div className="mt-3">
                  <RoleBadge role={selectedUser.role} />
                </div>
              </div>

              <div className="bg-[#F9FAFB] border border-[#E6E8EC] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#E6E8EC] text-[#6B7280]">
                    <ShieldIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">User ID</p>
                    <p className="font-mono text-sm font-medium text-[#1F2937] mt-0.5">{selectedUser.id}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#E6E8EC] text-[#6B7280]">
                    <CalendarIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Joined Date</p>
                    <p className="text-sm font-medium text-[#1F2937] mt-0.5">
                      {new Date(selectedUser.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsViewModalOpen(false)}
                  className="w-full bg-[#2563EB] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#1D4ED8] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer text-center"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {isDeleteModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[#E6E8EC] bg-[#FEF2F2]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <Trash2Icon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-[#991B1B]">Confirm Deletion</h3>
              </div>
              <button onClick={() => setIsDeleteModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 p-2 rounded-lg transition-colors cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {deleteError && (
                <div className="mb-5 flex items-center gap-2 rounded-xl bg-[#FEE2E2] p-4 text-sm text-[#991B1B] border border-[#FCA5A5]">
                  <AlertCircleIcon className="h-5 w-5 shrink-0" />
                  <p>{deleteError}</p>
                </div>
              )}

              <div className="space-y-4">
                <p className="text-[#374151] leading-relaxed">
                  Apakah Anda yakin ingin menghapus akun staff <strong className="text-[#111827]">{selectedUser.username}</strong> ({selectedUser.email})?
                </p>
                <div className="flex gap-3 bg-[#FEF2F2] p-4 rounded-xl border border-[#FCA5A5]">
                  <AlertCircleIcon className="h-5 w-5 text-[#EF4444] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#991B1B] font-medium leading-relaxed">
                    Tindakan ini permanen dan tidak dapat dibatalkan. Seluruh riwayat transaksi yang terkait dengan operator ini akan tetap tercatat di sistem sebagai referensi log.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 bg-white border border-[#E6E8EC] py-2.5 rounded-xl text-sm font-semibold text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors cursor-pointer text-center shadow-sm"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeleteUserSubmit}
                  disabled={deleteLoading}
                  className="flex-1 bg-[#EF4444] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#DC2626] hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer text-center flex items-center justify-center gap-2"
                >
                  {deleteLoading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Trash2Icon className="h-4 w-4" />
                      Hapus Staff
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
