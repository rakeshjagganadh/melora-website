# MELORA Website V3.1 — Independent Design Critique (re-critique)

Date: 2026-12-24. Branch: `redesign/melora-website-v3`. Scope: read-only critique of
`index.html`, `src/styles.css`, `src/main.js` against `research/v3-hero-spec.md`,
`research/v3-chapter-diagnosis.md`, `research/v3-critique.md`, and the settled shots in
`research/v31-shots/` (1440 hero + chapters 1–5, 1280/768/430/375 heroes, 375 chapters/download).
Preview restarted (`npm run build` passes; `vite preview --port 4175` → 200) and measured live
in a real browser (rects, pin geometry, dot/anchor clicks at 1440×900; layout probes at 768/375).
Sloplint re-run locally: **0 FAIL, 9 REFLEX, 15 WARN** — the claimed floor is real. No site code
edited, nothing committed.

## 1. Verdict

**Fix-first, but narrowly — one focused pass away, not a redesign away.** The two structural
failures of V3 are genuinely fixed: the torus/orb/disc/`hero-phone` are gone and the hero now
reads as music at desktop widths, and chapters 2–4 settle as single clean panels with no
horizontal slicing. What remains is boundary wiring, not concept: the chapter system is
incoherent at its start (anchor, dots, progress), its end (chapter 05 has no settled state),
and its top edge (index numeral under the header); the hero is cropped at 768px, duplicated
and murky in its artwork at desktop, and falls back to a dimmed full screenshot behind the
type on phones. Ship after the fixes below; do not re-open the concept.

## 2. Blockers and majors (ranked)

### B1 — Chapters: the pin's edges are broken in four places (start, navigation, transitions, end)

- **Progress bar and dots are outside the pin and invisible during it.** The pin target is
  `#chapter-stage` only (`main.js:289`); `.chapter-progress`/`.chapter-dots` sit *above* the
  stage (`index.html:100-107`, `styles.css:388-396`). Measured live at pin start (1440×900):
  `dotsY = -59`, `progY = -62` — both already scrolled off the top of the viewport. They are
  visible only in the ~61px approach strip before the pin engages, i.e. exactly when they are
  not needed. The `w1440-chapter1.png` shot is that pre-pin approach state, not a settled
  pinned chapter — which is why dots appear there and in none of chapters 2–5. This is V3
  diagnosis R2 surviving the rebuild (its spec put progress+dots *inside* the pinned stage).
- **Chapter 05 has no settled state.** The timeline gives every panel a hold except the last:
  panel 5 fades in at `8.05` of an `8.4`-unit timeline and the pin ends immediately
  (`main.js:300-311`). There is no dwell plateau. Worse, dot 5's target formula
  (`segStart − IN + IN/2 + HOLD/2`, `main.js:306`) evaluates to timeline time 8.925 > duration
  8.4, i.e. *beyond the pin end*. Measured live: clicking dot 05 lands at scrollY 8994 vs pin
  end 8522, stageY −472 (stage already unpinned and scrolling away over Players). The provided
  `w1440-chapter5.png` is precisely this state — chapter 05's copy cropped at the top and
  struck through by the nav, the Players heading entering below. Diagnosis §2.3's per-panel
  hold (including the last) was specified; it was not built.
- **`#chapters` anchors land 142px before the pin, not at pin start.** The handler's in-pin
  test (`main.js:244-249`) compares the section's own top (−80 offset) against the pin-spacer
  top; for `#chapters` itself that inequality is false, so it scrolls to `sectionTop − 80`.
  Measured live via a nav-link click: scrollY 820 vs pin start 962, stageY +142, progress 0.
  The user lands in the hero-foot/dots approach strip and must scroll again. (Dot 03's target,
  by contrast, verified correct.)
- **Between chapters there is a blackout gap, and the "active" marker lies during it.** The
  sequencing is deliberately non-overlapping — panel N fades fully out (OUT 0.35) *before*
  panel N+1 fades in (`main.js:283-286,305-310`), the inverse of diagnosis §2.3's overlapping
  crossfade. Live probes at 18%/45%/93% of pin progress show the stage holding only a
  fading-out predecessor (opacity 0.97/0.49) while `is-active` already sits on a panel at
  `opacity 0 / visibility hidden`. For a stretch of scroll the stage is empty dark.
- **Fix:** pin a wrapper containing progress + dots + stage at exactly `100svh` (diagnosis
  §2.1); add a trailing HOLD after panel 5 and compute every dot target from label times
  clamped inside `[start, end]`; special-case `#chapters` → `st.start`; overlap OUT/IN
  (`"<"` position) so no scroll position renders an empty stage; derive the active chapter
  from settled label times, not `round(p·(n−1))`.

### B2 — Chapter index numeral collides with the fixed header on every even chapter

- **Evidence:** `.chapter-index { top: 1.2rem; right: 1.6rem }` (`styles.css:213-217`) inside a
  stage pinned at `top top` puts the numeral at y≈43–139 at 1440×900, while the fixed header
  occupies y≈16–77 and the Download pill x≈1241–1399. The numeral (x≈1275–1399) therefore sits
  *behind* the pill: in `w1440-chapter2/3/4.png` the outline "02/03/04" is visibly struck
  through by the chartreuse Download button. (Chapter 01 escapes only because its shot is pre-pin.)
- **Fix:** move the index below the header zone (e.g. `top: 5.5rem`, aligned with the chapter
  padding-top) or drop it to the stage's bottom corner; re-shoot chapters 2–4.

### B3 — Hero at 768px is cropped by the viewport edge; the third artwork tile is a dirty crop

- **Evidence (768):** `w768-hero.png` shows the Apple plane sliced at the right edge and the
  bar field bleeding off both sides. Cause in code: group x is `smallScreen ? 0 : 1.4`
  (`main.js:385`, `smallScreen` = ≤760px) with no `<1024px` step-down/scale that hero-spec
  §2.5/§3.3 requires — 768px gets the full desktop offset. Violates the spec's "no element
  touches a viewport edge" rule.
- **Evidence (tile 3):** the home tile (`cropTex("/shots2/home.jpg", 0.1, 0.48, 0.4, 0.2)`,
  `main.js:427`) renders in the 1440/1280 shots as a dark grey slab behind the bars with faint,
  illegible micro-text — a text-bearing crop, not artwork. Hero-spec §4.3 anticipated exactly
  this and instructed dropping plane 3 rather than shipping a dirty crop; instead it was wired
  via runtime `repeat/offset`, which the spec banned ("authored files… runtime cropping is
  banned"; there is still no `public/textures/` directory).
- **Fix:** add the ≤1024 group offset/scale (or ≥640 poster/subject-safe-zone), and either
  extract a clean tile image or delete plane 3 (a 2-plane scene still works — spec §4.3).

### M1 — Hero artwork duplication and murk: "music" yes, but generic-grey execution

- **Evidence:** the anchor (classic crop) and Apple plane are the *same* DIVIDE sleeve, set
  side-by-side at similar heights (`main.js:425-426`), so at 1440/1280 they read as one
  duplicated banner rather than three floating sleeves at varied depths. The two frosted slabs
  render as flat mid-grey boards (`MeshPhongMaterial` opacity 0.22, `main.js:432`) — the large
  s1 slab is a dull grey rectangle behind the anchor, not a glass pane peeking out. The single
  bar row is uniform grey (one material, no per-instance acid bars, no sage/paper row split),
  floating mid-frame with a large dead dark sky above-left. The vignette (`styles.css:169-171`,
  55–88% ground) dims the Basic-material sleeves well below their intended 0.86 fidelity.
- **Fix:** differentiate the three planes (positions/heights already differ on paper — enforce
  visual separation), drop slab opacity to the spec's 0.16/physical treatment or shrink s1,
  tint every 8th front bar acid, and ease the vignette over the subject's x-band so the
  artwork carries colour. None of this needs new geometry.

### M2 — Tier-C poster (<640px) is the old failure in miniature: screenshot chrome behind type

- **Evidence:** below 640px `initGL` returns early (`main.js:360`) and the fallback is the
  untouched full-bleed `home.jpg` at `brightness(0.4)` (`index.html:69`, `styles.css:162-165`).
  In `w375-hero.png`/`w430-hero.png` you can read home-screen UI ("Song mixes", "Play all",
  "Cosy season", artist faces) directly behind the H1/sub — the spec's composed poster
  (artwork imgs + SVG bar silhouette, no UI) was not built. Legibility survives thanks to the
  vignette, and gutters/type fit (verified below), but the first phone viewport is a dimmed
  screenshot with a headline on it — the generic pattern V3 was meant to kill.
- **Fix:** build the §2.6 DOM poster (classic crop img + small apple crop + static SVG bars on
  the baseline gradient), or at minimum use the authored classic crop alone as the poster image.

### M3 — Hero foot is full-bleed above 430px (claimed container margins not met)

- **Evidence:** `.hero-foot { width: 100% }` (`styles.css:199`) overrides `.container`'s width
  (same specificity, later rule), so measured live the foot spans the full client width with
  text flush at x=0 at 1440 (w=1425) and 768 (w=753); the border-top also runs edge to edge.
  At ≤430px the later media-query `.container` rule wins and the foot correctly sits at 16px —
  which is why the mobile shots look right and desktop don't. Hero-spec §3.1 requires the foot
  inside the same margins as the copy at every width. This also explains the foot text
  striking through the transparent fixed header in `w375-chapters.png`/`w1440-chapter1.png`
  when it scrolls under it.
- **Fix:** remove `width:100%` from `.hero-foot` (keep the border if a full rule is wanted, put
  it on a separate full-width element), and give `.site-header` a background/blur once scrolled.

### M4 — Hero-spec hygiene items that were specified as deletions/fixes and remain

- `--violet` token (`styles.css:28`) and the violet rim light `0x9a9df5` (`main.js:446`) both
  survive; the hero-spec delete list required grep-clean.
- `renderer.compileAsync` still runs *after* `setAnimationLoop` starts (`main.js:540-544`),
  and `initGL()` still fires synchronously at module eval (`main.js:546`) instead of
  `requestIdleCallback` — the three chunk (765 kB raw / 196 kB gzip, build-verified) stays on
  the early-load path contrary to §2.6.
- Texture cropping is runtime `repeat/offset` (banned §2.2), particles are 900/350 not 450/180
  (`main.js:452`), slabs are Phong not the spec'd physical material, the scroll "fan-out" of
  sleeves (§2.5) is absent (tiles only bob; camera dolly + group sway remain), and the bar
  pointer-boost is absent. Individually minor; collectively the build implements the concept
  sketch, not the spec.

### M5 — Below the hero/chapters, V3's majors are untouched (out of V3.1's stated scope, still true)

- Player switcher still ships the non-screenshot "M3" text slab under a "Four ways to play"
  heading (`index.html:141,154-157`) — V3 critique B3, still open (keyboard roving tabindex *was*
  fixed, `main.js:83-107` — credit). Story remains three rotated columns; the one `--paper` use
  is now the receipt card background (`styles.css:399`, an improvement on zero uses) but the
  spec §3.5 composition is not built; audio counters (`styles.css:319-322`) and the outline
  footer wordmark remain. Word count 1070 (sloplint WARN 58). None of this blocks the V3.1
  hero/chapter fixes, but "genuinely different below the fold" is still not true.

## 3. Mediums and lows

- **Hero eyebrow still missing** (hero-spec §3.3): the mono eyebrow line never landed; at
  <1024px there is no equivalent at all (`.header-note` hides ≤1023px). Hero-foot still lacks
  "— no downloads yet" (`index.html:93`) and the version chips under the CTAs (§3.3) — though
  "premium" is gone from the hero sub (verified) and the privacy section carries the qualifier.
- **Mobile chapter order unchanged:** shot before heading (`styles.css:407-408`); in
  `w375-chapters.png` the "HOME, WHERE YOU LEFT OFF" heading is at/below the fold. Diagnosis
  §2.6 asked for a deliberate copy-first order; it remains screenshot-first.
- **Stage `min-height: 640px`** (`styles.css:224`): on short desktop viewports (<640px tall)
  the pinned stage exceeds the viewport and the chapter bottom crops for the whole pin.
- **Resize across 640px does not re-tier:** GL is decided once at init (`main.js:357-360`);
  shrinking a desktop window to phone width keeps WebGL (baseZ aspect step saves it visually),
  growing a phone window keeps the poster. Acceptable, but "tier C under 640px" is load-time only.
- **Chapters' `.is-active` visibility fight:** CSS `visibility:hidden` for non-active panels
  (`styles.css:230`) vs GSAP inline `autoAlpha` produce the mid-transition states in B1; fix by
  letting GSAP own visibility entirely (remove the CSS rule in stage mode).
- **`w375-download.png`:** layout is clean and the SHA is one `overflow-x:auto` line (spec met),
  though it visually truncates mid-hash at the right edge — acceptable for a scrollable line.

## 4. Verified strengths — do not regress

- **Torus concept actually deleted:** no torus/orb/disc/`hero-phone` DOM (grep-clean in markup/JS;
  only dead `.hero-phone` CSS remains, `styles.css:187,405`). The hero now communicates *music*
  in under a second at desktop widths — waveform bars against a baseline plus recognisable
 DIVIDE sleeves — with no competing phone screenshot, orb, or particle clutter over the type.
  Glyph-over-artwork: none at 1440/1280 (bars start right of the copy column; sub/CTAs on dark
  ground). This closes V3 B1's core complaint.
- **Chapters architecture is right:** pinned `100svh` stage, no horizontal track, no `100vw`
  (grep-clean; diagnosis R3 structurally gone), panels absolutely positioned, and chapters 2–4
  settle exactly as designed — single panel, no slicing, no neighbour bleed (shots + live probes
  at 30%/62%/80% of pin: predecessor hidden, successor opacity 1, stageY 0). Alternating sides
  give the sequence rhythm. Refresh discipline improved: `fonts.ready` + `load` + resize refresh
  (`main.js:312-314,341`).
- **Hero grid claims verified live:** container gutter x=72 at 1440 (1425 client width),
  24px at 1280/768, 16px at 430/375; type scale tightened as claimed (line-3 max 6rem,
  `styles.css:183`) and the H1 fits its column at 375 with margin (328px column, no overflow,
  no horizontal scroll at any probed width: `scrollWidth == clientWidth`).
- **Tier C exists and triggers:** fresh load <640px shows the poster fallback with CTAs live
  and the above-fold contract (eyebrow-less but H1+sub+primary CTA visible) intact at 375/430.
- **Sloplint 0 FAIL re-verified** (9 REFLEX / 15 WARN — the REFLEXes are pre-existing chrome/mono
  items, no new FAILs), build passes, download machinery unchanged and synced (`w375-download.png`
  shows v2.5.6/build 68, Universal 58.2 MB, SHA line).
- **Truthfulness mostly held:** no "premium", no invented stats, no live-analyser claim for the
  sculpture (canvas `aria-hidden`, `index.html:67`); signed-out/Station condition survives in
  chapter 01 copy.

## 5. Fix-first checklist (in order)

1. Pin progress+dots+stage as one `100svh` unit; trailing hold for chapter 05; clamp dot
   targets to `[start, end]`; `#chapters` → pin start; overlap crossfades (B1).
2. Move `.chapter-index` out from under the header; re-shoot chapters 1–5 as *settled pin*
   states (viewport captures at label times, per diagnosis §3 protocol) (B2).
3. ≤1024 hero subject step-down; clean or delete tile 3; authored crops in `public/textures/`
   (B3). Differentiate sleeves, acid bars, slab/vignette tuning (M1).
4. Composed tier-C poster without UI chrome (M2). Hero-foot inside container margins; header
   background on scroll (M3). `--violet` grep-clean, `compileAsync` before loop, idle init (M4).

*End of re-critique. Only this file was written; no site code modified, nothing committed.*
