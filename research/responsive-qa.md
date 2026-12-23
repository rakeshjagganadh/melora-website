# MELORA website — Responsive QA report

Date: 2026-12-23 · Tester: Responsive QA subagent (read-only; no site files edited)
Build: `npm run build` OK (vite 6.4.6, dist/index.html 35.13 kB). Served via `npx vite preview --port 4174` (port 4173 was dead; my server was restarted once mid-test by the harness and relaunched, still on 4174). All screenshots in `research/responsive-shots/`.

## Method — read this before trusting any screenshot

Two capture methods were used; they disagree at 375/430, and the difference matters:

1. **Headless Edge `--window-size=375,812 --screenshot`** — Edge's minimum *layout* window width is ~500px, so the bitmap is cropped on the right while the page lays out wider. These shots (the first batch, since deleted) falsely show the hero/nav "clipped". **Do not fix anything based on them.**
2. **CDP `Emulation.setDeviceMetricsOverride` + `Page.captureScreenshot`** (authoritative; used for every figure cited below as `*-cdp-*`, `nav-open-*`, `*-settled-*`). `innerWidth` verified equal to the requested width at every step, and all layout claims below are backed by `getBoundingClientRect()` measurements, not pixels alone.

Interactions were driven over CDP (real key/mouse events): nav toggle open/Escape/outside-click/link-click, tour tab click + ArrowRight, `<summary>` click. Console (`Runtime.consoleAPICalled`/exceptions) and Network (`loadingFailed`, HTTP ≥400) listeners were attached for every width in run 2.

**Could not verify:** real-device behaviour (iOS Safari text autosizing, touch scroll feel of the tour tab strip, overscroll), real Safari/Chrome backdrop-filter compositing (see the nav-paint item — may be a headless-only artifact), CPU/network throttling, and the in-app browser (not used; the preview server is mine on 4174). Everything below is Edge-headless evidence.

## Headline verdict

The site is in good responsive shape. No page-level horizontal overflow at any tested width (scrollingElement.scrollWidth == innerWidth at 375/430/768; = innerWidth−15 at 1280/1440, i.e. scrollbar only). Two real defects, both ≤430px: (1) the checksum table **breaks the download panel when the disclosure is opened**, and (2) in headless Edge the open mobile nav paints the hero text on top of the menu links (needs solid-background insurance; may be headless-only). Everything else is tap-target sizing and polish.

---

## 375px (viewport 375×812)

Evidence: `hero-cdp-375.png`, `tour-cdp-375.png`, `download-cdp-375.png`, `download-open-cdp-375.png`, `nav-open-settled-375.png`. Page height 17,835px. Container 327px (x24…351).

- **Horizontal overflow — PASS with one exception.** `scrollWidth 375 == innerWidth 375`; nav right edge 351, hero H1 right edge 351 (font 41.25px, box 327×86), download panel right edge 351. The only elements extending past the viewport are (a) tour-tab buttons inside the intentional `overflow-x:auto` strip (strip `scrollWidth 730` vs `clientWidth 327`) and (b) the checksum table, below.
- **Major — checksum disclosure breaks the panel when opened.** Closed: perfect (`download-cdp-375.png`). After clicking "Other devices and checksums", the table's min-content (395px; SHA column alone 238px) forces `.download-copy` wider than the panel: table rect x54…**449** (74px past the viewport), and the whole copy column — H2, version line, intro paragraph — is pushed out and clipped at the panel/viewport edge (`download-open-cdp-375.png`: "Download MELORA fo…", paragraph text cut mid-word). `body/html { overflow-x: clip }` masks this from `scrollWidth`, so the SHA-256 column is simply unreachable — no scroll, no wrap. This is the one genuinely broken mobile flow.
- **Major (conditional) — hero text paints over the open nav menu.** With the menu open (rect x25…350, fits fine), the H1 and hero paragraph render sharp and *over* the menu panel and links ("Liquid Glass"/"Privacy" partially obscured), and the backdrop blur that should frost them is absent. Reproduced after a 3s settle (`nav-open-settled-375.png`). This smells like a headless backdrop-filter compositing artifact, but if it happens in any real browser the menu is unreadable over the hero. Cheap insurance: solid background (Fix 2).
- **Nav behaviour — PASS.** Toggle 40×40 at x299. Click opens (`aria-expanded=true`, panel 325×357, bottom 439 < 812, links 42px tall + 0.8rem gaps), Escape closes and returns focus to the toggle, outside click closes, link click closes and lands at `#tour` (scrollY 1076, tour top at the 96px scroll-margin). No `max-height`/scroll on the open menu — fine at 812px tall, would overflow off-screen on short landscape viewports (Nit, Fix 6).
- **Tour — PASS with a Minor.** Tabs are a horizontal scroll strip, 56px tall (Home 127w, Now Playing 178w, Lyrics 124w, Library 134w, Search 136w). Clicking Lyrics activates its panel (others `hidden`) and the strip auto-scrolls (scrollLeft 219) to centre it; ArrowRight moves selection+focus. Minor: on first render only a **6px sliver** of the third tab (Lyrics, left edge 345 vs strip right edge 351) peeks in — the strip reads as ending at "Now Playing" (`tour-cdp-375.png` initial state, cf. settled `tour-cdp-375` after click). An Edge scrollbar is visible under the strip in emulation; real touch devices show none, so there is effectively no scroll cue.
- **Download panel — PASS (closed state).** Primary button 284×54 at y693…747 — visible in the first viewport after jumping to `#download` without hunting. Universal APK stacks below it (159×40). The `summary` sits at y909, ~97px below the fold — one small scroll, acceptable. Install steps are numbered with 2rem counters and scan well (step boxes 284px wide, heights 127/127/152px). Version line wraps to two lines (h48) and breaks the date as `2026-` / `12-22` (Nit).
- **Tap targets (measured):** nav toggle 40×40, hero primary 256×46 ✓, hero ghost "See the tour" 143×**40**, tour tabs 56h ✓, download primary 284×54 ✓, Universal 159×**40**, summary 284×**36**, footer links **36**h (mitigated by 8.8px grid gaps). Against the 44px guideline the summary, ghost buttons and footer links are undersized (Minor, Fix 3).
- **Nit:** primary download button (284px) is wider than its copy column (269px) and eats the panel's right padding asymmetrically (left gap 30px, right gap 14px — visible in `download-cdp-375.png`). It fits, but looks off-centre.
- **Nit:** `.tour-shot` is capped at 300px and left-aligned (x24, right edge 324 vs container 351) — a 27px dead column on the right; centre it.
- **Layout jumps:** none observed. Hero phone frame is a fixed box (300×563); all 18 images carry width/height attributes; `.crop` wrappers own aspect ratios. Lazy images below the fold were still incomplete at first measurement (expected), all complete after scrolling, zero failures.

## 430px (430×932)

Evidence: `hero-cdp-430.png`, `tour-cdp-430.png`, `download-cdp-430.png`, `download-open-cdp-430.png`, `nav-open-430.png`. Page height 16,814px. Container 382px.

- **Overflow — same story as 375.** `scrollWidth == innerWidth == 430`; H1 (47.3px), nav and panel right edges all at 406. Tour strip: scrollWidth 730 vs client 382; ~61px of the Lyrics tab visible initially (better cue than at 375, still no fade).
- **Major — checksum table still clips when opened:** table right edge **449** vs 430 viewport (+19px), and the copy column again widens past the panel (title/paragraph clipped, `download-open-cdp-430.png`). Less severe than at 375 (SHA column's left portion visible) but still clipped and unscrollable. Same fix as 375.
- **Nav paint-over:** reproduced (`nav-open-430.png`, same hero-text-over-menu). Behaviour otherwise identical PASS (Escape returns focus, link click scrolls to tour).
- **Download:** primary button y603…657 and summary y819 both inside the 932px first viewport after the anchor jump ✓. Version chips still wrap (h48, w322) but break after "Full ·" rather than mid-date — barely noticeable.
- **Tap targets:** identical to 375 except summary is 322×36 and hero phone frame is 344×646 (80vw cap not yet binding; width `min(330px,80vw)` = 330… measured 344 because height `min(620px,74vh)` binds first at this aspect — frame ratio 0.53 vs image 0.489, cover-crops top/bottom slightly; see Fix 5).

## 768px (768×1024)

Evidence: `hero-cdp-768.png`, `tour-cdp-768.png`, `download-cdp-768.png`, `download-open-cdp-768.png`, `nav-open-768.png`. Page height 13,206px. Container 720px.

- **Overflow — clean PASS.** `scrollWidth == innerWidth == 768`, zero offending elements at rest **and** with the disclosure open (table 56…712, inside the 744 panel edge).
- **Nav:** hamburger present (toggle flex, 40×40 at x692), so the ≤1080 breakpoint works as designed even though the layout breakpoint is 1024. Open-menu paint-over **reproduces here too** (`nav-open-768.png`) — so it is not a small-screen-only path. All close behaviours PASS; link click smooth-scrolls to `#tour` landing exactly at scroll-margin 96 (verified in the follow-up run: scrollY 1077, tour top 96).
- **Tour:** strip is 720px client vs 730px scroll — all five tabs essentially fully visible, only Search's right edge is ~10px shy. 56px targets, click + ArrowRight PASS. Panel is side-by-side (shot 320×585 + copy) and looks good (`tour-cdp-768.png`).
- **Download:** two-column panel collapses to one column (≤1024), buttons sit side-by-side (Universal now 159×54), summary 657×36 at y596 — visible without scrolling after the jump ✓. Install steps are single-line-ish (51px tall first steps) and very scannable.
- **Tap targets:** hero buttons both 46px here; the persistent sub-44 items are summary (36), nav-toggle/icon (40), footer links (36).
- **Note:** at 768 the phone frame (356×669) and H1 (46.4px, one line "Music, wrapped" / "in glass.") look proportionate; hero copy column is full-width 720 with sub at max 32rem — line length fine.

## 1280px (1280×800)

Evidence: `hero-cdp-1280.png`, `tour-settled-1280.png`, `download-cdp-1280.png`. Page height 11,271px. Container 1200px (x33…1233; clientWidth 1265 = viewport − 15px scrollbar).

- **Overflow — clean PASS**, zero offenders, disclosure open or closed (table 82…661).
- **Nav:** desktop pill, toggle `display:none` ✓. Links 42px tall, GitHub icon-link 40×40, nav Download button 119×**36** (the smallest primary-action target on desktop — Minor, Fix 3).
- **Hero:** two-column, H1 71.68px (618×149), phone 300×563 at x819. `hero-cdp-1280.png` is clean; the phone screenshot's top chip row and bottom app bar are both fully visible (the half-cut chips in the early discarded `--window-size` shot were the artifact, not the site).
- **Tour:** vertical tab column (270px, tabs 270×56), panel side-by-side (shot 320×585 at x343, copy beside). Click/arrow PASS. First capture (`tour-cdp-1280.png`) caught the section mid-reveal (dimmed, image box still dark) — after settling it is perfect (`tour-settled-1280.png`). Nit: fast anchor jumps land on content that fades in over 0.6s and images that may still be painting; there is no layout shift because boxes are reserved, but a first-time anchor visitor briefly sees a dim/empty tour panel.
- **Download:** two-column panel, primary + Universal side-by-side at y593 (54px tall ✓), summary at y731 (36px) just inside the 800px viewport. Install guide column is clean and scannable (`download-cdp-1280.png`). Version line single-line.
- **Images:** after a slow scroll-through audit, all 18 images `complete` with natural size > 0; zero failed. (At first measurement, lazy below-fold images — player-apple/soundcloud, analytics, receipt, wrapped-entry, equalizer, update-centre — were simply not loaded yet.)

## 1440px (1440×900)

Evidence: `hero-cdp-1440.png`, `tour-cdp-1440.png`, `download-cdp-1440.png`, `download-open-cdp-1440.png`. Page height 11,463px. Container 1200px centred (x113…1313).

- Identical behaviour to 1280 in every measured respect: no overflow (scrollWidth 1425 = 1440 − scrollbar), desktop nav, vertical tour tabs (270×56), download panel two-column with table fitting when opened (162…741).
- Hero phone frame grows to 356×669 (`min(330px,80vw)` width wants 330, but `min(620px,74vh)` height at 900px viewport = 666… measured 669 — frame ratio 0.53 either way). H1 73.6px. Everything fits with the expected 120px page margins.
- No new issues at this width; it is the reference desktop layout and it works.

## Console & network

Zero console errors/warnings, zero failed requests, zero HTTP ≥400 responses in the CDP run at **all five widths** (listeners armed before each navigation). The only "broken image" flags were lazy images not yet requested above the fold; a scroll-through audit at 1280 confirmed 18/18 complete. Not verified: behaviour on throttled networks, Safari, or with JS disabled beyond the reveal-arming guard (by code inspection, content is visible without JS since `.reveal` opacity only applies under `html.reveal-armed`).

## Cross-width notes

- **Layout jumps / CLS risks: none found.** Every `<img>` has explicit width/height; `.crop*` wrappers fix aspect ratios (style 4/5, story 820/1200, wide 16/7, updates 820/1440, row 820/1100); `.glass-stage` is aspect-ratio 2/1 (4/3 ≤720px); the phone frame is a fixed `min()` box. Switching tour tabs changes panel height (copy lengths differ) — inherent to tabs, content below moves, but nothing *within* the panel jumps.
- **The `overflow-x: clip` on html/body is masking real overflow** from `scrollWidth` (checksum table). It prevents scrollbars, which is good, but it also hides this class of bug from naive checks — the rect-based offender scan is what caught it.
- **Breakpoint seams:** nav hamburger ≤1080 vs layout stacking ≤1024 leaves a 1025–1080 band with hamburger nav over a still-two-column hero/tour. Not tested (outside the requested widths); by inspection nothing overflows, it is just a slightly early hamburger. Nit at most.

---

## Ranked fix list (for the implementing agent — not applied here)

1. **Major — checksum table overflow ≤430px when disclosure opens** (`download-open-cdp-375.png`, `-430.png`; table right 449 at both widths). The table's 395px min-content stretches the `.download-copy` grid track. Fix both halves:
   ```css
   .download-copy, .install-guide { min-width: 0; } /* grid items must be allowed to shrink */
   /* wrap the table in a scrollable region (add a <div class="table-wrap"> in markup, or: */
   .checksum-table { display: block; overflow-x: auto; }
   /* and let the SHA cell wrap anywhere as a belt-and-braces alternative: */
   .checksum-table td.mono { overflow-wrap: anywhere; }
   ```
   Verify at 375: table right edge ≤ panel inner right edge (~337) either scrollable or wrapped; title/paragraph must not move when the disclosure toggles.
2. **Major (verify on a real device first) — open mobile nav readability.** `nav-open-settled-375.png`, `nav-open-768.png`: hero text paints sharply over the translucent menu. If real, this is a stacking/backdrop issue; regardless, make the menu background solid enough that text behind it can never compete:
   ```css
   @media (max-width:1080px){
     .nav-menu{ z-index:5; background:rgba(20,19,32,.96); } /* solid under the glass gradient */
   }
   ```
   Keep the glass gradient as a second background layer if desired. Confirm on a physical phone; if it was headless-only, this change is still harmless.
3. **Minor — sub-44px tap targets.** Measured: `summary` 36px (all widths), header `.btn-nav` 36px, `.nav-toggle` and `.icon-link` 40×40, hero ghost + Universal buttons 40px at ≤430px, footer links 36px (gap-mitigated). Fixes:
   ```css
   .other-devices summary{ min-height:44px; display:flex; align-items:center; padding-block:.5rem; }
   .btn-nav{ min-height:44px; }
   .nav-toggle,.icon-link{ min-width:44px; min-height:44px; }
   .site-footer nav a{ padding-block:.5rem; } /* → ~44px with existing line-height */
   ```
   (Hero ghost/Universal become 44px automatically once `.btn` gets `min-height:44px`.)
4. **Minor — tour tab strip affordance at 375px.** Only 6px of the third tab shows initially. Add edge fade + snap so the strip reads as scrollable:
   ```css
   .tour-tabs{ scroll-snap-type:x mandatory; scrollbar-width:none;
     -webkit-mask-image:linear-gradient(90deg,#000 92%,transparent); mask-image:linear-gradient(90deg,#000 92%,transparent); }
   .tour-tab{ scroll-snap-align:start; }
   @media (max-width:480px){ .tour-tab{ padding:.7rem .9rem; font-size:.95rem; } } /* narrower tabs → more visible */
   ```
   (Drop the mask once scrolled to the end, or accept it — simpler: keep mask only until first interaction.)
5. **Nit — hero phone image crop.** `.phone-frame img` uses default `object-position:center`; frame ratio (0.53) vs image (820/1678 = 0.489) crops top+bottom equally, eating into the app screenshot's status/chip rows on taller frames (1440px). Match the `.crop` convention:
   ```css
   .phone-frame img{ object-position:top center; }
   ```
6. **Nit — assorted ≤480px polish:**
   ```css
   @media (max-width:480px){
     .btn-lg{ padding-inline:1.35rem; }            /* 284px → ~255px, stops eating panel padding at 375 */
     .tour-shot{ margin-inline:auto; }             /* centre the 300px shot */
     .version-chips{ font-size:.8rem; }            /* keep "2026-12-22" on one line */
     .nav-menu{ max-height:calc(100dvh - 96px); overflow-y:auto; } /* short landscape safety */
   }
   ```
7. **Nit — reveal transient on anchor jumps.** `tour-cdp-1280.png` (mid-fade) vs `tour-settled-1280.png`: acceptable, but consider not arming `.reveal` on elements already targeted by the initial URL hash, or shortening the fade for jump landings. Optional; no layout shift either way.

### Screenshot index (authoritative CDP set)

`hero-cdp-{375,430,768,1280,1440}.png` · `tour-cdp-{375,430,768,1280,1440}.png` + `tour-settled-1280.png` · `download-cdp-{375,430,768,1280,1440}.png` · `download-open-cdp-{375,430,768,1280,1440}.png` · `nav-open-{375,430,768}.png` + `nav-open-settled-375.png`. (Ignore any `w*.png`/`c*.png` files in the folder — produced by a parallel session, not this QA pass.)
