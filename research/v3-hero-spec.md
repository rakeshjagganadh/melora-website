# MELORA V3.1 — Hero Correction Spec (Creative Director)

Status: spec only. No code in this file. Branch `redesign/melora-website-v3`.
Supersedes the hero-scene section (§2) of `research/v3-design-spec.md`; all other
sections of that spec (chapters, players, glass demo, story, audio, privacy,
download, footer) are unchanged except where §3 below tightens the hero grid.
Inputs re-read: `research/product-truth.md`, `research/v3-critique.md` (B1),
current `index.html` / `src/styles.css` / `src/main.js`, and every file in
`public/shots2/` (820×1678 mostly; `player-apple.jpg` / `player-soundcloud.jpg`
/ `wrapped-entry.jpg` are 700×1433).

**Delete list (do first):** torus, inner orb/glow ball, artwork `CircleGeometry`
disc, `.hero-phone` DOM phone in the hero, violet `--violet` rim light. The
grey-glass torus around a small disc is gone, not restyled.

---

## 1. Concept

**A record sleeve exploded into space: three large floating album-artwork
planes — real MELORA artwork crops — standing on a sculptural field of softly
breathing waveform bars, with two thin frosted-glass slabs behind them for
layered depth, on the existing near-black green ground.** It reads as "music"
in under a second for three stacked reasons, none of which need the headline:
(1) vertical-bar amplitude against a baseline is the universal glyph for a
waveform/equaliser — the same language as the app's own ten-band EQ
(`equalizer.jpg`) and the page's Audio canvas — so the bars say *sound* before
anything else; (2) the artwork planes are recognisably album sleeves (square,
full-bleed art, the DIVIDE "÷" mark legible), so it says *recorded music*, not
abstract geometry; (3) the planes are cropped from the app's own Now Playing
and Home screens, so it says *this product*, with its blue artwork palette
doing the colour work against the acid chartreuse used only on a few bars.
No ring, no orb, nothing circular-abstract remains.

Claims discipline (product-truth): the sculpture is decorative and is **not** a
live audio analyser — the canvas stays `aria-hidden`, no copy may imply
real-time visualisation of playback, and no stats, ratings or "premium"
language appear in the hero. Hero copy claims are limited to what §3.3 lists.

## 2. Scene composition

### 2.1 Waveform geometry — decision: linear bar field (not ribbon, not bars-in-circle)

| Candidate | Verdict |
|---|---|
| Ribbon / tube strip, shader-displaced | Rejected: reads as an abstract wave/logo squiggle; one line, no amplitude-vs-baseline cue; thin tube disappears at mobile sizes. |
| Bars in a circle | Rejected: recreates the rejected torus problem — circular, radial, meaningless without a centre the eye keeps hunting for. |
| **Linear bar field, 3 staggered rows** | **Chosen.** Instant EQ/waveform read, horizontal baseline echoes the progress bars / scrubbers in every player screenshot, and rectangular bars harmonise with rectangular sleeve planes instead of fighting them. |

Implementation (one `InstancedMesh` per row = 3 draw calls, zero per-frame
geometry uploads):

- Geometry: `BoxGeometry(0.09, 1, 0.09)` (tier A) / `BoxGeometry(0.11, 1, 0.11)`
  (tier B), origin translated so y∈[0,1] grows upward from the baseline.
- Rows (world units, group origin = hero centre-right, see §2.5):

  | Row | Count A / B | Baseline y | z | Height range | Material |
  |---|---|---|---|---|---|
  | Back | 48 / 0 (B drops this row) | −1.85 | −1.9 | 0.35–1.15 | sage dim, opacity via colour 0x5a6353 |
  | Mid | 56 / 40 | −1.70 | −0.85 | 0.45–1.70 | paper 0xece7d8×0.55 |
  | Front | 64 / 48 | −1.55 | +0.35 | 0.50–2.30 | paper 0xf0eee6×0.9 |

  x-span −3.9…+3.9 (A), spacing 0.16 / 0.20. Bars sit on a shared baseline
  plane; the artwork planes (§2.2) stand *in* the field so mid/back bars are
  partially occluded — that occlusion is the depth cue, free of charge.

- Material: one `MeshStandardMaterial({ roughness: 0.38, metalness: 0.08,
  envMapIntensity: 0.7 })` per row; per-instance colour via `setColorAt`:
  paper/sage as above, with **every 8th front bar** and the single tallest
  seeded bar tinted acid `0xc8f31d`. No emissive (emissive read as the failed
  yellow-ball problem at small sizes).
- Motion (subtle, seeded, identical every load): per-bar base envelope
  `h0(i) = 0.35 + 0.65·|sin(i·0.71)|·|sin(i·0.23+1.7)|` smoothed over neighbours
  (precomputed once at init, never random at runtime). Per frame:
  `h = h0 · (1 + 0.07·sin(t·0.0011 + i·0.55) + 0.18·exp(−((n−pointerX)·5)²) + boost)`
  where `pointerX` is the existing normalised pointer (fine pointers only,
  else 0.5) and `boost` is scroll-velocity derived exactly like the current
  2D wave canvas (`velocity·0.35`, decaying ×0.92/frame). Update =
  `setMatrixAt` scale-y only for 168 instances — trivially cheap; set
  `instanceMatrix.needsUpdate = true`. **No audio is analysed; do not label
  it as an analyser anywhere.**

### 2.2 Artwork planes — layout and exact crops

Pre-extract at build time into `public/textures/` (native resolution, **do not
upscale** — sources are 700–820px wide; PNG→WebP q88, sRGB). Authored files,
checked visually before wiring; runtime `repeat/offset` cropping is banned
(it produced the unreadable-through-torus disc in B1).

| File | Source region (px, origin top-left) | Native size | Plane size (world) | Position (x, y, z) | Rotation Y / X |
|---|---|---|---|---|---|
| `hero-art-classic.webp` | `player-classic.jpg` (820×1678): x 52–768, y 290–1006 — the square DIVIDE sleeve, zero UI chrome | 716×716 | 2.55 × 2.55 (anchor) | (+1.75, +0.55, −0.55) | −16° / +3° |
| `hero-art-apple.webp` | `player-apple.jpg` (700×1433): x 0–700, y 24–644 — full-bleed artwork band, stops above the "Perfect" title block | 700×620 | 1.95 × 1.73 | (+0.55, −0.85, −1.75) | +10° / −2° |
| `hero-art-home.webp` | `home.jpg` (820×1678): top-left "Song mixes" tile, x 56–430, y 276–650 approx. — verify against the tile edges at extraction, include only the tile image, no surrounding text | ~374×374 | 1.30 × 1.30 | (+3.05, −1.15, −1.55) | −26° / +5° |

Rules: anchor plane `+z` faces camera but is *behind* the front bar row
(z −0.55 vs front row +0.35) so bars cross its lower edge — the sleeve stands
in the waveform. All three planes: `MeshBasicMaterial({ map, toneMapped:
false })` with `material.color.setScalar(0.86)` (fidelity over lighting;
bright cyan artwork must not blow out or fight the white headline — 0.86 is
the current disc's tested value). Sharp sleeve corners are intentional
(album sleeves have corners); do **not** round them. `anisotropy = min(8,
renderer.capabilities.getMaxAnisotropy())`, `generateMipmaps` default true.
Display-size cap: anchor plane must never exceed ~560 CSS px wide (716px
source ≈ 1.28× — beyond that the JPEG softness in the blue brushwork reads as
a mistake, see §4).

Mobile/tablet plane counts: ≥1024px = 3 planes; 640–1023px = anchor + apple
only (home tile dropped, anchor scales to ×0.85 and moves to upper-right);
<640px = tier C poster (§2.6).

### 2.3 Glass / depth elements (replaces transmission)

**No `transmission` anywhere in the new hero** — it forces a second render
pass of every opaque object and was the cost behind the grey-ring failure.
Depth comes from occlusion + two cheap slabs:

- Two frosted slabs: `PlaneGeometry` slightly larger than the anchor and
  mid planes, offset **behind** each by z −0.14 and x/y +0.10 (peeking edge),
  `MeshPhysicalMaterial({ color: 0xdfe8d2, transparent: true, opacity: 0.16,
  roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12,
  envMapIntensity: 1.5, depthWrite: false })`, renderOrder after artwork.
  Tier B: opacity 0.10, same geometry, no clearcoat. These are the only
  "glass" in the hero — thin panes the sleeves lean against, not a sculpture.
- One soft back-glow plane behind the whole group (radial-gradient canvas
  texture, acid-green at ≤12% alpha, `depthWrite:false`) — replaces the old
  glow disc; keeps the CSS radial ground and the WebGL glow from doubling up
  (keep exactly one of them visible per tier; CSS ground stays, glow plane
  drops to tier A only).
- DOM vignette (§3) stays and gains the legibility job (below).

Draw-call budget: 3 bar rows + 3 planes + 2 slabs + 1 glow + 1 particles = **≤10**.

### 2.4 Lighting

- `RoomEnvironment` via PMREM, `scene.environmentIntensity = 0.55` (existing
  code — keep). No HDR files, no postprocessing/bloom.
- One `DirectionalLight(0xffffff, 1.6)` from (4, 3, 5) — replaces the two
  point lights; lights bars and slab rims only (artwork is Basic).
- One rim `PointLight(0x6db9e8, 18, 0, 1.8)` from (−5, −1, +2) tinted to the
  artwork blue (was violet `#9a9df5` — violet token/light deleted).
- Ambient 0x404838 ×0.7 (existing) — keep. No shadows (nothing grounds in 3D;
  the baseline shadow is faked by a CSS gradient strip under the bar field,
  part of the poster/vignette layer).

### 2.5 Camera, parallax, scroll choreography

Camera `PerspectiveCamera(42, aspect, 0.1, 60)` (existing). Group offset:
desktop x = +1.9 (subject right of centre, type owns left half); <1024px
x = +1.1 and group scale 0.85; <640px tier C (no camera at all). Base z by
aspect as existing code (8.4 / 9.2 / 11.4) — keep, it was correct.

Three additive motions, all lerped with pre-allocated state (existing
`camProxy.p` + lerped pointer pattern — keep, extend the mapping):

1. **Scroll scrub** (`camProxy.p`, hero `top top → bottom top`, scrub 0.6):
   camera z `baseZ → baseZ − 1.5`; camera x `0 → −0.5` (subject drifts toward
   centre as type scrolls away); group rotation Y `0 → +0.45`; artwork planes
   fan: anchor rotation Y −16°→−34°, apple +10°→+22°, home −26°→−44°, and
   each plane x moves outward ×1.12 — sleeves fanning as you pass, the one
   authored scroll moment. Bar amplitude multiplier `1 → 1.2`.
2. **Pointer parallax** (fine pointer only, never touch/reduced-motion):
   camera offset ±0.30 / ∓0.18, group counter-rotation ±0.05 rad — presence,
   not theatre (v2 B3). Same lerp as existing code.
3. **Idle life:** bar breathing only (§2.1). Group does **not** slow-rotate —
   rotating sleeves + rotating bars was the old busywork. Idle = bars breathe,
   planes static.

Canvas remains `position:absolute; inset:0` in the hero (not fixed, not
pinned). Pause via IntersectionObserver (`threshold 0.02`) + `document.hidden`
→ `setAnimationLoop(null)` (existing pattern — keep verbatim).

### 2.6 Particles, tiers, poster fallback, reduced motion

Particles: single `Points`, **tier A 450 / tier B 180 / tier C 0** (down from
900/350 — dust is seasoning, and every point over the artwork is noise).
Shell biased behind the group (z −6…−1.5), `size 0.04`, opacity 0.35,
paper colour (no acid points), group-only rotation `0.000012·t`. No
per-particle updates.

| | Tier A (≥1024px, cores >4, dpr ≤2.5) | Tier B (640–1023px, or cores ≤4, or deviceMemory ≤3) | Tier C (poster) |
|---|---|---|---|
| Pixel ratio cap | min(dpr, 1.75) | min(dpr, 1.25) | — |
| Antialias | true | false | — |
| Bar rows / total bars | 3 rows, 168 | 2 rows (mid+front), 88 | DOM SVG (§below) |
| Artwork planes | 3 | 2 (anchor, apple) | poster imgs |
| Glass slabs | 2, clearcoat | 1 (anchor only), no clearcoat | CSS border/gradient |
| Particles | 450 | 180 | 0 |
| Back-glow plane | yes | no (CSS ground only) | — |
| Tris / draw calls | ≤120k / ≤10 | ≤80k / ≤7 | — |

Tier probe at init is the spec §2.6 probe from `v3-design-spec.md` (reduced
motion, no WebGL2, width <640, `save-data` + width <1024 → C). Tier is chosen
**once**; the FPS watchdog may only step pixel ratio down
(1.75→1.5→1.25→1.0, existing code — keep). `await renderer.compileAsync(...)`
**before** `setAnimationLoop` starts (current code starts the loop first —
fix), and lazy-init via `requestIdleCallback` (timeout 1200ms) after first
paint, never synchronously at module eval.

**Poster (tier C and every failure path)** — a designed state, not an error:
same composition in DOM. `.gl-fallback` becomes a wrapper div (not one
full-bleed phone shot): anchor artwork `<img src="/textures/hero-art-classic.webp">`
absolutely positioned right-of-centre, rotated Y-perspective −10°, width
`min(46vw, 420px)`, behind it the apple crop smaller and dimmer, and below
both an inline SVG bar silhouette (static, ~40 rects, heights from the same
seeded envelope, paper at 55% + acid every 8th) sitting on the baseline
gradient. Positioned by the same safe-zone rules as §3 so poster and WebGL
align (shared CSS custom props `--subject-x`, `--subject-w`). Triggers:
tier C probe, texture/module failure, `webglcontextlost` (existing handler —
keep, never attempt context restore), no-JS. Hero type/CTAs render
identically in all tiers; nothing is ever hidden behind the canvas.

**Reduced motion:** tier C forced (poster, static SVG bars), Lenis off,
native scroll, no pointer parallax, no bar breathing, no fan-out — exactly
the existing global gates in `main.js`, plus: do not even create the renderer.
`prefers-reduced-transparency`: glass slabs → opacity 0 (invisible, layout
unchanged), ghost button → solid (existing rule — keep).

## 3. Typography / grid plan — hero DOM layer

### 3.1 Chassis (all hero widths)

- `.container` = `width: min(1280px, 100% − 3rem)` (24px gutters ≤430px,
  growing to 80px margins at 1440). Hero copy **and** `.hero-foot` both use
  `.container` — the foot inside the same margins as the copy, never
  full-bleed. No element in the hero may touch a viewport edge.
- `.hero` is `100svh`, `padding-top: 7rem`, flex column, content pinned to
  the bottom (`justify-content:flex-end`, existing). DOM copy is
  `position:relative; z-index:2`; canvas/vignette `z-index:-2/−1` with
  `pointer-events:none` on the canvas wrapper; only links/buttons receive
  pointer events in the copy block.
- **Safe zone:** at ≥1024px the 3D subject's bounding box occupies roughly
  x ∈ [52%, 97%] of the viewport; the copy column is capped at 560px and
  never crosses 55% viewport width. At <1024px the subject moves to the
  upper-right quadrant (centre ≈ 68% x, 30% y) and the copy sits in the lower
  45% over a strengthened bottom gradient (`--ground-88` at 100%, existing
  vignette — raise left gradient stop from 55% to 65% at <1024px). Headline
  and body copy must never sit on the anchor artwork's bright cyan field:
  artwork is Basic×0.86 bright; the vignette's job is to guarantee a dark
  ground under every glyph. Verify at 375 with the poster (worst case).

### 3.2 Heading scale steps

Keep the three-line monumental treatment (Archivo Variable, single voice, no
italic split), but replace the current three independent `clamp()`s — whose
minimums collide at small widths (`line-3` min 3.6rem = 57.6px at 375px,
while `9vw` wants 34px) — with stepped sizes so line 3 never overflows its
container and the three lines keep their intended ratios at every width:

| Viewport | Line 1 | Line 2 (light) | Line 3 (acid) | Sub | H1 total block |
|---|---|---|---|---|---|
| 1440 | 104px | 56px | 112px | 20px | ~300px |
| 1280 | 94px | 50px | 102px | 19px | ~280px |
| 1024 | 80px | 44px | 88px | 19px | ~240px |
| 768 | 64px | 36px | 70px | 18px | ~200px |
| 430 | 52px | 30px | 58px | 17px | ~165px |
| 375 | 46px | 27px | 52px | 17px | ~150px |

Implement as one `clamp()` per line tuned so the step values fall out
(line-1 `clamp(2.875rem, 7.2vw, 6.5rem)`, line-2 `clamp(1.7rem, 3.9vw, 3.5rem)`,
line-3 `clamp(3.25rem, 7.8vw, 7rem)`) **plus** a hard `@media (max-width:430px)`
override to the 375 row — the override is the guarantee, the clamp is the
gradient. `line-height: 1.0` desktop / `1.02` ≤430px; `text-wrap: balance` on
the sub. At 375 the content width is 343px; "GLASS®" at 52px Archivo 850 ≈
185px — fits with margin; if the headline copy changes, re-measure the
longest line at 375 before shipping.

### 3.3 Copy placement per width

Copy block (unchanged in substance, product-truth-checked): eyebrow mono line
**restored** ("ANDROID MUSIC PLAYER — FREE & OPEN SOURCE, GPL-3.0", spec §3.1;
currently missing, v3-critique low), H1 three lines, sub ≤44ch ("A music
player for Android. Stream from YouTube Music and YouTube, take it offline,
and keep the story on your phone." — works-signed-out is on-page in §chapters;
do not add "premium"), CTA row (primary acid "Download for Android" +
ghost "Enter the experience", both `white-space:nowrap`), then mono platform
facts. Word budget for the hero ≤55 visible words over the fold.

| Width | Grid | Copy column | Subject vs copy | CTAs | Hero foot |
|---|---|---|---|---|---|
| 1440 | 12-col conceptual; copy cols 1–5, subject cols 6–12 | 560px, left-aligned, bottom-anchored | Subject centre 68% x; zero glyph-over-artwork | Side-by-side, ≥16px gap | One row inside container: status · platforms · Scroll ↓ (right) |
| 1280 | Same 12-col | 540px | Same | Side-by-side | Same |
| 1024 | Copy 1–6, subject 7–12 | 520px | Subject shifts right/up (group x 1.1), vignette left stop 65% | Side-by-side | Same |
| 768 | Single column | Full container width, max 560px | Subject upper-right, scaled 0.85; copy lower 45% over bottom gradient | Side-by-side, wrap allowed | Wraps to two rows, container margins kept |
| 430 | Single column | Full width (100%−2rem) | Tier B subject upper-right small, or tier C poster; copy below subject safe zone | **Stacked full-width** (existing rule — keep) | Column, left-aligned (existing — keep) |
| 375 | Single column | Full width | Poster guaranteed legible: copy block top edge ≥52% viewport height | Stacked full-width | Column |

Above-the-fold contract at every width: eyebrow + H1 + sub + primary CTA
visible without scrolling (this was preserved in V3 — do not regress).
`hero-foot` facts: "Android, available now" · "iOS & desktop in development —
no downloads yet" (add the qualifier; bare "in development" overclaims per
product-truth §5) · version chips from `release-data.js` under the CTAs
(spec §3.1, currently missing in hero — restore).

## 4. Risks

1. **Three.js perf.** The removed torus carried `transmission`, which
   re-renders every opaque object into a transmission buffer — the hidden
   cost of the old hero. The new scene has no transmission, no postprocessing,
   ≤10 draw calls, ≤120k tris, and instanced bars (168 matrix updates/frame,
   no buffer reallocations). Residual risks: (a) texture memory — 3 textures
   at native size decode to ~716²+700²+374² px ≈ 4.6MB RGBA + mipmaps (~6MB)
   — trivial; do not "upgrade" to 1024² upscales (no detail gained, 3× memory);
   (b) the FPS watchdog steps pixel ratio only — if tier A still chokes on an
   integrated GPU, the fix is tier B thresholds (cores ≤4 already → B), not
   material swaps mid-flight; (c) `three` chunk ~765KB raw/196KB gzip is
   already in the tree — the lazy `requestIdleCallback` init (§2.6) is what
   keeps it off the LCP path; verify in build preview that no
   `<link rel="modulepreload">` for three appears in `index.html`.
2. **Text legibility over artwork.** The DIVIDE sleeve is bright cyan
   (measured visually: large mid-to-light blue fields) ×0.86 under white
   Archivo — contrast over the artwork's light areas would fail if glyphs
   cross it. Mitigations are structural, not hopeful: safe zone (§3.1), left
   vignette strengthened, subject pushed right on every width, and the
   tier-C poster checked at 375px specifically. Acceptance test: screenshot
   1440/768/430/375 with the poster forced; any glyph pixel over the anchor
   plane's bounding box = fail. The acid line-3 over the dark ground is the
   accent; §2.1's acid bars are *behind* the copy column's x-range at ≥1024
   (bar field spans the subject's x-band, and front-row tall bars at the
   left edge of the group reach x≈52% — keep the leftmost 6 front bars
   capped at 0.9 height so they never rise into the sub/CTA zone).
3. **Texture crop quality.** Sources are phone screenshots (700–820px wide,
   JPEG). Risks: (a) the apple crop's lower edge (§2.2) sits ~76px above the
   title block — extraction must verify no "Perfect" text or progress bar
   bleeds in; (b) the home tile crop edges — a half-tile or neighbouring
   tile sliver looks like a mistake at 1.3 world units; if the tile cannot
   be isolated cleanly, drop plane 3 entirely (2-plane scene still works)
   rather than shipping a dirty crop; (c) JPEG blocking in the blue bursts
   upscales badly — hence the 560 CSS-px display cap and native-size WebP;
   (d) all three planes leaning on one album (DIVIDE ×2) is monotonous — the
   home tile (different artwork) is the deliberate counterweight, and plane 3
   exists largely for it; (e) extracted crops repeat artwork that also
   appears in full screenshots further down the page — acceptable (sleeve ≠
   screenshot; the crop shows art only, no UI), but the same *full*
   screenshot must still appear only once below the fold (v3-critique M1).
4. **Interaction/perf on touch.** Pointer parallax is fine-pointer only;
   touch devices get scroll scrub + bar breathing only. Canvas wrapper keeps
   `pointer-events:none` so the hero never blocks scroll gestures or CTA taps
   (the §M2 glass-stage lesson, applied here pre-emptively).
5. **Context loss / resize churn** policies from `v3-design-spec.md` §4.3
   carry over unchanged: `webglcontextlost` → poster, no restore attempt;
   ResizeObserver-driven resize (rAF-scheduled), `100svh` hero, pixel-ratio
   cap re-applied on resize, then `ScrollTrigger.refresh()`.

## 5. Acceptance checklist for the integration pass

- [ ] Torus/orb/disc/`--violet` grep-clean in `src/`; three textures present
      in `public/textures/`, visually inspected (no UI chrome in any crop).
- [ ] Tier probe logs A/B/C correctly; forced tier C (reduced-motion
      emulation + WebGL block) shows the composed poster, CTAs live,
      no-JS load identical.
- [ ] `renderer.info`: ≤10 draw calls, ≤120k tris (tier A); watchdog steps
      pixel ratio under CPU throttle, never swaps materials.
- [ ] Hero offscreen / tab-hidden → loop paused, no GPU wake, no drift jump
      on return; bars identical shape every load (seeded envelope).
- [ ] Screenshots at 1440 / 1280 / 768 / 430 / 375: no glyph over the anchor
      artwork; H1 fits its container at 375; CTAs stacked at ≤430, one row
      above; hero-foot inside container margins at every width.
- [ ] Scroll-scrub fan-out plays once per pass, reverses cleanly, and does
      not fight the pinned chapters' ScrollTriggers (create order: hero
      trigger first, top-to-bottom).
- [ ] Keyboard-only walk through the hero (skip link → CTAs → foot links);
      canvas `aria-hidden`, wrapper `pointer-events:none` verified.
- [ ] Banned strings absent from hero: "premium", invented stats/counts,
      live-analyser claims, desktop/iOS download claims.
