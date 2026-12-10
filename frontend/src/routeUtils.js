const PATH_TO_VIEW = {
  '/': 'dashboard',
  '/features': 'features',
  '/how-it-works': 'how-it-works',
  '/pricing': 'pricing',
  '/faq': 'faq',
  '/about': 'about',
  '/contact': 'contact',
  '/auth': 'auth',
  '/login': 'auth',
  '/signin': 'auth',
  '/signup': 'auth',
  '/register': 'auth',
  '/dashboard': 'user-dashboard',
  '/profile': 'profile',
  '/settings': 'settings',
};

const VIEW_TO_PATH = {
  dashboard: '/',
  features: '/features',
  'how-it-works': '/how-it-works',
  pricing: '/pricing',
  faq: '/faq',
  about: '/about',
  contact: '/contact',
  auth: '/auth',
  'user-dashboard': '/dashboard',
  profile: '/profile',
  settings: '/settings',
};

function normalizePath(pathname) {
  const pathOnly = (pathname || '/').split(/[?#]/)[0] || '/';
  const trimmed = pathOnly.replace(/\/+$/, '') || '/';
  return trimmed.toLowerCase();
}

/** Parse /room/:roomId or /meeting/:roomId from pathname (cold loads, shared links, trailing slashes). */
export function roomIdFromPathname(pathname) {
  const pathOnly = (pathname || '').split(/[?#]/)[0] || '';
  const segments = pathOnly.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const head = segments[0];
  if ((head !== 'room' && head !== 'meeting') || !segments[1]) return null;
  const id = segments[1].replace(/[^a-zA-Z0-9-]/g, '');
  return id || null;
}

/** Map URL pathname to an application view name (defaults to 'dashboard'). */
export function viewFromPathname(pathname) {
  return PATH_TO_VIEW[normalizePath(pathname)] || 'dashboard';
}

/** Return the canonical URL pathname for a view (and optional roomId). */
export function pathForView(view, roomId) {
  if (view === 'meeting' && roomId) {
    return `/meeting/${roomId}`;
  }
  return VIEW_TO_PATH[view] || '/';
}
