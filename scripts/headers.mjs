import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Hash Astro's inline bundles after minification. Browsers normalize CRLF in HTML.
/** @param {string[]} documents */
function inlineHashes(documents) {
  const scripts = new Set();
  const styles = new Set();
  for (const html of documents) {
    for (const [, tag, attrs, content] of html.matchAll(
      /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi,
    )) {
      if (!content || /\btype=["']application\/(?:ld\+)?json["']/i.test(attrs)) continue;
      const hash = createHash('sha256').update(content.replace(/\r\n?/g, '\n')).digest('base64');
      const hashes = tag.toLowerCase() === 'script' ? scripts : styles;
      hashes.add(`'sha256-${hash}'`);
    }
  }
  return { scripts, styles };
}

/**
 * @param {string[]} documents
 * @param {string} [mode]
 * @param {string} [branch]
 */
export function createHeaders(documents, mode, branch) {
  const launch = mode === 'launch';
  if (launch && branch !== undefined && branch !== 'main') {
    throw new Error('Cloudflare public launch builds must run on main.');
  }
  const { scripts, styles } = inlineHashes(documents);
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "connect-src 'self'",
    "font-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    ["script-src 'self'", ...scripts].join(' '),
    "script-src-attr 'none'",
    ["style-src 'self'", ...styles].join(' '),
    // Per-photo focal positions and interactive CSS variables.
    "style-src-attr 'unsafe-inline'",
  ].join('; ');
  const lines = [
    '/*',
    `  Content-Security-Policy: ${policy}`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: no-referrer',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    ...(launch ? [] : ['  X-Robots-Tag: noindex, nofollow']),
    '',
    // Only Astro's fingerprinted files are immutable. Other files retain ETag revalidation.
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ];
  if (lines.some((line) => line.length > 2000)) {
    throw new Error(
      'Cloudflare header line exceeds 2,000 characters. Extract inline bundles to external files.',
    );
  }
  return lines.join('\n');
}

if (import.meta.main) {
  const documents = [];
  let count = 0;
  for (const file of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
    if (file === '_headers' || file === '_redirects') continue;
    const path = join('dist', file);
    const stat = statSync(path);
    if (!stat.isFile()) continue;
    if (++count > 20_000) throw new Error('More than 20,000 static files on Workers Free.');
    if (stat.size > 25 * 1024 * 1024) throw new Error(`${file} exceeds the 25 MiB static asset limit.`);
    if (file.endsWith('.html')) documents.push(readFileSync(path, 'utf8'));
  }
  const headers = createHeaders(documents, process.env.PUBLICATION_MODE, process.env.WORKERS_CI_BRANCH);
  writeFileSync('dist/_headers', headers);
  console.log(
    `Generated Cloudflare headers for ${documents.length} HTML pages, ${count} static files total.`,
  );
}
