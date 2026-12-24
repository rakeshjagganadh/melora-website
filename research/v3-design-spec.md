# MELORA Website V3 — Design Spec (Creative / 3D)

Status: spec only, no code written against it yet. Branch `redesign/melora-website-v3`.
Inputs: `research/product-truth.md` (only source of claims — re-read before copying any line),
`research/v2-critique.md` (what not to repeat), three.js r188 skills
(fundamentals / materials / performance), GSAP ScrollTrigger skill (Lenis + pinned-horizontal
patterns), refract-liquid-glass and black-liquid-glass skills (skimmed).

Already in the working tree (integration lead, uncommitted at time of writing):
`three@^0.188.0` and `@fontsource-variable/archivo` in `package.json`. Build on those pins;
do not add postprocessing, RGBELoader/HDR assets, or a second animation library.

---

## 1. Concept (refined, with two challenges to the brief)

**Concept statement.** *You scroll through the record sleeve, not down a landing page.*
The page is a dark, green-tinged room. A single glass object — the album rendered as a
physical disc caught in a lens — hangs in the hero and turns as you scroll. Colour comes
from the artwork and from one acid accent, nothing else. The product itself (real screens
from a test install) is encountered in physical-feeling chapters: a side-scrolling tour, a
player you operate with a type list, a glass panel you drag over a real screen. The page
ends on paper (a printed listening receipt) and then on the wordmark, full-bleed.

**Challenge 1 — a lone transmission torus on near-black reads as nothing.**
Transmission refracts only what is *behind* it (`threejs-materials`: "transmission
refracts the opaque objects and scene.background behind it"). On a flat dark ground a
torus is a faint ring. The hero object is therefore a **torus encircling an opaque
artwork disc** (the album square), with two coloured lights grazing it, so the torus has
bright artwork to bend and invert. The disc does the colour work; the torus does the glass.

**Challenge 2 — the draggable glass panel cannot honestly be a second Three.js
transmission pass.** Sharing the hero render target with a DOM panel (refract-liquid-glass
pattern) means re-rendering the backdrop texture aligned to viewport+scroll every frame
the panel moves — the single most fragile part of this build, for a demo whose point is
*feel* (bend at the rim, lag, settle). V3 ships the panel as DOM: `backdrop-filter`
(blur + saturate) over a real screenshot, an SVG-displacement-free rim treatment (inner
highlight border + 1px rim gradient), and spring motion. It demonstrates the app's Liquid
Glass *interaction* — labelled on-page as an interface specimen, never passed off as a
screenshot (v2-critique B3/M-low: fabricated slabs over a crop were a defect).

### 1.1 Palette tokens (CSS custom properties on `:root`; no literals elsewhere)

| Token | Hex | Use |
|---|---|---|
| `--ground` | `#070907` | page ground, near-black green-tinged (never `#000`) |
| `--ground-2` | `#0C100C` | raised panels, chapter panels |
| `--ground-3` | `#121712` | deepest panel / download panel |
| `--ink-paper` | `#F0EBD8` | primary text, warm paper (never `#fff`) |
| `--ink-dim` | `#A9B09E` | secondary text, sage-grey-green |
| `--ink-faint` | `#6E7768` | captions only, ≥14px, never body copy (v2 footer lesson) |
| `--acid` | `#C9F24E` | the one accent: active states, primary CTA fill, chartreuse not amber (v2 B1) |
| `--acid-ink` | `#141A08` | text on acid fills |
| `--line` | `#232B21` | hairline rules (solid token, not rgba literals) |
| `--paper` | `#F4EFDC` | receipt surface — the page's single light moment |
| `--paper-ink` | `#1A1E14` | text on paper |
| `--paper-dim` | `#5C6152` | secondary text on paper |

Rules: acid is punctuation (active tab, CTA, playhead, rail indicator) — never icon
decoration on every row (v2 B1). Colour otherwise comes from screenshots and artwork.
No coloured glow shadows on buttons (v2 M2). `theme-color` meta = `#070907`.

### 1.2 Type tokens

- Display/UI: **Archivo Variable** (`@fontsource-variable/archivo`, already added).
  - Hero + footer wordmark + chapter titles: weight 700–850, `font-stretch` /
    `font-variation-settings:"wdth" 110` where the variable font exposes it, fallback
    weight-only. Tight leading `0.95–1.05`, `letter-spacing:-0.02em`, `text-wrap:balance`.
  - Player-switcher list and chapter names: weight 560–680, large (clamp 2.5–4.5rem).
- Body: Archivo Variable **light (300–360)**, 1.05–1.25rem/1.55. Same family at light
  weight is the "liner-note" voice; hierarchy comes from weight+size, not a second sans.
- Data/labels only: Space Mono (already in `public/fonts/`) — version chips, SHA line,
  timecodes, rail numerals. Caps labels ≤0.72rem, tracked `0.14em`.
- **Poppins is banned as primary** (brief), and serif italic is banned entirely in V3
  (v2 B1: roman+serif-italic headings ×12 was the headline failure). No italic accent words
  set in a different voice inside headings. Headings are single-voice, whole.
- Word budget (v2 M4): ≤100 visible words per section, ≤650 total. Conditions from
  product-truth are kept verbatim in substance even when prose is cut (v2 strength).

### 1.3 Layout chassis

- Max content width 1280px, gutter `clamp(20px, 4vw, 56px)`. `overflow-x:clip` on
  `html` **and** `body` (v2 B4). Every colour/font literal lives in tokens (v2 B4).
- Visible-by-default rule: content is readable with JS disabled or the GSAP/DOM module
  failing. JS adds hidden states via `gsap.set`/class after load — never CSS that hides
  `[data-reveal]` at rest waiting for JS (v2 B4 FAIL 62).
- Desktop side rail (≥1024px): fixed 72px left rail, `border-right:1px solid --line`:
  MELORA wordmark rotated or stacked at top, section links (Tour / Players / Glass /
  Story / Sound / Download) with acid active indicator driven by ScrollTrigger
  `onToggle`, "Download" pill pinned at rail bottom. Mobile (<1024px): rail collapses to
  a slim top bar with the existing accessible menu pattern (v2 strength: keep
  `aria-expanded`, Escape, outside-click). Rail links use Lenis `scrollTo` with offset 0
  (rail is side, not top) on desktop; native anchor behaviour under reduced motion.
- One screenshot per viewport-half (v2 spec §2.5 carried forward): never crop a player
  mid-control; full phone aspect (~820/1540) or `object-position` chosen per shot so
  artwork, title and transport all survive. No `scale(1.09)` + parallax on crops (v2 M1).

---

## 2. Three.js hero scene spec

### 2.1 Renderer / scene setup (r188, WebGLRenderer only — no WebGPU/TSL)

```js
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: tier === "A", alpha: true,
  powerPreference: "high-performance",
  stencil: false, preserveDrawingBuffer: false,
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace; // default — set once, leave alone
```

- `alpha:true`, clear alpha 0: the CSS ground (with a subtle radial acid-tinted glow
  behind the object position) shows through; the canvas never owns the page background.
- `THREE.Timer` + `timer.connect(document)` (r188: `Clock` is deprecated);
  `renderer.setAnimationLoop` for the loop, cancelled to `null` when paused. No manual
  `requestAnimationFrame` recursion.
- Environment: `RoomEnvironment` from `three/addons/environments/RoomEnvironment.js`
  via `PMREMGenerator` — no HDR file download, gives the glass reflections something to
  reflect. `scene.environmentIntensity = 0.55`. Compile once with
  `await renderer.compileAsync(scene, camera)` during init so the first frame does not
  stall on shader builds (performance skill).
- No shadows (nothing to catch them; each shadow light is a full extra pass).
  No postprocessing/bloom in V3 — transmission + ACES is the look; bloom is a
  fill-rate cost with no hero payoff here.

### 2.2 Objects (target ≤6 draw calls of opaque geometry)

| Object | Geometry | Role |
|---|---|---|
| Artwork disc | `CircleGeometry(1.32, 48)` | opaque, carries album-artwork texture; the thing the torus refracts. Slightly behind torus centre plane (z −0.15). |
| Glass torus | `TorusGeometry(1.55, 0.42, 32, 128)` tier A; `(…, 24, 96)` tier B | hero sculpture, tilted ~18° on X. Encircles the disc like a lens ring. |
| Inner orb | `SphereGeometry(0.34, 32, 24)` | small solid glass sphere sitting on the torus's lower-left arc — the "bead" that catches the acid light. Same material family, cheaper params. |
| Particle field | `Points`, 1 call | dust motes in the room (§2.4). |
| Back glow disc | `CircleGeometry(3.2)` with radial-gradient canvas texture, `MeshBasicMaterial`, transparent, depthWrite false | soft Green/acid halo texture behind disc; cheap fake of rim bloom. Static — `matrixAutoUpdate=false`. |

Group all in `heroGroup`; static matrices baked where objects never move independently
(particles rotate as a group, so the Points object moves but its geometry does not).

Texture prep (build-time, not runtime): extract a square album-artwork crop from a
player screenshot into `public/textures/artwork-1024.webp` (1024², sRGB,
`texture.colorSpace = THREE.SRGBColorSpace`, `anisotropy = min(8, renderer max)`).
1024 is the size it renders at; 2048 would cost ~22MB VRAM for no visible gain
(performance skill). If extraction is not clean, fall back to `home.jpg`'s artwork
region — but one square texture, authored deliberately, is required before build.

### 2.3 Materials

**Torus — tier A (full transmission):**

```js
new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.06,
  transmission: 1, thickness: 1.4, ior: 1.45,
  clearcoat: 1, clearcoatRoughness: 0.08,
  attenuationColor: new THREE.Color(0x9fd84a), attenuationDistance: 2.2,
  iridescence: 0.18, iridescenceIOR: 1.3,
  iridescenceThicknessMinimum: 120, iridescenceThicknessMaximum: 320,
  dispersion: 2.5, envMapIntensity: 1.1,
});
```

Attenuation tints the glass toward chartreuse in thick sections — the acid accent
*inside* the material rather than as UI paint. `dispersion: 2.5` is deliberately small:
prismatic fringing sells "glass lens" without rainbow-cheapening it.

Cost reality (performance skill): while any `transmission > 0` mesh is in view, **every
opaque object is drawn a second time into the transmission buffer**. That is why the
opaque set above is tiny (disc + glow disc only) and why tier B exists.

**Torus — tier B (weak-GPU fallback, chosen at init, never flipped at runtime):**

```js
new THREE.MeshPhysicalMaterial({   // no transmission
  color: 0xdfe8d2, metalness: 0, roughness: 0.12,
  transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.15,
  envMapIntensity: 1.4, depthWrite: false,
});
```

Fake-but-convincing glass: env reflections + see-through opacity over the same artwork
disc. Material settings compiled into the shader (`transparent`, adding map slots)
force recompiles if flipped live — so tier is decided once at init from the capability
probe (§2.6) and never swapped. An FPS watchdog may only lower pixel ratio (§2.5).

**Disc:** `MeshStandardMaterial({ map: artworkTex, roughness: 0.85, metalness: 0 })`.
Opaque — required so it lands in the transmission buffer. `envMapIntensity: 0.25`.

**Particles:** `PointsMaterial({ size: 0.035, map: softDotCanvasTexture,
transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexColors: true, sizeAttenuation: true, opacity: 0.8 })`, colours per-vertex between
paper and acid. Points (not sprites) is fine on WebGLRenderer; do not use WebGPU paths.

### 2.4 Particles

- Desktop tier A: **900** points in a flattened sphere shell (radius 3.5–7, biased
  behind/around the group), slow group rotation `0.004 rad/s` + tiny sinusoidal drift
  via group rotation only — **no per-particle CPU updates, no buffer re-uploads**.
- Tier B / mobile: **350**. Below 768px width or tier C: 0 (poster covers it).
- `frustumCulled = false` on the Points (bounding sphere would test the origin cluster
  only — actually fine here since the field genuinely surrounds the origin, but the
  explicit setting avoids a stale-sphere surprise after any geometry edit).

### 2.5 Camera rig, pointer parallax, scroll choreography

Camera: `PerspectiveCamera(38, aspect, 0.1, 60)`. Base position `(1.15, 0.15, 7.2)`
looking at `(0.55, 0, 0)` — the group sits right-of-centre on desktop so hero type owns
the left half. On portrait/mobile the lookAt x-offset is 0 and the group scales to 0.8
and sits upper-right behind the type (poster and WebGL share this composition).

Three independent, additive motions, all lerped with pre-allocated vectors (no
allocations in the loop):

1. **Scroll scrub (GSAP-owned).** A ScrollTrigger over the hero (trigger: hero section,
   `start:"top top"`, `end:"+=120%"`, scrub `1`) drives a plain proxy
   `{ p: 0 }`; `onUpdate` writes `proxy.p = self.progress`. The render loop reads
   `proxy.p` and maps it: camera z `7.2 → 5.4`, camera x `1.15 → 0.55`,
   `heroGroup.rotation.y 0 → 0.9`, `rotation.x 0.32 → 0.1`, group y `0 → 0.35`.
   ScrollTrigger never touches Three objects directly.
2. **Pointer parallax (fine-pointer only).** Normalised pointer `(-1…1, -1…1)` lerped
   at `1 - exp(-dt*3)`; applied as camera offset ±0.22 / ±0.12 and a ±2° group counter-
   rotation. This is the *only* pointer motion — v2 B3 banned ±10° phone tilt theatre;
   2° reads as presence, not theatre. Disabled on touch, coarse pointers, and
   reduced-motion.
3. **Idle drift.** Group rotation.y += `0.02 * dt` when scroll progress is 0 and the
   pointer is idle — subtle life at rest, stops mattering once scrubbing.

The hero canvas is `position:absolute; inset:0` inside a `100svh` hero section (not
fixed to the viewport): the scene exists only in the hero. Scroll past it and the canvas
leaves the viewport — IntersectionObserver pauses (§2.6). No pinning of the WebGL hero;
the pinned sections are the chapter tour and nothing else. (Pinning a canvas section
under Lenis is the classic jitter source; scrub-out is enough.)

### 2.6 Performance budgets and capability tiers

Probe at init (all cheap, synchronous):

```js
const tier =
  reducedMotion || !webgl2 || width < 640 ? "C" :
  (mobile || cores <= 4 || deviceMemory <= 3 || dpr > 2.5 && width > 1600) ? "B" : "A";
```

| Budget | Tier A (desktop) | Tier B (weak/mobile GPU) | Tier C |
|---|---|---|---|
| Pixel ratio cap | `min(dpr, 1.75)` | `min(dpr, 1.25)` | no canvas |
| Antialias | true | false (dpr cap does the work) | — |
| Torus segments | 32×128 | 24×96 | — |
| Transmission | full | fake-glass material (§2.3) | — |
| Particles | 900 | 350 | 0 |
| Draw calls (info.target) | ≤ 8 | ≤ 8 | — |
| Triangles | ≤ 250k | ≤ 150k | — |

Rules (from performance skill, applied):
- Caps are `Math.min(devicePixelRatio, cap)` — fill rate scales with ratio².
- Exactly one `Points`, one disc, one torus, one orb, one glow: no merging needed at
  this scale; the transmission second-pass over the opaque set is the cost to watch.
- Pause conditions, checked in the loop: hero offscreen (IntersectionObserver,
  `rootMargin: "100px"`), `document.hidden`, or tier C. On pause call
  `renderer.setAnimationLoop(null)`; on resume restart it. THREE.Timer already freezes
  dt while hidden — do not also advance idle drift.
- **FPS watchdog:** rolling average over 90 frames; if >26ms sustained, step pixel ratio
  down (1.75→1.5→1.25→1.0) — never swap materials, never change geometry at runtime.
  Log final tier to console for QA.
- Resize: `ResizeObserver` on the hero section (not window `resize` alone — mobile
  URL-bar changes fire neither reliably). On resize: `camera.aspect`, fov bump on
  portrait (`38 → 46` under aspect < 0.8 so the torus fits), `renderer.setSize(w,h,false)`,
  `renderer.setPixelRatio(...)` re-applied, then `ScrollTrigger.refresh()` (debounced
  by GSAP itself).
- Lazy load: `three` is imported via dynamic `import("./three-hero.js")` **after** first
  paint / `requestIdleCallback` fallback timeout 1200ms. Hero type and CTAs must be the
  LCP, never compete with the canvas for `fetchpriority` (v2 low). Expect the three
  chunk (~600KB raw) to be its own Vite chunk; that is acceptable and intended.

### 2.7 No-WebGL / failure fallback (tier C and every failure path)

- The hero ships a **poster layer under the canvas**: CSS radial gradients (acid-tinted
  glow upper-right) + the artwork disc image (`<img>`, the same 1024.webp, circular
  crop, ring border in `--line`/acid) positioned to match the WebGL composition.
  Tier C = poster only, zero canvas. The poster is also what prints / screenshots show.
- Failures that land on tier C: `!window.WebGL2RenderingContext`, context creation
  throws, texture load fails, module import rejects, `prefers-reduced-motion`,
  `save-data` header with width < 1024. All wrapped in one `try/catch` at init that
  adds `.no-webgl` to `<html>` and removes the canvas. **No content is ever hidden
  behind the canvas** — hero type, CTAs and platform line render identically in all tiers.
- `webglcontextlost` on the canvas: `preventDefault()`, add `.no-webgl`, let the poster
  show. Do not attempt in-page context restore + resource rebuild in V3 (see §4.3).

---

## 3. Section plan

Global: screenshots are the existing `public/shots2/*.jpg` set. **Asset gap to close
before build:** there is no M3 Expressive player screenshot (only `player-classic`,
`player-apple`, `player-soundcloud` exist). Capture it on the same test install, or the
switcher (§3.3) ships three styles with copy that says "three" — never duplicate
`player-apple.jpg` to fill the slot (v2 M4 duplication defect). Each screenshot is used
**once** at full size on the page.

### 3.1 Hero (100svh)

- Layout: left-aligned type block (max 560px): eyebrow (mono, "ANDROID MUSIC PLAYER —
  FREE & OPEN SOURCE, GPL-3.0" — verified, no "Premium", v2 M5), H1 "Music, wrapped in
  glass." (Archivo 800, single voice, no italic split), one sentence (streaming from
  YouTube Music/YouTube, works signed-out — product-truth §2 wording), CTA row:
  primary acid pill "Download for Android" (`white-space:nowrap`, v2 M6) + quiet text
  link "See how it plays ↓" to §3.2. Version chip line (mono, from `release-data.js`:
  version/build/Full/date) under CTAs. Below fold edge: scroll hint.
- Right: WebGL group / poster (§2). No floating chips/stickers over anything (v2 M2) —
  the only glass allowed in the hero is the 3D object itself.
- Motion: type entrance (GSAP, from visible state) + §2.5 scrub/parallax.
- Mobile: type top-left, object upper-right smaller behind/above type, CTA full-width
  row; headline + one sentence + primary CTA visible without scrolling (v2 strength —
  do not regress). Platform line wraps as two clean lines, never orphans (v2 M6).
- Screenshot: none in hero (artwork disc is texture §2.2, not a UI screenshot).

### 3.2 Product chapters — horizontal tour (desktop pinned, mobile native swipe)

Five chapters, order: **Home, Now Playing, Lyrics, Library, Search**.
Screenshots: `home-tour.jpg`, `player-apple.jpg`, `lyrics.jpg`, `library.jpg`,
`search.jpg` — each once.

- Desktop (≥1024px, fine pointer, motion allowed): section pinned `top top`, inner
  track translated X by a `gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none" })`
  with `invalidateOnRefresh: true`; pin spacer default. Each chapter = one viewport-half:
  giant chapter name (Archivo 800, ~9vw) behind/above, phone screenshot right, 2–3
  verified lines left (liner-note length; conditions kept). Progress: thin acid rule +
  mono counter `01 / 05` is acceptable here (sequence *is* the information — the one
  case v2's numbering ban allows). Inner reveals use `containerAnimation` triggers
  (`start:"left center"`), never nested ScrollTriggers inside the pin tween.
- Mobile / coarse pointer / reduced motion: **no pinning**. Native horizontal
  `overflow-x:auto` + `scroll-snap` swipe-shelf with the same chapters full-bleed, or
  plain vertical stack if snap misbehaves on a tested device — decide by device test,
  not by preference. Chapter name stacks above screenshot; copy below.
- Keyboard/AT: chapters are real `<section>`s in DOM order; the desktop pin does not
  remove focusability. Side-rail + in-page "next chapter" buttons move focus and use
  Lenis/`scrollTo` to the computed scroll offset of the next chapter (progress-based,
  `scrollTween.scrollTrigger` maths), with a plain anchor fallback.
- Copy guardrails per chapter (product-truth): Home — signed-out works, sign-in optional
  (§2); Now Playing — style named in §3.3, canvas/animated artwork "where available"
  (§1); Lyrics — multiple providers, availability varies per song, Apple-style blur
  gated (Android 12+); Library — likes/downloads local, analytics only if tracking on;
  Search — recognition is Android-only mic feature, say so or omit.

### 3.3 Player-style switcher

- Layout: two-pane. Left: vertical type list of the four styles (Classic/Spotify-
  inspired default, Material 3 Expressive, Apple Music-inspired, SoundCloud-inspired)
  in huge Archivo; active item acid, others dim, items are real `<button>`s (roving
  tabindex + arrow/Home/End — reuse v2's working tab pattern). Right: phone-frame
  screenshot stage, crossfade (opacity + 6px Y, 240ms) between `player-classic.jpg`,
  `player-apple.jpg`(M3 shot TBD — **note: apple is also chapter §3.2's Now Playing;
  if M3 capture lands, chapters keep apple and switcher uses all four; until then
  switcher ships 3 and copy matches**), `player-soundcloud.jpg`.
- Disclaimer at body size directly under the list (v2 strength, keep): "MELORA's own
  layouts, inspired by those apps — not official players." No affiliation implied
  (product-truth risk 8).
- No autoplay carousel; switching is user-driven only. Reduced motion: instant swap.
- Mobile: list becomes horizontal scrollable chips above a centred ≤300px phone
  (v2 M6: single-column centred stack, never 2-col thumbnails at 375px).

### 3.4 Liquid Glass demo — draggable panel

- Layout: full-width stage (~70svh) with `home.jpg` (unused elsewhere at full size —
  chapters use `home-tour.jpg`) as the backdrop image, darkened at edges with a CSS
  gradient. A DOM glass panel (mini-player specimen: artwork thumb, track lines,
  transport glyphs — labelled under the stage: "Interface specimen. Drag it over the
  screen.") floats draggable over it.
- Glass treatment (DOM, per Challenge 2): `backdrop-filter: blur(18px) saturate(1.6)`,
  near-black tint `rgba` via token-mix, 1px rim via `border` + inset box-shadows
  (top light-catching edge), radius 28px. `@supports not (backdrop-filter)` and
  `prefers-reduced-transparency`: solid `--ground-3` fill, same layout.
- Interaction: Pointer Events + `setPointerCapture`, grip = whole panel; damped spring
  via GSAP `quickTo` on x/y with lag on release (velocity carry, settle overshoot
  ≤8px, no oscillation loop). Keyboard: panel is focusable, arrows move 24px (shift =
  96px), `0`/Reset button returns it. Bounds-clamped inside the stage so it can never
  be dragged off and lost. Touch: `touch-action:none` on the panel only.
- Motion: the spring *is* the demonstration; black-liquid-glass rim-ink effects are
  explicitly out of scope for V3 (cost/benefit). One authored moment, per v2 B3.
- Mobile: stage height 55svh, panel ~72% width; drag works with thumb without covering
  the whole screen; reset button stays reachable.

### 3.5 Story — paper receipt moment

- Layout: asymmetric two-column (not three equal cards, v2 low): left, story copy
  (built on the open-source SimpMusic foundation — credit required, product-truth
  risk 8; local-first listening story); right, the **one light surface on the page**:
  a `--paper` receipt card rotated −2°, containing `receipt.jpg` on paper stock with
  torn-edge bottom (CSS zigzag via conic-gradient mask or simple clipped edge),
  overlapping the column edge by ~40px. Wrapped entry (`wrapped-entry.jpg`) appears as a
  small second polaroid-ish crop half-tucked behind the receipt — one overlap, not a grid.
- Copy conditions kept: local tracking **off by default**; Wrapped needs tracking on +
  ≥30 active days; receipt from analytics data already held (product-truth §1/§3).
  Test-install disclosure sentence retained (v2 strength).
- Motion: receipt rises/rotates 0° on enter (scrubbed lightly, once, reversible);
  no other motion in this section. Reduced motion: static, unrotated.
- Mobile: single column, receipt after copy, rotation removed (edge-overflow risk),
  full width ≤340px.

### 3.6 Sound — interactive waveform canvas

- Layout: ruled editorial list (no icon rows, v2 B2): EQ (ten-band built-in default /
  system on Android), delay + convolution reverb, AutoEq profiles, crossfade/AutoMix,
  sleep timer fade, SponsorBlock + RYD as opt-in lines — each: mono index-free label,
  one line, condition clause. Left column (desktop): sticky canvas waveform panel.
- Canvas: 2D `CanvasRendering2D`, ~120 bars seeded pseudo-random (fixed seed — same
  shape every load, drawn from a plausible track envelope, labelled honestly under it:
  "Waveform visualisation — drag to scrub the shape."). Drag horizontally scrubs a
  playhead (acid); bars before playhead acid, after dim. No audio plays, no fake
  playback claims (v2 B3 banned fake live demos; this is an honest scrub-toy and says so).
  Keyboard: `role="slider"`, arrows move playhead, aria-valuetext as time `1:24 / 3:41`
  (display values only). DPR-aware (cap 2), redrawn on resize via ResizeObserver,
  paused when offscreen. Reduced motion: static bars, playhead centred, still scrubbable
  by keyboard.
- Screenshot: `equalizer.jpg` small at list end (once) as proof, not a card.
- Mobile: canvas on top (16:7), list below; touch-scrubbable with `touch-action: pan-y`
  so vertical scroll still works over the canvas.

### 3.7 Privacy / Updates / Platforms — one quiet section, three ruled blocks

No icon cards, no shield/lock trio (v2 B2). Single narrow centred column (~640px),
type-led ruled list, section head compact:

- **Privacy** (truth §3): local tracking off by default; "Send back to Google" off;
  lyrics contribution off; SponsorBlock off; no MELORA account/server; what leaves the
  device only when a feature is used. Never "nothing leaves your device."
- **Updates** (truth §4): Settings → Update Centre; Full build + `org.melora.music`
  only; checksum + signing-certificate verification before the system installer;
  FOSS updates via its own store. Folded here, not its own section (v2 B2).
- **Platforms** one line (truth §5): "Android 8.0+ today. Desktop and iOS builds exist
  in source; official downloads are not published yet." — never a 3-card grid.
- Screenshot: `update-centre.jpg` small, right of the Updates block on desktop only;
  inline/omitted on mobile. Motion: plain reveal only.

### 3.8 Download

- Keep v2's working mechanism verbatim in substance (v2 §4 strength): single source
  `src/release-data.js`, Universal APK primary in hero + panel, dynamic SHA-256/size,
  "Advanced" per-ABI table, Releases-page fallback, honest Play Protect guidance (never
  advise disabling it), per-source install-permission + checksum-mismatch copy.
- Layout: `--ground-3` panel, big Archivo "Get MELORA." + version chips (mono) + primary
  CTA (`nowrap`). SHA line: single-line horizontal scroll on mobile, `overflow-wrap`
  anywhere fallback — never `word-break:break-all` mid-hash blob (v2 low).
- Link the Releases/latest page, never a hard-coded versioned URL (truth risk 9).

### 3.9 Footer

- Giant wordmark: `MELORA` full-bleed, Archivo 850, ~19vw, tight, `--ground-2` fill with
  `--line` top rule (masthead treatment v2 lacked, v2 low). Above it, one row: credit
  line at **body size in `--ink-paper`, not footnote grey** (verified obligation):
  "Built on the open-source SimpMusic foundation. GPL-3.0." + repo/licence links +
  "Screens from a test install on a real phone."
- Mobile: wordmark scales to width (`clamp` + `100dvw` safe), credit stacks.

---

## 4. Risks & pitfalls — Three.js + GSAP + Lenis in vanilla Vite

### 4.1 Lenis ↔ ScrollTrigger ↔ pinning
- Integration exactly as v2 (worked, keep): `lenis.on("scroll", ScrollTrigger.update)`,
  `gsap.ticker.add((t) => lenis.raf(t*1000))`, `gsap.ticker.lagSmoothing(0)`. Register
  the plugin once. Lenis only on `(pointer:fine)` and never under reduced motion —
  touch keeps native scroll (v2 B3d). Do **not** use `scrollerProxy` (that pattern is
  for non-window scrollers; Lenis on window uses the ticker bridge above).
- Create ScrollTriggers **top-to-bottom in page order** (or set explicit
  `refreshPriority`): the pinned chapter section changes every trigger below it.
  `anticipatePin: 1` on the pin. Horizontal tween: `ease:"none"` is mandatory and the
  x-X must be a function `() => -(track.scrollWidth - window.innerWidth)` with
  `invalidateOnRefresh:true` — a baked pixel value breaks on resize/rotation (skill:
  pinned horizontal is the #1 cause of "wrong by one panel on resize").
- Refresh discipline: call `ScrollTrigger.refresh()` after `document.fonts.ready`,
  after images decode, and after the Three module settles layout (canvas doesn't affect
  layout — it's absolute — but the poster img swapping can). ResizeObserver on hero →
  debounce 150ms → renderer resize **then** `ScrollTrigger.refresh()`, in that order.
- Anchor/rail links inside pinned ranges: compute target scroll from the chapter
  ScrollTrigger's progress (`start + progress*(end-start)`), never from
  `getBoundingClientRect` mid-pin (rectangles lie while pinned). `history.pushState`
  so deep links reload at the right scroll (v2 mobile-menu/head-script pattern — keep,
  but the inline head script must only set `scrollBehavior`, never hide content).

### 4.2 One clock problem: three render loops
- GSAP ticker drives Lenis; Three uses `setAnimationLoop`. Two loops is fine, but hero
  pointer/scroll state must be read, not event-hoarded: store `proxy.p` and lerped
  pointer in module-scope objects updated by their owners; the Three loop only reads.
  Never call `ScrollTrigger.update()` from the Three loop.
- `THREE.Timer` (not `Clock`): `timer.update()` first thing each frame, then
  `getDelta()`. `getElapsedTime()`-style calls internally consume delta — the r188
  footgun. Tab-hidden: Timer freezes; also gate with `document.hidden` in the pause check.

### 4.3 WebGL context loss & resize churn
- Listen `webglcontextlost` → preventDefault + `.no-webgl` poster path (§2.7). Context
  *restore* would require rebuilding every geometry/material/texture — deliberately out
  of scope; the poster is a designed state, not an error state. (Mobile Safari kills
  contexts under memory pressure; this policy is why.)
- ResizeObserver loop errors: guard with a `requestAnimationFrame`-scheduled resize
  handler (RO fires after layout; direct setSize inside RO can loop). Re-apply pixel
  ratio cap on every resize — dpr changes when moving windows across monitors.
- iOS Safari `100vh`: hero is `100svh`; canvas sized from the hero element's rect,
  never `window.innerHeight` alone.

### 4.4 Vite / bundling specifics (vanilla, no framework)
- `three` via dynamic import → separate async chunk; ensure the poster + hero HTML paint
  first (no modulepreload of three chunk in `index.html`). Verify `vite build` output
  chunk sizes in QA; if the hero chunk exceeds ~700KB gzip, audit imports
  (`three/addons/environments/RoomEnvironment.js` is the only addon needed; avoid
  importing the whole `three/addons/` surface, loaders, or controls — none are used).
- Font: `@fontsource-variable/archivo` — import the CSS once in the main stylesheet;
  preload only the regular display weight actually used above the fold. Remove Poppins
  preloads from `index.html` when V3 lands (they're still in the v2 head).
- `gsap.context()`/manual cleanup: vanilla SPA-less page, so cleanup matters mainly for
  the HMR dev loop — guard double-init (`if (window.__meloraV3) return`) in dev modules
  to avoid doubled ScrollTriggers/pins under Vite HMR. Production single-load unaffected.
- Any `markers:true` ScrollTrigger config is dev-only; grep it out before build.

### 4.5 Interaction-a11y traps specific to this concept
- Pinned horizontal section must not trap keyboard tab order off-screen: chapters stay
  in DOM order; when the pin is active, focus inside moves the scroll via native
  browser scrolling (Lenis `scrollTo` on focusin if needed) — test tab-through end to end.
- Draggable glass panel and waveform canvas both need keyboard equivalents (§3.4/3.6) —
  pointer-only demos are the failure mode.
- `prefers-reduced-motion` disables: Lenis, pinning (→ swipe/vertical chapters), pointer
  parallax, idle drift, spring overshoot (panel becomes direct-follow), receipt rotation,
  and upgrades Three tier to C. Reduced-transparency: glass panel + rail glass → solid.
- Focus-visible ring: acid 2px offset 3px (`--acid` token, not `currentColor` on acid
  fills where it vanishes).

### 4.6 Asset / truth traps (from product-truth, restated as build blockers)
1. M3 Expressive screenshot missing — capture or ship 3 styles (§3.3).
2. Artwork square texture must be extracted and checked at 1024² (§2.2) — a cropped
   screenshot region with UI chrome in it would be visible through the torus.
3. No desktop/iOS download claims; no "Premium"; no login-required framing;
   no privacy absolutes; no hosted Listen Together servers (§3.2/3.7 copy).
4. Every condition clause (off-by-default, ≥30 days, Full-only, where-available)
   survives layout compression — cut adjectives first, conditions last (v2 §4).

---

## 5. Acceptance checklist (for the implementing agent's QA pass)

- [ ] Tier probe logs; tier C forced (DevTools WebGL block / reduced-motion emulation)
      shows poster hero with all CTAs working.
- [ ] Frame budget: `renderer.info` ≤8 calls, ≤250k tris tier A; watchdog steps pixel
      ratio under throttled CPU.
- [ ] Hero offscreen → loop paused (no GPU wake); tab-hide → no drift jump on return.
- [ ] Chapter pin at 1440 / 1024 / 768 / 390 / 375 widths; resize mid-pin lands on a
      chapter boundary; reload mid-page restores scroll without jump.
- [ ] Keyboard-only walk: rail → chapters → switcher → glass panel → waveform → download.
- [ ] JS-disabled load: full page readable, poster hero, download links live
      (release-data fallbacks in HTML — if JS builds the links, hard-code the current
      release as the no-JS fallback exactly as v2 did).
- [ ] No screenshot repeated at full size; no player crop cuts transport controls.
- [ ] Word count ≤650 visible words; grep for banned strings: "Premium", Poppins,
      serif-italic classes, `markers: true`, `#000`/`#fff` literals outside tokens.
