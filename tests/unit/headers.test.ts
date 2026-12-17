import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createHeaders } from '../../scripts/headers.mjs';

describe('Cloudflare static headers', () => {
  it('blocks indexing by default and allows explicit launch only on the production branch in Workers Builds', () => {
    expect(createHeaders([])).toContain('X-Robots-Tag: noindex');
    expect(createHeaders([], 'development')).toContain('X-Robots-Tag: noindex');
    expect(createHeaders([], 'preview', 'main')).toContain('X-Robots-Tag: noindex');
    expect(createHeaders([], 'launch', 'main')).not.toContain('X-Robots-Tag');
    expect(() => createHeaders([], 'launch', 'feature')).toThrow(/main/);
  });

  it('hashes only executable inline scripts and styles once, normalizing line breaks', () => {
    const page = `<script src="/a.js"></script><script type="module">a\r\nb</script>
      <script type="application/ld+json">{}</script><style>.x{color:red}</style>`;
    const headers = createHeaders([page, page]);
    const hash = (source: string) => createHash('sha256').update(source).digest('base64');
    expect(headers.match(/sha256-/g)).toHaveLength(2);
    expect(headers).toContain(`script-src 'self' 'sha256-${hash('a\nb')}'`);
    expect(headers).toContain(`style-src 'self' 'sha256-${hash('.x{color:red}')}'`);
    expect(headers).toContain("script-src-attr 'none'");
    expect(headers).not.toContain('unsafe-eval');
    expect(headers).toContain("frame-ancestors 'none'");
    expect(headers).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
  });

  it('fails before a deploy if inline bundles would overflow the Cloudflare rule limit', () => {
    const pages = Array.from({ length: 40 }, (_, i) => `<script>const value=${i}</script>`);
    expect(() => createHeaders(pages)).toThrow(/2,000/);
  });
});
