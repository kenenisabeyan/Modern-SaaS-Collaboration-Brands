import { BASE_URL, VIEW_SEO, buildOembedUrl, buildRoomSeo, buildStructuredData } from './seoConfig.js';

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

function upsertOembed(canonicalUrl) {
  if (typeof document === 'undefined' || !canonicalUrl) return;
  let link = document.head.querySelector('link[rel="alternate"][type="application/json+oembed"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('type', 'application/json+oembed');
    link.setAttribute('title', 'CoVideo oEmbed Profile');
    document.head.appendChild(link);
  }
  link.setAttribute('href', buildOembedUrl(canonicalUrl));
}

function upsertJsonLd(data) {
  if (typeof document === 'undefined' || !data) return;
  let script = document.getElementById('covideo-structured-data');
  if (!script) {
    script = document.createElement('script');
    script.id = 'covideo-structured-data';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

/** Synchronize document title, canonical link, robots, Open Graph, Twitter, and JSON-LD for the active view. */
export function syncDocumentSeo({ currentView, currentRoomId }) {
  if (typeof document === 'undefined') return;

  const isMeeting = currentView === 'meeting' && currentRoomId;
  const entry = isMeeting ? buildRoomSeo(currentRoomId) : VIEW_SEO[currentView] || VIEW_SEO.dashboard;
  const canonicalUrl = `${BASE_URL}${entry.path}`;

  document.title = entry.title;
  upsertCanonical(canonicalUrl);
  upsertOembed(canonicalUrl);

  upsertMeta('name', 'description', entry.description);
  if (entry.keywords) upsertMeta('name', 'keywords', entry.keywords);
  upsertMeta('name', 'robots', entry.robots);

  upsertMeta('property', 'og:title', entry.title);
  upsertMeta('property', 'og:description', entry.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', entry.ogImage);
  upsertMeta('property', 'og:image:secure_url', entry.ogImage);
  upsertMeta('property', 'og:image:alt', entry.ogImageAlt);

  upsertMeta('name', 'twitter:title', entry.title);
  upsertMeta('name', 'twitter:description', entry.description);
  upsertMeta('name', 'twitter:url', canonicalUrl);
  upsertMeta('name', 'twitter:image', entry.ogImage);
  upsertMeta('name', 'twitter:image:alt', entry.ogImageAlt);

  upsertJsonLd(buildStructuredData(isMeeting ? 'meeting' : currentView, currentRoomId));
}
