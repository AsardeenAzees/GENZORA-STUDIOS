# Living Motion performance

## 20 December 2026 · Mobile lab

Local Astro static preview, Windows, Node 24.24.0, Lighthouse 13.9.0 and the Playwright Chrome 160 binary. The original build already included the owner’s contact details. All four measurements used the homepage on the same machine with a cold browser profile, 412 × 823 CSS pixels, 1.75 device scale, 150 ms simulated round-trip time, 1,638.4 Kbps and simulated 4× CPU slowdown. The three final runs were sequential and finished before the cross-browser suite started.

| Build | Performance | Accessibility | Best practices | LCP | FCP | TBT | CLS | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before | 96 | 100 | 100 | 1.9 s | 1.1 s | 200 ms | 0 | 346 KiB |
| Living Motion 1 | 99 | 100 | 100 | 1.9 s | 1.2 s | 0 ms | 0 | 367 KiB |
| Living Motion 2 | 99 | 100 | 100 | 1.9 s | 1.2 s | 70 ms | 0 | 367 KiB |
| Living Motion 3 | 99 | 100 | 100 | 1.9 s | 1.2 s | 40 ms | 0 | 367 KiB |

The median final score is 99. Initial transfer rose about 21 KiB and first contentful paint rose 0.1 s. The hero AVIF remained 32,740 bytes in the measured profile. SEO scored 66 on both builds because preview output deliberately disables indexing. Keep that protection until launch approval. The original comparison has only one fresh baseline run. A three-run historical baseline is available in the [QA report](QA_REPORT.md).

## What was measured and changed

The original first-session logo finished in 1.6 s. Browser sampling at 1.8 s found only finished entrance animations. The previous hero loaded individual slides on demand and only crossfaded on input. Mobile service previews were explicitly hidden, and lazy horizontal images could remain undecoded outside the scrollport. These were separate behaviors.

Early runs during development scored 82, 85 and 86. The heaviest diagnostic run, with other browsers active, dropped to 66. The largest main-thread task in those runs had no script attribution. The implementation defers reading collection geometry until intersection, reads scroll position inside the scheduled frame, avoids a live blur over the moving image and warms horizontal strips on approach. Test load also varied. The final result cannot isolate the effect of any single change.

- The opening portrait is server-rendered with responsive sources. Other full carousel images stay in templates until requested. Switching keeps the current image in place while the next one decodes.
- Only intersecting planes receive pointer and scroll updates. One frame callback batches geometry reads before writes and stops after input settles. Continuous optical movement uses CSS. CSS scroll timelines are optional. The darkroom uses perspective and local prints, without an extra graphics runtime, texture cache or WebGL context.
- On two or fewer reported cores, data saving or sustained slow animation frames, the site limits camera and pointer work. Mobile users get native scrolling, deliberate tap controls, swipes and a smaller print layout. The reduced setting stops decorative movement. Browser support for scroll timelines and cross-document transitions varies.
- A manual performance check should include scrolling, recomposition of the mood stack, moving the focus dial, entering the gallery and switching tabs. See [web.dev’s animation guidance](https://web.dev/articles/animations-guide) for paint and compositing checks.

## Repeat the check

Build locally with `npm run verify` in preview mode. Start `npm run preview -- --host 127.0.0.1 --port 4322`. Run the following from another PowerShell window with Node 24.24.0 and the Playwright browsers installed. Run one measurement at a time. Change the output filename on each run.

```powershell
$env:CHROME_PATH = node -p "require('playwright').chromium.executablePath()"
npx lighthouse@13.9.0 http://127.0.0.1:4322/ --chrome-flags="--headless --disable-extensions" --output=json --output-path=lighthouse-home.json
```

Keep the target of at least 90 mobile performance, LCP at most 2.5 s, CLS at most 0.1 and field INP at most 200 ms. Lighthouse total blocking time (TBT) measures loading work. INP requires actual interactions and field validation. Retest with the final domain, approved images and representative physical devices. No production measurements, universal frame-rate guarantee or live analytics are implied.
