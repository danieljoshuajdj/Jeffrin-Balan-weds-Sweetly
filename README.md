# Watercolor Love Story

A standalone wedding invitation for Jeffrin Balan and Sweetly. Native HTML, CSS, SVG and JavaScript; no runtime framework, CDN, or installation required.

## Preview

Run `npm run dev`, then open http://localhost:3000. The opening screen uses the supplied closed-envelope video frame. Tap anywhere to open: the preloaded muted intro video and background music start together from that tap (touch and click; music first, synchronously), the next tap retries the music if a phone blocks the first play, and a "Tap to replay animation" button plus an automatic fallback appear if a phone blocks the video. A direct section link such as `/#celebration` bypasses the cover, but refreshing the page always restarts at the opening gate from the top (any section hash is cleared).

For deployment, upload `index.html`, `styles.css`, `script.js`, `data.js`, and `assets/` to a static host. `watercolor-love-story.zip` contains this standalone site and documentation. The original uploaded source images and development screenshots are excluded from the ZIP.

## Wedding details

Edit `data.js`. The brief assumes **20 January 2027 at 6 PM IST**; confirm the year before publishing. The countdown uses the explicit `+05:30` offset. Calendar artwork, event date, navigation date and downloaded calendar event derive from the configured instant. `displayDate` is the editable human-readable wording and should match `dateISO`.

The directions button opens a Google Maps **search** for the supplied venue and location, rather than claiming to have a verified map pin.

Background music plays behind the invitation from `assets/background-music.mp3` (the supplied `demo-ambient (mp3cut.net).mp3`, copied to a web-safe filename), looped, with a Play/Pause music toggle in the bottom-right corner. The song and the intro video both preload while the opening gate is shown, so opening the invitation starts them immediately; playback itself begins on the guest's opening tap, as browsers block audible autoplay before a gesture (a blocked autoplay leaves the toggle reading "Play music" until tapped). It works both served over HTTP and opened directly as a local `index.html` file. To change or remove it, set `musicUrl` in `data.js` to another permitted HTTP(S) audio URL — empty configuration renders no music control.

RSVP is optional: set `rsvpUrl` to your real hosted response form. Empty configuration renders no RSVP action. No responses are stored or simulated, and the decorative celebration button never implies RSVP submission.

Footer: the Invite Lime brand block (icon + wordmark on a shared plate, "Made with Invite Lime" / "Create your invite with Invite Lime.") sits on top — copied from sibling template-20; see `ASSET-SOURCES.md` — with the wishes contact below it: "To create your wishes, use this number +91 87548 60740", Invite Lime's own contact number shown to capture leads from viewers who want an invite made. The buttons are "Chat with Invite Lime on WhatsApp" (`wa.me/918754860740`, prefilled "Hello Invite Lime, I want to create my invite" message) and "Call Invite Lime +91 87548 60740" (`tel:`).

## Design and motion

- Ivory foundation, sage and olive greens, champagne and warm beige, blush, soft peach and deeper rose accents.
- Real envelope opening footage and extracted first/final frames with shared geometry and feathered edges.
- Native text masks, ink drawing, individually unfolding botanical leaves, paper unfolding, ribbon drawing, floating petals, twinkling stars, a pulsing calendar mark, and a short tap-triggered celebration.
- All interactions work without hover. Scroll remains native.
- Entrance animations run once. Ambient decorations pause offscreen and when the page is hidden.
- Motion on phones: many Android phones report reduced-motion from OS animator settings ("Remove animations"), which calms animation behind the opening gate; after the guest's explicit opening tap, the intro video, entrance/scroll animations and transitions all run regardless, and decorative motion pauses only while the page is hidden.
- Local optimized WOFF2 fonts, WebP imagery, and inline SVG. No external requests are required to render the site.

## Integration boundary

This is a complete standalone invitation. The Invite Lime Master Structural Architecture and its runtime/RSVP bridge schema were not supplied. No platform bindings, branding destinations, or upload manifest have been fabricated. Integrate through the verified platform contract before treating this as an Invite Lime upload package. Unprovided biographies, story chapters, additional photographs, dress codes, family names and extra events are omitted.

See `ASSET-SOURCES.md` and `VALIDATION.md` for provenance and checks.
