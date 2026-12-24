# MELORA Website V2 — Independent Design Critique (Agent E)

Date: 2026-12-24. Branch: `redesign/melora-website-v2`. Scope: read-only critique of the finished implementation (`index.html`, `src/styles.css`, `src/main.js`, `src/release-data.js`) against `research/v2-design-spec.md` and `research/v2-product-audit.md`, rendered screenshots in `research/v2-shots/`, Hallmark floor (`SKILL.md`), Impeccable craft floor, and Unslop tells. No site code edited. `sloplint --render` run locally: **57 FAIL, 8 REFLEX, 16 WARN** (render tier unavailable — no puppeteer-core; screenshot set used instead). Note: sloplint's "no :focus-visible" FAIL on `index.html` alone is a false positive — the rule exists at `src/styles.css:127-131`.

## 1. Verdict

**Fix-first — do not ship.** This is a reskin of the V1 structure in an amber/serif-italic treatment, not the spec'd "record sleeve you scroll into": the generic card/icon anatomy, banned heading device, and scattered motion the spec exists to remove are all still present, and the Hallmark floor fails 57 times.

## 2. Blockers and majors (ranked)

### B1 — The specified visual identity was never built; a template treatment was applied instead
- **Evidence:** Spec §2.1 pins cool ground `#0d0c13`, violet accent `#9a9df5` used as punctuation, colour supplied by artwork. Implemented tokens (`src/styles.css:42-61`) are a warm cream/amber system (`--bg:#0b0a0e`, `--ink:#f5f1e8`, `--accent:#f2b544`) used as decoration everywhere — every icon, check, tab number, step circle and caption state is amber (screenshots, all). A viewport with more amber than the primary button contradicts spec §2.1's rule in spirit and letter.
- **Evidence:** Every heading uses a roman word(s) + serif-italic word(s): `index.html:89` (`Music, / wrapped / in glass.`), `:146,206,235,263,308,344,392,429,461,491,551` — all 12 h1/h2s. Spec §2.2 explicitly reconciles this: serif italic only as a whole standalone line, ≤1 per section, own element. Sloplint FAIL 38i ×12, REFLEX 38ii/38iii.
- **Fix:** Adopt spec tokens or formally re-spec the palette in `v2-design-spec.md` (not silently). Set all headings fully roman in Poppins; move the serif voice to ≤1 whole sentence per section on its own line (e.g. reuse the one compliant instance, `.story-note`, `styles.css:638-644`, in `--ink-2` not accent).
- **Rules:** Hallmark Floor 3 (38i), spec §2.1/§2.2/§4; Unslop "tasteful generated look" — warm-dark editorial with italic second line is now a model default, not MELORA.

### B2 — Generic V1 anatomy retained: icon cards and icon rows the spec orders dissolved
- **Evidence:** Privacy is spec §3.8's "single centred narrow column, no screenshot, drop the shield/lock icon trio" — implemented as a left-aligned head + three glass icon cards (`index.html:400-416`, `styles.css:673-687`; `lock` icon included). Audio is spec §3.7's "editorial index, no icon per row, EQ sticky left" — implemented as nine icon rows (`index.html:347-383`, `styles.css:656-669`). Platforms is spec §3.10's "single quiet line, no cards" — implemented as a full 3-card section (`index.html:457-484`). Plus repo cards (`:557-576`), Updates as its own section instead of folded into Download (§3.9), and an extra standalone Lyrics section duplicating the tour's Lyrics panel and Glass section duplicating `player-apple.jpg` specimens (`:259-302`).
- **Fix:** Rebuild §3.7/§3.8/§3.10 to spec (type-led ruled list; centred privacy column; platforms as footer/download-meta line; fold Updates into Download). Delete or merge duplicated Lyrics/Glass sections.
- **Rules:** Spec §3.7/§3.8/§3.10/§4 ("no 3-up icon cards", "no shield/lock trio"); Impeccable craft floor Refuse ("same-size icon+heading+text card grids as page structure"); Unslop short list (icon in tinted square on every row).

### B3 — Motion is a pile-up of effects, not the spec's one vocabulary; two loops fake a live product
- **Evidence:** (a) Pointer 3D tilt of the hero phone, `rotationX/Y` to ±10° with `transformPerspective:900` (`src/main.js:190-207`) — spec §7: straight phone, "no 3D perspective theatre", max 2°. (b) Forever-animating EQ bars at the hero foot (`index.html:131`, `styles.css:398-430`) animating **`height`** (Sloplint FAIL 10a ×2) — spec §4 bans fake live demos/animated EQ bars. (c) Scrub parallax on *every* `.crop img` (`main.js:173-184`) — spec §6 permits scrub in exactly two places. (d) Lenis initialised for all pointers incl. touch (`main.js:125-130`; spec: desktop fine-pointer only). (e) Infinite marquee with no pause state (`styles.css:457-462`, Sloplint WARN 18); spec §3.2 defaults to static.
- **Fix:** Remove tilt, EQ bars, and crop parallax; keep hero intro + section reveals + hero-backdrop scrub only; gate Lenis on `(pointer:fine)`; make the divider static (or add HTTP pause-on-hover/focus if kept).
- **Rules:** Hallmark Floor 2 (never animate height), spec §6/§7/§3.2; Impeccable craft floor ("one authored moment, not scattered effects").

### B4 — Hallmark floor mechanics fail wholesale
- **Evidence:** Sloplint: FAIL 48 colour/font literals outside tokens throughout (e.g. `#ffc95e` `styles.css:242`, dozens of `rgba()` literals `:148-926`); FAIL 34 `overflow-x:hidden` on body only (`:82`), never `clip` on both; FAIL 7a pure `#000`/`#fff` (`:376,553,619`); FAIL 20 no Hallmark stamp on line 1 (`:1-4` are `@import`s + a plain comment); FAIL 62 `.motion-armed [data-reveal]` hidden at rest depending on JS to appear (`:296-297` + head script `index.html:30-36` — if the GSAP module fails, sections stay invisible).
- **Fix:** Tokenise every literal (or formally waive in the stamp — but tokenising aligned with B1 is cleaner); `overflow-x:clip` on html+body; tint blacks/whites; stamp as CSS line 1; make visible the default and let JS add the hidden state (or use `@starting-style`/GSAP `immediateRender` from visible).
- **Rules:** Hallmark Floor 1,4,7,14/15 (48, 34, 27/62, 20).

### M1 — Player crops cut the controls they exist to show
- **Evidence:** `desktop-1440-players.png`: Classic crop truncates at the lyric line/"Perfect" title (transport below the crop edge; source `public/shots2/player-classic.jpg` shows transport at bottom), SoundCloud crop shows only blurred artwork + transport (title/artist/602M and comment bar cropped out; source shows both). Cause: `crop-style` 700/1120 + `.crop img{transform:scale(1.09)}` (`styles.css:553-555`) compounded by the B3 parallax scrub moving the crop. Spec §2.5: "never crop a screenshot mid-control just to fill a bento cell."
- **Fix:** Drop scale+parallax on crops; use full-height phone-frame aspect (as in Tour, `820/1540`) or `object-position` per style so artwork, title and transport all survive; verify each at rendered size.
- **Rules:** Spec §2.5/§4; Impeccable craft floor Verify (test real content at every breakpoint).

### M2 — Hero stickers cover the product; the one spec'd glass chip is replaced by two badges
- **Evidence:** `desktop-1440-hero.png` and `mobile-375-hero.png`: "Synced lyrics" chip covers the Home screen's "mixes" heading; "Offline downloads" chip (`index.html:122-127`, `styles.css:379-397`) covers card artwork/text. Spec §7 allows one mini-player chip, placed so it "must never cover the phone's own controls"; §3.1 bans "floating badge stickers". Spec §2.4 also bans accent-glow shadow on the primary button (`styles.css:240`, visible halo in screenshots).
- **Fix:** Remove both chips or replace with the single spec'd mini-player specimen outside the screen edge; remove the amber glow shadow.
- **Rules:** Spec §7/§3.1/§2.4 ("no coloured glows"); Hallmark §4 anti-generic checklist.

### M3 — Tour composition wastes the desktop screen and numbers everything
- **Evidence:** `desktop-1440-tour.png`: three unrelated columns (tab list left, small phone centre, copy far right) with dead air; phone is cut by the viewport bottom because section padding + head (`styles.css:255-258`) pushes it down. Tabs carry serif-amber `01–05` (`index.html:154-158`, `styles.css:503-508`) — spec §4 bans `01/02/03` numbering and §3.3 specifies sticky-screenshot-left/scrolling-copy-right on desktop (tabs are the *mobile* pattern). Heading + lead also consume ~45% of the Players viewport before any player appears (`desktop-1440-players.png`).
- **Fix:** Implement spec §3.3 desktop pattern (or group phone+copy as one unit beside tabs); delete tab numbers (sequence carries no needed information); tighten section-head spacing so the first screenshot enters within the first viewport.
- **Rules:** Spec §3.3/§4; Impeccable craft floor Refuse ("section numbers unless sequence carries needed information"); Hallmark "one idea per screen, set big".

### M4 — Page is roughly 4× the spec's word budget, with repeated imagery
- **Evidence:** Sloplint WARN 58: **1729 visible words** (Hallmark ceiling 450; spec ~80/screenful, 8 screens). Implementation has 12+ sections (hero, marquee, tour, players, lyrics, glass, story, features, privacy, updates, platforms, download, open-source, footer). `player-apple.jpg` used 3× (tour, players, glass stage); `lyrics.jpg` 2× (tour, lyrics section).
- **Fix:** Cut to the spec's 8 screens per §3; trim leads to liner-note length (conditions stay — see Strengths); one pictured screen per viewport-half (§2.5).
- **Rules:** Hallmark Floor 13/58; spec §3/§4.

### M5 — Two truthfulness items the audit already flagged remain unfixed
- **Evidence:** Tour lead claims "Real screens from the current release, running on a real phone" (`index.html:147-149`); audit §(e)/(f)7 establishes mixed debug-test-capture provenance and instructs softening to "test install" wording. Title/meta/footer still say "Premium Android Music Player" (`index.html:6,9,13,595`); audit §(b)/(f)5: no premium tier is verified.
- **Fix:** "Screens from a test install on a real phone." Drop "Premium" from title/meta/footer.
- **Rules:** Audit §(b)/(f)5,7 — verified claims only (spec header; Hallmark Floor 8/46a spirit; Unslop "claims that are not true… never invent").

### M6 — Mobile composition breaks spec §5 in three places
- **Evidence:** (a) Download button label wraps to two lines inside the pill, reading as a blob (`mobile-375-download.png`; no `nowrap`, `styles.css:220-251`). (b) Players grid stays 2-column at 375px (`styles.css:943,950`) — spec §5 requires a centred stack ≤300px; at 375 the four styles become thumbnails. (c) Hero platform line orphans "iOS and desktop, coming soon" onto a second line under the dot (`mobile-375-hero.png`, `index.html:105-109`).
- **Fix:** `white-space:nowrap` (or shorten label to "Download APK") on primary buttons; single-column centred player stack below 760px; let the platform line wrap as two clean lines or stack at ≤430px.
- **Rules:** Spec §5 (mobile acceptance); Impeccable craft floor Verify (test real copy at every breakpoint).

## 3. Mediums and lows

- **Story section** (`index.html:323-336`): spec §3.6 wants an overlapping asymmetric cluster with the receipt as the one `--paper` light surface; implemented as three equal dark columns — the page's single light moment never happens. Equal-column grids are also the mirror-test default. Fix per spec or waive explicitly.
- **Footer** (`index.html:588-629`, `styles.css:848-887`): no mast wordmark (spec §3.11); attribution set in `--ink-3` footnote grey — spec requires it at body size, "not footnote-grey". The verified SimpMusic obligation deserves the readable treatment.
- **Glass used as decoration**: `.download-panel` blurs a solid ground (`styles.css:731-743`) — `backdrop-filter` over nothing; spec §2.4/§3.10 default is solid. Privacy/platform/repo cards likewise use glass-bg over solid. Craft floor: "glass and blur as decoration rather than a specific effect."
- **Fabricated specimens** (`index.html:268-280`): hand-built nav/mini-player slabs over a crop, repeating `player-apple.jpg` a third time. Aria-hidden, so not a deception, but it is drawn UI standing in for a screenshot — the opposite of the site's one real asset advantage.
- **SHA line wraps mid-hash** (`desktop-1440-download-open.png`, `styles.css:754` `word-break:break-all`): selectable but visually broken across lines; prefer `overflow-wrap:anywhere` with a shrink, or keep on one scrollable line.
- **Side stripe** on `.privacy-foot` (`styles.css:692`): craft floor refuses a bar down one side of a rounded box; Sloplint WARN 3.
- **Low:** brand word tracked +0.22em uppercase (`styles.css:161-165`) — wordmark exception is defensible, but it is the only tracked-caps label; hero backdrop and phone both `fetchpriority="high"` (`index.html:85,115`) compete for LCP (spec §7: backdrop excluded); 6 different column gaps and no `text-wrap:balance` (Sloplint F3/F15); container 1240px vs spec 1200px (trivial); straight quotes in prose (Sloplint F1).
- **Verify (not counted as defect):** `desktop-1440-fullpage.jpg` shows the three Story crops as black rectangles while `mobile-375-fullpage.jpg` shows them loaded — consistent with a full-page capture racing lazy-load, not necessarily a page bug. Re-capture after scrolling before treating as real.

## 4. Genuinely working — do not regress in fixes

- **Download mechanism is correct and synced**: fallbacks now say v2.5.6 (`index.html:98,492,502,521`) matching `release-data.js`; Universal is primary in hero + panel; SHA-256 and 58.2 MB render dynamically (`desktop-1440-download-open.png`, `mobile-375-download.png`); Advanced table + Releases fallback present; Play Protect guidance is honest and complete (`index.html:537-541` — never advises disabling it).
- **Condition clauses survived the copy**: off-by-default SponsorBlock/local history, ≥30 days for Wrapped, live broadcasts excluded, crossfade casting/video exclusions, "where available" lyric providers (`index.html:347-383,404-420,530-536`) — this is exactly the audit's §(a) discipline; keep verbatim while cutting word count (M4).
- **Player disclaimer at body size** (`index.html:207`) — not footnote grey, as spec §3.4 requires; Classic correctly labelled default/Spotify-inspired per audit §(f)4.
- **Test-install disclosure retained** (`index.html:318-320`); no invented metrics, ratings, testimonials or logo walls anywhere found.
- **Hero contract holds at 1440px**: headline, one sentence, both CTAs visible above the fold with the phone's top half (`desktop-1440-hero.png`); at 375px headline+sub+primary CTA are visible without scrolling (`mobile-375-hero.png`) — spec §7/§5 acceptance met on those two points.
- **Keyboard/ARIA basics are real**: skip link (`index.html:39`), `:focus-visible` ring (`styles.css:127-131`), roving-tabindex tab pattern with arrow/Home/End keys (`src/main.js:108-121`), mobile menu with `aria-expanded`, Escape and outside-click close (`main.js:59-81`), solid (non-glass) mobile menu panel per spec §3.0.
- **Reduced-motion and reduced-transparency paths exist** (`styles.css:953-971`, JS guard `main.js:6,125,185-187`) — the structure is right; B3/B4 are about scope and defaults, not absence.
- **Copy conditions in the Download panel** (per-source install permission, checksum mismatch → re-download) match audit §(c) verbatim in substance.

*End of critique. Only this file was written; no site code modified, nothing committed.*
