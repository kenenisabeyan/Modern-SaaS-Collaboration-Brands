import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BASE_URL,
  FAQ_ITEMS,
  HOW_TO_STEPS,
  OG_IMAGE_URL,
  OG_VIDEO_URL,
  VIEW_SEO,
  buildOembedUrl,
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

function buildNoscriptBlock(viewKey, seo) {
  const navLinks = Object.values(VIEW_SEO)
    .filter((v) => v.indexable)
    .map((v) => `<a href="${escapeAttr(v.path)}">${escapeXml(v.title.split(' — ')[0])}</a>`)
    .join(' | ');

  let extra = '';
  if (viewKey === 'features' || viewKey === 'how-it-works') {
    extra = `<ol>${HOW_TO_STEPS.map((s) => `<li><strong>${escapeXml(s.name)}</strong>: ${escapeXml(s.text)}</li>`).join('')}</ol>`;
  } else if (viewKey === 'pricing' || viewKey === 'faq') {
    extra = `<dl>${FAQ_ITEMS.map((f) => `<dt>${escapeXml(f.q)}</dt><dd>${escapeXml(f.a)}</dd>`).join('')}</dl>`;
  }

  return `<noscript><main style="max-width:760px;margin:40px auto;font-family:sans-serif;color:#1E2761;"><h1>${escapeXml(
    seo.title
  )}</h1><p>${escapeXml(seo.description)}</p>${extra}<nav>${navLinks}</nav></main></noscript>`;
}

function renderRouteHtml(templateHtml, viewKey) {
  const seo = VIEW_SEO[viewKey];
  const canonical = `${BASE_URL}${seo.path}`;
  const oembedHref = buildOembedUrl(canonical);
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
    /<link[^>]*type="application\/json\+oembed"[^>]*>/i,
    `<link rel="alternate" type="application/json+oembed" title="CoVideo oEmbed Profile" href="${escapeAttr(
      oembedHref
    )}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="description"[\s\S]*?>/i,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`
  );
  if (seo.keywords) {
    out = replaceTag(
      out,
      /<meta\s+name="keywords"[\s\S]*?>/i,
      `<meta name="keywords" content="${escapeAttr(seo.keywords)}" />`
    );
  }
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

  out = out.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
  out = out.replace('</body>', `    ${buildNoscriptBlock(viewKey, seo)}\n  </body>`);

  return out;
}

function buildSitemapXml() {
  const lastmod = new Date().toISOString().split('T')[0];
  const entries = Object.entries(VIEW_SEO).filter(([, cfg]) => cfg.indexable);

  const urlNodes = entries.map(([viewKey, cfg]) => {
    const loc = `${BASE_URL}${cfg.path}`;
    const imageBlock = `
    <image:image>
      <image:loc>${escapeXml(cfg.ogImage)}</image:loc>
      <image:title>${escapeXml(cfg.title)}</image:title>
      <image:caption>${escapeXml(cfg.ogImageAlt)}</image:caption>
    </image:image>`;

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
    <priority>${cfg.priority || '0.7'}</priority>${imageBlock}${videoBlock}
  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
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

// Write flat <slug>.html snapshots matching Vercel cleanUrls:true + trailingSlash:false (zero 308 redirect chain)
const staticRoutes = ['dashboard', 'features', 'how-it-works', 'pricing', 'faq', 'about', 'contact', 'auth'];
for (const viewKey of staticRoutes) {
  const seo = VIEW_SEO[viewKey];
  const html = renderRouteHtml(templateHtml, viewKey);
  if (seo.path === '/') {
    fs.writeFileSync(rootIndexPath, html, 'utf8');
  } else {
    const slug = seo.path.replace(/^\/+/, '');
    const legacyDir = path.join(distDir, slug);
    if (fs.existsSync(legacyDir) && fs.statSync(legacyDir).isDirectory()) {
      fs.rmSync(legacyDir, { recursive: true, force: true });
    }
    fs.writeFileSync(path.join(distDir, `${slug}.html`), html, 'utf8');
  }
}

const sitemapXml = buildSitemapXml();
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `[generate-seo-routes] Generated ${staticRoutes.length} flat SEO HTML files and image+video sitemap.xml.`
);
