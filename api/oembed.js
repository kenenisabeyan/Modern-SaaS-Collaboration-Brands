const BASE_URL = 'https://covideo.vercel.app';
const OG_IMAGE_URL = `${BASE_URL}/og-image.jpg`;
const OG_FEATURES_IMAGE_URL = `${BASE_URL}/og-features.jpg`;
const OG_PRICING_IMAGE_URL = `${BASE_URL}/og-pricing.jpg`;
const OG_MEETING_IMAGE_URL = `${BASE_URL}/og-meeting.jpg`;
const OG_VIDEO_URL = `${BASE_URL}/videos/og-video.mp4`;

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveTargetMetadata(rawUrl) {
  let pathname = '/';
  try {
    const parsed = new URL(rawUrl || `${BASE_URL}/`, BASE_URL);
    pathname = parsed.pathname || '/';
  } catch {
    pathname = '/';
  }

  const roomMatch = pathname.match(/^\/(?:meeting|room)\/([a-zA-Z0-9-]+)/i);
  if (roomMatch) {
    const roomId = roomMatch[1].slice(0, 80);
    return {
      title: `Join Live Room: ${roomId} — CoVideo`,
      thumbnailUrl: OG_MEETING_IMAGE_URL,
      targetUrl: `${BASE_URL}/meeting/${encodeURIComponent(roomId)}`,
      isVideo: false,
    };
  }

  const normalized = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (normalized === '/features' || normalized === '/how-it-works') {
    return {
      title: 'Features — CoVideo | Real-Time Video, Whiteboard & Live Chat',
      thumbnailUrl: OG_FEATURES_IMAGE_URL,
      targetUrl: `${BASE_URL}${normalized}`,
      isVideo: false,
    };
  }
  if (normalized === '/pricing' || normalized === '/faq') {
    return {
      title: 'Pricing — CoVideo | Free, Pro & Enterprise Plans',
      thumbnailUrl: OG_PRICING_IMAGE_URL,
      targetUrl: `${BASE_URL}${normalized}`,
      isVideo: false,
    };
  }

  return {
    title: 'CoVideo — Next-Gen Video Meetings & Masterclasses',
    thumbnailUrl: OG_IMAGE_URL,
    targetUrl: `${BASE_URL}${normalized === '/' ? '/' : normalized}`,
    isVideo: normalized === '/',
  };
}

/**
 * Standard oEmbed v1.0 JSON endpoint for rich Slack/Discord/Notion/CMS embeds.
 */
module.exports = function handler(req, res) {
  const format = String((req.query && req.query.format) || 'json').toLowerCase();
  if (format !== 'json') {
    res.statusCode = 501;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Only JSON oEmbed format is supported' }));
    return;
  }

  const targetUrl = req.query && req.query.url;
  const meta = resolveTargetMetadata(targetUrl);
  const safeTitle = escapeHtml(meta.title);
  const safeUrl = escapeHtml(meta.targetUrl);
  const safeThumb = escapeHtml(meta.thumbnailUrl);

  const html = meta.isVideo
    ? `<video width="1280" height="720" controls playsinline poster="${safeThumb}" style="max-width:100%;border-radius:12px;"><source src="${OG_VIDEO_URL}" type="video/mp4" /><a href="${safeUrl}">${safeTitle}</a></video>`
    : `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:block;max-width:640px;"><img src="${safeThumb}" alt="${safeTitle}" width="1200" height="630" style="width:100%;height:auto;border-radius:12px;" /></a>`;

  const payload = {
    version: '1.0',
    type: meta.isVideo ? 'video' : 'rich',
    provider_name: 'CoVideo',
    provider_url: `${BASE_URL}/`,
    title: meta.title,
    author_name: 'CoVideo',
    author_url: `${BASE_URL}/`,
    cache_age: 3600,
    width: meta.isVideo ? 1280 : 1200,
    height: meta.isVideo ? 720 : 630,
    thumbnail_url: meta.thumbnailUrl,
    thumbnail_width: 1200,
    thumbnail_height: 630,
    html,
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json+oembed; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(payload));
};
