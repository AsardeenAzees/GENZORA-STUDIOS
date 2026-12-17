import { describe, it, expect } from 'vitest';
import {
  business,
  safeSocial,
  safeUrl,
  validEmail,
  publicationMode,
  canPlay,
} from '../../src/config/business';
import { photos } from '../../src/lib/photos';
import { matches, normalizeFilters } from '../../src/lib/filter';
import { availableCollections, routes, seo, validateLaunch } from '../../src/lib/site';
import { moodById, moods } from '../../src/config/moods';

describe('Publication controls', () => {
  it('uses a conservative mode and does not need owner data to preview', () => {
    expect(publicationMode('production')).toBe('preview');
    expect(publicationMode('development')).toBe('development');
    expect(publicationMode('launch')).toBe('launch');
    expect(validateLaunch(business, [], 'preview')).toEqual([]);
  });
  it('rejects missing contacts, incomplete rights and unverified content', () => {
    const empty = {
      ...business,
      whatsapp: '',
      canonical: '',
      approvals: { business: false, media: false },
    };
    const errors = validateLaunch(empty, [], 'launch').join(' ');
    expect(errors).toMatch(/canonical/);
    expect(errors).toMatch(/WhatsApp/);
    expect(errors).toMatch(/approval/);
    expect(errors).toMatch(/photography metadata/);
  });
  it('accepts complete data and detects missing labels, invalid services and placeholders', () => {
    const approved = {
      ...business,
      canonical: 'https://studio.test',
      whatsapp: '+12025550111',
      approvals: { business: true, media: true },
    };
    expect(validateLaunch(approved, photos, 'launch')).toEqual([]);
    const changed = { ...approved, services: [], travel: 'TBD' };
    const errors = validateLaunch(changed, [{ ...photos[0], caption: '' }], 'launch').join(' ');
    expect(errors).toMatch(/metadata/);
    expect(errors).toMatch(/at least one/);
    expect(errors).toMatch(/placeholder/);
  });
  it('rejects malformed links and impersonation domains', () => {
    for (const s of ['javascript:void(0)', 'https://admin@studio.test', 'http://studio.test', 'bad'])
      expect(safeUrl(s)).toBe(false);
    expect(safeSocial('Instagram', 'https://www.instagram.com/portfolio')).toBe(true);
    expect(safeSocial('Instagram', 'https://instagram.com.evil.test/portfolio')).toBe(false);
    expect(validEmail('hello@studio.test')).toBe(true);
    expect(validEmail('contact\n@host')).toBe(false);
  });
  it('only exposes audio after opt-in configuration with approved local files', () => {
    const enabled = {
      ...business,
      features: { ...business.features, audio: true },
      audio: {
        file: '/audio/theme.mp3',
        verified: true,
        author: 'Test',
        source: 'https://studio.test/track',
        title: 'Theme',
        license: 'Original',
      },
    };
    expect(canPlay(enabled)).toBe(true);
    expect(canPlay({ ...enabled, audio: { ...enabled.audio, file: '../audio/bad.mp3' } })).toBe(false);
    expect(canPlay({ ...enabled, features: { ...enabled.features, audio: false } })).toBe(false);
  });
  it('assembles absolute metadata and unique static URLs', () => {
    const meta = seo('Portraits', '/portfolio/portraits/', 'https://studio.test');
    expect(meta.title).toBe('Portraits | Genzora Studios');
    expect(meta.canonical).toBe('https://studio.test/portfolio/portraits/');
    expect(meta.image).toBe('https://studio.test/brand/share.png');
    expect(new Set(routes).size).toBe(routes.length);
    expect(seo('Unknown', '/', '').canonical).toBeUndefined();
  });
});
describe('Exploration', () => {
  it('has reachable collections, style references and a unique mood vocabulary', () => {
    for (const c of availableCollections)
      expect(photos.some((p) => p.collection === c.slug)).toBe(true);
    for (const m of moods) expect(moodById(m.id)).toBe(m);
    expect(moodById('invalid')).toBeUndefined();
  });
  it('filters independently and resets bad options', () => {
    const a = { service: 'weddings', subcategory: 'Reception', moods: ['warm'] };
    const b = { service: 'events', subcategory: 'Festival', moods: ['flash'] };
    const f = normalizeFilters(new URLSearchParams('service=events&mood=warm&occasion=Reception'), [
      a,
      b,
    ]);
    expect(f.occasion).toBe('');
    expect([a, b].filter((p) => matches(p, f))).toHaveLength(0);
    const invalid = normalizeFilters(new URLSearchParams('service=unknown&mood=unknown'), []);
    expect([a, b].filter((p) => matches(p, invalid))).toHaveLength(2);
  });
});
