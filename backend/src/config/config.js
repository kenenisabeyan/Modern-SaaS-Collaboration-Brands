import dotenv from 'dotenv';

dotenv.config();

// Parse CORS origins from comma-separated string, with automatic localhost and deployment host support
function parseCorsOrigins() {
  const corsOrigin = process.env.CORS_ORIGIN;
  const isDev = (process.env.NODE_ENV || 'development') === 'development';
  
  if (corsOrigin && corsOrigin.trim() === '*') return true;
  
  const origins = corsOrigin
    ? corsOrigin.split(',').map(origin => origin.trim()).filter(Boolean)
    : [];

  return (origin, callback) => {
    // Allow non-browser requests (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);

    // Exact match in configured origins
    if (origins.includes(origin)) {
      return callback(null, true);
    }

    // Wildcard matching (e.g. https://*.vercel.app)
    const matchesWildcard = origins.some((allowed) => {
      if (allowed.includes('*')) {
        const pattern = new RegExp('^' + allowed.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$');
        return pattern.test(origin);
      }
      return false;
    });
    if (matchesWildcard) return callback(null, true);

    // Automatically allow any Vercel domain (*.vercel.app) or Render domain (*.onrender.com)
    if (/^https?:\/\/([a-zA-Z0-9._-]+\.)?vercel\.app$/.test(origin) || /^https?:\/\/([a-zA-Z0-9._-]+\.)?onrender\.com$/.test(origin)) {
      return callback(null, true);
    }

    // In development mode, automatically allow any localhost or 127.0.0.1 port (e.g. 5173, 5174, 5175, etc.)
    if (isDev && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }

    // Fallback if no specific origins are defined: allow request origin
    if (origins.length === 0) {
      return callback(null, true);
    }

    return callback(null, false);
  };
}

const DEFAULT_STUN_URLS = [
  'stun:stun.l.google.com:19302',
  'stun:stun1.l.google.com:19302',
  'stun:stun2.l.google.com:19302',
];

function splitCsv(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseIceServers() {
  const stunUrls = splitCsv(process.env.STUN_URLS);
  const servers = [{ urls: stunUrls.length > 0 ? stunUrls : DEFAULT_STUN_URLS }];

  const turnUrls = splitCsv(process.env.TURN_URLS);
  if (turnUrls.length > 0) {
    const turnEntry = { urls: turnUrls };
    if (process.env.TURN_USERNAME) turnEntry.username = process.env.TURN_USERNAME;
    if (process.env.TURN_CREDENTIAL) turnEntry.credential = process.env.TURN_CREDENTIAL;
    servers.push(turnEntry);
  }

  return servers;
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  database: {
    url: process.env.DATABASE_URL || 'sqlite://./database.sqlite',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiry: process.env.JWT_EXPIRY || '24h',
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: '/api/auth/google/callback',
  },
  rtc: {
    iceServers: parseIceServers(),
  },
  security: {
    authRateLimitWindowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || String(15 * 60 * 1000), 10),
    authRateLimitMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '25', 10),
  },
  cors: {
    origin: parseCorsOrigins(),
  },
};

console.log('[Config] CORS Origin:', config.cors.origin);
console.log('[Config] Port:', config.port);
console.log('[Config] Environment:', config.nodeEnv);

export default config;
