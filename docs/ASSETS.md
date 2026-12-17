# Photograph sources and preparation

## Current selection

The preview contains 40 licensed sample photographs in nine collections. Each photograph has a record in [the asset manifest](../src/config/photos.json). The record gives the photographer's display name, original Pexels page, licence link, verification date, ownership label, category, image descriptions and local file details. Those pages listed the photographs as free when reviewed on 17 December 2026. The credits page uses the same records. No featured person is presented as a customer.

Each sample was obtained from the Pexels image CDN at up to 1,800 pixels wide. The 654 local renditions in `public/images` are part of the website. Browsing them does not require a Pexels request. The large WebP path appears under `src` in the manifest. For the other renditions, replace the width with a value in `sizes` and use the extension `.avif`, `.webp` or `.jpg`. The mood tags describe an aesthetic and make no assertions about camera settings.

## Before commercial use

The [Pexels License](https://www.pexels.com/license/) permits use in website designs, including edits. It does not require attribution. Keep the sample labels and credits so a visitor can distinguish a visual reference from studio work. Never present a sample as studio photography, apply a studio watermark to it or imply endorsement.

Read [section 5 of the Pexels terms](https://www.pexels.com/terms-of-service/) before reusing any photograph. The restrictions cover standalone distribution, use in marks, misleading contexts and commercial uses of imagery depicting third-party brands. The public project integrates optimized images into the website. Keep source originals private. Do not offer the sample files for separate download or resale.

The public licence check covers the source photograph. No individual model or property releases were obtained or verified. Before promoting services, review the actual use, people, venue, cultural context, artwork, property and any incidental branding. Replace the samples with approved original work wherever possible. Keep consent records offline. Obtain the appropriate family and guardian permissions for any work involving minors. Never upload confidential material or a private gallery to the static site.

## Add or replace a photograph

1. Keep an approved, high-quality export outside the project or in the ignored `originals/` folder. The preparation command accepts a single still JPEG, PNG, TIFF, WebP or AVIF. Wide panoramas retain their shape. After fitting within 2,160 × 2,160 pixels, the photograph must be at least 480 pixels wide.
2. Edit [photos.json](../src/config/photos.json). To replace an existing photograph, keep its ID if other components refer to it. To add one, copy an entry and choose a unique lowercase ID with hyphens. Use an ID that describes the photograph. Update the fields below and remove the old generated fields from a copied entry.
3. From the project root, run the commands below, substituting your ID and file. Run one import at a time. The import overwrites local renditions with matching names and updates the JSON record.

```sh
npm run media -- wedding-embrace "originals/wedding-embrace.jpg"
npm run media -- --check
npm test
```

4. Review any unlisted files reported by the checker. When a replacement changes dimensions, old widths may remain. Move obsolete renditions out of `public/images` after confirming they are no longer referenced. Repeat the checks and preview the crops on desktop and mobile.
5. Commit the updated manifest and public renditions together. To withdraw a photograph, remove its reference in any featured placements, remove its manifest entry or set `published` to false, and remove every corresponding public rendition. Files under `public/` remain accessible by URL even if the gallery hides them. Review deployment copies and caches for withdrawals.

| Field | What to enter |
| --- | --- |
| `author`, `ownership` | Actual credited creator. Use `studio` only for studio-owned work, `sample` for licensed examples and `inspiration` for other cleared visual references. |
| `license`, `licenseVerified` | Applicable licence or rights statement and the actual date of review, formatted YYYY-MM-DD. |
| `source`, `licenseUrl` | Public HTTPS page for the work and applicable licence. Studio work may use two empty strings. Never use private file paths, access tokens or client links. |
| `alt`, `caption` | Describe the subject for someone who cannot see it. Give the image a short title for the gallery. |
| `focal` | Two whole percentages for horizontal and vertical positioning in cropped layouts. Start with `50% 50%` and lower the second value to favour the top. |
| `collection`, `service`, `subcategory` | Collection slug, service ID and a suitable occasion from [the catalog](../src/config/services.ts). A gallery tag never enables a service. |
| `moods` | One or more IDs from [the style list](../src/config/moods.ts). |
| `order`, `featured`, `published` | Lower numbers come first. Set `featured` for a selected frame. Use `published: true` only for images cleared for public display. |
| `src`, `width`, `height`, `aspectRatio`, `sizes`, `sha256` | Generated by the media command. |

## Processing and verification

[The script](../scripts/media.mjs) uses Sharp to honour EXIF orientation, convert to sRGB, flatten transparency against the dark theme, cap the longest edge and encode without EXIF, IPTC or XMP. It adds 160, 480, 672, 960 and 1,440 pixel options where useful. It detects duplicate largest WebP outputs by SHA-256. Different edits or encoders may produce different hashes, so review near-duplicates visually.

The check reads each public file and verifies dimensions, format and absence of the listed metadata. It also checks the largest WebP digests and reports missing, unreadable and unlisted files. Unit tests check metadata and exercise the preparation script with a synthetic rotated file.

If you have a source JPEG for **every** published record, named exactly `<id>.jpg`, use `npm run media -- --all originals` for a full regeneration. Back up current work first. A bulk import updates records one at a time and stops on error. The stock originals are excluded from this repository. A normal build uses the prepared renditions and needs no bulk import.
