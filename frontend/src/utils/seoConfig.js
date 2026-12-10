export const BASE_URL = 'https://covideo.vercel.app';
export const SITE_NAME = 'CoVideo';
export const OG_IMAGE_URL = `${BASE_URL}/og-image.jpg`;
export const OG_FEATURES_IMAGE_URL = `${BASE_URL}/og-features.jpg`;
export const OG_PRICING_IMAGE_URL = `${BASE_URL}/og-pricing.jpg`;
export const OG_MEETING_IMAGE_URL = `${BASE_URL}/og-meeting.jpg`;
export const OG_VIDEO_URL = `${BASE_URL}/videos/og-video.mp4`;

export const VIEW_SEO = {
  dashboard: {
    title: 'CoVideo — Next-Gen Video Meetings & Masterclasses',
    description:
      'Launch instant, encrypted video rooms with ultra-low latency, 1080p clarity, interactive canvas, and real-time chat. Zero downloads. Zero limits.',
    keywords:
      'CoVideo, video meetings, live masterclasses, WebRTC video conferencing, interactive whiteboard, encrypted video rooms, virtual seminars',
    path: '/',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_IMAGE_URL,
    ogImageAlt:
      'CoVideo live masterclass stage preview showing encrypted HD video conferencing, interactive dashboard, participant grid, and live reactions',
    indexable: true,
    priority: '1.0',
    changefreq: 'weekly',
  },
  features: {
    title: 'Features — CoVideo | Real-Time Video, Whiteboard & Live Chat',
    description:
      'Explore CoVideo WebRTC HD video rooms, real-time collaborative canvas, low-latency screen sharing, DTLS-SRTP encryption, and instant invite links.',
    keywords:
      'CoVideo features, WebRTC HD video, screen sharing, waiting room host controls, live chat, DTLS-SRTP encryption',
    path: '/features',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_FEATURES_IMAGE_URL,
    ogImageAlt: 'CoVideo platform features for live masterclasses and team video meetings',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  'how-it-works': {
    title: 'How It Works — CoVideo | Start Live Meetings in 4 Steps',
    description:
      'Create an account, generate an instant encrypted meeting room, share your invite link, and collaborate live in 1080p right in your browser.',
    keywords:
      'how CoVideo works, instant meeting link, browser video conferencing steps, host online masterclass',
    path: '/how-it-works',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_FEATURES_IMAGE_URL,
    ogImageAlt: 'How CoVideo works in four simple browser-native steps',
    indexable: true,
    priority: '0.8',
    changefreq: 'monthly',
  },
  pricing: {
    title: 'Pricing — CoVideo | Free, Pro & Enterprise Plans',
    description:
      'Compare CoVideo Free ($0 forever up to 10 participants), Pro ($24/mo billed annually), and Enterprise plans with AES-256 encryption and live analytics.',
    keywords:
      'CoVideo pricing, free video meeting plan, Pro webinar pricing, enterprise virtual masterclass platform',
    path: '/pricing',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_PRICING_IMAGE_URL,
    ogImageAlt: 'CoVideo transparent pricing plans for educators, creators, and teams',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  faq: {
    title: 'FAQ & Help — CoVideo',
    description:
      'Answers on CoVideo pricing tiers, room capacity, browser compatibility, screen sharing, recording vaults, and AES-256 end-to-end encryption.',
    keywords:
      'CoVideo FAQ, video conferencing help, encrypted seminar rooms, browser support WebRTC, participant limits',
    path: '/faq',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_PRICING_IMAGE_URL,
    ogImageAlt: 'Frequently asked questions about CoVideo live meetings and security',
    indexable: true,
    priority: '0.8',
    changefreq: 'monthly',
  },
  about: {
    title: 'About CoVideo — Browser-Native Interactive Masterclasses',
    description:
      'Learn about CoVideo engineering, deterministic WebRTC sub-50ms architecture, DTLS-SRTP privacy by design, and modern education & team workflows.',
    keywords:
      'about CoVideo, WebRTC architecture, zero-download video meetings, privacy-first webinar software',
    path: '/about',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'About CoVideo architecture, engineering principles, and mission',
    indexable: true,
    priority: '0.7',
    changefreq: 'monthly',
  },
  contact: {
    title: 'Contact Solutions — CoVideo',
    description:
      'Reach the CoVideo solutions team at solutions@covideo.com for enterprise seminar deployments, custom room capacities, and technical support.',
    keywords: 'contact CoVideo, CoVideo enterprise support, solutions@covideo.com, custom seminar rooms',
    path: '/contact',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'Contact CoVideo solutions and support team',
    indexable: true,
    priority: '0.7',
    changefreq: 'monthly',
  },
  auth: {
    title: 'Sign In — CoVideo',
    description:
      'Sign in or create your CoVideo host account to launch instant encrypted video meetings and manage your personal room.',
    path: '/auth',
    robots: 'noindex, nofollow',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'Sign in to CoVideo to host instant encrypted video meetings',
    indexable: false,
  },
  'user-dashboard': {
    title: 'Dashboard — CoVideo',
    description:
      'Manage your permanent CoVideo room link, test camera and microphone hardware, and launch instant encrypted masterclasses.',
    path: '/dashboard',
    robots: 'noindex, nofollow',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'CoVideo host dashboard workspace',
    indexable: false,
  },
  profile: {
    title: 'Host Profile — CoVideo',
    description: 'View and manage your CoVideo host profile and permanent personal meeting room.',
    path: '/profile',
    robots: 'noindex, nofollow',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'CoVideo host profile settings',
    indexable: false,
  },
  settings: {
    title: 'Audio & Video Settings — CoVideo',
    description: 'Configure your CoVideo host camera, microphone, media defaults, and account security.',
    path: '/settings',
    robots: 'noindex, nofollow',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'CoVideo audio and video preferences',
    indexable: false,
  },
};

export const PRICING_OFFERS = [
  {
    '@type': 'Offer',
    name: 'Free Plan',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/OnlineOnly',
    url: `${BASE_URL}/pricing`,
    description: '100% free forever for up to 10 participants per room with real-time chat and screen sharing.',
  },
  {
    '@type': 'Offer',
    name: 'Pro Plan (Monthly)',
    price: '29',
    priceCurrency: 'USD',
    availability: 'https://schema.org/OnlineOnly',
    url: `${BASE_URL}/pricing`,
    description: 'Expanded capacity for professional hosts, live masterclasses, and cloud recordings.',
  },
  {
    '@type': 'Offer',
    name: 'Pro Plan (Annual)',
    price: '24',
    priceCurrency: 'USD',
    availability: 'https://schema.org/OnlineOnly',
    url: `${BASE_URL}/pricing`,
    description: '20% annual savings for high-frequency hosts and educators.',
  },
  {
    '@type': 'Offer',
    name: 'Enterprise Plan (Monthly)',
    price: '99',
    priceCurrency: 'USD',
    availability: 'https://schema.org/OnlineOnly',
    url: `${BASE_URL}/pricing`,
    description: 'Large organizational seminar rooms supporting up to 1,000+ simultaneous participants.',
  },
];

export const FAQ_GROUPS = [
  {
    category: 'Pricing & Billing',
    questions: [
      {
        q: 'Is the platform really free?',
        a: 'Yes! Our core platform is 100% free forever for up to 10 participants. You only pay if you need advanced features or larger room capacities.',
      },
      {
        q: 'Can I cancel my paid subscription at any time?',
        a: "Absolutely. We don't believe in lock-in contracts. You can downgrade or cancel your subscription directly from your billing dashboard.",
      },
      {
        q: 'Do you offer annual discounts?',
        a: 'Yes, you save 20% on all premium plans when you choose annual billing instead of monthly.',
      },
    ],
  },
  {
    category: 'Meetings & Limits',
    questions: [
      {
        q: 'How do I create an instant meeting room?',
        a: "Simply log into your dashboard and click 'Create Instant Room'. A unique, secure link will be generated instantly that you can share with your participants.",
      },
      {
        q: 'Is there a limit on how many people can join?',
        a: 'Our free plan supports up to 10 participants. For larger masterclasses, our Pro and Enterprise plans support 100 to 1,000+ simultaneous participants.',
      },
      {
        q: 'Can participants join without an account?',
        a: 'Yes! Your guests simply click the link you share and they can join the session directly from their browser without downloading any software or creating an account.',
      },
    ],
  },
  {
    category: 'Security & Privacy',
    questions: [
      {
        q: 'Is my meeting data encrypted?',
        a: 'Yes, all audio, video, and text chat streams are protected by industry-standard AES-256 end-to-end encryption.',
      },
      {
        q: 'How can I prevent uninvited guests?',
        a: 'Hosts have access to a robust waiting room feature. You can screen participants before admitting them or lock the room once everyone has arrived.',
      },
      {
        q: 'Are meeting recordings secure?',
        a: 'Cloud recordings are stored in encrypted vaults. Only the host can access, download, or share the recording links.',
      },
    ],
  },
  {
    category: 'Collaboration Tools',
    questions: [
      {
        q: 'Can I share my screen?',
        a: 'Yes, you can share your entire desktop, specific application windows, or single browser tabs with zero latency.',
      },
      {
        q: 'Is there a whiteboard feature?',
        a: 'We are actively developing a collaborative whiteboard feature that will be rolled out to all users in the next major update.',
      },
      {
        q: 'Can I share files in the chat?',
        a: 'Currently, you can share links to files in the real-time chat. Direct file uploading is available on Pro and Enterprise tiers.',
      },
    ],
  },
  {
    category: 'Technical Support',
    questions: [
      {
        q: 'What browsers are supported?',
        a: 'CoVideo works flawlessly on all modern browsers including Chrome, Edge, Safari, and Firefox. No plugins required.',
      },
      {
        q: 'Why is my camera not working?',
        a: 'Ensure that your browser has permission to access your camera and microphone. You can reset these permissions by clicking the lock icon next to the URL bar.',
      },
      {
        q: 'How do I contact support or report an issue?',
        a: "Reach out directly to our solutions and support team via the Contact section below, and we'll assist you promptly.",
      },
    ],
  },
];

export const FAQ_ITEMS = FAQ_GROUPS.flatMap((group) => group.questions);

export const HOW_TO_STEPS = [
  {
    name: 'Create Free Account',
    text: 'Sign up in 5 seconds with zero software installations or bulky dependencies required.',
  },
  {
    name: 'Generate Room',
    text: 'Launch an instant encrypted video room with 1 click directly from your dashboard.',
  },
  {
    name: 'Invite Audience',
    text: 'Copy your unique invite link and share it anywhere. Attendees join directly from their browser.',
  },
  {
    name: 'Present and Engage',
    text: 'Share your screen, chat with students in real time, and record key insights smoothly.',
  },
];

export const REVIEW_ITEMS = [
  {
    author: 'Kenenisa Beyan',
    role: 'Lead Designer, StudioX',
    body: "CoVideo completely changed how I host my design masterclasses. The UI is gorgeous, and my students love that they don't have to download any software.",
  },
  {
    author: 'Yerosan Girma',
    role: 'Executive Coach',
    body: 'The waiting room feature is perfect for managing my 1-on-1 coaching sessions. The video quality has been incredibly stable even on lower bandwidths.',
  },
  {
    author: 'Dagin A.',
    role: 'CTO, TechFlow',
    body: "We moved our entire remote engineering team over to CoVideo for our daily standups. It's fast, free, and secure. What more could you ask for?",
  },
];

/** Build oEmbed discovery URL for a canonical page URL. */
export function buildOembedUrl(canonicalUrl) {
  return `${BASE_URL}/api/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`;
}

/** Build dynamic SEO metadata for an invite link (/meeting/:roomId). */
export function buildRoomSeo(roomId) {
  const safeId = String(roomId || '').replace(/[^a-zA-Z0-9-]/g, '');
  return {
    title: `Join Live Room (${safeId}) — CoVideo`,
    description: `You are invited to encrypted HD meeting room "${safeId}" on CoVideo. Join directly in your browser with zero downloads.`,
    path: `/meeting/${encodeURIComponent(safeId)}`,
    robots: 'noindex, nofollow',
    ogImage: OG_MEETING_IMAGE_URL,
    ogImageAlt: `Join encrypted CoVideo live meeting room ${safeId} directly in your browser`,
  };
}

/** Build Schema.org JSON-LD graph tailored to the active route/view. */
export function buildStructuredData(viewKey, roomId) {
  const seo = viewKey === 'meeting' && roomId ? buildRoomSeo(roomId) : VIEW_SEO[viewKey] || VIEW_SEO.dashboard;
  const pageUrl = `${BASE_URL}${seo.path}`;

  const organization = {
    '@type': 'Organization',
    '@id': `${BASE_URL}/#organization`,
    name: SITE_NAME,
    url: `${BASE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/favicon.png?v=3`,
    },
    email: 'solutions@covideo.com',
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${BASE_URL}/#website`,
    name: SITE_NAME,
    url: `${BASE_URL}/`,
    publisher: { '@id': `${BASE_URL}/#organization` },
  };

  const softwareApp = {
    '@type': 'SoftwareApplication',
    '@id': `${BASE_URL}/#app`,
    name: SITE_NAME,
    applicationCategory: 'CommunicationApplication',
    operatingSystem: 'Web',
    url: `${BASE_URL}/`,
    image: OG_IMAGE_URL,
    description:
      'Browser-native encrypted video meetings, interactive masterclasses, real-time collaborative whiteboard, and live chat with zero downloads.',
    offers: PRICING_OFFERS,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      ratingCount: String(REVIEW_ITEMS.length),
      bestRating: '5',
      worstRating: '1',
    },
    review: REVIEW_ITEMS.map((item) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: item.author,
        jobTitle: item.role,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: '5',
        bestRating: '5',
        worstRating: '1',
      },
      reviewBody: item.body,
    })),
    subjectOf: {
      '@type': 'VideoObject',
      name: 'CoVideo Live Masterclasses & Video Meetings Walkthrough',
      description:
        'Preview of CoVideo multi-participant HD video conferencing, live analytics presentation mode, interactive whiteboard, and real-time reactions.',
      thumbnailUrl: OG_IMAGE_URL,
      contentUrl: OG_VIDEO_URL,
      uploadDate: '2026-12-10T00:00:00Z',
      duration: 'PT9.5S',
    },
  };

  const graph = [organization, website, softwareApp];

  if (seo.indexable && viewKey !== 'dashboard') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: seo.title.split(' — ')[0], item: pageUrl },
      ],
    });
  }

  if (viewKey === 'features' || viewKey === 'how-it-works') {
    graph.push({
      '@type': 'HowTo',
      name: 'How to Host a Live Masterclass or Video Meeting on CoVideo',
      description: 'Start an encrypted browser-native video session in four quick steps.',
      step: HOW_TO_STEPS.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  }

  if (viewKey === 'faq' || viewKey === 'pricing') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  if (viewKey === 'contact') {
    graph.push({
      '@type': 'ContactPage',
      name: seo.title,
      url: pageUrl,
      mainEntity: { '@id': `${BASE_URL}/#organization` },
    });
  } else if (viewKey === 'about') {
    graph.push({
      '@type': 'AboutPage',
      name: seo.title,
      url: pageUrl,
      mainEntity: { '@id': `${BASE_URL}/#organization` },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
