export type UserRole = 'Admin' | 'Staff';

export interface UserRow {
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  initials: string;
  avatarClass: string;
}
