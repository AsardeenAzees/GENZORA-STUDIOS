# Genzora Studios

An independent photography studio website built with static Astro, strict TypeScript, native CSS and SVG. The site opens in English with an unindexed collection of credited sample work. No external API, account or database is needed to run it.

## Photography rights

The preview integrates credited photographs under the [Pexels License](https://www.pexels.com/license/). The photographs remain subject to their own terms and are excluded from any code license. See the [manifest](src/config/photos.json) for photographers and source pages. Do not redistribute these photographs as a standalone collection or represent them as studio work. Keep private originals and client galleries outside this public repository.

## Local development

Use Node 24.24.0 and npm. The required version is in `.nvmrc`. Open the repository folder in VS Code.

```sh
npm ci
npm run dev
```

Open the URL Astro prints, normally [localhost:4321](http://localhost:4321/). On the original Windows workstation, a project-local Node installation is also available. If the system version is older, first run the following in the current PowerShell terminal. This changes only that terminal's path.

```powershell
$env:Path = "$(Get-Location)\.local\node_modules\node-win-x64\bin;$env:Path"
node --version
```

The ignored `.local` folder is not part of a fresh checkout. Use Node 24.24.0 from a local version manager there.

## Owner updates

| Goal | Edit or read |
| --- | --- |
| Enter contact channels, location, approved claims and homepage slide order | [Business configuration](src/config/business.ts) |
| Select service visibility, occasion names and inquiry prompts | [Service catalog](src/config/services.ts) and [service guide](docs/SERVICES_GUIDE.md) |
| Replace a photo and generate its sizes | [Photo manifest](src/config/photos.json) and [asset guide](docs/ASSETS.md) |
| Change collections or Find Your Frame | [Collections](src/config/collections.ts), [moods](src/config/moods.ts) and [content guide](docs/CONTENT_GUIDE.md) |
| Change visual identity or page styles | [Brand guide](docs/BRAND_GUIDE.md) and [design system](docs/DESIGN_SYSTEM.md) |
| Review tests, limits and launch | [QA report](docs/QA_REPORT.md), [launch checklist](docs/LAUNCH_CHECKLIST.md) and [deployment](docs/DEPLOYMENT.md) |

## Validate a change

```sh
npm run verify
npx playwright install chromium firefox webkit
npm run test:e2e
npm run preview
```

`verify` checks types, runs Vitest, checks media and builds HTML plus Cloudflare headers into `dist/`. Playwright starts its own preview at port 4322. Run the tests in preview mode. Use `npm run media -- --check` for image validation and `npm run brand` to regenerate logo exports. Review dependency updates using `npm audit`. The lockfile pins the tested versions. A CSS selector parser override for Astro’s build-time SVG tooling addresses published advisories. Recheck its compatibility with SVGO when upgrading Astro and remove it when the upstream dependency is patched.

## Architecture

- Static paths come from the published services and nonempty collections. Gallery images, captions, links and inquiry context are HTML. Browser scripts add filtering, a native dialog, a slideshow, style discovery and local message assembly.
- The opening layout uses a photograph and real typography. CSS 3D transforms give the style finder depth with no WebGL dependency. CSS and native browser APIs cover the interaction needs without a framework runtime.
- Prepared assets live in `public/`. Originals, unpublished client work and releases belong outside the site. The service catalog and image rights use separate publication settings.
- The form produces text locally. WhatsApp click-to-chat is hidden without a valid configured destination. No message is sent automatically. Pricing, testimonials, music, films and analytics are disabled initially.
- Default builds are previews. Launch mode fails when required owner data, approvals or metadata are missing. Review the checklist before switching. This repository is ready to connect to GitHub and Cloudflare. Connecting or deploying requires owner authorization.
