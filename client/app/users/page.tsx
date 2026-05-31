import UsersPage from '@/components/features/UsersPage/UsersPage';

export default function Page() {
  return <UsersPage />;
'use client';

export default function UsersPage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-[#1F2937]">Users</h1>
      <p className="text-[#6B7280] mt-2">Manajemen pengguna sistem</p>
    </div>
  );
}
