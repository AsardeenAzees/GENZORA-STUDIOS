import {
  existsSync,
  readdirSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { photoUrl, photos, validatePhotos, widths, type Photo } from '../../src/lib/photos';
import manifest from '../../src/config/photos.json';

describe('photography catalog', () => {
  it('keeps the published gallery ordered and the manifest complete', () => {
    expect(validatePhotos(manifest as Photo[])).toEqual([]);
    expect(photos.every((p, i) => p.published && (!i || p.order >= photos[i - 1].order))).toBe(true);
  });

  it('references only local renditions and ships no unlisted media', () => {
    const expected = new Set<string>();
    for (const photo of photos) {
      expect(photoUrl(photo, photo.width, 'webp')).toEqual(photo.src);
      for (const width of widths(photo)) {
        for (const format of ['avif', 'webp', 'jpg'] as const) {
          const url = photoUrl(photo, width, format);
          expect(existsSync('public' + url), 'Missing ' + url).toBe(true);
          expected.add(url);
        }
      }
    }
    const publicFiles = readdirSync('public/images').map((file) => '/images/' + file);
    expect(new Set(publicFiles)).toEqual(expected);
  });

  const invalid: Partial<Photo>[] = [
    { id: '../escape' },
    { sizes: [960, 480] },
    { aspectRatio: -1 },
    { source: 'javascript:alert(1)', ownership: 'sample' },
    { licenseUrl: '', ownership: 'sample' },
    { author: '' },
    { alt: '' },
    { licenseVerified: '2026-02-31' },
    { focal: '130% 12%' },
    { src: '/external.jpg' },
    { moods: ['typo'] },
    { moods: [] },
    { service: 'unknown' },
    { collection: 'unknown' },
  ];
  it.each(invalid)('flags a malformed public entry %j', (changes) => {
    expect(validatePhotos([{ ...photos[0], ...changes }]).length).toBeGreaterThan(0);
  });

  it('rejects repeated assets even when the slugs differ', () => {
    const [first, next] = photos;
    expect(validatePhotos([first, first]).join(' ')).toMatch(/duplicate photo ID/);
    expect(validatePhotos([first, { ...next, sha256: first.sha256 }]).join(' ')).toMatch(
      /duplicate image/,
    );
  });

  it('supports original studio work without a public source URL', () => {
    expect(
      validatePhotos([
        {
          ...photos[0],
          ownership: 'studio',
          license: 'All rights reserved',
          source: '',
          licenseUrl: '',
        },
      ]),
    ).toEqual([]);
  });
});

it('prepares an oriented, metadata-free image and catches broken source and output files', async () => {
  const prefix = resolve(tmpdir(), 'genzora-media-test-');
  const cwd = mkdtempSync(prefix);
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [resolve('scripts/media.mjs'), ...args], { cwd, encoding: 'utf8' });
  try {
    const path = join(cwd, 'src/config/photos.json');
    mkdirSync(join(cwd, 'src/config'), { recursive: true });
    writeFileSync(
      path,
      JSON.stringify([
        { id: 'upright', published: true },
        { id: 'duplicate', published: true },
        { id: 'private', published: false },
      ]),
    );
    const input = join(cwd, 'rotated.jpg');
    await sharp({ create: { width: 640, height: 480, channels: 3, background: '#101012' } })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toFile(input);
    expect(run('private', input).status).not.toBe(0);
    expect(run('upright', path).status).not.toBe(0);
    expect(run('upright', input).status).toBe(0);
    const [prepared] = JSON.parse(readFileSync(path, 'utf8')) as Photo[];
    expect([prepared.width, prepared.height]).toEqual([480, 640]);
    const output = join(cwd, 'public', prepared.src);
    expect((await sharp(readFileSync(output)).metadata()).exif).toBeUndefined();
    expect(run('duplicate', input).stderr).toContain('Duplicate photograph');
    writeFileSync(path, JSON.stringify([prepared]));
    expect(run('--check').status).toBe(0);
    rmSync(output);
    expect(run('--check').stderr).toContain('missing or unreadable');
  } finally {
    if (resolve(cwd).startsWith(prefix)) rmSync(cwd, { recursive: true, force: true, maxRetries: 3 });
  }
}, 30_000);
