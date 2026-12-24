# Genzora Studios identity

Use **Genzora Studios** in running text and **GENZORA STUDIOS** in the lockup. Say **Jen-ZOR-ah**. The primary line is “Feel the moment. Keep it forever.”

## Construction

The SVG paths use a common 100-unit cap height. GEN is the anchor, with a circular G, cut horizontal bars and a compact N. Z uses two angled ends and a diagonal cut, the O surrounds a clear centre with six iris blades, the R extends its leg toward the final letter and the A finishes in a framed apex.

| Letter | Value | Screen colour |
| --- | --- | --- |
| GEN | Continuity and connection | Film White #F5F3EE |
| Z | Zeal | Electric Lime #D3FF42 |
| O | Originality | Digital Violet #8C79FF |
| R | Rhythm | Creative Coral #FF725E |
| A | Art | Aurora Cyan #66D9FF |

These are studio values. They make no claim about the linguistic origin of the name.

## Assets

The [path source](../src/components/brand/mark.mjs) drives both [the component](../src/components/brand/Logo.astro) and `npm run brand`. Check regenerated files in [public/brand](../public/brand).

| Use | Files |
| --- | --- |
| Full colour on dark | wordmark.svg, lockup.svg |
| Navigation and mobile | navigation.svg, mobile.svg, scaled versions of the same lockup |
| Letterheads and light backgrounds | black.svg, light.svg |
| Albums and dark photography | white.svg |
| Studio-owned exports only | watermark.svg |
| Avatar, compact icon and favicon | monogram.svg, favicon.svg, profile-32.png, profile-180.png, profile-512.png, profile-1024.png |
| Social preview | share.png at 1200 × 630 |

Leave at least half a capital’s height clear around the artwork. Use the compact Z when the full name cannot be read. Keep the aspect ratio, negative spaces and colour sequence. Use monochrome on busy backgrounds, at small print sizes or when the colour version loses contrast. Never apply the watermark to a stock photograph. Photos in a commercial campaign need specific rights review.

## GENZORA — Living Motion

Keep the full word readable from first paint. On the first eligible homepage visit in a tab, two viewfinder corners frame the navigation mark for 1.6 seconds. The ongoing phrase starts with a slight dip in the light on GEN. Z pivots along its diagonal, the iris focuses, R marks two beats and A lifts. Leave the second half of each phrase quiet except for the revolving blades and soft reflection. The six blades turn around the original optical centre at (438, 50) in SVG coordinates. The clear centre must stay open even at the tightest point of focus.

| Placement | Phrase | Full iris turn | Treatment |
| --- | --- | --- | --- |
| Navigation | 12 s | 36 s | Compact colour lockup |
| Navigation up to 700 px | 12 s | 32 s | Smaller vertical excursion |
| Behind the name | 12 s | 26 s | Full-width word, pointer perspective, selected letter lift |
| Footer | 14 s | 42 s | Monochrome, no reflection, compact timing on small screens |

On Home and About, the four letters in the exhibition are native radio controls. Select a letter by pointer, tap or arrow keys to reveal its meaning and a corresponding photograph. The active underline also changes length. This interaction uses CSS and works without scripts. Browsers without `:has()` show all four explanations. Keep each sample credit with its image. If a chosen photo is unpublished the explanation still appears.

The motion preference and viewport observers in the shared layout control playback. Keep `data-motion-zone` on every instance. Print, reduced motion and script-free views keep the static lockup. The optional live reflection in the SVG generator stays off for exported brand assets. The SVG has a single accessible name.

Check the artwork at actual avatar, mobile, desktop and print sizes. The owner still needs to check trademark, registration, domain and social availability before commercial use.
