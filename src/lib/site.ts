import { business, safeSocial, safeUrl, validEmail, canPlay, type Mode } from '../config/business';
import { validateServices, visibleServices } from '../config/services';
import { collections } from '../config/collections';
import { photos, validatePhotos, type Photo } from './photos';
import { normalizePhone } from './inquiry';
import { existsSync } from 'node:fs';

export const hasSamples = photos.some((p) => p.ownership !== 'studio');
export const availableCollections = collections.filter((c) =>
  photos.some((p) => p.collection === c.slug),
);
export function validateLaunch(b: typeof business, images: Photo[], mode: Mode = b.mode) {
  const issues: string[] = [];
  if (mode !== 'launch') return issues;
  if (!safeUrl(b.canonical) || new URL(b.canonical).origin !== b.canonical)
    issues.push('Set the canonical HTTPS origin without trailing slash');
  if (!normalizePhone(b.whatsapp)) issues.push('Verify the international WhatsApp number');
  if ((b.phone && !normalizePhone(b.phone)) || (b.email && !validEmail(b.email)))
    issues.push('Invalid phone or email');
  if (Object.entries(b.socials).some(([label, url]) => url && !safeSocial(label, url)))
    issues.push('Invalid social URL');
  if (!b.approvals.business || !b.approvals.media)
    issues.push('Owner approval required for all claims and image permissions');
  if (
    !b.seo.title.trim() ||
    !b.seo.description.trim() ||
    /\b(lorem ipsum|example\.(com|org|net)|placeholder|TODO|TBD)\b/i.test(JSON.stringify([b, images]))
  )
    issues.push('Incomplete metadata or unresolved placeholder');
  if (
    !images.length ||
    images.some(
      (p) =>
        !p.caption ||
        !p.alt ||
        !p.author ||
        !p.width ||
        !p.height ||
        !p.moods.length ||
        !collections.some((c) => c.slug === p.collection) ||
        !['sample', 'inspiration', 'studio'].includes(p.ownership) ||
        (p.ownership !== 'studio' && (!safeUrl(p.source) || !p.license || !safeUrl(p.licenseUrl))),
    )
  )
    issues.push('Unlabeled or incomplete photography metadata');
  if (b.features.audio && (!canPlay(b) || !existsSync('public' + b.audio.file)))
    issues.push('Verify the local audio file, license and credits');
  if (b.features.analytics || b.features.films)
    issues.push('Implement and review planned features before enabling');
  return [
    ...issues,
    ...validatePhotos(images),
    ...validateServices(
      b.services,
      b.moods.map((m) => m.id),
    ),
  ];
}
export function seo(title: string, path: string, origin = business.canonical) {
  const canonical = safeUrl(origin) ? new URL(path, origin).href : undefined;
  return {
    title: title + ' | ' + business.name,
    canonical,
    image: canonical ? new URL('/brand/share.png', canonical).href : undefined,
  };
}
export const routes = [
  '/',
  '/portfolio/',
  '/about/',
  '/services/',
  '/contact/',
  '/privacy/',
  '/credits/',
  ...availableCollections.map((c) => '/portfolio/' + c.slug + '/'),
  ...visibleServices.map((s) => '/services/' + s.slug + '/'),
];
