# MELORA website — final critique (refinement pass)

Inspected: production preview at `http://localhost:4174/` (already running; HTTP 200) on branch
`redesign/liquid-glass-experience`, via browse (real clicks/keys/screenshots, `emulate` viewports
1536×730, 375×812, 1536×900-class) plus `getBoundingClientRect()`/computed-style measurements,
against `design-direction.md`, `qa-critique.md` (B1–B3, M1–M10), `visual-refinement-audit.md`
(fixes 1–8), `responsive-qa.md` (fixes 1–7), `product-truth.md`/`content-ux.md`, and the app
source at `C:\melora\melora-app` for two copy questions. Console capture was started before
interaction: zero entries on the main tab. No site files edited.

## Verdict: fix-first

No defect of B1–B3 magnitude remains. Ship is blocked by four majors: the open mobile menu is
still see-through over the hero, deep links smooth-scroll through the whole page instead of
landing, first-time tour tabs flash a black frame, and the equalizer crop still misses the
equalizer. Everything else below is medium/low.

---

## Previous blockers — status with evidence

- **B1 (stretched crops) — resolved at desktop.** Measured rendered boxes vs intended ratios,
  all exact: `.crop-style` 283×465 (700/1150, ×3), `.crop-analytics` 401×586 (820/1200),
  `.crop-receipt` 351×668 (820/1560), `.crop-wrapped` 401×528 (820/1080, img at 50% 38%),
  `.crop-updates` 380×505 (820/1090), `.crop-row` 210×282 (820/1100, img at 50% 30%),
  `.tour-shot` 320×585 (820/1500), hero phone 300×563 (820/1540; the `max-height:820px` guard
  binds at 730px-tall viewports). Page height 11,380px (was 15,445px). Remaining crop defects
  are in §Majors/Minors below (content windows, not box sizing).
- **B2 (blank on arrival) — mostly resolved, with the deep-link exception in Major 2.**
  In-page instant jumps land visible (e.g. `#tour` top at 96.2px, title opacity 1 on arrival;
  `#download` title opacity 1, top 96px), because `threshold:0` + `rootMargin:120px` fires
  during approach. The 0.6s fade still happens; it is no longer a black indefinite wait.
- **B3 (scroll-margin) — resolved.** `section[id]{scroll-margin-top:96px}`; measured section
  tops after anchor jumps: `#tour` 96.2px, `#story` 95.9px, `#download` 96px at 1536px, and
  `#tour` at exactly 96px at 375px. Nav height is ~66px, so headings clear the pill.

## Hero (desktop 1536×730)

Headline (y245–398), sub and both CTAs (bottom 558px) are inside the first fold; copy is
vertically centred against the phone (the 184px dead band from audit §1.2 is gone). Phone
300×563 at x947, bottom 683px — fully in fold, top chips row (All/Mood, +/gear) now visible.
Two defects remain, listed as Minor 1 (bottom slice / alt text).

## Tour

All five tabs clicked with real mouse input: panel, image, heading, `aria-selected`, `hidden`
count (4) all agree every time — Home `home-tour.jpg` 820×1681, Now Playing
`player-classic.jpg` 820×1678, Lyrics/Library/Search 820×1678, all `complete=true`.
Keyboard: ArrowRight, ArrowDown, End, Home all move selection **and** focus together
(verified by `document.activeElement.dataset.tab`). Active tab is an unambiguous glass pill.
One defect on first activation (Major 3) and one unimplemented audit fix (Major 4).

## Story triptych

- Receipt: "THANK YOU FOR LISTENING!" **and the barcode are visible** (820/1560 window works;
  screenshot of `.story-shots` confirms). Item lines, CARD #: lines, AUTH CODE all legible.
- Wrapped: the "No month has enough listening yet" message **is** visible (was blank before).
- Disclosure present verbatim in the copy block: "Screens on this page use a test install with
  a handful of plays, so nothing personal is pictured."
- Captions sit directly under each card but at three heights (document tops 1256 / 1314 / 1396px
  for Wrapped / Analytics / Receipt at 1536px) — tops of the three crops share one baseline
  (717px) as prescribed, so the ragged caption row is inherent to the unequal heights.
  Remaining quality defects: Minor 3.

## Download

- Disclosure opens/closes (native `details`, also via keyboard Enter on the focused `summary`);
  table now lists **only ARMv7 and x86_64** (M7 fixed), with a sentence pointing to the release
  page for the primary checksums.
- One formatter everywhere: meta line "ARM64 · 30.3 MB" and table sizes (ARMv7 30.2 MB,
  x86_64 31.7 MB) all come from `formatSize` (decimal MB). Note 30.25…MB rounds to **30.3**,
  not the 30.2 quoted in qa-critique M5 — internally consistent, which is what matters.
- Links match `src/release-data.js` exactly (arm64/universal buttons; table rows link the
  armeabi-v7a and x86_64 APKs; SHA-256 strings identical to the data file). Size column no
  longer wraps (`td.size{white-space:nowrap}` confirmed in screenshot).
- Desktop: table 580px in a 580px wrap (scrollWidth == clientWidth), panel right edge 1360px,
  no overflow. At 375px (emulated): **fits** — wrap x54…306, table right 306 = panel inner
  right, `scrollWidth 360 == innerWidth`, H2 not pushed (right edge 306). Responsive-qa Major
  (table breaking the panel ≤430px) is fixed by `.table-wrap{overflow-x:auto}` +
  `td.mono{overflow-wrap:anywhere}` + grid `min-width:0`. At 375 the SHA column wraps to
  ~8 lines per hash (fits, but hard to compare) — Minor 6.

## Mobile menu (375px, real Chrome via browse emulate)

Toggle is 44×44 (was 40). Click opens: `aria-expanded=true`, label "Close menu", chevron
rotates 180°, panel 310×361 at y86–447, links 42px tall, Download/icon-link 44px.
Escape closes **and returns focus to the toggle** (verified); link click and outside click
close (code + responsive-qa evidence). Solid background from responsive fix 2 is present
(`--menu-solid` rgba(20,19,32,.96) under the glass gradient). It still does not work —
Major 1.

## Copy accuracy spot-checks (against product-truth/content-ux + app source)

- **Default style name — site is correct, the old [VERIFY] is now resolved.** Site: "Classic —
  The default layout, inspired by Spotify." App source: `strings.xml:442`
  `<string name="now_playing_style_spotify">Classic</string>` and the default value is
  `NOW_PLAYING_STYLE_SPOTIFY` (`DataStoreManagerImpl.kt:1008`). "Classic" is the app's own
  UI label for the Spotify-inspired default.
- **Android 12 claim — gone.** Apple Music card now says only "A layout inspired by Apple
  Music." No "Android 12 and newer" text anywhere (grep clean).
- **GPL wording — site is consistent with the app repo.** Page/meta/footer say GPL-3.0 /
  "GNU General Public License version 3"; `C:\melora\melora-app\LICENSE` is the GPLv3 text and
  its README badge/line 185 say "GPLv3". I found no "or (at your option) any later version"
  grant in app Markdown/Kotlin headers, so content-ux §11's "GPL-3.0-or-later" (brief-supplied)
  is the unsupported side of the drift, not the site. Only revisit if the project legally
  intends or-later.
- **Gratitude/attribution duplication — resolved.** One paragraph now: "MELORA started as an
  experiment, built on the foundation of SimpMusic… We are grateful to the original SimpMusic
  creators…" — single credit, no consecutive duplicate.
- Spot-checked and matching product-truth: local tracking off by default, Wrapped needs
  ≥30 active days, SponsorBlock/RYD/smart-downloads conditions stated, Listen Together
  caveated as an external server, QR login sync omitted, Android 8.0+ platform line,
  downloads refused for live broadcasts, "Full build" scoping on Update Centre/Cast-class
  claims. No new factual claim found contradicting product-truth §1–5.
- Tap targets at 375: summary 44px ✓, hero ghost/Universal 44px ✓, footer links 43px ✓,
  nav Download 44px ✓ (responsive fix 3 done).

---

## Remaining defects (severity-ordered)

### Major 1. Open mobile menu still shows hero text through it (375px and 768px pattern)
- Evidence: at 375×812 in real Chrome, menu open over the hero — the H1 "Music, wrapped / in
  glass." and the subcopy render sharp/grey **through** the panel behind "Liquid Glass"/
  "Privacy"/"Updates", and the hero's primary button ghosts through the nav-actions row.
  Computed background is `linear-gradient(…0.17/0.06…), rgba(20,19,32,0.96)` with
  backdrop-filter blur — i.e. responsive fix 2 was applied but is not achieving opacity in
  practice (screenshot: panel reads as translucent grey, headline fully legible behind it).
  Links remain technically readable, but text-behind-text is exactly what the fix was for.
- Fix: make the ≤1080px menu background fully opaque — drop the gradient layer and
  backdrop-filter for `.nav-menu.open`, e.g. `background:#141320` (alpha 1). Verify by
  screenshot over the hero at 375 and 768.

### Major 2. Deep link to a hash smooth-scrolls through the whole page; content not visible immediately on load-with-hash
- Evidence: fresh tab to `http://localhost:4174/#story` — at first measurement scrollY=28,
  `#story` top=3272px, title opacity **0** (`.reveal` without `.in`), screenshot essentially
  black below the nav. ~1.5s later scrollY=3204, top=95.9px, opacity 1. `scroll-behavior:smooth`
  on `html` is being applied to the initial fragment navigation, so a shared link to
  `#download` makes the visitor ride through ~8,700px of page (an immediate screenshot after
  clicking the nav Download button likewise caught a black mid-transit frame).
- Fix: in the head inline script, if `location.hash` is present, set
  `document.documentElement.style.scrollBehavior='auto'` (and skip arming `.reveal` for the
  hash target, or at all on hash load). In-page clicks keep smooth scrolling.

### Major 3. First activation of hidden tour tabs flashes a black phone frame
- Evidence: in one session, the **first** real click on Now Playing, Lyrics and Library each
  produced a screenshot with a completely black `.tour-shot` frame and fully-visible copy,
  despite `naturalWidth>0, complete=true` moments later; Search and Home happened to paint.
  Repeat clicks on the same tabs afterwards paint immediately. Mechanism: tour images are
  eager (`loading` removed) but `decoding="async"` on hidden panels defers raster decode
  until first display. This is M1 in a milder form — no permanent blank, but the centrepiece
  interaction still flashes an empty device on first use.
- Fix: call `img.decode().catch(()=>{})` for all five tour images on init (or on
  tablist hover/focus/intersection), or drop `decoding="async"` from `.tour-shot img`.

### Major 4. Audit fix 6 not implemented: Tour Now Playing still duplicates the Classic lineup card
- Evidence: tour panel-player is still `/shots2/player-classic.jpg` (`index.html:151`), the
  identical file as the Classic card ~one section later; both screenshots show the same
  RADIO/MIX "‘perf’ in Search" header and ÷ artwork. Visual-refinement-audit §2.3 prescribed
  moving the tour panel to `player-apple.jpg` (700×1433). Not done.
- Fix: apply §2.3 as written (tour → `player-apple.jpg` with `width=700 height=1433`), or
  explicitly accept the duplication in the audit trail. Note `player-apple.jpg` is then used
  by tour, lineup and glass backdrop — a recapture pass remains the real cure.

### Major 5. Equalizer crop still misses the equalizer (audit fix 8 incomplete)
- Evidence desktop (210×282, `object-position:50% 30%`): top edge slices the source's
  "BUILT-IN" line (half-legible at the crop's top border) and the ten-band curve's node row
  sits exactly **on** the bottom edge, bands cut below it — the subject is the sliver at the
  frame boundary. Evidence at 375px: the ≤720px override forces `.crop-row` to
  `aspect-ratio:16/10` (238×149), and the window shows toggle + Presets + Preamp slider
  sliced at the bottom — **no curve at all** (element screenshot).
- Fix: desktop — move the window down further (`object-position:50% 42%` or taller aspect,
  verify the BUILT-IN line exits the top). Mobile — remove the `16/10` override for
  `.crop-row` (keep 820/1100) or set a mobile object-position that includes the curve (~55%).

### Medium 1. `prefers-reduced-transparency` still leaves light text on paper in the download panel (source-assessed)
- The media query overrides `.glass p/li/td/th/summary/.download-meta`, `.nav-menu a`,
  tour-tab and specimen text — but not `.install-steps strong{color:var(--ink)}` (#f4f4f9)
  or `.checksum-table .file-name`/`.checksum-table a` (`--ink`/`--accent-strong`), which are
  inside the `.glass` download panel and keep their own light colours on the `--paper`
  fallback (~1.1:1 for the step lead-ins). M4 is mostly fixed; these two selector families
  were missed.
- Fix: add `.install-steps strong, .checksum-table .file-name, .checksum-table a{color:var(--on-accent)}`
  (and check `.version-chips` stays covered — it is a `p`, so it is). **Unverified by
  screenshot:** headless Edge capture with the preference forced failed in this session;
  claim is from cascade/specificity reading of `styles.css:556-561` vs `:429-430, :445`.

### Medium 2. Hero phone bottom slices a text line; alt text promises a glass bar that is not shown
- Evidence (1536×730 screenshot): the frame's bottom edge cuts through the artist line under
  "Old Hindi Romantic Songs" ("Lata Mangeshkar, Kishore Ku…" sliced at the border), and no
  bottom nav/glass bar is visible — the 820/1540 window (92%) excludes it. Alt text
  (`index.html:105`) claims "…and the glass bottom bar". Task expectation "top chips + glass
  nav visible?" → chips yes, glass nav no.
- Fix: shorten the window slightly (e.g. aspect 820/1480, ending after the Song-mixes shelf
  labels) and correct the alt to what is shown; or recapture `home.jpg` complete and use
  820/1678.

### Minor 1. Lineup cards end mid-element again at the new taller ratio
683×465 cards (700/1150): Classic's progress bar sits **on** the bottom edge (thumb cut),
Apple Music's transport row is half-cut at the bottom, SoundCloud's time row
("02:21 04:23") is sliced at the edge. Windows are close but each lands on a boundary.
Fix: per-card `object-position` nudge (e.g. Classic 50% 6%, Apple 50% 4%) or aspect
700/1120, then re-screenshot all three.

### Minor 2. Glass stage backdrop slices the "DIVIDE" banner at the stage's top edge
`player-apple.jpg` at `object-position:50% 32%` puts the black DIVIDE bar across the top
border, half in/half out. Specimens themselves are good now (real "Perfect / Ed Sheeran"
text, single nav specimen, no half-words). Fix: `object-position:50% 40%` or scale the
backdrop 1.08 and centre it.

### Minor 3. Wrapped card is mostly empty black; Analytics top slices artwork lettering
Wrapped window (820/1080 @ 38%) shows the centred message but ~⅔ of the card is featureless
black (no Library header/chips as the audit predicted at 38%). Analytics window's top edge
cuts the yellow song-title artwork mid-letter. Fixes: Wrapped — `object-position:50% 30%`
and/or aspect 820/920 to tighten around the message. Analytics — accept (source artwork) or
shift window down 4%.

### Minor 4. Updates crop orphans the "INTERFACE" heading on its bottom edge
820/1090 window ends right after the INTERFACE section heading, whose rows are cut off —
a heading stranded at the frame boundary. Fix: aspect 820/1040 (end after "Check for
update" card) per audit §4.4's own fallback note.

### Minor 5. One dead asset remains in the deploy payload
Old `public/shots/` set and `icon-512` usage are gone (M10 mostly fixed; brand now
`icon-96.png` 8.1KB). But `public/shots2/glass-crop.jpg` (33.2KB) is still shipped in
`dist/` and referenced nowhere (backdrop swapped to `player-apple.jpg`). Fix: delete it
from `public/shots2/`.

### Minor 6. 375px polish leftovers
- Version chips still break the date: "v2.5.5 · build 67 · Full · 2026- / 12-22" (the ≤480px
  font-size reduction wasn't enough at 253px column width). Fix: `white-space:nowrap` with
  slightly smaller mono, or insert a break opportunity before the date.
- Checksum SHA at 375 wraps to ~8 lines/hash (fits — no clipping — but unlinkable visually).
  Optional: give `.checksum-table` a `min-width` so `.table-wrap` scrolls instead of the
  `overflow-wrap:anywhere` fragmentation.
- Story at ≤720px is 2-column, so Wrapped wraps alone into the left half of row 2 with an
  empty right half. Optional: span it full-width at ≤720px.
- Tour tab strip at 375: mask fade is applied and ~15px of "Lyrics" peeks (was 6px) — improved,
  still subtle; no action required.

### Minor 7. Lyrics tour alt still misdescribes the visible window
Alt: "Full-screen lyrics with the current line highlighted while the song plays." The
820/1500 top window actually shows the player transport over a blue sheet with a lyric line
sliced at the top edge ("…heard it, ‘Darling, you look perfect tonight’" clipped at top).
Fix alt to describe the player-with-lyrics-sheet frame, or recapture.

---

## Checked and clean (evidence, not praise)

- All crop boxes at desktop match intended ratios exactly (measurements above); no stretched
  images anywhere, no horizontal overflow at 1536 or 375 (`scrollWidth == innerWidth`).
- Tour: 5/5 tabs, panels, ARIA and keyboard (Arrows/Home/End) correct (Major 3 is a paint
  flash only). Images all complete, no failed requests observed.
- Story: receipt barcode + THANK YOU visible; Wrapped message visible; disclosure verbatim.
- Download: links/hashes/sizes consistent with `src/release-data.js`; single size formatter;
  table fits at 1536 and 375; disclosure filtered to non-primary builds.
- Mobile menu mechanics: toggle 44px, chevron rotates, Escape closes with focus return,
  outside/link click close, `max-height:calc(100dvh - 96px)` present.
- Responsive fixes confirmed in code+measurement: menu solid attempt (see Major 1),
  tap targets ≥43px everywhere measured, tour strip scroll-snap + mask + tab
  scrollIntoView on select, hero `object-position:top`, `.tour-shot` centred ≤720px,
  nav max-height guard.
- Console: zero errors/warnings captured on the main tab across navigation, tab clicks,
  disclosure toggles and menu open/Escape.
- Copy: no "Android 12" claim, no duplicate SimpMusic credit, "Classic" verified as the
  app's own label for the default style, GPL-3.0 consistent with the app LICENSE/README.
- `dist/` payload: no referenced asset >300KB; old duplicate shot set removed.

## Could not verify

- `prefers-reduced-transparency` rendering (Medium 1 is cascade analysis; forced-preference
  headless screenshots failed to produce a file in this session) and real-device backdrop
  behaviour beyond the emulated Chrome used here.
- Exact-device 375px behaviour on touch hardware (scroll-snap feel, iOS Safari autosizing);
  375/1536 figures are CDP-emulated Chrome, innerWidth-verified.
- One automation artifact, **not** counted as a defect: `browse.click` on the download
  `summary` failed to toggle on the first attempt at both widths (native `.click()` and
  keyboard Enter both toggle correctly) — consistent with the click tool scrolling the
  summary under the fixed header; worth a human tap check on a phone, but no site change
  indicated.
- Below-fold lazy imagery on a cold, throttled network (all assets were complete here after
  scroll-through).
