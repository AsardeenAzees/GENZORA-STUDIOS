# Genzora Studios

- Use Node 24.24, npm ci and strict TypeScript. The site builds to static HTML with Astro. Keep critical content readable without scripts, use native browser APIs and scoped component CSS.
- Use src/config/business.ts for owner information, services.ts for availability, photos.json for licensed or owner-approved media. Never infer credentials, contact data, rights, prices or availability. No client originals, secrets or private galleries in Git.
- Maintain the wordmark, restrained accents, high contrast, keyboard and reduced motion support. Label sample images and retain credit information.
- Run npm run verify, then npm run test:e2e after browser installation. Review desktop and mobile renders. Update docs/QA_REPORT.md with observed results and use docs/LAUNCH_CHECKLIST.md as the release checklist.
- Default to unindexed preview. Only use launch mode with verified data. Never push or deploy without owner authorization.
