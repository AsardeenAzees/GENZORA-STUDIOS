# Deploying Genzora Studios

The project builds static HTML, fonts, scripts and images into `dist/`. Cloudflare serves the files directly, with no application server, database or Worker script. The following instructions are for the owner when ready to publish. Connecting a repository can immediately put its contents online. A preview URL can be public even when indexing is disabled.

## Validate locally

Use the Node version in `.nvmrc` (24.24.0). In a fresh checkout, run these commands from the repository root.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run verify
npm run test:e2e
npx wrangler deploy --dry-run
npm run preview
```

`verify` runs type checks, unit tests and the production build. `npm run build` checks prepared photographs, runs Astro, then `scripts/headers.mjs`. The default build is an unindexed preview. Stop Astro with Ctrl+C. To exercise Cloudflare routing and headers locally, run `npx wrangler dev --local --port 8787` against the built files. Inspect the site at `http://localhost:8787` and try a deliberately missing URL.

## Connect once

1. Review the [launch checklist](LAUNCH_CHECKLIST.md). Exclude secrets, client originals, restricted files and private contact details from the repository and its history. Create an empty GitHub repository named `genzora-studios`. In VS Code, stage only reviewed files, inspect the changes and commit on `main`. Connect the remote using `git remote add origin <repository-url>`, then run `git push -u origin main`. Check **Actions → Studio CI**. This workflow validates code and browser behavior without Cloudflare credentials.
2. Require pull requests and the **Verify studio website** status check on `main` where [branch protection is available](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Require current branches before merging and restrict bypasses. GitHub Free supports this on public repositories. With a private repository on Free, manually wait for successful checks before merging. Keep private material out of public repositories.
3. On Cloudflare Workers Free, open **Workers & Pages → Create application** and connect GitHub. Authorize the [Workers & Pages application](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/) for this repository only. For an existing Worker, connect under **Settings → Build**. Keep the name identical to `wrangler.jsonc`. Review the settings before the first deployment.

| Workers Builds setting | Value |
| --- | --- |
| Name | `genzora-studios` |
| Root | Repository root |
| Production branch | `main` |
| Build command | `npm ci && npm run verify` |
| Deploy command | `npm run deploy` |
| Preview command for new Worker Previews | `npx wrangler preview` |
| Build variable | `SKIP_DEPENDENCY_INSTALL=1` to install once with `npm ci` |
| Node | Use `.nvmrc` or set `NODE_VERSION=24.24.0` under build variables |
| Asset directory | `./dist` from Wrangler |

GitHub Actions and [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) run independently. Cloudflare starts on a push and does **not** wait for Actions. The merge gate above protects production before the push. Cloudflare also runs its own verification and stops if it fails. Actions never deploys. Keep deployment credentials in the Cloudflare integration. Running `npm run deploy` directly publishes the existing output using Wrangler and bypasses the GitHub gate.

## Branches and publication

For each change, use `git switch -c update-portfolio` from an up-to-date `main`, edit and test. Stage reviewed paths with `git add <paths>`, inspect `git diff --cached`, run `git commit -m "Update portfolio"` and `git push -u origin update-portfolio`. Open a pull request. [Optional preview builds](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) run on non-production branches and consume build minutes. Check the preview URL and CI before merging. On `main`, confirm the deployed commit and active version in Cloudflare.

Initially leave `PUBLICATION_MODE` unset. The production branch will still be unindexed. Once the owner has approved the content, contact details, image permissions and canonical HTTPS origin in `src/config/business.ts`, test locally in PowerShell.

```powershell
$env:PUBLICATION_MODE = 'launch'
npm run verify
Remove-Item Env:PUBLICATION_MODE
```

Only after that succeeds, replace the Cloudflare build command with the following one-line shell command and trigger a new main build.

```sh
export PUBLICATION_MODE=preview && if [ "$WORKERS_CI_BRANCH" = main ]; then export PUBLICATION_MODE=launch; fi && npm ci && npm run verify
```

This uses [Cloudflare's branch variable](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/). Keep the variable managed by Cloudflare. The header script rejects launch mode on a non-main Workers Builds branch. For local preview, rebuild without the launch variable. To return production to unindexed mode, restore the original build command, rebuild and check the headers.

## Hosting behavior and limits

- [Static asset requests](https://developers.cloudflare.com/workers/static-assets/) are [free and unlimited](https://developers.cloudflare.com/workers/platform/pricing/) on the default setup. Keep Workers Caching and paid add-ons off. On Free, keep each [version](https://developers.cloudflare.com/workers/platform/limits/) at or below 20,000 files, each up to 25 MiB. The build checks both limits.
- As checked on 17 December 2026, [Workers Builds Free](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) provides 3,000 minutes per month, one concurrent build, and a 20-minute timeout. Check current limits before enabling more branch builds.
- [Cloudflare routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/) serves directory indexes with trailing slashes and `dist/404.html` with status 404 for missing paths. [Custom headers](https://developers.cloudflare.com/workers/static-assets/headers/) set immutable caching for fingerprinted `/_astro/` files. HTML and replaceable photos keep normal ETag revalidation. The script hashes inline JavaScript and style blocks, allows inline style attributes for photo positioning, and denies framing, inline event handlers and third-party subresources. Avoid CDN features that inject scripts or rewrite HTML after hashing.
- Start with `https://genzora-studios.<account>.workers.dev`. Cloudflare recommends a [custom domain for production](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/). When you own an active zone, add [a domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) under **Settings → Domains & Routes**. Update the canonical origin, rebuild and verify HTTPS. To manage the route in Git, set `"routes": [{ "pattern": "your-owned-hostname", "custom_domain": true }]` in Wrangler. After checking the custom URL, set `"workers_dev": false` if the old hostname is no longer needed.

## Verify the release

1. Open the homepage, one direct gallery URL, contact page and a nonexistent path on the deployed host. Inspect network status, TLS, cache and CSP headers. Check for blocked scripts and styles in developer tools. Verify the WhatsApp destination and draft without sending. Confirm the active commit and test a mobile browser.
2. On preview, verify a [noindex response](https://developers.google.com/search/docs/crawling-indexing/block-indexing) in HTML and `X-Robots-Tag`. On launch, verify indexable public pages have neither restriction, correct canonicals and a reachable sitemap. Keep private material off this public origin.
3. In [Search Console](https://support.google.com/webmasters/answer/9008080?hl=en), verify an owned domain via DNS. For URL-prefix verification on a hosted subdomain, use the supplied HTML meta tag in the shared layout, deploy, verify and retain the tag. [Submit the sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) listed in `/robots.txt` and inspect key URLs. Check social link previews, including the title and image, with the final public URL.
4. Review [Business Profile eligibility](https://support.google.com/business/answer/3038177?hl=en). If eligible, [add or claim and verify](https://support.google.com/business/answer/2911778?hl=en) one accurate listing. Hide a non-customer-facing home address. Keep confirmed service areas and contact details consistent, and publish location-specific galleries only with permission. Discovery and rankings are never guaranteed.

For an incident, use **Deployments** to [roll back](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) to a verified version. Revert or fix the faulty change in Git before the next automatic build.
