'use client';

import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useUsers } from '@/hooks/useUsers';
import type { User } from '@/hooks/useUsers';
import { EditIcon, Trash2Icon, EyeIcon, XIcon, PlusIcon } from 'lucide-react';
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

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange((i - 1) * limit)}
          className={`h-12 w-12 rounded-lg font-semibold cursor-pointer ${
            currentPage === i
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E0E4EC] bg-white text-[#111827] hover:bg-[#F4F6F8]'
          }`}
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

        <div className="flex flex-col gap-4 border-t border-[#E0E4EC] bg-[#F7F8FB] px-8 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {totalEntries > 0 ? skip + 1 : 0} to {Math.min(skip + limit, totalEntries)} of {totalEntries} entries
          </p>
          <div className="flex items-center gap-3">
            <button
              aria-label="Previous page"
              disabled={currentPage === 1 || totalPages === 0}
              onClick={() => handlePageChange(Math.max(0, skip - limit))}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] hover:bg-[#F4F6F8] cursor-pointer disabled:opacity-50 disabled:hover:bg-white"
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
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] hover:bg-[#F4F6F8] cursor-pointer disabled:opacity-50 disabled:hover:bg-white"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </article>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden p-6 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
              <h3 className="text-lg font-bold text-[#1F2937]">Add New Staff</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            {addError && (
              <div className="p-3 text-sm text-[#991B1B] bg-[#FEE2E2] rounded-lg">
                {addError}
              </div>
            )}

            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4B5563] uppercase tracking-wide mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={addUsername}
                  onChange={(e) => setAddUsername(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E0E4EC] rounded-lg text-sm text-[#111827] outline-none focus:border-[#2563EB]"
                  placeholder="e.g. jondoe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5563] uppercase tracking-wide mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E0E4EC] rounded-lg text-sm text-[#111827] outline-none focus:border-[#2563EB]"
                  placeholder="e.g. jondoe@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5563] uppercase tracking-wide mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={addPassword}
                  onChange={(e) => setAddPassword(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E0E4EC] rounded-lg text-sm text-[#111827] outline-none focus:border-[#2563EB]"
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-white border border-[#E6E8EC] py-3 rounded-lg text-sm font-semibold text-[#4B5563] hover:bg-[#F4F6F8] transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="flex-1 bg-[#2563EB] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-50 cursor-pointer text-center"
                >
                  {addLoading ? 'Saving...' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden p-6 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
              <h3 className="text-lg font-bold text-[#1F2937]">Edit Staff</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            {editError && (
              <div className="p-3 text-sm text-[#991B1B] bg-[#FEE2E2] rounded-lg">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4B5563] uppercase tracking-wide mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E0E4EC] rounded-lg text-sm text-[#111827] outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5563] uppercase tracking-wide mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E0E4EC] rounded-lg text-sm text-[#111827] outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 bg-white border border-[#E6E8EC] py-3 rounded-lg text-sm font-semibold text-[#4B5563] hover:bg-[#F4F6F8] transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 bg-[#2563EB] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-50 cursor-pointer text-center"
                >
                  {editLoading ? 'Saving...' : 'Update Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View User Modal */}
      {isViewModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden p-6 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
              <h3 className="text-lg font-bold text-[#1F2937]">User Profile Details</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-center pb-3">
                <span className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold bg-[#E8F0FE] text-[#1D4ED8] border-2 border-[#D6E0F2]">
                  {getInitials(selectedUser.username)}
                </span>
              </div>

              <div className="bg-[#F4F6F8] rounded-xl p-4 divide-y divide-[#E6E8EC] space-y-3">
                <div className="flex justify-between items-center text-sm pt-2 first:pt-0">
                  <span className="text-[#6B7280]">User ID</span>
                  <span className="font-mono text-xs text-[#1F2937] max-w-[200px] truncate">{selectedUser.id}</span>
                </div>
                <div className="flex justify-between items-center text-sm pt-3">
                  <span className="text-[#6B7280]">Username</span>
                  <span className="font-semibold text-[#1F2937]">{selectedUser.username}</span>
                </div>
                <div className="flex justify-between items-center text-sm pt-3">
                  <span className="text-[#6B7280]">Email</span>
                  <span className="font-semibold text-[#1F2937]">{selectedUser.email}</span>
                </div>
                <div className="flex justify-between items-center text-sm pt-3">
                  <span className="text-[#6B7280]">Role</span>
                  <RoleBadge role={selectedUser.role} />
                </div>
                <div className="flex justify-between items-center text-sm pt-3">
                  <span className="text-[#6B7280]">Joined Date</span>
                  <span className="font-semibold text-[#1F2937]">
                    {new Date(selectedUser.created_at).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsViewModalOpen(false)}
                  className="w-full bg-[#2563EB] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer text-center"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden p-6 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
              <h3 className="text-lg font-bold text-[#991B1B]">Confirm Deletion</h3>
              <button onClick={() => setIsDeleteModalOpen(false)} className="text-[#6B7280] hover:text-[#1F2937] cursor-pointer">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            {deleteError && (
              <div className="p-3 text-sm text-[#991B1B] bg-[#FEE2E2] rounded-lg">
                {deleteError}
              </div>
            )}

            <div className="space-y-3">
              <p className="text-sm text-[#374151]">
                Apakah Anda yakin ingin menghapus akun staff <strong>{selectedUser.username}</strong> ({selectedUser.email})?
              </p>
              <p className="text-xs text-[#991B1B] bg-[#FEE2E2] p-3.5 rounded-lg border border-[#FCA5A5] font-medium leading-relaxed">
                Tindakan ini permanen dan tidak dapat dibatalkan. Seluruh riwayat transaksi yang terkait dengan operator ini akan tetap tercatat di sistem sebagai referensi log.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 bg-white border border-[#E6E8EC] py-3 rounded-lg text-sm font-semibold text-[#4B5563] hover:bg-[#F4F6F8] transition-colors cursor-pointer text-center"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteUserSubmit}
                disabled={deleteLoading}
                className="flex-1 bg-[#EF4444] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#DC2626] transition-colors disabled:opacity-50 cursor-pointer text-center"
              >
                {deleteLoading ? 'Menghapus...' : 'Hapus Staff'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
