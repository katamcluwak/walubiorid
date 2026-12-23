const KCBI_TABS = ['articles'];
const MAJELIS_TABS = ['overview', 'articles', 'majelis', 'viharas'];
const DPD_TABS = ['overview', 'articles', 'dpd', 'aspirations'];
const CONTRIBUTOR_TABS = ['overview', 'articles'];
const MEDIA_TABS = [
  'overview',
  'articles',
  'warta-dunia',
  'magazines',
  'waisak-books',
  'video',
  'agendas',
  'liturgy',
  'stats'
];

const OPS_ADMIN_TABS = [
  'overview',
  'articles',
  'agendas',
  'magazines',
  'waisak-books',
  'organization',
  'majelis',
  'dpd',
  'viharas',
  'liturgy',
  'video',
  'waisak',
  'baksos',
  'aspirations',
  'stats',
  'warta-dunia',
  'tipitaka',
  'social-share',
  'modules',
  'settings'
];

const SUPER_ADMIN_ONLY_TABS = [
  'dpd-accounts',
  'majelis-accounts',
  'roles',
  'cloudflare',
  'backup',
  'reports'
];

/**
 * Resolves a saved/requested admin tab ID against the user's strict RBAC role
 * and the set of valid tabs rendered by AdminDashboard, returning a safe fallback.
 */
export function resolveValidAdminTab(savedTab, currentUser) {
  const isKcbi = currentUser?.username === 'kcbi' || currentUser?.role === 'Pengurus KCBI';
  if (isKcbi) {
    return KCBI_TABS.includes(savedTab) ? savedTab : 'articles';
  }

  const role = currentUser?.role || '';

  if (role === 'Pengurus Majelis') {
    return MAJELIS_TABS.includes(savedTab) ? savedTab : 'overview';
  }

  if (role === 'Pengurus DPD') {
    return DPD_TABS.includes(savedTab) ? savedTab : 'overview';
  }

  if (role === 'Kontributor Berita') {
    return CONTRIBUTOR_TABS.includes(savedTab) ? savedTab : 'articles';
  }

  if (role === 'Tim Media WALUBI') {
    return MEDIA_TABS.includes(savedTab) ? savedTab : 'articles';
  }

  const isSuperAdmin = role === 'Super Administrator';
  const isOpsAdmin = role === 'Administrator' || isSuperAdmin;

  const allowedTabs = [
    ...(isOpsAdmin ? OPS_ADMIN_TABS : CONTRIBUTOR_TABS),
    ...(isSuperAdmin ? SUPER_ADMIN_ONLY_TABS : [])
  ];

  return allowedTabs.includes(savedTab) ? savedTab : 'articles';
}
