# Genzora Studios verification

17 December 2026 · Windows · Node 24.24.0 · Astro 7.5.2 · preview publication mode

**Local preview passed verification. Public launch remains blocked.** A separate `PUBLICATION_MODE=launch` build stopped on missing canonical origin, WhatsApp number and explicit business and media approvals, as intended. This did not replace the verified preview output.

## Automated checks

| Check | Observed result |
| --- | --- |
| `npm run verify` | Passed. Astro checked 48 files with zero errors, warnings or hints. Vitest passed 38 tests across four files. The static build produced 26 HTML pages, including the custom 404. |
| Media integrity | Passed for 40 photographs, 654 AVIF, WebP and JPEG files. The preparer test covers rotation, metadata removal, invalid input, a duplicate and a missing file. |
| `npm run test:e2e` | Playwright 1.66.0 passed 51 tests in 2.6 minutes. Seventeen tests ran in each of Chromium, Firefox and WebKit with no skips. |
| Accessibility | Axe WCAG A and AA rules reported no violations in the tested states. Each engine scanned the landing page, archive, collection, services, service detail, contact, about, privacy, credits, 404 and an open gallery. |
| Static references | A separate output scan found 124 unique root-relative href and src destinations with zero missing files. The media integrity check covers the generated responsive widths. |
| Dependencies | `npm audit` reported zero known vulnerabilities. A verified CSS parser override removed four moderate findings in the build tooling. A test SVG with styled selectors successfully passed through SVGO. |
| Cloudflare | Wrangler 4.175.0 accepted the final static output in a dry run. No upload occurred. Local Wrangler verification checked redirects, direct paths, custom 404 status, CSP, noindex and cache rules on the initial full build. The final build regenerated the hashes and reran the header unit tests. |

## Browser and visual checks

The route tests cover all 25 ordinary pages and a missing service. They verify distinct titles, descriptions and preview indexing controls. The interaction tests cover the identity sequence, repeat visits, reduced motion, desktop and touch navigation, rapid input, unavailable images, slow full image delivery, style selection and clearing, filtered inquiry transfer, customer validation, copy fallback, custom and Poruwa inquiries, direct sharing fallback, back navigation, dialog focus restoration, arrow keys, Escape, zoom and synthetic swipe events. Core navigation and direct photograph links worked without JavaScript.

The inquiry tests simulate WhatsApp navigation and clipboard behavior without contacting a recipient. Audio controls are tested using an isolated HTML fixture and a simulated media interface, including failure. No audio file ships. The site uses CSS perspective and never creates a WebGL context.

All engines ran a horizontal overflow check on eight route types at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels wide and 844 × 390 landscape. Chromium desktop and mobile screenshots of all primary route types, a collection, a service and the 404 were reviewed. Additional checks covered 320px and desktop service pages, the gallery, mood stack, filter controls and the form. Fixes included narrow-screen button wrapping, photo sizing, visible label and accessible name alignment, font-related layout shifts and mobile keyboard order. Very short viewports may require scrolling to see the complete hero controls.

## Mobile lab measurements

Three sequential Lighthouse 13.9.0 runs against the final built homepage at `http://127.0.0.1:4322/` using Astro preview and headless Chrome for Testing 160 on Windows. The mobile profile used 412 × 823 CSS pixels, a 1.75 device scale factor, simulated 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. Scores are out of 100.

| Run | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | Blocking time | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 100 | 100 | 100 | 66 | 1.1 s | 1.9 s | 0 | 40 ms | 348 KiB |
| B | 99 | 100 | 100 | 66 | 1.1 s | 1.9 s | 0 | 0 ms | 348 KiB |
| C | 100 | 100 | 100 | 66 | 1.1 s | 1.9 s | 0 | 0 ms | 345 KiB |

The preview SEO score falls short of the public target because the site deliberately returns noindex. The final reports show crawlability as the failed scored SEO audit. Repeat on the owner-approved public URL. No field INP, real-user Core Web Vitals or ranking claims can be inferred from these runs.

The opening AVIF transferred 32,740 bytes on this profile. The inline executable scripts together compressed to approximately 2.5 KiB with gzip when measured separately from the HTML. There was no separate initial JavaScript download. Earlier measurements varied under local load. The initial 785 KiB load and 3.1 s LCP led to smaller image sizes, restrained off-screen animation, deferred layout and font preloads. Lighthouse still identifies possible image savings of about 59 KiB and blocking CSS. Review again after changing the photography or domain.

To reproduce, install the Playwright browsers, run a preview build, start `npm run preview -- --port 4322` and use a second terminal with the same Node version.

```powershell
$env:CHROME_PATH = node -p "require('playwright').chromium.executablePath()"
npx lighthouse http://127.0.0.1:4322/ --chrome-flags="--headless --disable-extensions" --output=json --output-path=lighthouse-home.json
```

## Remaining verification

No blocking defect was observed in the tested preview. No physical phones, assistive technology user sessions, customer research, real contacts, real soundtrack, remote CI, hosted release or search listing were verified. Automated scans do not establish full WCAG conformance. The owner must review commercial photography rights, claims, service coverage and launch settings. See the [launch checklist](LAUNCH_CHECKLIST.md) and [deployment guide](DEPLOYMENT.md).
