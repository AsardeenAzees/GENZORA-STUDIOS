# Design system

The photographic image determines the composition. Let the primary portrait keep the right side of a wide frame. On a tall phone, leave space above the lower caption for the eyes and other important details. The dark scrim protects text contrast. Recheck crops when a photograph changes.

## Tokens and type

[Global CSS](../src/styles/global.css) holds foundation colours, font declarations, text scales, maximum width, spacing, easing, borders and focus. Section-specific grids and breakpoints live beside the component they affect.

| Token or class | Role |
| --- | --- |
| `--bg`, `--surface`, `--ink`, `--muted` | Obsidian #101012, lifted #19191C, Film White #F5F3EE and secondary text #B9B8B6 |
| `--accent` | Lime actions with dark text, selected states and focus |
| `--violet`, `--coral`, `--cyan` | Brand artwork and occasional studio detail |
| `.display`, `.heading`, `.lead` | Page heading, section heading and introduction |
| `.meta`, `.eyebrow` | Numbering and small uppercase identifiers |
| `.btn`, `.btn.outline`, `.circle`, `.inline-link` | Main action, alternative action, icon control and contextual link |
| `.wrap`, `.block`, `.row-heading` | 1620px maximum content width, fluid vertical rhythm and wrapping row |

DM Sans carries controls, body text and grounded headings. Instrument Serif italic is reserved for expressive phrases. Both are Latin WOFF2 files served from the build. Metadata uses a system monospace. Copy the SIL license text when redistributing the fonts. Add suitable fonts and human-reviewed content for Tamil or Sinhala before enabling either language.

## Responsive and interaction rules

- Use fluid gutters and native page scrolling. The header switches at 960px. The portrait hero changes for widths up to 700px and tall aspect ratios. The archive uses three, two or one columns. Selected frames switch to an asymmetric vertical sequence at 680px.
- The five-frame opening advances on user input. A native modal supports arrows, zoom, swiping and Escape. Deep links remain anchors. Use focus-visible styles, avoid hover-only actions and verify the visible label matches the accessible name.
- The private state of the inquiry stays inside the form. Style and service IDs can move between pages. Never add personal notes or contact details to internal links.
- Reduced motion removes animation and smooth scrolling. The print stack keeps its composition. Defer expensive effects until interaction and keep them off screen when unused.
- The current interface uses the dark theme. Avoid adding a partial light theme or turning all accent colours into action states. Check contrast using the actual background, especially over photography. Follow [QA practice](QA_REPORT.md).

## GENZORA — LIVING MOTION

The visual motif comes from focusing a camera. Viewfinder corners mark a subject, the iris opens onto a new frame and a small registration line connects one step to the next. Each region has a resting composition. Leave body copy, numbers, links and control hit areas steady. The [brand guide](BRAND_GUIDE.md) specifies the aperture and ZORA timing.

| Region | Motion and intent | How to operate it |
| --- | --- | --- |
| Opening | A slow push into the photograph, a light spill, a metering needle and a viewfinder that follows a fine pointer. The next image opens from a six-sided aperture once decoded. | Arrows, thumbnails, left and right keys on thumbnails, or a horizontal swipe. No automatic slide changes. |
| Selected Frames | Prints arrive through masks, turn in shallow perspective and respond to the direction and speed of scrolling. Captions remain readable. | Open the original gallery dialog or follow the direct photo link without scripts. |
| Find Your Frame | A stack of up to three photographs, an indexed dial and mood-specific light. | Choose a style and turn the prints with arrows or a swipe. Booking carries the style ID. |
| Services | A moving indicator, photograph and description follow the selection. | Select by tap, click, Enter or Space. Follow the detail link or start an inquiry. With scripts off, each category links to its detail page. |
| The focal plane | Seven photographs follow a curved rail. Position controls depth, angle and tilt in CSS perspective. The dial and colour of the light follow the selected print. | Drag horizontally, use the previous and next buttons, or use the labelled native range input. The caption links directly to the relevant collection. The script-free view shows the centre print and link. |
| Collections | Numbered covers open from the side and move in depth. | Follow ordinary links. On small screens scroll the strip or use its previous and next buttons. |
| Studio | The full wordmark doubles as a ZORA selector. The memory photograph accompanies the studio text until a verified photographer portrait is supplied. | Use the four labelled radio controls. |
| Process and FAQ | A fine line develops across four steps as the page scrolls. The native disclosure icon turns when a question opens. | Enter, Space or tap on a question. Native disclosure also works without animated height support. |
| Closing and footer | The frame closes around a dusk photograph. The serif line follows the first line into place. A quieter monochrome signature ends the page. | The booking, WhatsApp, privacy, credits, social and motion controls are independent of the effect. |

### Extending the system

Use [motion.ts](../src/lib/motion.ts) with [motion.css](../src/styles/motion.css). Astro serves ordinary documents. A short CSS shutter transition enhances same-origin document changes where available. Each document owns its listeners. Page hiding suspends its frame and history restoration rereads the saved preference.

- `data-motion-zone` receives `data-in-view` while intersecting and keeps `data-entered` after first entry. Gate recurring animation on `[data-motion="expressive"]`. The shared stylesheet pauses animations outside the viewport, in hidden documents and during an open gallery.
- `data-parallax` supplies normalised `--progress` (0 to 1), signed `--velocity` and local `--mx` and `--my` (−1 to 1). The centre pose is the fallback. Use the smallest stable ancestor and apply transforms to its visual children. Keep transforms out of pointer hit testing for controls.
- The shared heading treatment wraps words in place, retaining whitespace, emphasis and line breaks. Add `data-kinetic="custom"` to opt a heading out. Preserve a complete semantic heading on the server.
- Apply `data-prepare` only to short photographic strips that need off-axis images ready before a gesture. A one-shot observer warms them 480 pixels before entry. Longer grids retain ordinary native lazy loading.
- Change the ordered photo IDs and colour pairs in [FocalPlane.astro](../src/components/FocalPlane.astro) to curate the rail. Unpublished entries are excluded. Fewer than three entries hide the exhibit. Review focal crops on both desktop and phone widths, and update exhibition test fixtures if you change the selection.
- The header and footer change one browser-local setting, `genzora-motion`. System reduction takes priority. The static composition remains usable without storage, CSS scroll timelines, animation, WebGL or JavaScript.

### Creative references

The continuous optical motif draws on the idea of an environment spanning pages in [Emotion Agency’s case study](https://tympanus.net/codrops/2026/12/18/emotion-agency/). The rail uses distance and velocity as composition inputs, inspired by [Codrops’ scroll-reactive gallery](https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/). GENZORA keeps the original image files, SVG paths and native scroll behavior. [MDN's scroll timeline guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) provides background on the optional image pan and section rules.
