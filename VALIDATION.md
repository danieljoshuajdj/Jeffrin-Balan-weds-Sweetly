# Validation report

## Functional browser checks

`node qa.mjs` uses an isolated headless Chrome instance and the local preview server. All 30 functional checks passed in `shots/functional-results.json`:

- The actual first video frame is shown, paused, until a guest taps.
- Tap starts muted inline playback; the video ends at 2.872375 seconds and hands off to the native hero with keyboard focus restored.
- Skip, playback failure, reduced motion, and direct section links all unlock content.
- The portrait opens in a modal and closes with Escape.
- The motion control pauses decorative animations.
- The celebration is limited to 25 particles, then cleans up.
- The January 20 calendar mark and live countdown match the configured wedding instant.
- The downloadable ICS contains `DTSTART:20270120T123000Z`, matching 6 PM IST.
- Missing RSVP and music configuration renders neither control.
- Reduced motion bypasses video playback and disables particle effects.
- No horizontal document overflow, broken images, or calendar clipping at widths 300, 390, 768, 1024, 1440, and 4000 pixels.
- No JavaScript exceptions.

`node --check` passes for `script.js`, `data.js`, and `server.mjs`. Static inspection finds no `:hover`, mouse-follow, or pointer-position animation code.

## Visual checks

Inspected full-page mobile and desktop screenshots and narrow-mobile/tablet hero captures. Screenshot assets are in `shots/`. The static hero and video use the same scaling, centering, aspect ratio, and edge masks. The supplied final-frame artwork is not stretched.

The frontend skill's layout checker was run at 300×700, 390×844, 768×1024, 1024×768, 1440×900, and 4000×1200. It reported its strict business-page layout rules, rather than a clean pass. The intentional exceptions are:

- **screen-height / screen-short / neighbour / neighbour-ground:** sections follow their content and native scroll instead of occupying exactly one or two complete screens. This preserves readable wedding stationery and avoids artificial blank space on mobile and ultrawide screens.
- **edge-left / edge-right / spill:** rotated prints, the offset letter, centered headings, and calendar paper intentionally deviate from its fixed column alignment. Independently measured document overflow and calendar bounds pass at all six widths. Decorations are clipped within their own section boundaries where needed.
- **sparse at 300px:** the checker measured a below-fold section before its viewport-triggered reveal. The content renders when scrolled into view; full-page mobile screenshots verify the portrait and letter.

The generic skill's commercial-page consistency rules are not claimed as wedding-template certification.

## Performance

The skill's headless performance check runs at 390px and 1440px. Detailed results are in `shots/performance.json`. The video is loaded on opening, not autoplayed at page load. Local subset WOFF2 fonts total approximately 141 KiB. The supplied MP4 is approximately 804 KiB. No runtime animation libraries or WebGL contexts are used.

The final performance pass reports **0 failures and 0 warnings** at both widths. Total transferred assets through a full-page scroll are approximately **475 KiB**, excluding the on-demand opening video and full-size portrait viewer. Observed layout shift is **0.000** and broken requests are **0**. Measurements are single-run local headless-browser observations, not real-device performance guarantees.

The standalone ZIP contains 20 files and is approximately **1.46 MiB** compressed. It excludes development captures, tools, original uploads and uncompressed source fonts.

## Not verified or not supplied

- Real iOS Safari, Android, Samsung, WhatsApp and Instagram in-app browser testing.
- The Invite Lime platform schema, bridge integration, upload limits validation against its actual backend, and a platform manifest. The ZIP is a standalone static site, not a claimed platform-ready upload.
- A real RSVP endpoint, music track, verified venue pin, additional gallery photographs, family information, or love-story content.
- The brief's assumed wedding year still needs owner confirmation before public distribution.
- No third-party watercolor stock pack with verified redistribution rights was acquired. The user's supplied art and original supporting SVG compositions are used.
