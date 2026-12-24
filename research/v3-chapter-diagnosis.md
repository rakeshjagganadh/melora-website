# MELORA Website V3 — Horizontal Chapter Diagnosis

Date: 2026-12-24. Branch: `redesign/melora-website-v3` (working tree dirty in `src/main.js` GL section only — untouched by this diagnosis). Scope: read-only. Files read in full: `src/main.js`, `src/styles.css`, `index.html`, `research/v3-critique.md`, plus `research/v3-design-spec.md` §§3.2/4.1/4.5 as the intended-behaviour reference. No site code edited; this file is the only write.

## 0. Headline verdict

The reported symptoms are **two different problems stacked**:

1. **Most of what the full-page screenshots show is a capture artifact, not the user experience.** A pinned, scrubbed section cannot be captured by stitching or viewport-resizing tools (root cause R1). The repetitions, sliced neighbouring headings and apparent overlaps in those captures are the *expected output* of such a capture — the prior viewport shots in `research/v3-shots/` already show the mid-scrub state honestly (`v3-critique.md:29`).
2. **Underneath that there are four real defects** that would show in a live browser: the pinned element is taller than the viewport (R2), panels are sized in `100svw` against a scrollbar-exclusive clip width (R3), anchor/deep-link handling does not account for the pin spacer (R4), and refresh/creation-order discipline falls short of spec §4.1 (R5). R6 (matchMedia cleanup) is a latent resize bug.

The integration lead's preferred replacement — pinned stage, vertical scroll driving crossfades between absolutely-positioned panels — removes R1–R6 structurally rather than patching them. It is specified in §2. Horizontal should only be kept if the conditions in §2.7 are all met; on current evidence they are not.

### Anatomy as built (for reference)

```
<section class="chapters" id="chapters">          index.html:99     ← pin trigger + pinned element (main.js:281-284)
  <div class="chapter-progress">…#chapter-progress-bar  :100
  <div class="chapter-dots"> 5 × button[data-chapter]   :101-107
  <div class="hpin">                                   :108          ← no CSS anywhere (dead wrapper)
    <div class="htrack" id="htrack">                   :109          ← gsap.to x: -(scrollWidth - innerWidth)
      <article class="chapter"> ×5                     :110-149
```

Desktop CSS (`styles.css:223-227`): `.htrack { flex-direction: row; width: max-content }`, `.chapter { width: 100svw; min-height: 100svh; padding: 6rem 6vw 4rem }`, `.chapters { overflow: hidden }`. JS (`main.js:274-288`): `gsap.matchMedia("(min-width: 1024px)")` creates `gsap.to(track, { x: () => -getScroll(), scrollTrigger: { trigger: ".chapters", start: "top top", end: () => "+=" + getScroll(), scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true } })` where `getScroll() = track.scrollWidth - window.innerWidth` (`main.js:276`).

---

## 1. Root causes, ranked

### R1 — Full-page capture method is invalid for a pinned scrubbed section (explains most reported symptoms)

**Confidence: high that this explains the *screenshots*; it is a mechanism, not a hypothesis about code.**

- Scroll-stitching tools advance `scrollY` in tiles. Inside the pin range the section is `position: fixed` (ScrollTrigger default `pinType` for a window scroller) and the track `x` is scrubbed (`main.js:277-285`, `scrub: 0.6`). Every tile therefore re-renders the *same fixed stage* at a different track offset → repeated chapter headings and screenshots, headings sliced at tile edges, and sections after the pin drawn over/under tiles. That is precisely the reported symptom list.
- Viewport-resize tools (`fullPage: true` in puppeteer/playwright semantics, `--screenshot` with tall windows) instead enlarge `innerHeight` to page height. `100svh` panels (`styles.css:226`) become page-height tall, `100svw` panels stay viewport-wide, and the pin start/end were computed for the unstretched viewport. The capture shows a distorted hybrid, not any state a user sees.
- Corroboration already in the repo: `research/v3-critique.md:29` records `desktop-1440-chapters2.png` showing "neighbouring chapter text sliced at both viewport edges" *mid-scrub* — i.e. even a correct viewport capture at arbitrary scroll depth slices neighbours, because the track is continuous. Only captures taken at the five settled chapter positions are meaningful QA evidence for this design.
- A secondary, real contributor to "the same screenshot appears twice": `player-apple.jpg` is genuinely used three times by the DOM/GL — chapter 02 (`index.html:120`), player switcher (`index.html:169`), and the Three.js texture (`main.js:349`). This predates the chapter bug and is already flagged as `v3-critique.md` M1; do not confuse it with stitching repeats.

**Action:** re-capture with viewport screenshots at stepped scroll positions (§3) before treating any full-page image as evidence. Any diagnosis drawn only from stitched captures will chase artifacts.

### R2 — The pinned element is taller than the viewport: progress bar + dots are inside the pin

**Confidence: high (arithmetic from source). Symptom mapping: cropped bottom, "content outside intended positions", overlap on unpin.**

`ScrollTrigger` pins `.chapters` (`main.js:281-282`), i.e. the whole `<section>`. Its in-flow height is:

- `.chapter-progress` — 3px (`styles.css:384`)
- `.chapter-dots` — `padding-top: 0.9rem` + 44px-min buttons (`styles.css:386-392`) ≈ 58px
- `.hpin > .htrack > .chapter` — `min-height: 100svh` (`styles.css:226`)

Total ≈ `100svh + 61px`, pinned at `top top`. The bottom ~61px of the pinned section (chapter bottom padding / lower part of the phone frame) is **below the fold for the entire pin duration** and can never be seen while pinned; on unpin the section jumps up by that residue into the pin-spacer flow. The `.hpin` wrapper that was presumably meant to be the pinned viewport-height stage (`index.html:108`) has no CSS rules at all — it is dead markup, and pinning bypasses it. This also imports the header-clearance problem: chapter padding-top is a fixed `6rem` (`styles.css:226`), not tied to the fixed header, so first-chapter content sits under the header zone the `-80` anchor offset elsewhere assumes.

### R3 — `100svw` panels vs scrollbar-exclusive widths: systematic edge crop on every panel

**Confidence: high on Windows/classic scrollbars; nil on overlay-scrollbar platforms.**

- Panels: `width: 100svw` (`styles.css:226`). The visible clip area is `.chapters`'s client width, which **excludes** the classic scrollbar. Repo evidence for the chassis: `research/responsive-qa.md:74` measured `scrollWidth 1425 = 1440 − scrollbar` at the same layout widths.
- Distance: `getScroll() = track.scrollWidth − window.innerWidth` (`main.js:276`), used for both the tween `x` and the pin `end` (`main.js:278,281`). `window.innerWidth` *includes* the scrollbar; `track.scrollWidth` is `5 × 100svw`.
- Net effect (≈15–17px on Windows): each panel's right edge is clipped by the scrollbar width inside `overflow: hidden` (`styles.css:224`); the final panel never fully arrives — its right ~15px (padding, and on narrow-desktop the phone column's edge) stays cropped at pin end; dot targets computed from `st.start/st.end` (`main.js:295`) inherit the same offset error. This is a minor-but-constant "text/screenshots cropped at viewport edges" that no refresh can fix, because the units are inconsistent, not stale.

### R4 — Anchors and deep links do not account for the pin (land mid-pin, before pin, or one panel off)

**Confidence: high for deep-link reload; medium for in-page clicks after load.**

- Generic handler (`main.js:237-251`): every `a[href^="#"]` calls `lenis.scrollTo(target, { offset: -80 })`. For `#chapters` (`index.html:54,87,298`) that lands 80px *before* the pin start — in the hero's bottom edge — never on a chosen chapter. Spec §4.1 (`v3-design-spec.md:477-481`) explicitly required progress-based targets (`start + progress*(end-start)`) and warned "rectangles lie while pinned"; the chapter *dots* do use progress maths (`main.js:294-297`) but the nav/hero/footer anchors do not, and there is no way to deep-link to Lyrics/Library/Search at all.
- Targets *after* the pin (`#players`, `#glass`, …) are resolved via element position, which is only correct once the pin-spacer exists and `ScrollTrigger.refresh()` has run. Before that (see R5) they are wrong by up to the full pin distance (`≈4 × innerWidth` px of scroll).
- Reload with a hash: the head script (`index.html:27-31`) only sets `scrollBehavior = auto`; the browser performs the native anchor jump **before** the module executes and before ScrollTrigger inserts the pin-spacer, shifting every post-pin position. Nothing in `main.js` re-resolves the hash after refresh (the `window.load` refresh at `main.js:303` recalculates positions but does not re-scroll). Reloading `…/#players` or `…/#chapters` therefore lands in the wrong place — typically mid-pin or one section displaced — matching "content outside intended positions / section overlap" reports.
- Dot handler fragility (`main.js:289-302`): assumes perfectly equal panels (`idx/(panels.length-1)`), which is true today only because of R3's `100svw`; gates on `window.innerWidth >= 1024` instead of the matchMedia state, so a click in the resize race uses a stale `chapterTween`.

### R5 — Refresh discipline and trigger creation order fall short of spec §4.1

**Confidence: medium-high. Symptom mapping: sections after chapters reveal/fire at wrong scroll depths; stale positions after font swap or fast reload.**

- Spec required (`v3-design-spec.md:467-476`): create ScrollTriggers top-to-bottom (or set `refreshPriority`) because the pin changes everything below it; refresh after `document.fonts.ready`, after images decode, and on debounced resize.
- Built: `[data-reveal]` triggers — including every section *below* the chapters — are created at `main.js:257-262`, **before** the chapter pin is created at `main.js:274-288`. Their initial `start` values are computed pre-pin-spacer. The single `window.addEventListener("load", () => ScrollTrigger.refresh())` (`main.js:303`) repairs this eventually, but any scroll/anchor/hash-jump before `load` (slow lazy images, throttled network) uses wrong positions, and there is no `document.fonts.ready` refresh despite Archivo being a variable font loaded via `@import` (`styles.css:5`) — a font swap after `load` is possible and unrefreshed.
- **Ruled low (honest negative):** the "scrollWidth measured before fonts/images load" hypothesis is *weak for the track distance itself*. Panel widths are fixed (`100svw`), and phone frames reserve their boxes (`aspect-ratio: 820/1540`, `styles.css:188-194`; explicit `width/height` attrs, e.g. `index.html:112`). Font/image load therefore cannot change `track.scrollWidth` materially. It *can* change below-pin section heights (story crops etc. also reserve aspect ratios — `styles.css:298-304` — so even this is small). Keep R5 ranked on creation-order + hash-jump, not on scrollWidth staleness.
- `invalidateOnRefresh: true` + function-based `x`/`end` (`main.js:278,281-282`) are correctly present — resize within the desktop breakpoint should recompute. Credit where due: the Lenis bridge (`main.js:231-235`: `lenis.on("scroll", ScrollTrigger.update)`, driven from `gsap.ticker`, `lagSmoothing(0)`) matches spec §4.1 exactly, and `anticipatePin: 1` is set.

### R6 — matchMedia cleanup is partial; breakpoint crossing mid-pin is the risk case

**Confidence: medium (code-reading; needs the resize test in §3 to confirm severity).**

Cleanup (`main.js:287`): `tween.scrollTrigger?.kill(); tween.kill(); gsap.set(track, {x: 0})`.

- It does **not** reset the progress bar inline transform set in `onUpdate` (`main.js:283`): after reverting to mobile the bar stays at whatever `scaleX` it had. Cosmetic but visible.
- It hand-kills the ScrollTrigger and relies on `gsap.matchMedia`'s context revert for pin-spacer removal. `ScrollTrigger.kill()` without revert semantics is exactly the API that can leave a `.pin-spacer` wrapper/padding or fixed pin styles behind depending on call order vs. the context's own revert — the manual kill racing the automatic revert is the fragile part. If a spacer survives a 1024-crossing, the symptom is a phantom gap or overlapped next section on mobile — consistent with reports, but unproven until tested (§3, item R-3).
- The media query is width-only (`"(min-width: 1024px)"`, `main.js:274`): coarse-pointer desktops ≥1024px get the pin with native (non-Lenis) scrolling — workable — but `finePointer`/`smallScreen` are evaluated once at load (`main.js:7-8`), so pointer-type changes (touch laptop undocking) are never re-evaluated. Reduced-motion correctly disables the whole block (`main.js:229` gates everything, pin included) — that part is right and must be preserved in any replacement.

### R7 — By-design slicing + double smoothing make mid-scroll states look "broken" even when correct

**Confidence: high (already photographed, `v3-critique.md:29`).**

A continuous horizontal scrub (`main.js:277-285`) means that at almost every scroll position the viewport contains the right half of one chapter and the left half of the next — headings and screenshots sliced at both edges is the *normal* mid-state, and at `scrub: 0.6` (`main.js:282`) layered on Lenis's own 1.15s smoothing (`main.js:232`) the track visibly lags the scroll position on fast flicks, then catches up — reading as "content in wrong positions" and causing overshoot past chapter stops. Panels are also mostly dead air: a 280px phone (`.phone-frame.sm`, `styles.css:195`) centred in a `100svw` panel (`styles.css:226`) — the V2 "wasted desktop screen" complaint rotated 90°, already noted in `v3-critique.md:30`. This is a design-truth issue, not a bug: any QA screenshot not taken exactly at a settled chapter will look broken.

### Ruled out / minor

| Hypothesis | Verdict | Evidence |
|---|---|---|
| Chapter content wider than panel (min-content blowout) | **Mostly ruled out** | `.chapter { min-width: 0 }` (`styles.css:211`); fixed panel widths; phone `min(280px, 60vw)` (`styles.css:195`). Grid children lack `min-width: 0` (`styles.css:220-222`) — worth adding in the rebuild, but at ≥1024px columns are ~430px and copy fits. One real overlap: the decorative `.chapter-index` (`styles.css:213-217`, up to 8rem at `top:1.2rem; right:1.6rem`) sits over the copy column's top-right on short/narrow desktop viewports. |
| Track transform conflicts with reveal animations | **Ruled out for chapters** | No chapter element carries `data-reveal` (`index.html:110-149`); the phone's `rotate(2.5deg)` (`styles.css:192`) is on a child of the transformed track — no same-element fight. (Spec's `containerAnimation` reveals, `v3-design-spec.md:331-332`, were never implemented — an absence, not a conflict.) |
| Lenis ↔ pin bridge broken | **Ruled out** | `main.js:231-235` is the canonical pattern; Lenis scrolls the window natively so default fixed pinning works. `html.lenis-smooth { scroll-behavior: auto }` (`styles.css:65`) correctly overrides `styles.css:61` while Lenis is active. |
| `overflow-x: clip` breaking the pin | **Low** | `styles.css:59-75` + `index.html:34`. Clip (unlike `hidden`) does not create a scroll container, so fixed pinning is unaffected; it does *mask* genuine overflow from naive `scrollWidth` checks (cf. `responsive-qa.md:85`). |

---

## 2. Recommended replacement: pinned stage, vertical scroll, crossfading panels

Lead preference adopted: **pin a viewport-height stage; vertical scroll crossfades/slides absolutely-positioned chapter panels; progress reflects the active chapter. No horizontal track.** This eliminates R1 (a pinned stage still cannot be full-page captured, but its settled states are single-panel and unambiguous), R2 (stage is exactly one viewport tall, progress/dots live inside it), R3 (no `100svw`/`innerWidth` arithmetic at all), R4 (one authoritative progress→chapter mapping), R5 (pin distance is a simple multiple of stage height), and R7 (settled states are the norm; transitions are brief crossfades, not continuous slicing).

### 2.1 Markup (minimal change to existing DOM)

Keep the section, ids and copy. Re-role the existing nodes; `.hpin` finally earns its name or is deleted:

```html
<section class="chapters" id="chapters" aria-label="Experience">
  <div class="hpin">                                  <!-- the pinned stage -->
    <div class="chapter-progress"><span id="chapter-progress-bar"></span></div>
    <div class="chapter-dots" role="group" aria-label="Experience chapters">…buttons (unchanged)…</div>
    <p class="chapter-counter" aria-hidden="true"><span id="chapter-now">01</span> / 05</p>
    <div class="htrack" id="htrack">                  <!-- becomes the stage viewport -->
      <article class="chapter" data-chapter-panel>…shot + copy (unchanged)…</article> ×5
    </div>
  </div>
</section>
```

- `.chapters` (outer) is never pinned and never transformed. `.hpin` is the pin target with `height: 100svh` (exactly; `box-sizing: border-box` already global, `styles.css:57`).
- Base CSS (no-JS / mobile / reduced-motion): `.htrack` is a normal vertical stack; chapters are static grid blocks as today (`styles.css:208-222`). **Only** the desktop JS path adds stage behaviour — apply it via a class the matchMedia callback adds (e.g. `.chapters.is-stage .chapter { position: absolute; inset: 0 }`), set *before* the first `gsap.set`, so a JS failure mid-way degrades to the working stack, never to invisible panels.

### 2.2 Stage CSS (desktop enhanced mode only)

```css
.chapters.is-stage .hpin { position: relative; height: 100svh; overflow: hidden; }
.chapters.is-stage .htrack { position: absolute; inset: 0; }          /* no width:max-content, no flex row */
.chapters.is-stage .chapter-panels … .chapter {
  position: absolute; inset: 0; width: auto; min-height: 0;            /* kills 100svw/100svh entirely */
  padding: 6rem 6vw 4rem;                                              /* header clearance kept, now honest */
  display: grid; grid-template-columns: 1fr 1fr; align-items: center;
}
```

Panel 1 visible by default in this mode (CSS), panels 2–5 `visibility: hidden` set by JS `gsap.set` at init — **not** in CSS, so no-JS-with-desktop-CSSMediaQuery (JS disabled, wide window) still shows the stack via a `no-js`/JS-gate: gate the `.is-stage` rules behind both the min-width media query *and* the JS-added class. Reduced-motion and `<1024px` never get the class.

### 2.3 Timeline structure

One scrubbed timeline on one ScrollTrigger. Per chapter i (0–4): a **hold** where panel i is fully settled, then a **transition** (crossfade + 24px Y rise/slide, phone rotates from its CSS 2.5° to 0 and settles) to panel i+1. Inactive outgoing panel ends `autoAlpha: 0` (visibility:hidden → removed from tab order and AT). No nested ScrollTriggers, no `data-reveal` inside the stage.

```js
const HOLD = 1.0, TRANS = 0.45;                 // timeline units, not seconds
const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
panels.forEach((panel, i) => {
  const label = `ch${i}`;
  tl.addLabel(label);                            // settled-state time for chapter i
  if (i > 0) {
    const prev = panels[i - 1];
    tl.fromTo(panel, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: TRANS }, `${label}-=${TRANS}`);
    tl.to(prev, { autoAlpha: 0, y: -18, duration: TRANS }, "<");
  }
  tl.to({}, { duration: HOLD });                 // dwell — the panel the user reads
});
```

Timeline math that the rest of the system depends on:

- Total duration `D = 5*HOLD + 4*TRANS`. Chapter *i*'s settled progress is `p(i) = tl.labels["ch"+i] / D` (compute from the built timeline, never hardcode). Settled states are plateaus (the holds), so ±few-% scroll error still shows exactly one clean panel — this is the robustness horizontal scrubbing lacks.
- ScrollTrigger: `trigger: ".chapters"`, `start: "top top"`, `pin: ".hpin"` (pin the stage, not the section — R2 fix), `end: () => "+=" + (panels.length - 1) * stage.clientHeight * 1.35`, `scrub: 0.5`, `anticipatePin: 1`, `invalidateOnRefresh: true`, `animation: tl`. The `1.35` factor allocates each transition+hold a comfortable scroll budget; the *only* length input is `stage.clientHeight` — no `innerWidth`, no `scrollWidth`, no scrollbar unit mismatch (R3 gone by construction).
- `onUpdate`: `progressBar.style.transform = scaleX(self.progress)` (reuse `styles.css:385`); active index = largest `i` with `p(i) <= self.progress + epsilon` derived from label times; update `#chapter-now` counter text and `aria-current="true"` on the matching dot (remove from others). Update the DOM only when the index changes.

### 2.4 Dots, anchors, deep links (fixes R4)

- **Dots:** click → `lenis.scrollTo(st.start + p(i) * (st.end - st.start), { duration: 1.1 })` (same non-Lenis fallback as today), `history.pushState` kept. Because settled states are plateaus, small errors are invisible.
- **Nav/hero/footer `#chapters`:** special-case in the existing handler (`main.js:237-251`): if target is `#chapters` *and* the stage ST exists, scroll to `st.start` (chapter 01 settled), not `element − 80`. Other hashes keep `lenis.scrollTo(target, { offset: -80 })` — post-pin targets are correct once refresh discipline (§2.5) holds.
- **Hash on load:** after the post-refresh reposition (§2.5), if `location.hash` is `#chapters`, `lenis.scrollTo(st.start, { immediate: true })`; if it is a post-pin id, resolve its position *after* refresh. Set `history.scrollRestoration = "manual"` at module init so the browser doesn't fight the pin-spacer insertion. (Chapter-specific hashes `#chapter-lyrics` etc. are optional follow-up: give each `<article>` an id and map it through `p(i)` the same way.)
- **Focus:** `focusin` listener on the stage — if focus lands in a non-active panel (tab order is DOM order; visibility:hidden panels are skipped, but the *active* panel's focusables can receive focus while a transition is mid-flight), scroll to that panel's `p(i)` target. This satisfies spec §4.5's "keyboard must not be trapped off-screen in a pin" (`v3-design-spec.md:517-520`).

### 2.5 Resize / refresh handling (fixes R5, R6)

- Create top-to-bottom as spec demands: hero → **chapter pin** → reveals below. (Today reveals precede the pin, `main.js:257` vs `274` — reorder, or set `refreshPriority` on the chapter ST; reordering is simpler and matches DOM order.)
- Refresh triggers, all debounced/coalesced into one `ScrollTrigger.refresh()`: `document.fonts.ready`, all chapter images `img.decode().catch(()=>{})`, `window load`, and a `ResizeObserver` on `.hpin` (stage height changes drive `end` via the function-based value + `invalidateOnRefresh`). ResizeObserver also covers mobile chrome show/hide changing `svh`/`clientHeight`.
- matchMedia cleanup: rely on `gsap.matchMedia` context revert (it reverts the pin, spacer and inline styles). In the cleanup callback do only chapter bookkeeping: reset progress bar to `scaleX(0)`, clear `aria-current`, remove `.is-stage`. **Do not** hand-kill the ScrollTrigger (R6). Verify spacer removal in §3 item R-3.
- Re-evaluate pointer type per matchMedia instead of load-time constants where feasible: keep Lenis gated on `(pointer: fine)` *inside* the mm callback (`gsap.matchMedia` supports it as a second condition), so reduced-motion/coarse/mobile all fall through to the plain stack with native scroll.
- Keep the HMR double-init guard spec §4.4 asked for (`window.__meloraV3`) — dev-only, cheap.

### 2.6 Mobile / no-JS / reduced-motion stack

- `<1024px`, coarse pointer, JS off, or reduced motion: no pin, no absolute panels, no transforms. Plain vertical stack (current CSS, `styles.css:398-410`).
- Fix the mobile reading order while here: DOM is shot-then-copy (`index.html:112-116`) and mobile CSS forces shot first (`styles.css:403-404`), so heading arrives after the phone. Preferred mobile order: index → heading/copy → phone. Achieve with grid `order` on the existing single-column grid (copy `order: 0`, shot `order: 1` under the `<1024px` query) — or accept shot-first if the lead prefers screenshot-led chapters; but decide deliberately, the prior critique flagged it (`v3-critique.md:31`).
- Dots on mobile: keep, but retarget to native `scrollIntoView` (existing fallback, `main.js:299`) and hide the progress bar/counter (no scrub progress exists). Reduced-motion desktop: same stack, dots still work via native scroll.

### 2.7 If horizontal is retained instead — minimum conditions (not recommended)

All of: pin `.hpin` only (stage `height:100svh`, progress/dots inside it — fixes R2); panels `width: 100%` of a `100%`-width track container or `width: calc(100vw − scrollbar)` measured as `stage.clientWidth` (fixes R3); `end`/× computed from `track.scrollWidth − stage.clientWidth` (never `window.innerWidth`); §2.5 refresh + §2.4 anchor fixes; and acceptance that full-page screenshots will *always* look broken (R1) and mid-scrub states always slice neighbours (R7). Even then the design carries screenshot-tool and settled-state fragility the stage design does not. **Recommendation: stage design.**

---

## 3. Verification checklist

Capture rule for all visual checks: **viewport screenshots at deliberate scroll positions only — never full-page/stitch captures inside or after the pinned range** (R1). Compare settled states (progress plateaus), not arbitrary mid-scrub frames.

### Scroll behaviour

- [ ] **Forward slow scroll**, desktop ≥1024: each chapter settles fully visible on its plateau; one panel only; incoming panel never slices a neighbour; counter/bar/dot `aria-current` track the visible chapter.
- [ ] **Backward scroll** from pin end to start: transitions reverse directions correctly; no panel stuck `visibility:hidden` while counter claims it active; no FOUC blank stage.
- [ ] **Fast flick / scrollbar drag** through the whole pin (Lenis + `scrub`): no overshoot past chapter 05 into a half-state on landing; track/stage catches up to final position; reverse flick to pin start lands on chapter 01 settled.
- [ ] **ScrollTrigger lag check:** settle scroll, wait 1s, screenshot — stage must equal the screenshot taken after slow scroll to the same position (scrub lag fully caught up, no residual offset).

### Resize & refresh

- [ ] **R-1 Resize within desktop** (e.g. 1440→1100→1920) while parked mid-pin: after debounce, same chapter still settled (progress preserved across refresh), pin end recomputed, no jump to a different chapter.
- [ ] **R-2 Resize across 1024 mid-pin** (drag window edge 1025→1023 and back, several times): pin engages/releases cleanly each crossing; mobile stack shows all five chapters in order with no absolute-position leftovers; `.pin-spacer` count in DOM returns to 0 after revert (R6 regression check); progress bar reset, not stuck at `scaleX(1)`.
- [ ] **R-3 Spacer audit:** `document.querySelectorAll('.pin-spacer').length` is 1 while pinned, 0 after unpin/revert; no element retains inline `transform` on the track/stage after cleanup.
- [ ] **R-4 Reload mid-pin** (scroll to chapter 03 settled, reload — browser attempts scroll restoration inside pin range): lands on a settled chapter (or cleanly at pin start), never a half-crossfade; with `scrollRestoration = "manual"` behaviour is deterministic — record which.
- [ ] **R-5 Reload with hash:** `/#chapters` → chapter 01 settled at pin start; `/#players` and `/#download` → exact section tops (header offset applied), not displaced by pin distance; cold load with throttled CPU/network (positions still correct before `load` fires — R5).
- [ ] **R-6 Font/image timing:** hard-reload with cleared cache on slow network; scroll to `#players` during load — reveal triggers fire at correct positions after fonts/images settle (refresh after `fonts.ready` + decode demonstrable in devtools timing).

### Anchors & dots

- [ ] Every nav/footer/hero anchor (`#chapters #players #glass #story #audio #download`): lands correctly from both above and below the pin; `#chapters` lands on settled chapter 01, all five dots land on their settled chapters (screenshot each — exactly one clean panel per dot).
- [ ] **A-Dot sync while scrolling:** manually scroll the pin start→end; counter (`01/05`…`05/05`), bar and `aria-current` dot agree with the visible panel at every plateau boundary.

### Keyboard & assistive

- [ ] **Tab walk** from page top through the pinned stage: focus never lands on a `visibility:hidden` panel's controls; focus-visible ring always on-screen (focusin re-scroll works); tab order matches visual chapter order.
- [ ] Dot buttons reachable and operable by keyboard alone (Enter/Space) from far above the stage; `aria-current` announces correctly; Escape still closes mobile menu (existing behaviour, `main.js:66-68`).
- [ ] **Reduced motion** (`prefers-reduced-motion: reduce` emulated): no Lenis, no pin, vertical stack, all content visible without scroll-jacking; dots jump natively.
- [ ] **No-JS load** (JS disabled): hero + stacked chapters + download all readable; no blank stage.

### Layout & capture hygiene

- [ ] **Settled-state geometry:** at each chapter plateau, panel rect == stage rect within 1px; no horizontal overflow (`document.documentElement.scrollWidth <= clientWidth + 1`); chapter-index decoration does not overlap heading text at 1024×768 (shortest supported desktop viewport).
- [ ] **Mobile 375 / 768:** stack order as decided (§2.6), phones not cropped by rotation, dots usable, no horizontal scroll.
- [ ] **Classic vs overlay scrollbar:** verify once with a classic-scrollbar browser (Windows/Chrome default) — the R3 class of error must be impossible, not just small.
- [ ] **200% zoom** at 1024 breakpoint: layout switches to stack cleanly, nothing clipped by the stage.
- [ ] **Screenshot protocol filed:** for future QA, capture viewport shots at `st.start + p(i)*(st.end-st.start)` for i=0…4 plus pin start/end; label full-page captures of this page "invalid — pinned section" in the QA notes so R1 does not recur.

*End of diagnosis. Only this file was written; no site code modified, nothing committed.*
