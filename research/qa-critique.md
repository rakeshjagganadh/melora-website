# MELORA website — QA / design critique

Inspected: production preview at `http://localhost:4173/` (viewport 1536×730, DPR 1.25) via browse snapshot/screenshot/click/press/eval, plus source (`index.html`, `src/styles.css`, `src/main.js`, `src/release-data.js`) against `research/product-truth.md`, `research/content-ux.md`, `research/design-direction.md`. No viewport-resize tool was available in browse, so ≤1080px layouts are assessed from CSS source and flagged as such; the nav toggle is `display:none` at 1536px (verified live).

## Blocker

### B1. Cropped screenshots are vertically stretched ~2–2.5× and horizontally cropped — the intended crops never happen
- Where: `.style-card img` (`src/styles.css:255-259`), `.story-shots img` (`:328-332`), `.row-item-img img` (`:355-358`), `.updates-shot img` (`:365-369`); `index.html:180-189, 273-278, 335, 391`.
- What: each rule sets `width:100%` + `aspect-ratio` + `object-fit:cover` but no `height`, and the `width`/`height` HTML attributes win. Rendered height equals the attribute pixel height, not the aspect-ratio box. The image is scaled to the tall box and side-cropped.
- Evidence (live `getComputedStyle`/`getBoundingClientRect`): player-style cards 283×1433px (intended 283×354 at 4/5); story shots 303×1678px (intended 303×443 at 820/1200); equalizer 210×1678px (intended ~279px tall); update-centre 380×1440px (intended ~667px). Screenshots confirm: "DIVIDE" artwork repeating/zoomed in all three style cards, receipt text cropped at both edges ("MELORA" clipped, "A KAGAZ THA YE" cut), update-centre text illegible ("gn-ins to desktop", "CENTRE", "rsion: 2.5.5 (67)"), and the equalizer row pushing its text ~800px below the row top into a black void. Page height balloons to 15,445px.
- Fix: set an explicit `height` (or `aspect-ratio` with `height:auto` after removing conflicting attributes, plus `object-fit:cover` on a wrapper with `overflow:hidden`); verify rendered `clientHeight` against intent for every cropped context, including the ≤720px overrides (`styles.css:494`).

### B2. Sections render blank on arrival — reveal-on-scroll hides content until IntersectionObserver fires
- Where: `.reveal` (`src/styles.css:456-457`), reveal wiring (`src/main.js:27-48`), anchors everywhere in the header.
- What: every section title/lead/panel/cards start at `opacity:0; translateY(16px)`. Anchor jumps and fast scrolling land on a completely black viewport; content fades in over 0.6s if/when IO triggers, and grey/unreadable mid-transition (caught in screenshots of Tour and Open source). Tall stretched rows (B1) make the `threshold:0.1` trigger worse. Content must never depend on JS+IO to be visible; `design-direction.md:75-77` explicitly requires "visible by default when scripting is off" — satisfied only in the no-JS case, not on fast anchor navigation with JS on.
- Evidence: screenshot immediately after `scrollIntoView('#tour')` — entire viewport black except nav glass pill; same greyed-out state on the Open-source section after a real Tab keypress scrolled it into view.
- Fix: default visible, animate via a class added before paint only when IO is available and motion is allowed; or drop opacity from the pattern (translate-only, short), and never gate section headings/leads.

### B3. Anchor navigation buries section headings under the fixed nav — no `scroll-margin-top` anywhere
- Where: `.site-header` fixed (`src/styles.css:131`), all `section[id]` (`index.html:111,203,250,285,320,366,398,425,487`); `scroll-margin` computed `0px` live.
- What: clicking Tour/Liquid Glass/Your story/Privacy/Updates/Download lands the section top under the ~66px glass pill; lead text is obscured behind the translucent nav and half-unreadable.
- Evidence: Privacy screenshot — the section-lead's first lines are hidden behind the nav pill ("Sign-in is optional, it happens on Google's own sign-in page through a web" sliced); same clipping on Features/Platforms screenshots.
- Fix: `section[id]{scroll-margin-top:96px}` (match header height + offset), verify every nav/footer anchor.

## Major

### M1. Tour "Search" tab shows an empty black phone frame
- Where: hidden panels with `loading="lazy"` images (`index.html:166-172`); tab switch (`src/main.js:53-66`).
- Evidence: clicked Search via real browser click — panel activates (aria correct) but screenshot after 600ms shows a blank black rounded rectangle; `naturalWidth` was 0 at capture for player/library/search panels. Hidden lazy images don't load until displayed, then load late. The centrepiece interaction flashes an empty device.
- Fix: preload tour images (`fetchpriority`/eager for panels, or preload on tablist hover/focus), or show a placeholder/skeleton with the alt text.

### M2. "Four ways to play" lineup is three stretched images plus a text block, ~1,400px tall
- Where: `index.html:176-197`, `src/styles.css:251-270`; cf. `research/design-direction.md:53-54` ("four captures … as a lineup").
- Evidence: screenshot — Classic/Apple/SoundCloud cards render full-phone-height (B1), captions sit ~1,400px below the card tops, and the 4th "card" is a bordered text panel stretched to the same absurd height (`min-height:100%`) with a dead black void. There is no Material 3 Expressive screenshot at all (`player-lyricline.jpg`/`queue.jpg` exist in `public/shots2/` unused). The disclaimer does the work the missing capture should.
- Fix: fix B1, and ship a real fourth capture or fold M3 Expressive into the tour copy; equal-height cards.

### M3. Liquid Glass stage: mid-word background crops, double navigation bars, fake mini-player
- Where: `.glass-stage` (`src/styles.css:275-316`), `index.html:207-226`.
- Evidence: screenshot — backdrop photo (`object-position:50% 100%`, aspect 2/1 over a 1200×394 source) slices words at both edges ("s", "angeshkar, Kishore Ku", "Arijit Si…rita"); the photo's own bottom-nav icons (music-note, circle) bleed beside the specimen nav, so two nav bars compete bottom-right; the mini-player specimen shows two grey skeleton bars instead of track/artist text, reading as an unfinished placeholder; backdrop is near-black so the claimed "blurred backdrop tinting" (`index.html:240`) is invisible. Declared size is also wrong: `width=1200 height=363` vs actual 1200×394.
- Fix: re-crop the backdrop in post (no mid-word cuts, no baked-in nav), use real text in the mini-player specimen, correct the attributes.

### M4. `prefers-reduced-transparency` fallback produces light text on solid paper — illegible
- Where: `src/styles.css:507-514` vs descendant colour rules (`:154, :317-320, :391, :399-403`).
- What: the media query sets container `background:var(--paper); color:var(--on-accent)`, but child paragraphs/links/table cells keep their own light `--ink-2/--ink-3` colours (e.g. `.download-copy p`, `.glass-copy p`, nav links, checksum table). Result: near-white text on near-white solid panels for exactly the users who asked for no transparency.
- Fix: in the media query, override descendant text colours (or use `color` inheritance with `!important` on the affected selectors), and test with the OS setting on.

### M5. Download sizes contradict themselves on the same panel; checksum table is hard to read
- Where: `index.html:452` (`30.2 MB` hard-coded) vs `src/release-data.js:66-68` (`formatSize` divides by 1024² but labels it MB); table `index.html:456-463`, `src/main.js:87-109`.
- Evidence: live — meta says "ARM64 · 30.2 MB", the opened table says the same file is "28.9 MB". SHA-256 strings wrap mid-hash into two lines (`word-break:break-all`), the Size column wraps ("28.9 / MB" on two lines), and file names break at hyphens. Users verifying a 30 MB APK against two different numbers will (rightly) not trust either.
- Fix: one formatter, decimal MB everywhere (arm64 30.2 MB, universal 58.2 MB from 58234454 B), `white-space:nowrap` on size, and allow the SHA column to take the width or truncate with copy-on-tap.

### M6. Hero doesn't fit its own first viewport and doesn't match the signed-off direction
- Where: `.hero` (`src/styles.css:186-211`); cf. `research/design-direction.md:25-28` (Now Playing capture filling/bleeding the right half, miniplayer carrying context).
- Evidence: at 1536×730 the phone (674px tall) is sliced by the fold mid-screen ("Cosy season" shelves cut), the bottom radius/miniplayer the alt text promises (`index.html:100` "glass bottom bar") is below the fold, and the left 60% of the viewport is empty black. What shipped is a small centred Home phone — the generic split-hero `design-direction.md:9-10` said it was replacing.
- Fix: either size the device to the viewport (cap height, bleed/crop intentionally) or implement the signed-off full-height Now Playing hero.

### M7. "Other devices and checksums" lists the primary downloads again
- Where: `index.html:453-464`; rows generated from all four assets (`src/main.js:90-107`).
- What: the disclosure titled for other devices opens with ARM64 and Universal — the two builds already offered as buttons directly above. A user hunting for ARMv7 has to scan past duplicates, and "Every file below is the same release" reads as if the table were only the extras.
- Fix: filter the table to ARMv7/x86_64 (keep a note that primary checksums are in the release), or retitle the disclosure "All builds and checksums".

### M8. Mobile menu is incomplete and unverifiable at desktop width
- Where: `#nav-toggle`/`#nav-menu` (`index.html:40-50`), `src/main.js:11-25`, `@media(max-width:1080px)` (`src/styles.css:460-474`).
- Evidence: toggle is `display:none` at 1536px (correct), but the implementation has no Escape-to-close, no close on outside click, no focus return to the toggle, and the chevron icon (`keyboard_arrow_down`) never changes — "Open menu"/"Close menu" is announced while the glyph still says "expand". Menu opens only via the toggle; keyboard focus is not moved into it.
- Fix: add Escape/outside-click handling, rotate or swap the icon with state, return focus on close; then test at ≤1080px (could not be done in this browser session — no resize tool).

### M9. Tap targets below any platform guideline
- Where: nav links (`src/styles.css:153-154`), footer links (`:447-449`), GitHub icon-link (`:157`).
- Evidence (live rects): nav links 20px tall, footer links 22px tall, icon-link 34×34px. On the ≤1080px menu these become primary touch targets at ~20px.
- Fix: minimum 40–44px hit areas (padding, not font size), especially in the collapsed menu and footer.

### M10. Dead assets shipped; oversized brand icon served at 34px
- Where: `public/shots/` (old set, 7 files), `public/shots2/player-lyricline.jpg`, `queue.jpg`, `wrapped-entry.jpg`; `icon-512.png` referenced at 34px (`index.html:37,217,533`).
- Evidence: `dist/` contains all of them (served HTML references none of `shots/`, `player-lyricline`, `queue`, `wrapped-entry`); largest referenced asset is `home.jpg` 167.2KB; `icon-512.png` is 124.9KB on disk to render at 34×34 (a 48px version, 2.6KB, already exists as the favicon). No referenced asset exceeds 300KB, but the deploy payload carries ~800KB of unreferenced duplicates.
- Fix: delete unreferenced files from `public/` (or exclude from build), serve a ≤96px icon for the brand mark.

## Minor

- **Unverified default player name.** Lineup card says "Classic — The default layout, inspired by Spotify" (`index.html:181`). `research/product-truth.md:25` records the default style as "Spotify", and `research/content-ux.md:7,64` left the Classic/Spotify label as [VERIFY] unresolved. The site published one side of an open verification item.
- **Unverified platform claim.** Apple Music card asserts "Android 12 and newer for its blur" (`index.html:185`); `content-ux.md:62` explicitly marks layout-specific details beyond names as not described in sources.
- **Licence version drift.** Page/footer say GPL-3.0 (`index.html:491-492,559,566`, linking `gpl-3.0.html`) while `content-ux.md:193` and `src/release-data.js:58` say GPL-3.0-or-later. Pick the verified one; the unused `PROJECT` export in `release-data.js` suggests this was meant to be single-sourced.
- **Duplicate attribution.** `index.html:514-524` credits SimpMusic twice in consecutive paragraphs ("independent client built on…" then "started as an experiment, built on…"). One of them should go.
- **Duplicate imagery.** `home.jpg` is both the hero and the Home tour panel; `player-classic.jpg` is both the Now Playing tour panel and the Classic lineup card. First-scroll repetition undermines "real screens" variety.
- **Story section promises Wrapped, shows none.** Copy leans on Wrapped (`index.html:255-264`) but only Analytics + receipt captures appear; `wrapped-entry.jpg` sits unused in `public/shots2/`.
- **Radius system is not the system.** `design-direction.md:45` specifies phones 44 / sheets 28 / pills / chips 16. Shipped radii include 36 (tour), 26 (styles), 28 (story/repo), 20 (equalizer), 32 (updates/download/glass), 18 (tabs), 24 (mobile menu), 44 (hero). The `--radius-card/--radius-panel` tokens (`styles.css:66-67`) are barely used.
- **Specimen labelling is inert.** `aria-label` on plain `<div class="specimen">` elements (`index.html:210,216`) is ignored without a role; the specimens are otherwise `aria-hidden` icons, so assistive tech gets nothing — decorative is fine, labelled-but-unannounced is not.
- **Icon font failure mode.** Material Symbols is `font-display:block` (`styles.css:44`) and every icon is ligature text ("home", "download", `index.html` passim). A slow/blocked font shows raw words or blank gaps; at minimum this needs a size-stable fallback (the `.msr` box collapses to text width).
- **Tour tab strip at ≤1024px** is `overflow-x:auto` with only `padding-bottom:0.4rem` (`styles.css:480-481`) — focus outlines (offset 3px) will clip against the scroll container. Source-assessed only (no resize available).
- **Lyrics alt text misdescribes the frame.** Alt claims "current synced lyric line above the progress bar" (`index.html:153`); the screenshot's lyric line sits below the controls in the blue sheet, and the top of the capture slices a lyric line mid-height. Library capture likewise clips its chip row at the right edge in-source.
- **Nav starts completely transparent** (`styles.css:139-147` only applies `.is-scrolled`): at scrollY 0–8 the wordmark/links float on the hero photo's black top with no pill boundary — inconsistent with the glass-pill identity used everywhere below.

## Checked and clean (evidence, not praise)

- Download hrefs all match the live `v2.5.5` GitHub release exactly (arm64 `30251843` B, universal, armeabi-v7a, x86_64; SHA-256 digests identical to `src/release-data.js:15-52`); version chips render "v2.5.5 · build 67 · Full · 2026-12-22".
- Tour tabs: all five switch panels correctly via real clicks; `aria-selected`/`tabIndex` roving updates; real ArrowDown/End keys move selection and focus together (`src/main.js:69-80` works as written).
- Disclosure opens/closes natively with all four checksum rows rendered by JS.
- No em-dash characters, no lorem/TODO/placeholder text in source or rendered DOM. No claim found contradicting `product-truth.md` §1–5 beyond the two unverified items above (QR login sync correctly omitted; Listen Together correctly caveated as an external server).
- Contrast (computed): `--ink-2` on `--bg` 10.37:1, `--ink-3` on `--bg` 6.44:1, `--accent` on `--bg` 7.89:1, button text `#14131c` on `#f5f6fa` 17.06:1 — all pass AA. Real Tab-key focus shows a 2px accent outline.
- No horizontal overflow at 1536px (`scrollWidth` 1521 = viewport minus scrollbar); heading order is a single h1 with sequential h2/h3; no console errors captured after load; all five fonts `loaded`; measured CLS 0 (the B1 boxes are stable, just wrong); no referenced asset >300KB.

## Verdict

Not shippable: B1–B3 break the page's core visuals and navigation, M1–M6 make the tour, lineup, glass section and download panel actively misleading, and the unverified Classic/Android-12 claims plus the size contradiction undermine the one thing this site sells — trust in the download.
