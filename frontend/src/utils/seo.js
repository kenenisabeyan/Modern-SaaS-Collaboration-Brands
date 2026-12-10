const BASE_URL = 'https://covideo.vercel.app';

const VIEW_SEO = {
  dashboard: {
    title: 'CoVideo — Next-Gen Video Meetings & Masterclasses',
    description:
      'Launch instant, encrypted video rooms with ultra-low latency, 1080p clarity, interactive canvas, and real-time chat. Zero downloads. Zero limits.',
    path: '/',
  },
  features: {
    title: 'Features — CoVideo | Real-Time Video, Whiteboard & Live Chat',
    description:
      'Explore CoVideo WebRTC HD rooms, collaborative whiteboard, screen sharing, DTLS-SRTP encryption, and instant invite links.',
    path: '/features',
  },
  'how-it-works': {
    title: 'How It Works — CoVideo',
    description:
      'Create an encrypted masterclass room in one click, share your link, and collaborate in 1080p right in your browser.',
    path: '/how-it-works',
  },
  pricing: {
    title: 'Pricing — CoVideo',
    description:
      'Flexible plans for educators, teams, and organizations hosting interactive video meetings and masterclasses on CoVideo.',
    path: '/pricing',
  },
  faq: {
    title: 'FAQ & Help — CoVideo',
    description:
      'Answers about browser-native video meetings, security encryption, room limits, and getting started with CoVideo.',
    path: '/faq',
  },
  about: {
    title: 'About CoVideo — Browser-Native Interactive Masterclasses',
    description:
      'Learn about CoVideo, our sub-50ms WebRTC architecture, and our mission to make live collaboration effortless worldwide.',
    path: '/about',
  },
  contact: {
    title: 'Contact Solutions — CoVideo',
    description:
      'Get in touch with the CoVideo team for enterprise deployments, custom seminar rooms, and partnership inquiries.',
    path: '/contact',
  },
  auth: {
    title: 'Sign In — CoVideo',
    description:
      'Sign in or create your CoVideo host account to launch instant encrypted meetings and manage your personal room.',
    path: '/auth',
  },
  'user-dashboard': {
    title: 'Dashboard — CoVideo',
    description:
      'Manage your permanent CoVideo room link, test audio and video hardware, and launch instant masterclasses.',
    path: '/dashboard',
  },
  profile: {
    title: 'Host Profile — CoVideo',
    description: 'View and manage your CoVideo host profile and personal meeting room details.',
    path: '/profile',
  },
  settings: {
    title: 'Audio & Video Settings — CoVideo',
    description: 'Configure your CoVideo host preferences, camera, microphone, and room defaults.',
    path: '/settings',
  },
};

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/** Synchronize document title, canonical link, and Open Graph / Twitter metadata for the active view. */
export function syncDocumentSeo({ currentView, currentRoomId }) {
  if (typeof document === 'undefined') return;

  const isMeeting = currentView === 'meeting' && currentRoomId;
  const entry = isMeeting
    ? {
        title: `Live Room (${currentRoomId}) — CoVideo`,
        description: `Join live encrypted CoVideo masterclass room "${currentRoomId}" in HD directly in your browser — zero downloads required.`,
        path: `/meeting/${encodeURIComponent(currentRoomId)}`,
      }
    : VIEW_SEO[currentView] || VIEW_SEO.dashboard;

  const canonicalUrl = `${BASE_URL}${entry.path}`;

  document.title = entry.title;
  upsertCanonical(canonicalUrl);

  upsertMeta('name', 'description', entry.description);
  upsertMeta('property', 'og:title', entry.title);
  upsertMeta('property', 'og:description', entry.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('name', 'twitter:title', entry.title);
  upsertMeta('name', 'twitter:description', entry.description);
  upsertMeta('name', 'twitter:url', canonicalUrl);
}
