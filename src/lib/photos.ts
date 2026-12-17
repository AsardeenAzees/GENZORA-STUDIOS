import manifest from '../config/photos.json';
import { safeUrl } from '../config/business';
import { collections } from '../config/collections';
import { services } from '../config/services';
import { moodById } from '../config/moods';

export interface Photo {
  id: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  licenseVerified: string;
  ownership: 'sample' | 'studio' | 'inspiration';
  alt: string;
  caption: string;
  focal: string;
  service: string;
  subcategory: string;
  moods: string[];
  collection: string;
  order: number;
  featured: boolean;
  published: boolean;
  src: string;
  width: number;
  height: number;
  aspectRatio: number;
  sizes: number[];
  sha256: string;
}

export const widths = (photo: Photo): number[] => photo.sizes;
export const photoUrl = (photo: Photo, width: number, format: 'avif' | 'webp' | 'jpg') =>
  '/images/' + photo.id + '-' + width + '.' + format;

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const focal = /^(?:100|\d{1,2})% (?:100|\d{1,2})%$/;
function validDate(value: string): boolean {
  const date = new Date(value);
  return date.getTime() <= Date.now() && date.toISOString().slice(0, 10) === value;
}

/** Validates public metadata. The media command also checks physical files. */
export function validatePhotos(entries: Photo[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const hashes = new Set<string>();
  for (const p of entries) {
    const label = p.id || '(missing id)';
    if (!p.id || !slug.test(p.id) || ids.has(p.id))
      errors.push('Invalid or duplicate photo ID ' + label);
    ids.add(p.id);
    if (typeof p.published !== 'boolean') errors.push('Missing publication status for ' + label);
    if (!p.published) continue;
    if (
      ![p.author, p.license, p.alt, p.caption, p.subcategory].every((s) => s?.trim()) ||
      !Number.isFinite(p.order) ||
      typeof p.featured !== 'boolean' ||
      !focal.test(p.focal)
    )
      errors.push('Incomplete photo metadata for ' + label);
    if (
      !['studio', 'sample', 'inspiration'].includes(p.ownership) ||
      !validDate(p.licenseVerified) ||
      [p.source, p.licenseUrl].some((url) => (p.ownership === 'studio' && !url ? false : !safeUrl(url)))
    )
      errors.push('Check rights, source and verification date for ' + label);
    if (
      !collections.some((c) => c.slug === p.collection) ||
      !services.some((s) => s.id === p.service) ||
      !Array.isArray(p.moods) ||
      !p.moods.length ||
      p.moods.some((m) => !moodById(m))
    )
      errors.push('Unknown collection, service or photography style for ' + label);
    if (
      ![p.width, p.height].every((w) => Number.isInteger(w) && w > 0) ||
      !Array.isArray(p.sizes) ||
      p.sizes.at(-1) !== p.width ||
      p.sizes.some((w, i) => !Number.isInteger(w) || w <= (p.sizes[i - 1] ?? 0)) ||
      p.src !== photoUrl(p, p.width, 'webp') ||
      p.aspectRatio !== p.width / p.height
    )
      errors.push('Run the media preparation script for ' + label);
    if (!/^[a-f0-9]{64}$/.test(p.sha256) || hashes.has(p.sha256))
      errors.push('Missing or duplicate image digest for ' + label);
    hashes.add(p.sha256);
  }
  return errors;
}

export const photos = (manifest as Photo[])
  .filter((p) => p.published)
  .sort((a, b) => a.order - b.order);
