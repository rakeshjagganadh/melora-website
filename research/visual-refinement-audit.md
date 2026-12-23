# MELORA — Visual Refinement Audit (targeted fixes only)

- **Scope:** Read-only audit of the approved Liquid Glass redesign. No redesign proposed;
  only measurable framing/sizing/cropping fixes. No source files were edited.
- **Branch / build:** `redesign/liquid-glass-experience`, rendered at `http://localhost:4173/`
  (Vite preview, HTTP 200) on 2026-12-22.
- **Measured viewport:** 1536 × 730 CSS px (DPR 1.25) unless stated. All sizes below are
  from `getBoundingClientRect()` in the live page plus direct inspection of the source
  JPEGs in `public/shots2/`.
- **Files inspected:** `index.html`, `src/styles.css`, `src/main.js`, and every asset in
  `public/shots2/` (14 files).

> Note on source assets: most captures in `public/shots2/` are themselves truncated at the
> bottom edge (the app's bottom nav pill / mini-player is sliced mid-bar at ~93–100% of the
> image height). Several findings below are therefore *crop-window* fixes: choose a window
> that ends above the severed element instead of showing the slice. Where a capture is
> re-shot in future, the exact-ratio values noted in-line can be restored.

---

## 1. Hero composition

### 1.1 [HIGH] Phone frame aspect does not match the screenshot — top and bottom are centre-cropped away

- **Location:** `#top .phone-frame` (`index.html:101-111`, `src/styles.css:229-237`).
- **Current state (measured):** frame is **330 × 540 px** (ratio 0.611) =
  `min(330px,80vw) × min(620px,74vh)`. The asset `home.jpg` is **820 × 1678** (ratio 0.489).
  With `object-fit: cover` and the default `object-position: 50% 50%`, the image is scaled
  to width (330 px → 675 px tall) and **≈135 px (20% of the scaled image, ~67 px top +
  ~67 px bottom in CSS px) is cropped away**. Rendered result confirms it: the app's top
  row (logo, **All / Mood chips**, +/gear) is gone — the phone starts mid-screen at
  "Song mixes" — and the glass bottom bar, the signature Liquid Glass element, is cropped
  out entirely. What remains ends mid-label under the "Cosy season" shelf. This is the
  single most damaging framing error on the page: the hero shows *less* of the product
  than the frame could, and hides exactly the chrome the site is selling.
- **Prescribed change** (no layout-structure change; same grid, same column):
  ```css
  .phone-frame {
    width: min(356px, 80vw);
    height: auto;
    aspect-ratio: 820 / 1540;          /* ≈92% window of home.jpg */
    border-radius: var(--radius-phone);
  }
  .phone-frame img { object-position: 50% 0; }  /* top-anchored, never centre-crop */
  @media (max-height: 820px) {
    .phone-frame { width: min(300px, 80vw); }   /* 579 px tall on short viewports */
  }
  ```
  - Why 820/1540 and not the exact 820/1678: `home.jpg`'s own bottom edge severs the nav
    pill at ~93.5% of its height. A 92% top-anchored window ends just above the pill, on a
    clean shelf-label boundary. If the asset is ever re-captured complete, change the ratio
    to `820 / 1678` and drop the media query.
  - Result at the measured viewport: frame **356 × 668 px** (vs 330 × 540 today) — the
    screenshot gains its top chips row and ~128 px of extra height with **zero** centre
    crop. Width grows only 8%, height 24%; the phone reads materially larger because it
    is taller and complete, not because it is wider.
- **Crispness:** fine, no change needed. Source is 820 px wide; at 356 CSS px the image is
  rendered at 2.3× on a 1× display and 712 device px at 2× DPR — still below source width,
  so no upscaling softness on 1×/2× displays. (No `srcset` exists; on 3× phones it will
  upscale ~1.04× — imperceptible for screenshots.) Text inside the screenshot that appears
  truncated at the right edge of cards ("…Singer Vieti", "Kishore Kuı") is **in the source
  capture** (the app's horizontal shelves bleed off-screen) — it is not caused by this
  frame and should not be "fixed" by cropping the sides.
- **Framing:** the frame has no bezel — the screenshot bleeds to a 1 px hairline at
  44 px radius, so it reads as a rounded rectangle rather than a phone. Optional polish
  within the same box: `.phone-frame { padding: 9px; background: #0a0a10; }` and
  `border-radius: 34px` on the `img`. This shrinks the image by 18 px; only adopt it with
  the width raised to `min(374px, 80vw)` so the image stays ≥356 px wide.

### 1.2 [HIGH] Left column bottom is dead space; copy floats top-left against a taller phone

- **Location:** `.hero-grid` / `.hero-copy` (`styles.css:217-227`).
- **Current state (measured at 1536 × 730):** hero section 760 px tall; grid starts at
  y=132. Copy block (h1 618 × 153 px at 73.6 px font, sub 512 × 60, CTAs 618 × 45) ends at
  **y=488**, while the phone runs to y=672. There is a **184 px empty band** under the CTAs
  in the left column, and the copy's top padding (`clamp(1rem, 6vh, 4rem)`) leaves the
  headline optically pinned to the header. The whitespace is not intentional-looking: it
  reads as a missing element, because the right column is full-height and the left is not.
- **Prescribed change:**
  ```css
  .hero-grid { align-items: center; }     /* was: start */
  .hero-copy { padding-top: 0; }          /* was: clamp(1rem, 6vh, 4rem) */
  .hero { padding: 7.5rem 0 4.5rem; }     /* was: 8.25rem 0 5.5rem */
  ```
  With the §1.1 frame (668 px tall), the 357 px copy block centres against the phone:
  copy top offset ≈ (668−357)/2 ≈ **155 px** below the phone's top edge, CTAs land at
  ≈ y 480–525 in a 730 px viewport — headline, sub, CTAs and the top two-thirds of the
  phone all sit in the first fold, and the left column's empty band is eliminated.
- **Acceptance check:** at 1536 × 730 the hero section becomes ≈ 909 px tall. That is
  acceptable (the phone's bottom shelf is the scroll cue) — do **not** compensate by
  shrinking the phone back to fit 100vh; the previous fit was achieved by cropping content.

---

## 2. Tour (`#tour`)

### 2.1 Verification — all five tabs correct ✅

Every tab was clicked in the live page; panel, image, heading, `aria-selected`, and the
`hidden` attribute all agree:

| Tab | Panel shown | Image (`naturalWidth × naturalHeight`) | Heading |
|---|---|---|---|
| Home (default) | `panel-home` | `home-tour.jpg` 820 × 1681 | "Start where you left off" |
| Now Playing | `panel-player` | `player-classic.jpg` 820 × 1678 | "The player, in four layouts" |
| Lyrics | `panel-lyrics` | `lyrics.jpg` 820 × 1678 | "Lyrics that follow the song" |
| Library | `panel-library` | `library.jpg` 820 × 1678 | "Your library, on your device" |
| Search | `panel-search` | `search.jpg` 820 × 1678 | "Search, then recognise a song" |

- **Default tab:** Home is correctly pre-selected (`is-active`, `aria-selected="true"`,
  panel visible) in both HTML and JS (`main.js:60-73`).
- **Active-tab visibility:** good at desktop. The active tab is a full glass pill
  (`--glass-bg` + blur + hairline border + inset highlight, `styles.css:256-262`) vs flat
  transparent inactive tabs — unambiguous in screenshots at all five states.
- **Transitions:** `.tour-panel { animation: tourIn .45s }` (fade + 10 px rise) replays on
  each switch because the panel returns from `hidden`. It works, but note it also animates
  the *copy* block, so text and phone move together — acceptable and consistent.
- **Keyboard:** Arrow/Home/End navigation is implemented (`main.js:76-87`). One gap:
  at ≤1024 px the tab row becomes a horizontally scrollable strip (`.tour-tabs`, L493)
  and `selectTab()` never scrolls the active tab into view — after clicking the
  partially-visible "Search" tab the active pill can sit half off-screen. Add one line in
  `selectTab`: `tab.scrollIntoView({ inline: 'center', block: 'nearest' });` (guard with
  `window.matchMedia('(max-width: 1024px)')` if page-jump is a concern). **[LOW]**

### 2.2 [MEDIUM] Tour images render full-height and expose the severed bottom nav of every capture

- **Location:** `.tour-shot img` (`styles.css:266-270`): `width:100%; height:auto` — the
  complete 820 × 1678 capture is shown at **320 × 654 px**, including each asset's sliced
  bottom edge (half nav pill, half mini-player, or a shelf heading cut through its
  descenders — most visible on Home: "Mu…" of the next shelf + half the nav pill).
- **Prescribed change:** give `.tour-shot` the crop box (move radius/border/shadow from
  the `img` to the wrapper):
  ```css
  .tour-shot { aspect-ratio: 820 / 1500; overflow: hidden; border-radius: var(--radius-panel);
               border: 1px solid var(--glass-edge); box-shadow: 0 28px 70px var(--shadow-soft); }
  .tour-shot img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 0;
                   border: 0; box-shadow: none; }
  ```
  A 90% top window (320 × 585 px) ends above every asset's severed element: Home ends
  below the "Dancing on your own" labels, Now Playing ends in the gap below the transport
  row, Lyrics ends mid-scroll (fine — it reads as a scrollable lyric sheet), Library ends
  just above the mini-player, Search ends above the sliced mini-player at its base.
  Panel height drops 654 → 585 px; copy is vertically centred, so no knock-on changes.

### 2.3 [MEDIUM] Duplicated visuals: Tour Now Playing ↔ "Four ways to play" lineup; Hero ↔ Tour Home

- **Location:** tour panel `panel-player` (`index.html:151`) and lineup card 1
  (`index.html:185`) both use **`/shots2/player-classic.jpg`** — the identical file,
  ~30 seconds of scroll apart. Additionally, hero `home.jpg` and tour `home-tour.jpg`
  both put the "Cosy season" shelf in the first fold (today's hero centre-crop makes the
  overlap total: hero shows Song mixes + Cosy; tour opens on Cosy).
- **De-duplication using only existing `public/shots2/` assets** (there are exactly three
  player captures and no fourth player image exists, so one asset must change role, not
  disappear):
  1. **TourNow Playing panel → `player-apple.jpg`** (full-bleed artwork layout). It is the
     most visually distinct of the three at full height (no card, no dark chrome), it shows
     lyric line + progress + transport in one frame, and at full 320 × 654 it looks nothing
     like its 283 px-wide lineup crop. Update its `alt`/dimensions (820 × 1678 — note the
     on-disk file is 700 × 1433; set `width="700" height="1433"`).
  2. **Lineup Classic card keeps `player-classic.jpg`** but with the §2.5 taller crop
     (artwork + title + progress), so the file's second appearance is a *different window*
     of the same screen — a deliberate "detail vs full screen" pairing, not a repeat.
  3. Cross-caption the duplication honestly: under the lineup grid this is already handled
     by the `.style-note` disclaimer; no copy change required.
  4. **Hero vs Tour Home** resolves itself with §1.1: the fixed hero frame top-anchors on
     the All/Mood chips + Song mixes shelf, while the tour opens scrolled to Cosy/Dancing.
     The shared shelf drops out of the hero's first fold. No asset swap needed.
- Note: all three player captures show the same track ("Perfect" / ÷ artwork). That is an
  asset-library limitation, not a layout fault; flag for a future capture pass (different
  tracks per layout) rather than working around it in CSS.

---

## 3. "Your story" section — Analytics / Receipt / Wrapped (`#story`)

### 3.1 Current state (measured)

Layout: `.story-grid` = `0.9fr 1.1fr`; copy left, `.story-shots` right as a 2-column grid
(`index.html:276-289`, `styles.css:344-350`). Rendered boxes at 1536 px: each top card
**303 × 442 px** (`.crop-story`, `aspect-ratio: 820/1200`, `object-position: top`),
Wrapped spans both columns at **629 × 275 px** (`.crop-story-wide`, `16/7`,
`object-position: 50% 18%`).

- **`analytics.jpg` (top crop):** acceptable. The 71% window ends just below the
  "Your listening receipt" card, including its share button — a clean boundary. Minor:
  the source's mini-player overprinting "Quick facts" is avoided only because of the crop.
- **`receipt.jpg` (top crop): [HIGH] the payoff is cropped out.** The 71% window ends at
  the "CARD #: \*\*\*\* \*\*\*\* \*\*\*\* 2026" line. The "THANK YOU FOR LISTENING!" line,
  the **barcode**, and the Save/Share buttons (82–100% of the asset) are never shown. The
  receipt is the most shareable artefact in the whole page and the render cuts it before
  its punchline.
- **`wrapped-entry.jpg` (wide crop): [HIGH] effectively blank.** Source is 700 × 1433
  (ratio .489); the 16/7 box (ratio 2.29) shows a 27%-tall slice. At `object-position:
  50% 18%` that slice is source y ≈ 10–31% — empty dark screen with the bottom slivers of
  the "Your library / Wrapped / Melora Charts" chips touching the top edge. The actual
  message, "No month has enough listening yet" (≈47% of the asset), and the Library header
  are outside the window. As rendered, the largest element in the section is a 629 × 275
  near-black rectangle that communicates nothing.

### 3.2 Prescribed arrangement (existing assets only, disclosure preserved)

Recompose as a **three-up triptych under the copy**, tops aligned, captions directly
beneath each capture. The receipt — the payoff — gets the tallest card; that hierarchy is
intentional and reads as editorial stagger because all three tops share one baseline.

```html
<!-- story section: copy block full-width (max-width ~680px), then -->
<div class="story-shots">
  <figure>
    <div class="crop crop-analytics"><img src="/shots2/analytics.jpg" …></div>
    <figcaption><strong>Analytics</strong> — top tracks, time listened and quick facts,
      built only from history stored on this phone.</figcaption>
  </figure>
  <figure>
    <div class="crop crop-receipt"><img src="/shots2/receipt.jpg" …></div>
    <figcaption><strong>Listening receipt</strong> — the same history, printed as a
      receipt you can save and share.</figcaption>
  </figure>
  <figure>
    <div class="crop crop-wrapped"><img src="/shots2/wrapped-entry.jpg" …></div>
    <figcaption><strong>Wrapped</strong> — needs 30 active days. On a fresh install it
      says so plainly.</figcaption>
  </figure>
</div>
```

```css
.story-grid { grid-template-columns: 1fr; gap: 2.5rem; }        /* was: 0.9fr 1.1fr */
.story-copy { max-width: 42rem; }
.story-shots { grid-template-columns: 1.05fr 0.92fr 1.05fr; gap: 1.5rem; align-items: start; }
.crop-analytics { aspect-ratio: 820 / 1200; }                    /* unchanged window: ends below receipt card */
.crop-receipt   { aspect-ratio: 820 / 1560; }                    /* 93% window: includes barcode, excludes severed buttons */
.crop-receipt img { object-position: 50% 0; }
.crop-wrapped   { aspect-ratio: 820 / 1080; }
.crop-wrapped img { object-position: 50% 38%; }                  /* window ≈14–78%: chips + message, excludes mini-player */
.story-shots figcaption strong { color: var(--ink); }
@media (max-width: 720px) { .story-shots { grid-template-columns: 1fr 1fr; } }  /* keep existing 2-col small layout */
```

- **Resulting geometry at 1200 px container:** columns ≈ 393 / 344 / 393 px wide;
  heights ≈ 575 / 654 / 518 px. Receipt is tallest by design (it is the artefact the
  Analytics card points to — the narrative Analytics → Receipt → Wrapped is left-to-right
  reading order, matching the copy's order).
- **Crop maths, receipt:** an 820/1560 box shows 1560/1678 = 93% of the asset height from
  the top → includes MELORA header, item lines, totals, CARD/AUTH lines, "THANK YOU FOR
  LISTENING!" and the barcode (≈82–90%), and cuts just above the half-severed
  Save/Share buttons at ≈96%.
- **Crop maths, wrapped:** an 820/1080 portrait box shows 1080/1433 = 75% of the asset.
  `object-position: 38%` places the window at source ≈10–85% (start = 0.38 × (100−75) ≈
  10%) — it includes the Library header, the Wrapped chip, and the centred "No month has
  enough listening yet" message, and stops above the mini-player (≈87%). Verify visually;
  if the mini-player's top edge intrudes, use 34%.
- **Disclosure:** keep `.story-note` **verbatim** ("Screens on this page use a test install
  with a handful of plays, so nothing personal is pictured.") in the copy block above the
  triptych. Do not move it into a caption and do not shorten it — it is the consent/
  provenance statement for all three captures.
- If the team prefers *not* to restructure the section, the minimal two-value fix is:
  `.crop-story-wide img { object-position: 50% 46%; }` (centres the 27% slice on the
  message at ≈47%) **plus** a dedicated `.crop-receipt { aspect-ratio: 820/1560 }` on the
  receipt figure only, accepting the 135 px caption-height mismatch in row 1. The
  triptych is preferred; the minimal fix is listed so the choice is explicit.

---

## 4. Medium issues elsewhere on the page

### 4.1 [MEDIUM] Player-styles lineup — two of three cards end mid-element

- **Location:** `.styles-grid` / `.crop-style { aspect-ratio: 4/5 }` (`styles.css:101, 279`),
  cards render **283 × 354 px**; image window = 61% of each 700 × 1433 asset, top-anchored.
- **Current state:** *Classic* ends cleanly below the artwork (good). *Apple Music* ends
  with a 1-line sliver of the lyric line touching the bottom edge, mid-text. *SoundCloud*
  ends through the transport/waveform zone — the comment box that defines the layout is
  never reached. The fourth card (Material 3 Expressive, text only) stretches to row
  height and contains a ≈170 px empty middle.
- **Prescribed change:** one aspect change makes all three windows end on clean boundaries
  (between progress row and transport, or above the bottom pill):
  ```css
  .crop-style { aspect-ratio: 700 / 1150; }        /* was 4/5 → card 283 × 465 px, 80% window */
  .style-text { align-self: start; aspect-ratio: 700 / 1150; }  /* was: stretch */
  ```
  Windows then include: Classic — artwork, title/artist, progress (ends ≈80%, above
  transport); Apple — artwork, title, lyric line, progress + times (ends above the volume
  row); SoundCloud — title row, play controls, time row (ends at ≈80%, above the comment
  pill). Check at ≤720 px (cards ≈160 px wide → 263 px tall): the Material card's text
  block is ~180 px at that width; if it feels tight, drop the aspect-ratio there and keep
  `align-self: stretch` — the image fix is independent.

### 4.2 [MEDIUM] Liquid Glass stage backdrop shows half-words at both edges

- **Location:** `.glass-stage > img` = `glass-crop.jpg` (1200 × 319, `styles.css:304`).
- **Current state:** the stage box is 658 × 329 (2/1) against a 3.76/1 asset; `cover` at
  `50% 100%` scales by height and crops both sides, so the backdrop reads as severed text:
  "i Romantic", "Uncut Boll…", "es…" of the next shelf — the exact "accidentally cut off"
  look this audit was asked to hunt. The floating glass specimens (the actual subject) are
  unaffected and well-placed.
- **Prescribed change:** swap the backdrop asset to one with no legible text to sever —
  `player-apple.jpg` (full-bleed ÷ artwork) already in the library:
  ```html
  <img src="/shots2/player-apple.jpg" width="700" height="1433" …>
  ```
  ```css
  .glass-stage > img { object-position: 50% 32%; }  /* artwork band behind the specimens */
  ```
  The blue artwork tints the glass specimens exactly as the copy describes ("artwork behind
  a bar still tints the surface"). Alternative if the current asset must stay: change the
  stage to `aspect-ratio: 1200 / 319` and accept a thin banner — not recommended, it
  fights the specimens' vertical spread.

### 4.3 [MEDIUM] Equalizer row crop starts and ends mid-element

- **Location:** `.crop-row { aspect-ratio: 820/1100 }`, rendered **210 × 282 px**
  (`index.html:344`, `styles.css:106, 371-372`).
- **Current state:** top edge slices through the source's already-clipped "BUILT-IN" label
  (visible as a half-line under "Settings"); bottom edge (66% window) stops just above the
  ten-band curve, leaving a row of vertical-bar slivers at the frame's bottom — the EQ
  curve, the subject of the row, is not shown.
- **Prescribed change:** shift the window down:
  ```css
  .crop-row img { object-position: 50% 30%; }   /* window ≈10–76% of equalizer.jpg */
  ```
  This excludes the severed "BUILT-IN" line at the top and includes Presets / AutoEq /
  Preamp, the +12 dB label and the curve's node row (≈67%), stopping before the
  mini-player (≈87%).

### 4.4 [LOW] Updates screenshot bottom edge slices the "Theme" card

- **Location:** `.crop-updates { aspect-ratio: 820/1440 }` (`styles.css:105`) — an exact
  match to the asset, so this is the asset's own truncation: it ends mid-card below
  "Theme / Dark".
- **Prescribed change:** `.crop-updates { aspect-ratio: 820 / 1090; }` (76% top window:
  Settings → "Check for update" complete, INTERFACE heading + Theme/Dark complete, ends
  before "Now Playing style"). Verify the Theme row's bottom padding in the render; adjust
  to `820/1070` if the cut lands inside the row.

### 4.5 [LOW] Minor alignment notes (no action strictly required)

- **Tour panel copy** is vertically centred against a 654 px image while its heading sits
  at the panel's optical centre — correct as-is; if §2.2's crop is adopted the panel
  shortens to 585 px and centring still holds (`align-items: center`, L264).
- **Story captions today** sit at two different heights because `.story-wide` follows the
  row — superseded by §3.2.
- **Hero on mobile (≤1024 px single column):** same §1.1 mismatch applies
  (`min(330px,80vw) × min(620px,74vh)`); the `aspect-ratio` fix covers all breakpoints
  because it replaces both dimensions. At 375 px wide the frame becomes 300 × 563 px —
  taller than today's mobile render, which is the point.

---

## Ranked fix list (top 8)

| # | Pri | Fix | One-line implementation |
|---|---|---|---|
| 1 | HIGH | Hero phone centre-crops top chips + glass nav bar | `.phone-frame{width:min(356px,80vw);height:auto;aspect-ratio:820/1540}`, `img{object-position:top}` (+ `max-height:820px` guard) |
| 2 | HIGH | Receipt barcode/THANK YOU cropped out | `.crop-receipt{aspect-ratio:820/1560}` in the §3.2 triptych |
| 3 | HIGH | Wrapped wide crop renders a blank slice | Triptych §3.2 `aspect-ratio:820/1080; object-position:50% 38%` (minimal alternative: `50% 46%` on the wide crop) |
| 4 | HIGH | 184 px dead band under hero CTAs | `.hero-grid{align-items:center}`, `.hero-copy{padding-top:0}`, `.hero{padding:7.5rem 0 4.5rem}` |
| 5 | MEDIUM | Tour shows severed bottom nav of every capture | `.tour-shot{aspect-ratio:820/1500;overflow:hidden}` wrapper crop, `img{object-fit:cover;object-position:top}` |
| 6 | MEDIUM | `player-classic.jpg` duplicated Tour ↔ lineup; lineup cards end mid-text | Tour panel → `player-apple.jpg`; `.crop-style{aspect-ratio:700/1150}` |
| 7 | MEDIUM | Glass stage shows severed half-words | Backdrop → `player-apple.jpg`, `object-position:50% 32%` |
| 8 | MEDIUM | Equalizer crop misses the EQ curve; clips "BUILT-IN" | `.crop-row img{object-position:50% 30%}` |

*Follow-ups not counted above: `.crop-updates` → `820/1090` [LOW]; active-tour-tab
scroll-into-view at ≤1024 px [LOW]; optional hero bezel (§1.1).*
