# MELORA Website V2 — Product / Download Audit (Agent D)

Date: 2026-12-23. Branch: `redesign/melora-website-v2`. Scope: read-only audit — no site/code files edited by this audit.
Sources read in full: `research/product-truth.md`, `research/content-ux.md`, `research/visual-inventory.md`, `index.html` (download/install + related copy), `src/release-data.js`, `src/main.js` (download logic, lines 98–148).
Release under audit: **2.5.6 / versionCode 68**, `https://github.com/rakeshjagganadh/Melora/releases/tag/v2.5.6`, package `org.melora.music`, Full build.
Note on working tree at audit time: `src/release-data.js` already contains the 2.5.6 values below (uncommitted change on this branch, confirmed via `git diff`); `index.html` hard-coded fallbacks still say v2.5.5 — see §6.

---

## 0. Release asset verification (2.5.6)

Cross-check result: the values supplied in the brief match the current working copy of `src/release-data.js` **exactly** for every asset (fileName, sizeBytes, SHA-256) and for versionName/versionCode/tag/publishedAt (2026-12-23). Naming/label/note conventions confirmed against the pre-existing file (2.5.5 values, via `git diff`): `Melora-full-<abi>-release.apk`; labels `Universal`, `ARM64`, `ARMv7`, `x86_64`; notes as in the table (Universal's note was reworded in the 2.5.6 update from "Contains all architectures, largest download" to the line below — all other labels/notes unchanged).

| abi | label | fileName | sizeBytes | rendered size* | SHA-256 | note |
|---|---|---|---|---|---|---|
| universal | Universal | `Melora-full-universal-release.apk` | 58234454 | 58.2 MB | `47223b73150288916f0baa811d438eafa9af2273edf1a2a59fa2ad4efe197f3e` | One download for all supported Android architectures |
| arm64-v8a | ARM64 | `Melora-full-arm64-v8a-release.apk` | 30251843 | 30.3 MB | `c7c216e80b853d9d9a4ac28341a53b536e1afdd1ddfed6319513fed772fac9ee` | Recommended for most modern phones |
| armeabi-v7a | ARMv7 | `Melora-full-armeabi-v7a-release.apk` | 30210966 | 30.2 MB | `316aee9176916dc4bd5453217a20190f888dd8f96215509c28e729fc04d533ba` | For older 32-bit ARM devices |
| x86_64 | x86_64 | `Melora-full-x86_64-release.apk` | 31726349 | 31.7 MB | `2bd8fe46efe1f4f26dc14c542d987985407c7c3c10be88a0c419db22fb4f2724` | For emulators and x86 devices |

\* `formatSize()` in `release-data.js` renders decimal MB (`bytes / 1_000_000`, 1 decimal place) — computed and verified: 58.2 / 30.3 / 30.2 / 31.7 MB.

Caveat to re-check at publish time: all four `sizeBytes` values are byte-identical to 2.5.5 while every SHA-256 changed. That is possible but surprising; re-verify sizes+digests against the GitHub release API (`GET /repos/rakeshjagganadh/Melora/releases/tags/v2.5.6`) before deploying V2, as the file header itself prescribes ("Values verified against the GitHub release API").

Release URLs (from `release-data.js`): `releaseUrl = …/releases/tag/v2.5.6`; `downloadBaseUrl = …/releases/download/v2.5.6`; each asset URL is `assetUrl(asset) = downloadBaseUrl + "/" + fileName`.

---

## (a) Verified feature list — safe to claim on V2

Evidence pointer = `product-truth.md` §1 row (app-source path given there) unless stated. Conditions are part of the claim — copy must carry them where shown. Approved wording base: `content-ux.md` §2–§9 (already reflected in current `index.html`).

**Core / unconditional in the public Full Android build (still state the inline caveat):**

- Stream/search/browse YouTube Music + YouTube via unofficial InnerTube API; works signed-out, anonymous retry fallback — `product-truth §1` row 1, `README.md:19-20`; `content-ux §6`.
- Background playback (screen off / other apps) via Media3 foreground service + media notification — `product-truth §1`; `AndroidManifest.xml:69`.
- Offline downloads of tracks; fully-cached streamed songs listed as playable offline — `product-truth §1`; caveat: live broadcasts refused.
- Queue editing (reorder/remove/move-to-play-next/add-to-queue) and endless radio queue — `product-truth §1` queue/radio rows.
- Synced lyrics from multiple providers (SimpMusic/YouTube/LRCLIB/BetterLyrics/Spotify), styles, ms offset, add-your-own, offline cache — `product-truth §1`; caveat: per-song provider availability.
- Four Now Playing layouts, MELORA-made and *inspired by* Spotify/M3 Expressive/Apple Music/SoundCloud — `product-truth §1`; visible app label for the default is "Classic" per `visual-inventory.md:53` (see §6.4).
- Sleep timer with ~5 s fade-out — `product-truth §1`.
- Backup/restore (`.backup`), playlist import/export, clear-listening-history button (keeps likes/downloads) — `product-truth §1`.
- Live "Station" broadcasts play via HLS, marked LIVE — `product-truth §1`; caveat: excluded from downloads/crossfade/lyrics.

**Conditional — claim only with the condition attached:**

- Optional YouTube sign-in (WebView on Google's page; session cookies stored encrypted at rest; multiple accounts) adds library/likes/playlists, personalised shelves, commenting actions — `product-truth §2`; `content-ux §6`. Signed-out is a supported mode, not a trial/paywall.
- Smart downloads (Android, local tracking on, ≤1×/day, unmetered only; 25/50/100, default 50) — `product-truth §1`; `content-ux §7`.
- Auto-download liked songs — toggle on — `product-truth §1`.
- SponsorBlock segment skips — off by default, categories user-chosen, queries go to SponsorBlock API when on — `product-truth §1,§3`; `content-ux §7`.
- Return YouTube Dislike estimated counts — where the RYD API is reachable — `product-truth §1`.
- Crossfade / AutoMix (Auto/DJ length/tempo/key) — setting on; skipped for video/very short tracks, in Listen Together, while casting — `product-truth §1`; `content-ux §7`.
- Ten-band EQ 31 Hz–16 kHz + preamp (built-in default; system EQ Android-only), delay + convolution reverb, AutoEq profile import (~8,850 curves) — `product-truth §1`; EQ/crossfade disabled while casting.
- Android Auto browsing/playback — Android Auto-capable car/head unit required — `product-truth §1`.
- Timed YouTube comments in Now Playing (read: yes; post/reply/like: signed-in only) — `product-truth §1`.
- Lyrics romanization for 12 languages — off by default, per-language opt-in — `product-truth §1`.
- Song recognition (12 s mic fingerprint → search in MELORA, Android + QS tile) — microphone permission required — `product-truth §1`; `content-ux §2` Search.
- Per-app audio output routing; animated artwork (Spotify Canvas needs Spotify sign-in; Apple animated needs no account; per-track availability) — `product-truth §1`.
- Local Analytics / Wrapped / listening receipt — local tracking **off by default**; Wrapped + AI taste card additionally need ≥30 active days; receipt needs period data loaded — `product-truth §1,§3`; `content-ux §5`.
- Optional AI "Your music taste" card — user's own AI provider/key, history sent only on tap — `product-truth §1,§3`.
- Listen Together rooms, Metrolist-compatible — internet + external server MELORA does not run (`metroserverx.meowery.eu` default); crossfade off in-room — `product-truth §1,§5.3`; `content-ux §7`.
- Google Cast, Last.fm scrobbling, Discord Rich Presence — **Full build only** (+ respective sign-in/config) — `product-truth §1,§5.2`.
- Update Centre self-update (checksum + signing-cert verification, then Android installer; data preserved) — Full build + `org.melora.music` only; FOSS updates via its own store — `product-truth §4`; `content-ux §8`.
- QR Login Sync sender (phone → desktop over LAN, AES-256-GCM) — sender verified in Full Android; **do not market end-to-end** (receiver unpublished) — `product-truth §1,§5.4`; `content-ux §7` exclusion note.

**Honest privacy defaults (safe to state):** MELORA has no account/no MELORA server holding history; local tracking off, "Send back to Google" off, lyrics contribution off, SponsorBlock off by default; cookies not written to logs — `product-truth §2,§3`; `content-ux §6`, §12 footer microcopy (site sets no cookies/runs no analytics — re-confirm on final build).

---

## (b) Claims to AVOID (unverifiable / false)

From `product-truth.md` §2 "Must NOT", §3, §5; `content-ux.md` `[VERIFY]` notes. Do not ship any of:

- Desktop (Windows/macOS/Linux) or iOS downloads available now; any Play Store listing claim (no evidence in sources); Android < 8.0 support (minSdk 26 / Android 8.0+ required).
- Login required to use MELORA, to stream, or to download; sign-in is "official Google OAuth" / MELORA is an official YouTube/YouTube Music/Google client or partner.
- Guaranteed Premium-quality / 256 kbps audio, guaranteed personalised shelves or comment posting signed-out; "password never seen by the app" in absolute terms (typed into Google's WebView page; only session cookies stored).
- Privacy absolutes: "nothing ever leaves your device", "no third-party services involved", "history syncs to your Google account by default"; "no tracking SDK at all" for the Full build without the "Sentry only when configured / crash-reporting only" qualifier (FOSS has none).
- MELORA-hosted/guaranteed Listen Together servers or uptime; rooms working offline.
- QR Login Sync presented as a working phone-to-desktop feature today.
- Wrapped / Analytics / AI taste card / smart downloads presented as unconditional (defaults and ≥30-day/unmetered/tracking conditions above).
- Crossfade or EQ while casting; crossfade for video/very-short tracks; downloading live broadcasts.
- Guaranteed per-track word-synced lyrics, Spotify Canvas, Apple animated artwork, live stations (provider/catalogue-dependent; unofficial API).
- Cast / Last.fm / Discord OAuth / in-app updates attributed to the FOSS build; FOSS "no update offers" inverted.
- The four player styles or Liquid Glass presented as official Spotify/Apple/SoundCloud/Google products or implying affiliation; "from-scratch codebase" (built on open-source SimpMusic foundation — credit it).
- "Premium" as a tier/feature implication (current `<title>`/meta "Premium Android Music Player" — see §6.5); any numeric claim not in §0/§(a) (track counts, "millions of songs", lossless/Hi-Res, battery claims, download speeds).
- Hard-coded version numbers in copy that will rot (product-truth §5.9 pattern: README pointed at 2.5.4 while manifest was 2.5.5) — take version/size/SHA only from `src/release-data.js`.
- Advice to disable Play Protect or bypass an install block (see §c).

---

## (c) Download UX requirements

Mechanism (current `src/main.js:98-148` + `release-data.js` — preserve this in V2):

1. **Single source of truth:** all version/size/SHA/URL values come from `src/release-data.js` (`RELEASE`, `assetUrl()`, `formatSize()`). At each release, update that file only, then redeploy. No hard-coded hashes/sizes in body copy.
2. **Universal is the primary download:** `main.js` selects `RELEASE.assets.find(a => a.abi === "universal")` (fallback `assets[0]`) and points both `#hero-download` and `#download-btn` at `assetUrl(universal)`. Primary buttons must be Universal in V2 (this supersedes the old ARM64-first guidance — §6.2). This also matches the Update Centre's own preference (Universal first, `product-truth §4`).
3. **Dynamic size + SHA on the primary:** `#download-meta` is rendered as `Universal · ${formatSize(universal.sizeBytes)} · one download for all supported Android architectures` (→ "58.2 MB" for 2.5.6); `#universal-sha` renders `SHA-256 <full hash>`. Version chips `#version-chips` render `v<versionName> · build <versionCode> · Full · <publishedAt>` (→ "v2.5.6 · build 68 · Full · 2026‑12‑23").
4. **Advanced disclosure:** `<details class="other-devices">` ("Advanced downloads and checksums") contains a table generated from `RELEASE.assets.filter(a => a.abi !== "universal")` — exactly the 3 architecture builds (arm64-v8a, armeabi-v7a, x86_64) in file order. Columns: File (link = `assetUrl(asset)`, text = `fileName`, plus `note` in a `.file-note` span), Size (`formatSize`, decimal MB), SHA-256 (full hash in `title`, displayed split at 32 chars with `<wbr>`). No-JS fallback row links to the release tag page (§6.1).
5. **Install guide steps** (current `index.html:477-484`, from `content-ux.md §10` adapted to Universal-first — keep verbatim in substance):
   1. Download the Universal build from the official MELORA GitHub release (works on every supported phone).
   2. Compare its SHA-256 with the published checksum; if they differ, delete and re-download.
   3. Open from browser/file manager; if Android asks, allow installs from **that one app only** (per-source permission, not phone-wide). **Leave Play Protect switched on.**
   4. Tap Install. A Play Protect scan message is normal — it scans APKs you downloaded yourself too.
   5. Open MELORA; installing over an existing copy updates in place (settings/library/downloads kept).
   6. Later updates via the Update Centre (checksum + signing verified before Android's installer).
6. **Honest Play Protect guidance (non-negotiable):** "If the install is blocked" box must say: do **not** turn Play Protect off globally, do not look for ways around a block; outside-Play-Store warnings are expected for any sideloaded APK including MELORA from GitHub Releases; verify source is the MELORA Releases page, checksum still matches, Android 8.0+; allow installs for the single source app, then retry. **Never advise disabling Play Protect** (current copy at `index.html:485-489` is compliant — preserve).
7. Release-page link (`RELEASE.releaseUrl`) must be reachable from the download section (fallback row / "official release" wording) so users can verify source independently of this site.

---

## (d) Platform availability wording

Use exactly this position (per `content-ux.md §9`, `product-truth §5.1`, current `index.html:411-431`):

- **Android: available now** — "MELORA needs Android 8.0 or later. The Full build is available from the official release." (Package `org.melora.music`, GitHub Releases.)
- **iOS: coming soon** — "No download is available for iOS yet." (No launch date promised; do not imply an App Store build.)
- **Desktop (Windows/macOS/Linux): coming soon** — "No download is available for desktop yet. Until it ships, MELORA for Android is the official release." The desktop app is implemented/CI-built only — never listed as downloadable, and no download buttons/links for it.

No other platforms (Wear, TV, web player) may be implied; none are verified in sources.

---

## (e) Privacy constraints for screenshots

From `visual-inventory.md` — binding for every V2 image:

- **Sanitised test captures only:** publish debug-install (`org.melora.music.dev`, fresh install, signed-out Guest) captures with session-seeded test plays. Production was never used for Home/player/analytics captures because it shows the owner's "Your recently played" shelf and last-played miniplayer.
- **Never publish** the production originals `settings.png` / `update-centre.png` (owner's last-played track in the miniplayer). Only `settings_crop.png` / `update-centre_crop.png` (cut above the miniplayer, bottom y=2280) are publish-safe — V2 must use those crops (current site uses `/shots2/update-centre.jpg` accordingly).
- **Production Analytics was never opened**; the Analytics/receipt/library shots show debug test data only (1 seeded play, signed-out receipt with no account name). Do not present seeded data as a real user's history.
- **Disclosure must be preserved on the page** wherever shots appear: current copy does this in the story section — "Screens on this page use a test install with a handful of plays, so nothing personal is pictured." (`index.html:273-276`). Keep an equivalent disclosure adjacent to any screenshot set in V2; do not caption test data as personal/company data.
- **Honest-state shots only:** Wrapped is shown as its real not-enough-data screen (needs 30 active days; fresh install = 0) — never fabricate a Wrapped reel. `player-m3.png` shows the M3 player at a deep scroll position (Artists section), **not** the top artwork/transport layout — do not caption it as the M3 top layout.
- Authentic app data stays untouched (e.g. queue metadata as served by YouTube); no composite may be presented as a single authentic screenshot (variants saved individually; no `player-styles.png` composite).
- Standard crops remove status/nav bars (top 102 px, bottom 132 px); app bottom-nav/FAB/miniplayer above the nav bar is authentic UI and may remain. One captured caption shows the device model ("OnePlus 11R 5G" output caption) — device model, not user data, per inventory; still avoid adding any identifying chrome (account names, emails, notifications) in new captures.

---

## (f) Inconsistencies found (research files vs current site copy / within sources)

1. **Version staleness — HTML fallbacks vs `release-data.js` (fix before V2 publish):** research files were written against 2.5.5/67 (2026-12-22). Current `index.html` still hard-codes v2.5.5 in four places — hero href (`:95`), `#version-chips` fallback (`:441`), `#download-btn` href (`:451`), checksum-table fallback link (`:469`). JS overwrites chips/hero/download hrefs/SHA/meta/table at runtime, so the rendered page is correct with JS, but the no-JS/first-paint fallback points at the previous release. V2 must sync these fallbacks to 2.5.6 (or generate them), per the "update `release-data.js` only" convention plus a fallback-sync checklist item. Same rot pattern as `product-truth §5.9`.
2. **Primary-download recommendation conflict (resolved in favour of Universal):** `content-ux.md §10` says start with ARM64 ("Most Android phones use ARM64… Download the ARM64 build" step 1), and the old `release-data.js` comment said "recommended first: ARM64". Current site + brief + Update Centre behaviour are Universal-first ("One Universal download works on every supported architecture", `index.html:442-446`; `main.js` picks universal). V2 requirement (per brief §c) adopts Universal primary; `content-ux §10` ARM64-first steps are superseded — do not copy them into V2. The `[VERIFY]` note in §10 already anticipated confirming against the Releases page.
3. **Asset sizes identical across 2.5.5 → 2.5.6, hashes all changed:** see §0 caveat. Values supplied match the working copy exactly, but byte-identical sizes for all four APKs across releases should be re-verified against the GitHub API at publish (also `publishedAt` 2026-12-23 equals today's audit date — confirm against the actual release timestamp).
4. **Default player-style name:** `product-truth §1` says "Spotify (default)"; `content-ux §3` flags `[VERIFY]` vs design-direction's "Classic". Evidence now available: `visual-inventory.md:53` records production Settings showing "Now Playing style Classic", captures are named `player-classic.png`, and current site labels it "Classic — The default layout, inspired by Spotify." Resolution for V2: visible label **Classic**, described as Spotify-inspired; never "the Spotify player". `content-ux §3` Spotify row should be updated accordingly.
5. **"Premium" framing:** current `<title>`/meta/footer call MELORA a "premium Android music player" (`index.html:6,9,13,541`). No source verifies a premium tier, price, or positioning; it risks implying paid/premium features. `content-ux` approved headlines avoid it. Recommend V2 drop "Premium" or keep only as non-tier adjective with legal/product sign-off.
6. **Licence precision:** `content-ux §11` (brief-supplied) says "GPL-3.0-or-later"; `release-data.js PROJECT.licenseName` and site copy say "GPL-3.0" / "GNU General Public License version 3", linking `gpl-3.0.html`. "Or-later" is unverified in sources — V2 must pick one form consistently after checking the repo `LICENSE`/headers; do not silently mix both.
7. **Tour screenshots vs provenance:** tour lead claims "Real screens from the current release, running on a real phone" (`index.html:121-124`), but inventory shows mixed provenance — debug 2.5.4-dev test captures (Home/player/lyrics/library/search/analytics seeded) and production 2.5.5 for Settings only, plus the `player-m3.png` scroll-position limitation. The story-section disclosure covers personal-data provenance but not the debug-vs-release / M3 caveat. V2 should soften the tour lead (e.g. "Screens from a test install on a real phone") and never present `player-m3` as the top layout.
8. **Hero headline divergence (non-factual):** `content-ux §1` options are "Music from YouTube, your way" / "Search, play and download music" / "A player built around listening"; site uses "Music, wrapped in glass." (also footer/OG). Not a truthfulness issue, but V2 copy should pick one approved base deliberately rather than drifting.
9. **`content-ux §6` heading risk (handled on site, keep handled):** "Your data stays yours" was `[VERIFY]`-flagged; current site carries the required qualification in the same paragraph ("Playback and search requests still go to YouTube…"). V2 must retain that qualification if the heading is reused.
10. **QR Login Sync:** correctly absent from current site feature rows (consistent with `content-ux §7` exclusion and `product-truth §5.4`). Flagged here only so V2 does not re-add it from `product-truth §1`'s feature list without the desktop-unpublished caveat.
11. **Minor:** `index.html` iOS card adds "Development happens in the open on GitHub" (not in `content-ux §9`) — harmless and consistent with open-source claims, but it is extra-source copy; keep or drop consciously. `main.js` download-meta string hard-codes the Universal framing (size/hash remain dynamic) — acceptable, but it duplicates the asset `note`; ensure wording stays in sync with `release-data.js` at each release.

---

*End of audit. No site files were modified by Agent D; the only output is this file.*
