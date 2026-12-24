# MELORA Website V2 — Design Spec (Creative Direction)

Status: spec for the integration lead rewriting `index.html` + `src/styles.css` + `src/main.js` from scratch on `redesign/melora-website-v2`. Stack stays Vite + vanilla HTML/CSS/JS, adds GSAP + Scroll/payScrollTrigger + Lenis. No Three.js/WebGL runtime. Motion respects `prefers-reduced-motion`; content must be fully readable with JavaScript off and with images failing.

Sources obeyed: `research/product-truth.md` and `research/content-ux.md` (verified claims only — conditions such as "off by default", "needs 30 active days", "Full build only" are part of the copy, never dropped for brevity), the 13 real screenshots in `public/shots2/`, and the Hallmark floor (token-only colour/type, no eyebrow labels, no `transition: all`, transform/opacity animation only, content visible without JS, hero complete at 1280×800).

---

## 1. Creative direction

MELORA's site is a record sleeve you scroll into: a dark, quiet room where album artwork is the only colour, the real phone screenshots sit like prints floated on the wall, and the page's own Liquid Glass is used the way the app uses it — a frosted layer you read *through*, tinted by whatever artwork is behind it. No gradients pretending to be music, no feature-grid brochure. The scroll is the listening: you move from Home to the player to the words to your own receipt, each screen one idea, set large with real screenshots doing the talking and short liner-note copy underneath. The one thing a visitor should remember is the hero — the actual Home screen, big, close, with its own artwork bleeding softly behind the glass.

## 2. Visual system

### 2.1 Colour — artwork-led dark, one solid accent

All colour through `:root` tokens; no literals past the token block. Keep the existing app-derived ground (it is already correct and matches the icon) and tighten it:

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0d0c13` | Page ground (deep charcoal-navy) |
| `--bg-2` | `#12111b` | Alternating section ground, barely different — separation comes from space, not panels |
| `--ink` | `#f4f4f9` | Primary text |
| `--ink-2` | `#b9bcd2` | Secondary text; minimum contrast 4.5:1 on `--bg` |
| `--ink-3` | `#8f93ad` | Captions/footnotes on solid ground only, never body copy |
| `--accent` | `#9a9df5` | Solid brand violet-periwinkle, **only** for links, focus ring, primary button text/background states |
| `--accent-strong` | `#b3b6ff` | Hover/focus variant of accent |
| `--on-accent` | `#14131c` | Text on solid accent |
| `--paper` | `#f5f6fa` | The one light surface: the listening receipt / download checksums, used once for contrast |
| `--line` | `rgb(255 255 255 / 0.1)` | Hairlines |
| `--success` | `#7ee2a8` | Status words only ("Available now"), never decoration |

Rules:

- **No purple-to-blue (or purple-to-pink) CSS gradients anywhere.** Colour on the page comes from the artwork inside the real screenshots, and from a blurred, darkened copy of a screenshot behind the hero (see §7) — never from a generated gradient wash.
- The only permitted gradients: (a) black-to-transparent scrim over imagery for legibility, (b) the glass surface tint in §2.4. Nothing else.
- One screen = one dominant hue, supplied by that screen's screenshot. Sections never introduce a new brand colour; if a screenshot is warm, the section stays neutral and lets it be warm.
- Accent violet is a signal colour (action, focus, the active tour tab), used like punctuation — if a viewport has more violet than the button and the focus ring, it is wrong.

### 2.2 Typography — Poppins carries it, Instrument Serif sings one line

Two families maximum. Tokens only, no `font-family` past `:root`/`@font-face`.

- **Poppins (brand sans)** — already self-hosted in `/public/fonts/` (400/500/700 woff2; keep the existing preloads). Everything structural: headings, body, buttons, nav, captions, labels.
- **Instrument Serif, italic only** — add self-hosted woff2 to `/public/fonts/` (OFL; include `OFL.txt`). Used for **one full standalone line per section at most**: an editorial sentence set entirely in serif italic, on its own line under the Poppins heading (e.g. the liner-note sentence). 

Hallmark rule 38i reconciliation: **never one italic word inside a roman heading.** The serif line is always its own element, whole-line italic, one sentence. It is a voice, not a highlighter. If a section has nothing worth saying in that voice, omit it rather than decorating.

Scale (fluid `clamp()`, one weight per heading level, one colour per heading):

| Role | Face / size | Notes |
|---|---|---|
| Hero H1 | Poppins 700, `clamp(2.75rem, 6vw, 5rem)`, line-height 1.05, `overflow-wrap: break-word` | ≤7 words. Copy options live in `content-ux.md` §1 |
| Section H2 | Poppins 700, `clamp(1.9rem, 3.4vw, 2.75rem)`, lh 1.12 | Sentence case, left-aligned by default |
| Serif line | Instrument Serif italic, `clamp(1.25rem, 2vw, 1.6rem)`, colour `--ink-2` | Whole line, own element, ≤14 words |
| Body | Poppins 400, 16–17px, lh 1.65, measure ≤62ch | |
| Labels/captions/nav | Poppins 500, 13–14px, **sentence case, untracked, never capitals** | Hallmark: no eyebrows, no tracked-caps labels anywhere on the page |
| Mono | Space Mono (already self-hosted) | Checksums, version strings, file sizes only — data, not labels. Never for headings or nav |

Number formatting: tabular where numbers compare (checksum table). No invented metrics, counts, ratings or testimonials anywhere (Hallmark 46a) — there is no proof material for this product beyond the verified facts, so the page simply has none.

### 2.3 Spacing and rhythm

- Container: `width: min(1200px, 100% - 3rem)`, centred. At 1920px the gutters grow; the measure and grids do not.
- One spacing scale, tokenised: `--space-1: 0.5rem` through section padding `clamp(5rem, 10vw, 8.5rem)`. Sections separated by **space and hairlines**, not by alternating card backgrounds.
- One column gap below the hero (`2rem`); one radius per nesting level: `--radius-img: 24px` (screenshot crops), `--radius-panel: 32px` (full-bleed panels), `--radius-phone: 44px` (hero phone), `--radius-pill: 999px` (buttons/chips only).
- Vertical rhythm is musical-headspace, not dashboard: generous air above each H2, copy column never wider than the screenshot it explains.
- `html`, `body`: `overflow-x: clip` (never `hidden`, never `100vw`). Every grid track holding an image: `minmax(0, 1fr)`.

### 2.4 Glass treatment — sparing, honest, with solid fallback

Glass is the product's material (`content-ux.md` §4); on the site it must be *demonstrated*, not wallpapered. Three weights only, exactly as the app describes them:

| Weight | Where allowed | Recipe (tokens) |
|---|---|---|
| Bar | Sticky site header; tour tab strip on mobile | `--glass-bg`, `blur(22px) saturate(160%)`, hairline `--glass-edge`, inset top highlight `inset 0 1px 0 var(--glass-hi)` |
| Sheet | The download panel; the hero mini-player chip (§7) | `--glass-bg-strong`, same edge/highlight, radius `--radius-panel` |
| Button | Primary/secondary CTAs over imagery only | Pill, `--glass-bg-strong`; over solid ground buttons are solid `--accent` / outline |

Hard rules:

- Glass never sits on glass: a glass element's backdrop is a screenshot or the page ground, never another glass card. **No nested cards, no card-in-card.**
- Text on glass only when the backdrop behind that exact spot is a blurred screenshot at ≥60% darkening or the solid ground. Otherwise the surface is solid (`--panel`-equivalent token). Legibility beats material purity.
- `@media (prefers-reduced-transparency: reduce)`: all glass becomes solid surfaces (same tokens swapped), borders stay. Also `@supports not (backdrop-filter: blur(1px))`: solid fallback. This is a correctness requirement, not a nicety — `content-ux.md` §4 promises it on the page itself.
- Shadows tinted to the ground (`rgb(0 0 0 / 0.5)`), one soft shadow per floating object. No coloured glows, no outer halo blooming (see §4).

### 2.5 Imagery — real screenshots only, cropped honestly

- Every picture is a real capture from `public/shots2/`. No stock photos, no generated imagery, no drawn phone/browser mockups. The CSS phone frame is a radius + hairline border around the capture — no fake OS chrome, no drawn status bar beyond what the capture itself contains.
- Crops: wrapper owns the box, `img { position:absolute; inset:0; object-fit:cover; object-position: top center }` (keep the current crop classes/ratios: style `700/1120`, analytics `820/1200` at 50% 4%, receipt `820/1560`, wrapped `820/920` at 50% 38%, updates `820/1040`, rows `820/1100` at 50% 42%). Never stretch; never crop a screenshot mid-control just to fill a bento cell.
- Alt text describes the screen's actual content (model on existing alts in `index.html`). Decorative reuse (hero backdrop) gets `alt=""` + `aria-hidden`.
- One pictured screen per viewport-half maximum: pairs/trios of phones side by side are allowed only inside the listening-story section, and never two photograph-led sections back to back with different crops of the same phone.
- Test-install honesty: the current screenshots were taken with a handful of plays — keep the existing one-line note in the story section ("Screens on this page use a test install…") so the small analytics/wrapped data reads as deliberate, not impressive.

---

## 3. Section-by-section plan

Word budget: ~80 words per screenful. `content-ux.md` is the copy source; trim to it, keep every condition clause. Headings below are from content-ux; the serif line is one whole sentence per section, drawn from the section's own first sentence (don't write new claims for it).

### 3.0 Header (not counted as a section)

Edge-aligned: brand mark left (icon + MELORA wordmark), nav links centre-right in sentence case (Tour, Liquid Glass→ fold into Tour, Your story, Privacy, Updates), GitHub icon link + one solid **Download** button. Glass bar weight over the hero, solid `--bg` after scroll (JS toggles one class; state must not depend on scroll for legibility). Mobile: menu button expands a solid panel (not glass, for focus clarity). All links `:focus-visible` instantly visible.

### 3.1 Hero — "the sleeve"

- **Purpose:** offer + next step in 3 seconds. Headline (≤7 words, from `content-ux.md` §1), one sentence (≤16 words), Download for Android + See the tour — all visible at 1280×800 without scrolling.
- **Layout:** 12-column grid, copy cols 1–6 left-aligned, phone cols 7–12 right, phone top-aligned with the headline cap-height. Full detail in §7.
- **Screenshot:** `home.jpg` (the real Home screen) in a minimal CSS phone frame; same file reused blurred/darkened as backdrop.
- **Motion:** one intro reveal (opacity/transform, ~600ms, ease-out) on copy and phone; gentle scroll parallax on the backdrop only. Nothing loops. Reduced-motion/no-JS: static, final state.
- **Avoid:** centred hero text, gradient headline text, a row of feature pills under the CTAs, a second smaller phone, floating badge stickers, any autoplaying fake "now playing" animation.

### 3.2 Marquee / divider — a break, not a billboard

- **Purpose:** rhythmic breath between hero and tour; carry the product's real nouns (streaming, downloads, synced lyrics, your story) as a quiet index line, not hype.
- **Layout:** full-bleed hairline top+bottom, single line, sentence-case words separated by hairline spaces — explicitly **not** middle-dot-joined meta strings (Hallmark 63) and not `·`-separated chip rows. On desktop a slow CSS marquee is acceptable; if it cannot be made calm, make it a static centred serif-italic sentence instead. A static line is the safer default.
- **Screenshot:** none. Type only.
- **Motion:** marquee only if implemented as pure `transform: translateX` loop, duplicated content `aria-hidden`, paused under `prefers-reduced-motion` (static, fully readable). Default to static.
- **Avoid:** uppercase tracked marquee text, emoji separators, claims ("millions of songs"), a second CTA inside the divider.

### 3.3 Showcase tour — Home / Now Playing / Lyrics / Library / Search

- **Purpose:** show the app working. This is the product beat of the page.
- **Layout (desktop ≥900px):** sticky screenshot left (cols 1–6), scrolling copy right (cols 7–12): five short entries (Home, Now Playing, Lyrics, Library, Search) each with its `content-ux.md` §2 heading + ≤35 words. The screenshot crossfades as each entry passes centre of viewport (one IntersectionObserver/ScrollTrigger per entry — whichever the rewrite already loads; no scroll-jacking, native scroll stays native). Progress is shown by the copy itself, no numbered dots.
- **Layout (mobile):** the existing tab pattern is correct and should be kept conceptually — tab strip (glass bar weight) + one panel + caption. Tabs: real `<button role="tab">`, arrow-key support, focus restored. Do not force the desktop sticky pattern onto touch.
- **Screenshots:** `home-tour.jpg`, `player-apple.jpg`, `lyrics.jpg`, `library.jpg`, `search.jpg` — in that order, full uncropped-ish crops (`object-position: top`), each with descriptive alt.
- **Motion:** screenshot swap = opacity + 8px translate, 250ms, ease-out, triggered once per entry; reverse scroll reverses cleanly (no pin, no scrub-pinning). Reduced motion: instant swap, no translate.
- **Avoid:** auto-advancing carousel, autoplay timers, five identical icon+heading+paragraph cards in a row (this is a narrative column, not a card trio), hiding copy behind "read more".

### 3.4 Player styles — four ways to play

- **Purpose:** state the four Now Playing layouts and immediately disclaim affiliation. One screen, one idea.
- **Layout:** heading + one disclaiming sentence, then a single horizontal row of the three captured styles (`player-classic.jpg`, `player-apple.jpg`, `player-soundcloud.jpg`) as tall crops with name + one line each; the fourth (Material 3 Expressive — no capture exists) is a text-only fourth column of equal width, set as plain type on the ground, **not** a fake phone and not an empty dashed placeholder box. Equal visual weight is the honesty mechanism.
- **Copy guardrails:** use `content-ux.md` §3 verbatim in substance. **[VERIFY before publish]** the default style's displayed name — product-truth says "Spotify (default)", design-direction/current site say "Classic". The spec's placeholder in copy: "Classic — the default layout, inspired by Spotify" until the app's Settings label is confirmed. Never present any style as an official Spotify/Apple/SoundCloud player.
- **Motion:** enter-reveal only (one batch, stagger ≤60ms). No hover tilt, no 3D flip.
- **Avoid:** platform logos, "inspired by" in 10px grey (the disclaimer is body-size), a toggle/switcher widget that pretends to change a live player.

### 3.5 Lyrics — words that follow the song

May live inside the tour as its third entry **or** as its own full screen if the tour's sticky column gets crowded — decide by word count, not by template. If standalone:

- **Purpose:** synced/word-synced lyrics from multiple providers, offset, styles, add-your-own — with per-provider and per-song conditions intact (`content-ux.md` §2 Lyrics).
- **Layout:** large `lyrics.jpg` right (cols 7–12, taller crop), copy left; provider names set as a plain inline list in the serif line or first sentence, not as logo chips.
- **Motion:** none beyond the shared enter-reveal. Do **not** fake a lyric karaoke animation over the screenshot — it implies a live demo the page isn't.
- **Avoid:** invented lyric text overlays, "never miss a word" absolutes, language counts bigger than the verified 12-language romanization fact (that detail, if used, belongs here with its off-by-default condition — better omitted at launch than squeezed).

### 3.6 Listening story — Analytics / Wrapped / receipt

- **Purpose:** "Your story, kept on your phone" — the privacy-forward emotional peak. Every claim carries its condition: local tracking **off by default**, Wrapped needs **≥30 active days**, receipt needs period data loaded (`content-ux.md` §5).
- **Layout:** the page's one light moment. Copy left (cols 1–6: heading, two short paras, the clear-history fact one-button-keeps-likes/downloads), then the three captures as an overlapping-asymmetric cluster right (cols 7–12): `analytics.jpg` largest/front, `receipt.jpg` offset behind-right, `wrapped-entry.jpg` smaller/front-left. Captions set in sentence case under each, naming the condition ("Needs 30 active days. On a fresh install it says so plainly."). The receipt capture may sit on a `--paper` panel — the only light surface on the page — because a receipt is paper; everything else stays dark.
- **Motion:** cluster rises as one group (single reveal, no per-phone stagger show). No counting numbers, no animated charts — the screenshots are the data.
- **Avoid:** "know yourself" wellness framing, stats callouts/big-number hero treatment, implying history syncs anywhere. Nothing leaves the phone unless the user turns it on — that sentence, in substance, stays.

### 3.7 Audio — under the surface, anchored by the EQ

- **Purpose:** the depth beat: downloads, crossfade, ten-band EQ + effects, sleep timer, SponsorBlock, Return YouTube Dislike, Android Auto, smart downloads, Listen Together — each with its condition (`content-ux.md` §7). This replaces the current long icon-row list, which reads as a generic feature grid.
- **Layout:** editorial index, not cards. Left: `equalizer.jpg` tall crop, sticky on desktop. Right: a single ruled list — each row is name (Poppins 600, sentence case) + one condition-carrying sentence; hairline between rows; **no icon per row** (the icons are what made the old list generic — type and rhythm carry it now). Rows in content-ux order; the EQ row's copy sits beside its screenshot. Ends hairline, no closing CTA.
- **Motion:** rows reveal once, 40ms stagger, opacity/translateY(12px). Nothing on hover except a hairline strengthening.
- **Avoid:** icon+title+paragraph card rows, "pro audio" superlatives, unconditional crossfade/SponsorBlock claims, QR Login Sync end-to-end (excluded at launch per content-ux §7 — omit entirely; do not tease it).

### 3.8 Privacy — connect YouTube, only if you want to

- **Purpose:** the trust beat, and the page's honesty centrepiece. Optional sign-in, signed-out parity, no MELORA account, unofficial API stated plainly (`content-ux.md` §6).
- **Layout:** centred narrow column (max 720px) — the page's one centred text block: heading, lead paragraph, then three short headed paragraphs stacked with space (Works without an account / Connecting adds / Your data stays yours), closing line about opt-ins defaulting off. No screenshot in this section: after five phone-led screens, a type-only screen is the contrast (Hallmark: never two picture-led sections in a row — this discipline is what keeps the phones special everywhere else).
- **Motion:** none. Stillness is the point here; a reveal is permitted, nothing more.
- **Avoid:** shield/lock icon trio (current site has this — drop it), "nothing leaves your device" absolutes (false: search/playback go to YouTube), "official YouTube client" implications, padlock imagery.

### 3.9 Updates strip — point to the Update Centre

Fold `content-ux.md` §8 into the top of the download section rather than a full screen: two columns, copy left (check → match Universal-first → checksum + signing verified → Android installer → data preserved), `update-centre.jpg` right as a contained crop with caption "Update Centre lives in Settings, next to the installed version." Full-build-only condition stays in the first sentence. Motion: shared reveal only. Avoid: a fake progress bar, "verify" badge stickers, version-number heroics (link Releases/`latest`, never hard-code a version in prose — product-truth §5.9).

### 3.10 Download — the action, with honest install friction

- **Purpose:** convert. The page's one large action surface.
- **Layout:** one `--radius-panel` sheet (glass strong over a blurred `player-apple.jpg` backdrop at low opacity, **or** solid `--bg-2` if that busy-ness hurts the checksum text — legibility test decides; default solid). Two columns: left = heading, Universal APK primary button (solid accent, the page's loudest element), architecture note (ARM64 smaller/most phones, Universal covers all — per content-ux §10 direction, confirm against current Releases), mono SHA-256 line, `<details>` "Advanced downloads and checksums" with the real table (file/size/SHA). Right = numbered install steps (6, from content-ux §10, trimmed) and the "If the install is blocked" box set as plain text with a hairline, including: allow installs for that one source app only, leave Play Protect on, Play Protect scan message is normal. **Never** instruct disabling Play Protect.
- **Screenshot:** none needed beyond the optional backdrop; the Update Centre shot already appeared in §3.9. Version data comes from the existing release-data mechanism — if it fails, fall back to a link to the Releases page, never a stale hard-coded version.
- **Motion:** button press = translateY(1px) + shadow change (state feedback only). No confetti, no success animation (there is no success event on a static page).
- **Avoid:** download-count badges, platform cards for iOS/Desktop promising downloads (platforms truth: Android available now, Android 8.0+; iOS/Desktop "coming soon" as a single quiet line in the footer/download meta, no cards), an APK size shown without its checksum.

### 3.11 Footer

Mast footer: giant MELORA wordmark (Poppins 700, `--ink` at low opacity or solid `--ink-3` — set large, it's the sign-off) over three quiet link columns (Product / Project / Legal, as current), GPL-3.0-or-later credit, SimpMusic attribution sentence from content-ux §11 (keep — it's a verified obligation, set at body size, not footnote-grey), "This website sets no cookies and runs no analytics." pending the [VERIFY] on the final build, and the one-line platform truth ("Android now · iOS and desktop coming soon" — sentence case, plain text, no dots-as-decoration beyond a normal separator in a sentence). No newsletter input (there is no backend story to tell), no social icon row beyond GitHub.

Screen count: hero, divider, tour(+styles+lyrics if standalone), story, audio, privacy, download(+updates), footer = 8 distinct screens + chrome. Each answers one new question.

---

## 4. Anti-generic checklist (Hallmark floor, applied to this build)

Check every item against the rewrite; any FAIL is a rebuild of that element.

**Banned patterns — specific to how generated sites look, and how this one must not:**

- [ ] No eyebrow labels, kickers, or tracked-capital/small-caps labels anywhere — nav, section heads, captions, table heads, tags all sentence/lower case in Poppins, step smaller, untracked.
- [ ] No single italic word inside a roman heading. Instrument Serif italic only as whole standalone lines (§2.2).
- [ ] No purple-to-blue or purple-to-pink gradient; no gradient text; no gradient section washes. Colour comes from screenshots.
- [ ] No glow: no `box-shadow` halos in accent colour, no blurred-colour blobs behind the phone, no "ambient light" cards. One soft neutral shadow per object.
- [ ] No generic feature-card grids: no 3-up icon cards (platforms, privacy, repo cards all dissolve into type-led layouts per §3), no bento grids, no card-in-card, no glass on every surface.
- [ ] No glass-everything: glass is bar/sheet/button over imagery only (§2.4), with solid fallbacks. Overuse reads as the default AI "frosted SaaS" look and also breaks legibility.
- [ ] No centred-everything: left-aligned is the default; the privacy column (§3.8) is the single centred text block. Never more centred heading groups than left-aligned.
- [ ] No `01 / 02 / 03` numbering, no middle-dot-joined meta (`v2.5.5 · build 67 · Full` as decoration — version data belongs in the download table, in mono, where it's data), no arrows glued to link text, no decorative status dots.
- [ ] No emoji as icons; Material Symbols via the existing font/`icons.svg` sprite only, one colour, sparingly (header/tab strip/footer — not one per feature row).
- [ ] No invented metrics, download counts, ratings, testimonials, logo walls, or "loved by" claims. Absent proof stays absent.
- [ ] No hand-drawn browser/OS window chrome; phone frame = radius + hairline around the real capture.
- [ ] No fake live demos: no karaoke lyric animation, no animated EQ bars over a static shot, no pretend progress bars. Show the screenshot, say what it does.
- [ ] No stock photography, no generated hero imagery, no illustration. The only backdrop asset is a blurred reuse of a real capture.
- [ ] No `transition: all`; no animating `width/height/top/left`; transform + opacity only; every animation has a `prefers-reduced-motion` fallback that lands on the final state; content visible with JS off (progressive enhancement: final states are the default CSS, JS only enhances).
- [ ] Every interactive element has an instant `:focus-visible` style; tab pattern keyboard-complete; skip link retained.
- [ ] Hero contract at 1280×800: headline + one sentence + both CTAs above the fold; ~80 words per screenful; container capped/centred (`min(1200px, 100% - 3rem)`).
- [ ] First non-empty line of `src/styles.css` is the Hallmark stamp comment, then the critique line, then any waivers — carried over from the current file's convention.
- [ ] Run `node C:\Users\rakes\.agents\skills\hallmark\scripts\sloplint.mjs` on the built `index.html`/`src/styles.css` before handoff; fix every FAIL, waive REFLEXes only with a written reason in the stamp.

**Mirror test:** a neighbouring prompt ("premium music player landing page") must not produce this page. The differentiators to protect: real screenshots at large scale, conditions stated in copy, the receipt as the one light object, serif-italic liner-note lines, and the absence of feature-card chrome.

---

## 5. Mobile composition (375px) per section

Global: below 900px everything becomes one column, container `100% - 2.5rem`; header collapses to brand + menu button + Download; serif line and heading keep left alignment; screenshot crops keep their desktop aspect-ratios (they are portrait-native, so nothing letterboxes).

- **Hero:** copy first, phone second, phone width `min(320px, 82vw)` centred-left (not full-bleed — it stays an object, not a background). Headline `clamp` floor ~2.5rem. CTAs stack full-width. The blurred backdrop stays but at lower opacity; mini-player chip (§7) sits below the phone, static — never overlapping the CTAs. Headline+sub+primary CTA visible without scrolling at 375×667 is the acceptance test (secondary CTA may sit just below fold).
- **Divider:** static single line, wraps to two lines max, sentence case. No marquee on touch (auto-scroll text + small screens = unreadable).
- **Tour:** tab strip becomes a horizontally scrollable pill row (glass bar, solid fallback), panel stacks screenshot-then-copy, screenshot `width: min(300px, 84vw)` centred. Tabs ≥44px tall. No sticky behaviour on mobile.
- **Player styles:** 3 captures become a vertical stack (or snap-scroll row with visible peek of next — stack is safer), each full crop-width ≤300px centred, name+line under. Text-only M3 column becomes a plain text block, visually calm between two phones.
- **Lyrics (if standalone):** screenshot first (it's the proof), copy after; providers sentence wraps naturally.
- **Listening story:** cluster un-overlaps into a straight stack: analytics, receipt (on `--paper`), wrapped-entry, each ≤300px centred-left with its condition caption directly under. Overlap tricks are desktop-only.
- **Audio index:** EQ screenshot first at ≤300px, then the ruled list full-width; row padding ≥1rem tap-irrelevant (no interactive rows). Hairlines still separate.
- **Privacy:** narrow column is already mobile-native; just full container width. No change needed — this section is the mobile reference rhythm.
- **Updates strip:** copy then `update-centre.jpg` crop ≤300px.
- **Download:** sheet stacks — heading/button/SHA first, install steps after, blocked-box last; checksum table scrolls horizontally inside its wrapper (-webkit-overflow-scrolling), monospace sizes down to 12px min. Primary button full-width, ≥52px tall. `<details>` collapsed by default on mobile.
- **Footer:** wordmark scales down (`clamp` handles it), link columns stack to one column, attribution paragraph full measure.

Touch targets ≥44px throughout; no hover-dependent information anywhere (every hover state must have a non-hover equivalent — on this page there should be none).

---

## 6. Motion system (for the integrator — purposeful only)

- **Stack:** GSAP + ScrollTrigger (reveals, tour crossfade, hero parallax) + Lenis (smooth scroll, desktop pointer fine only; disable on touch/reduced-motion). Register plugins once; guard everything behind a `prefers-reduced-motion` check and a no-JS path where CSS default = final visible state.
- **One reveal vocabulary, page-wide:** `opacity: 0 → 1`, `translateY(24px) → 0`, 600–700ms, `cubic-bezier(0.23, 1, 0.32, 1)`, once per element (`toggleActions: play none none none`). Batch within a section. No bouncing, no elastic, nothing loops except the optional divider marquee (§3.2, CSS-only, pausable).
- **Scroll-linked (scrub) is allowed in exactly two places:** hero backdrop parallax (§7) and the desktop tour screenshot crossfade (§3.3). Everything else is play-once. No pinned sections — pinning plus Lenis on a content-dense marketing page creates the scroll-hijack feel this build exists to avoid; sticky CSS does the tour's job.
- **Reduced motion:** JS checks the media query before creating any tween/Lenis; CSS `@media (prefers-reduced-motion: reduce)` kills CSS transitions/animations and the marquee. Result state = final state, instantly. Also honour it for smooth-scroll: native `scroll-behavior: auto`.
- **Performance:** animate `transform`/`opacity` only; `will-change` only during an active hero intro, removed after; `backdrop-filter` regions are the three glass weights only (count them — if a new glass surface appears, one somewhere else comes off).

---

## 7. Hero concept detail — big phone, its own artwork, no WebGL

**The image:** `public/shots2/home.jpg` at 1280×800 must already read as "a real music app, close up". Composition:

```
┌────────────────────────────────────────────────────────┐
│ header (glass bar over artwork)                        │
│                                                        │
│  Music, wrapped        ┌──────────────────┐            │
│  in glass.             │                  │            │
│                        │   home.jpg       │   phone    │
│  Stream from YouTube   │   (real Home     │   ~640px   │
│  Music and YouTube     │    screen, CSS   │   tall     │
│  on Android…           │    phone frame)  │            │
│                        │                  │            │
│  [Download for Android]│  ┌────────────┐  │            │
│  [ See the tour ]      │  │ mini-player│  │  glass chip│
│                        │  └────────────┘  │            │
└────────────────────────────────────────────────────────┘
   blurred home.jpg backdrop, darkened ~72%, bleeds full-bleed behind everything
```

- **Backdrop (artwork-led colour, zero new assets):** a second `<img src="/shots2/home.jpg" alt="" aria-hidden="true">` absolutely positioned, `inset: -4%`, `filter: blur(60px) saturate(140%) brightness(0.45)`, `transform: scale(1.15)` (scale hides blur edge-falloff), plus a solid `--bg` overlay at 55% and a black bottom scrim into `--bg` for the section's lower edge. This is the "artwork behind glass" idea made literal and it costs one already-loaded image. The accent violet never appears as a gradient — the colour in the hero is the album art in the screenshot, blurred. Degrades perfectly: if the image 404s, `--bg` is the hero background and nothing breaks.
- **Phone:** the same capture, sharp, in a CSS frame: `border-radius: var(--radius-phone)`, `border: 1px solid var(--glass-edge)`, `box-shadow: 0 24px 60px rgb(0 0 0 / .5)`, `aspect-ratio` from the capture (820/1678), width `min(400px, 34vw)`, top aligned with the H1. A 6–8° permanent tilt is tempting and wrong — keep it straight like a sleeve held square to camera; the life comes from the backdrop, not a gimmick rotation. (Optional, only if it survives the 1280×800 check: 2° max, hard rule — no 3D perspective theatre.)
- **Mini-player chip:** one glass-sheet element overlapping the phone's lower-left corner by ~24px: app icon (existing `/icon-96.png`), a track/artist line, a play glyph (Material Symbols). Static HTML, `aria-hidden` (decorative — the screenshot beside it carries the meaning), `prefers-reduced-transparency` fallback to solid. This is the single specimen that teaches "Liquid Glass" before the word is explained, and it must never cover the phone's own controls in the capture — place it over the frame's bottom bezel area / just outside the screen edge.
- **Copy block:** H1 ≤7 words (`Music, wrapped in glass.` — Poppins 700, two lines max, no italic word, no gradient text), never overlapping the phone. Subcopy one sentence ≤16 words (`content-ux.md` §1). CTAs: solid accent primary `Download for Android` (href `#download`, not a hard-coded APK — release-data pattern from current site decides; if data fails, link Releases), ghost secondary `See the tour` → `#tour`. Nothing else in the hero: no version chip, no rating, no pill row.
- **Motion:** (1) load: copy+phone rise 24px/opacity over 650ms ease-out, staggered 80ms — CSS-animated on a `.js-ready` class added by JS, so no-JS shows the final state; (2) scroll: backdrop `translateY` scrubbed −40px→40px across the hero via ScrollTrigger (transform only, one tween); phone does **not** parallax (moving the product shot reads as instability). Reduced motion: neither fires; backdrop static. Pause both when hero is off-screen (ScrollTrigger handles visibility; also skip intro tween if the tab loads mid-page via hash — keep the existing hash-guard pattern from current `index.html`).
- **Performance/robustness:** backdrop and phone are the same file (one fetch, browser cache); backdrop gets `decoding="async"` and is excluded from LCP — the phone `img` keeps `fetchpriority="high"` with explicit `width`/`height` (820×1678) to prevent CLS. No canvas, no WebGL, no video. `backdrop-filter` is used only by header + chip. Total hero JS: one ScrollTrigger tween + Lenis init. At 1280×800 acceptance: H1, sub, both CTAs, and the phone's top half (through its first shelf) visible above the fold — check with the browser, not by estimate.
- **Mobile (375px):** backdrop blur reduced to 40px and brightness 0.4 (small screens show more blur mud); phone `width: 78vw` centred under the CTAs; chip moves below the phone, full-width-row, no overlap. Straight, calm, still the artwork doing the colour work.

---

## 8. Handoff notes for the integration lead

1. Copy source is `research/content-ux.md`; do not paraphrase away conditions (off-by-default, ≥30 days, Full-only, "where available", live items can't download, unofficial-API honesty). Open [VERIFY] items before publish: default player style's displayed name (§3.4), architecture-primary download (§3.10), both repo links (§3.11 footer — current `index.html` already carries `rakeshjagganadh/Melora` + `Melora-Core`; reuse), cookies/analytics line on the *final* build.
2. Assets to add: Instrument Serif italic woff2 (+ OFL.txt) under `public/fonts/`, with `@font-face` in the token block. Everything else (Poppins, Space Mono, Material Symbols, icon, 13 screenshots) already exists — do not regenerate or re-shoot.
3. Keep from the current build: skip link, hash/no-JS guards, `release-data.js` mechanism (with Releases-page fallback), crop aspect-ratio classes, focus-visible treatment, tab ARIA pattern. Replace: section/card chrome per §3–§4.
4. GSAP/ScrollTrigger/Lenis via npm; guard all init behind `matchMedia('(prefers-reduced-motion: reduce)')` and existence checks. Lenis: desktop only, `lerp` gentle (0.08–0.1), `autoRaf` off — drive from GSAP ticker per Lenis docs, `ScrollTrigger.update` on scroll.
5. After build: sloplint (§4), 1280×800 hero check, 375px section sweep (§5), keyboard pass (tabs, details, nav menu), no-JS pass, reduced-motion + reduced-transparency passes, image-failure pass (backdrop 404 ⇒ solid hero).
