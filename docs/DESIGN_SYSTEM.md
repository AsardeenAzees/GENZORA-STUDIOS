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

- Use fluid gutters and native page scrolling. The header switches at 900px. The portrait hero changes for widths up to 700px and tall aspect ratios. The archive uses three, two or one columns. Selected frames switch to an asymmetric vertical sequence at 680px.
- The five-frame opening advances on user input. A native modal supports arrows, zoom, swiping and Escape. Deep links remain anchors. Use focus-visible styles, avoid hover-only actions and verify the visible label matches the accessible name.
- The private state of the inquiry stays inside the form. Style and service IDs can move between pages. Never add personal notes or contact details to internal links.
- Reduced motion removes animation and smooth scrolling. The print stack keeps its composition. Defer expensive effects until interaction and keep them off screen when unused.
- The current interface uses the dark theme. Avoid adding a partial light theme or turning all accent colours into action states. Check contrast using the actual background, especially over photography. Follow [QA practice](QA_REPORT.md).
