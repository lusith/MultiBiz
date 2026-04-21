const FALLBACK_SUPERADMIN_EMAIL = 'lusithabeysinghe123@gmail.com';

export function toEmailKey(email: string): string {
  return encodeURIComponent(email.trim().toLowerCase());
}

export function getConfiguredSuperAdminEmails(): string[] {
  const raw = process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS || '';
  const configured = raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  if (configured.length === 0) {
    return [FALLBACK_SUPERADMIN_EMAIL];
  }

  if (!configured.includes(FALLBACK_SUPERADMIN_EMAIL)) {
    configured.push(FALLBACK_SUPERADMIN_EMAIL);
  }

  return configured;
}

export function isConfiguredSuperAdmin(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return getConfiguredSuperAdminEmails().includes(normalized);
}

export function getBootstrapSuperAdminEmail(): string {
  return getConfiguredSuperAdminEmails()[0] || FALLBACK_SUPERADMIN_EMAIL;
}

export function getBootstrapSuperAdminPassword(): string {
  return process.env.NEXT_PUBLIC_SUPERADMIN_BOOTSTRAP_PASSWORD || '12345678';
}

export function isBootstrapSuperAdmin(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getBootstrapSuperAdminEmail();
}

export function shouldForcePasswordChange(forcePasswordChange?: unknown): boolean {
  return forcePasswordChange === true;
}
