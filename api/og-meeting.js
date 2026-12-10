const BASE_URL = 'https://covideo.vercel.app';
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

function sanitizeRoomId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 80);
}

/**
 * Serverless crawler Open Graph handler for shared /meeting/:roomId and /room/:roomId URLs.
 * Normal browsers continue receiving the edge-cached SPA via vercel.json header matching.
 */
module.exports = function handler(req, res) {
  const queryRoom = req.query && req.query.roomId;
  const pathMatch = String(req.url || '').match(/\/(?:meeting|room)\/([^/?#]+)/i);
  const roomId = sanitizeRoomId(queryRoom || (pathMatch ? pathMatch[1] : ''));

  const hasRoom = Boolean(roomId);
  const safeRoom = escapeHtml(roomId);
  const roomUrl = hasRoom ? `${BASE_URL}/meeting/${encodeURIComponent(roomId)}` : `${BASE_URL}/`;
  const oembedUrl = `${BASE_URL}/api/oembed?url=${encodeURIComponent(roomUrl)}&format=json`;

  const title = hasRoom
    ? `Join Live Room: ${safeRoom} — CoVideo`
    : 'Join Live Encrypted Meeting — CoVideo';
  const description = hasRoom
    ? `You are invited to join encrypted 1080p meeting room "${safeRoom}" on CoVideo. Connect instantly in your browser with live chat and zero downloads.`
    : 'Join an encrypted 1080p CoVideo meeting room instantly in your browser with live chat and zero downloads.';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="theme-color" content="#1E2761" />
  <link rel="canonical" href="${escapeHtml(roomUrl)}" />
  <link rel="alternate" type="application/json+oembed" title="${title}" href="${escapeHtml(oembedUrl)}" />
  <link rel="icon" type="image/svg+xml" href="${BASE_URL}/favicon.svg?v=3" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="CoVideo" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:url" content="${escapeHtml(roomUrl)}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${OG_MEETING_IMAGE_URL}" />
  <meta property="og:image:secure_url" content="${OG_MEETING_IMAGE_URL}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Join encrypted CoVideo live meeting room directly in your browser" />

  <meta property="og:video" content="${OG_VIDEO_URL}" />
  <meta property="og:video:url" content="${OG_VIDEO_URL}" />
  <meta property="og:video:secure_url" content="${OG_VIDEO_URL}" />
  <meta property="og:video:type" content="video/mp4" />
  <meta property="og:video:width" content="1280" />
  <meta property="og:video:height" content="720" />
  <meta property="og:video:alt" content="CoVideo live meeting room preview" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${escapeHtml(roomUrl)}" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${OG_MEETING_IMAGE_URL}" />
  <meta name="twitter:image:alt" content="Join encrypted CoVideo live meeting room directly in your browser" />
</head>
<body style="font-family:system-ui,sans-serif;background:#1E2761;color:#fff;padding:40px;text-align:center;">
  <h1>${title}</h1>
  <p>${description}</p>
  <p><a href="${escapeHtml(roomUrl)}" style="color:#FF5A36;font-weight:bold;">Open Meeting Room</a></p>
</body>
</html>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(html);
};
