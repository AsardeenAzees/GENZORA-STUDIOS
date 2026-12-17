# Editing the studio website

Open the project folder in VS Code. Save an edit, check it with `npm run dev` and review the actual layout at a phone width and a desktop width. Use `npm run verify` before publishing. The [README](../README.md) explains how to select Node 24.24 on Windows.

## Business and contact settings

Edit [business.ts](../src/config/business.ts). Keep text inside the quotation marks. Leave unknown details empty. Set `approvals.business` or `approvals.media` back to false when corresponding information changes. The launch guard checks that the flags are set, but only the owner can establish accuracy or rights.

| Field | How it is used |
| --- | --- |
| `whatsapp`, `phone` | Use an international number with country code, omitting the domestic trunk prefix. Use the actual studio number. Only the digits go into the link. |
| `email`, `socials` | Enter a plain address and full HTTPS profile URLs. Use domains corresponding to the named services. Empty or invalid links are hidden. |
| `canonical` | The final HTTPS origin, without a path, query or trailing slash. It supplies link previews, canonicals, structured data and the sitemap. |
| `photographer` | Set the name, biography and approved facts. For the portrait, use a published, studio-owned photo ID. Keep credentials and personal details private until verified. |
| `location`, `regions`, `travel`, `languages` | Use confirmed information. A target market alone does not establish service coverage. |
| `tagline` | The homepage splits at the first period followed by a space. Keep both phrases short and check the 320px layout. |
| `seo`, `faqs` | Edit the home title and description or change question and answer pairs. Other page titles and descriptions live in the corresponding route or catalog. |
| `pricing` | Add approved name and price strings. Use amounts consistent with the configured currency and explain inclusions before publishing. |
| `testimonials` | Each entry needs the permitted name and exact quote. Set `approved` only with permission. |
| `stories` | For an approved project, collaboration or behind-the-scenes story, add the type, title, text and a published studio photo ID. |
| `slides` | Order the five homepage photo IDs. The first photograph loads immediately. Check each crop, especially the left-hand text and faces on narrow screens. |

The owner can edit the copy on the About page and its fallback studio narrative in [Studio.astro](../src/components/Studio.astro). New testimonials, stories and pricing appear in the home page process section only if approved. Avoid placing unapproved personal data in a repository.

## Photographs, collections and styles

Use the [asset guide](ASSETS.md) to prepare and credit every image. A typical replacement uses the existing ID and an approved original in the ignored originals folder.

```sh
npm run media -- wedding-embrace "originals/wedding-embrace.jpg"
npm run verify
```

The manifest is [photos.json](../src/config/photos.json). The preparation script writes renditions to `public/images/`. The published flag controls inclusion in pages. Static files remain public even when unlinked. Remove obsolete renditions after checking their IDs. The build reports unlisted outputs so they cannot accidentally pass verification.

- Set `order` to control position. Up to ten featured entries form Selected Frames. Choose a balanced sequence of portrait and landscape shots. The first three matches for each style form the photograph stack.
- Edit [collections.ts](../src/config/collections.ts) to add or rename a collection. Use a stable, unique lowercase URL slug, name, category label and description. Set matching `collection` fields on the photographs. Empty collections have no published route. The first three nonempty entries feature on the home page.
- Keep service IDs, collection slugs and service gallery references aligned for category filters and related links. When introducing a new service, follow the [service guide](SERVICES_GUIDE.md). A custom request remains available for unlisted occasions.
- In [moods.ts](../src/config/moods.ts), update name, description, accessible colour and the related service IDs. Assign photo mood IDs in the manifest and select compatible styles per service. Set `features.frameFinder` to false to remove the style explorer. The portfolio filters remain available.
- Preview the desktop and mobile hero, cropped galleries, modal, service cover, portrait and thumbnail. The first hero has dedicated styling in [Hero.astro](../src/components/Hero.astro) for `amber-light`. Keep its ID on replacement or adapt those selectors. The wide About image uses `courtyard-silhouette`.

## Music, privacy and later additions

Leave music disabled until a verified commercial-use recording exists. Place a local MP3, OGG or M4A in `public/audio/` with a short filename of letters, digits, hyphens or underscores. Populate `audio.file` with its root-relative path, then provide `title`, `author`, public HTTPS `source` and `license`. Keep permission evidence privately. Set `audio.verified` and `features.audio` to true. Check credits, footer playback, pause, mute and error handling. No media should load before a visitor starts playback.

Analytics and films are reserved capabilities. Their launch guard stays closed until a real implementation exists. For videography, first confirm services, permissions and delivery. Add a media type and video-specific metadata, poster, captions, accessible player and inquiry wording. Add static routes only when complete, then update the sitemap, privacy information, tests and feature guard. The same approach applies to a journal, packages and translations. A private album, proofing service or payment system requires authenticated infrastructure outside this public static build.

## Release

Use the [launch checklist](LAUNCH_CHECKLIST.md) and [deployment guide](DEPLOYMENT.md). Before sharing any URL, check the preview for unintended content. Connecting an automatic deployment can make a preview externally accessible even though it is tagged noindex.
