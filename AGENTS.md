# Genzora Studios

- Use Node 24.24, npm ci and strict TypeScript. The site builds to static HTML with Astro. Keep critical content readable without scripts, use native browser APIs and scoped component CSS.
- Use src/config/business.ts for owner information, services.ts for availability, photos.json for licensed or owner-approved media. Never infer credentials, contact data, rights, prices or availability. No client originals, secrets or private galleries in Git.
- Maintain the wordmark, restrained accents, high contrast, keyboard and reduced motion support. Label sample images and retain credit information.
- Run npm run verify, then npm run test:e2e after browser installation. Review desktop and mobile renders. Update docs/QA_REPORT.md with observed results and use docs/LAUNCH_CHECKLIST.md as the release checklist.
- Default to unindexed preview. Only use launch mode with verified data. Never push or deploy without owner authorization.

## GENZORA — LIVING MOTION

- Keep normal Astro document navigation, native scrolling and a fully usable static first frame. Preserve text, links, focus order, sample labels and the inquiry flow when enhancing a section.
- Reuse the [motion controller](src/lib/motion.ts) and [motion styles](src/styles/motion.css). Put `data-motion-zone` on each animated region. Add `data-parallax` only to surfaces using scroll or pointer variables. Keep hit areas stationary and move their decorative contents.
- Both motion switches share a local choice. The operating system's reduced motion setting takes priority. Verify hidden tabs, offscreen regions, open dialogs, low-power rendering, touch and keyboard behavior with any new effect.
- Review the [design system](docs/DESIGN_SYSTEM.md), [brand guide](docs/BRAND_GUIDE.md) and [performance notes](docs/PERFORMANCE.md). Measure actual changing states in a browser and run mobile Lighthouse separately from builds and Playwright.
