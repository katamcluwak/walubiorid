/**
 * Domain & Route Utility
 * 
 * Membantu pemisahan domain/subdomain antara Portal Publik dan Panel Administrator:
 * - Publik (default): walubi.or.id, portal.walubi.or.id, localhost:3000/#home
 * - Admin: admin.walubi.or.id, dashboard.walubi.or.id, localhost:3000/#admin, atau ?admin=true
 */

export function isAdminSubdomain() {
  if (typeof window === 'undefined') return false;

  const hostname = window.location.hostname.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);

  // 1. Deteksi melalui subdomain (misal: admin.walubi.or.id, admin.localhost)
  if (
    hostname.startsWith('admin.') ||
    hostname.startsWith('dashboard.') ||
    hostname.startsWith('cms.')
  ) {
    return true;
  }

  // 2. Deteksi melalui query parameter HANYA untuk lingkungan development lokal
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
  if (isLocalHost && (searchParams.get('admin') === 'true' || searchParams.get('admin') === '1')) {
    return true;
  }

  return false;
}

export function isPublicPortal() {
  return !isAdminSubdomain();
}
