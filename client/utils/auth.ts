export function getAuthToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(^| )token=([^;]+)/);
  if (match) return match[2];
  return null;
}

export function setAuthToken(token: string, expiresInDays: number = 7) {
  if (typeof document === 'undefined') return;
  const d = new Date();
  d.setTime(d.getTime() + expiresInDays * 24 * 60 * 60 * 1000);
  document.cookie = `token=${token};expires=${d.toUTCString()};path=/`;
}

export function removeAuthToken() {
  if (typeof document === 'undefined') return;
  document.cookie = 'token=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
}
