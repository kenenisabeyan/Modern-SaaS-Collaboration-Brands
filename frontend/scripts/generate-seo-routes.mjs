import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BASE_URL,
  OG_IMAGE_URL,
  OG_VIDEO_URL,
  VIEW_SEO,
  buildStructuredData,
} from '../src/utils/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const distDir = path.join(frontendRoot, 'dist');
const publicDir = path.join(frontendRoot, 'public');
const rootIndexPath = path.join(distDir, 'index.html');

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function replaceTag(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function renderRouteHtml(templateHtml, viewKey) {
  const seo = VIEW_SEO[viewKey];
  const canonical = `${BASE_URL}${seo.path}`;
  const jsonLd = JSON.stringify(buildStructuredData(viewKey)).replace(/</g, '\\u003c');

  let out = templateHtml;
  out = replaceTag(out, /<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(seo.title)}</title>`);
  out = replaceTag(
    out,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="description"[\s\S]*?>/i,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="robots"[\s\S]*?>/i,
    `<meta name="robots" content="${escapeAttr(seo.robots)}" />`
  );

  const propertyUpdates = [
    ['og:url', canonical],
    ['og:title', seo.title],
    ['og:description', seo.description],
    ['og:image', seo.ogImage],
    ['og:image:secure_url', seo.ogImage],
    ['og:image:alt', seo.ogImageAlt],
  ];
  for (const [prop, val] of propertyUpdates) {
    const re = new RegExp(`<meta\\s+property="${prop}"[\\s\\S]*?>`, 'i');
    out = replaceTag(out, re, `<meta property="${prop}" content="${escapeAttr(val)}" />`);
  }

  const nameUpdates = [
    ['twitter:url', canonical],
    ['twitter:title', seo.title],
    ['twitter:description', seo.description],
    ['twitter:image', seo.ogImage],
    ['twitter:image:alt', seo.ogImageAlt],
  ];
  for (const [name, val] of nameUpdates) {
    const re = new RegExp(`<meta\\s+name="${name}"[\\s\\S]*?>`, 'i');
    out = replaceTag(out, re, `<meta name="${name}" content="${escapeAttr(val)}" />`);
  }

  out = replaceTag(
    out,
    /<script\s+id="covideo-structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="covideo-structured-data" type="application/ld+json">${jsonLd}</script>`
  );

  return out;
}

function buildSitemapXml() {
  const lastmod = new Date().toISOString().split('T')[0];
  const entries = Object.entries(VIEW_SEO).filter(([, cfg]) => cfg.indexable);

  const urlNodes = entries.map(([viewKey, cfg]) => {
    const loc = `${BASE_URL}${cfg.path}`;
    const videoBlock =
      viewKey === 'dashboard'
        ? `
    <video:video>
      <video:thumbnail_loc>${escapeXml(OG_IMAGE_URL)}</video:thumbnail_loc>
      <video:title>${escapeXml('CoVideo Live Masterclasses & Video Meetings Walkthrough')}</video:title>
      <video:description>${escapeXml(cfg.description)}</video:description>
      <video:content_loc>${escapeXml(OG_VIDEO_URL)}</video:content_loc>
      <video:duration>10</video:duration>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>`
        : '';

    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${cfg.changefreq || 'weekly'}</changefreq>
    <priority>${cfg.priority || '0.7'}</priority>${videoBlock}
  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urlNodes.join('\n')}
</urlset>
`;
}

if (!fs.existsSync(rootIndexPath)) {
  console.warn('[generate-seo-routes] dist/index.html missing; skipping.');
  process.exit(0);
}

const templateHtml = fs.readFileSync(rootIndexPath, 'utf8');

// Update root '/' index.html with full @graph schema and write per-route static HTML snapshots
const staticRoutes = ['dashboard', 'features', 'how-it-works', 'pricing', 'faq', 'about', 'contact', 'auth'];
for (const viewKey of staticRoutes) {
  const seo = VIEW_SEO[viewKey];
  const html = renderRouteHtml(templateHtml, viewKey);
  if (seo.path === '/') {
    fs.writeFileSync(rootIndexPath, html, 'utf8');
  } else {
    const slugDir = path.join(distDir, seo.path.replace(/^\/+/, ''));
    fs.mkdirSync(slugDir, { recursive: true });
    fs.writeFileSync(path.join(slugDir, 'index.html'), html, 'utf8');
  }
}

const sitemapXml = buildSitemapXml();
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `[generate-seo-routes] Generated ${staticRoutes.length} SEO route HTML files and sitemap.xml.`
);
