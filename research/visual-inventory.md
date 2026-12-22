# MELORA website — visual capture inventory

Captured 2026-12-22 on device ed7554a1 (CPH2487, 1240×2772, density 560)
via adb + uiautomator dumps (tap-by-text) and `screencap`. Originals are
device-native 1240×2772 PNGs in `assets-raw/captures/`. Cropped versions sit
beside them as `*_crop.png` (originals never overwritten).

## App situation (important divergence from brief)

- Only production `org.melora.music` (2.5.5) was installed at start;
  `org.melora.music.dev` was **not** present (`pm list packages` shows no
  `.dev` package). I verified the local build
  `melora-app/androidApp/build/outputs/apk/debug/androidApp-arm64-v8a-debug.apk`
  has applicationId `org.melora.music.dev` (2.5.4-dev) and installed it with
  `adb install -r`. Production was never touched by this. Consequence: the
  debug app is a **fresh install** (no QA-session history), dismissed its
  first-run notification/login dialogs without signing in, and Analytics
  data had to be seeded by playing tracks during this session (see below).
- Another actor appeared to tap the same device intermittently during the
  session (Now Playing style flipped Classic→Apple→Classic, a search screen
  opened unprompted, position jumps). Captures below were each verified
  visually after capture; where a file was overwritten by a mid-capture
  switch it was re-captured.

## Cropping

- Standard `*_crop.png`: top 102px removed (status bar; brief said ~100px at
  1220w), bottom 132px removed (nav bar; brief said ~130px). Result 1240×2540→2538px tall.
- `settings_crop.png` / `update-centre_crop.png` deviate: bottom cut at
  y=2280 instead, to exclude the production miniplayer (see personal-content
  warning). These two crops are the only publish-safe versions of those shots.
- Note the app's own bottom navigation + FAB and (where present) the
  miniplayer sit **above** the system nav bar, so standard crops still
  contain them. That is authentic app UI.

## Per-capture inventory

| File | App | Screen | Personal content |
|---|---|---|---|
| `home.png` | debug | Home top ("Song mixes", "Cosy season" shelves) | None. Generic shelves, signed-out Guest. Chosen over production because production Home has a "Your recently played" shelf (owner's tracks) — not captured. Folder in `assets-raw/` root (`home.png` etc.) predates this session and was left alone. |
| `player-classic.png` | debug | Now Playing, Classic style, "Perfect" — Ed Sheeran, inline lyric line visible | None (test playback). Header reads `"perf" in Search` (the search that started the track); long-title marquee not an issue for this track. |
| `player-m3.png` | debug | Now Playing, Material 3 Expressive — **see limitation below** | None (test playback of a long-titled old-Hindi track). |
| `player-apple.png` | debug | Now Playing, Apple Music style, "Perfect" | None. Shows paused state (▶), "76 kbps · 48 kHz", device name "OnePlus 11R 5G" as output caption — device model, not user data. |
| `player-soundcloud.png` | debug | Now Playing, SoundCloud style, "Perfect", ▶ 602M | None. Paused state (controls over blurred artwork). Authentic variant layout. |
| `queue.png` | debug | Queue sheet over player ("perf" in Search radio) | None. Note queue row artists come from YouTube metadata as-is (e.g. "Happier (Acoustic)" credited to Ed Sheeran) — authentic app data, untouched. |
| `lyrics.png` | debug | Player scrolled to expanded Lyrics card (word-by-word, LRCLIB credit) for "Perfect" | None. Inline lyric line at very top is clipped behind the status bar in the original; the standard top crop removes most of it. The card itself is fully legible. |
| `library.png` | debug | Library → Your library, scrolled: Wrapped taste card + Recently Added | Debug-session items played today (Kora Kagaz…, Old Hindi Romantic Songs playlist, Let Her Go…, Perfect). Test data created by this capture session, not the owner's. Taste card correctly reads "Needs 30 days of listening in the last 12 months, you have 0 so far." |
| `search.png` | debug | Search results for "perfect" (All tab) | None. Results are public catalogue items. Keyboard dismissed; miniplayer (debug track) visible at bottom in original, removed only if publisher crops deeper. |
| `analytics.png` | debug | Analytics tab, Last 7 days, populated: Top song Kora Kagaz… 5 min, 1 song played, "Your listening receipt" entry card, Quick facts | Debug test data only (1 play seeded this session after enabling Local tracking — see Settings changes). **Production Analytics was never opened.** Top artwork header text is partly under the status bar in the original; standard crop helps but the header art remains busy. |
| `wrapped-entry.png` | debug | Library → Wrapped chip → "No month has enough listening yet" | None. Honest not-enough-data screen: fresh debug install has 0 active days, Wrapped reel needs 30 (per card text). Miniplayer at bottom is the debug test track. |
| `receipt-sheet.png` | debug | Analytics → "Your listening receipt" → Share your receipt sheet (MELORA LAST 7 DAYS, ORDER #0001, 1 item, TOTAL 0:05:45) | Debug test data only. Signed-out, so no account/cardholder name line (receipt drops it when blank). Title truncated by receipt layout itself ("…\| ARAD…"). |
| `receipt-promo.png` | debug | Bonus: "MELORA RECEIPT — Your listening, printed." promo dialog seen on first Analytics entry with data | None. Not in the requested list; kept as an extra. Tapping "Print yours →" lands on Analytics (does not open the sheet directly). |
| `settings.png` | **production** (2.5.5) | Settings list top: DEVICES, UPDATE CENTRE (2.5.5 (67), "You're up to date"), INTERFACE (Theme Dark, Now Playing style Classic) | ⚠️ **Original contains personal content**: the production miniplayer at the bottom shows the owner's last-played track title/artist, and production Home (not captured) has a Recently Played shelf. **Do not publish `settings.png`/`update-centre.png` originals.** Use `settings_crop.png` / `update-centre_crop.png`, which cut above the miniplayer. No production settings were changed (only viewed; "Check for update" tapped once — idempotent check, result unchanged). |
| `update-centre.png` | **production** | Same Settings screen after tapping "Check for update" (still "You're up to date") | ⚠️ Same miniplayer warning as above; use the `_crop` version. There is no separate Update Centre detail screen — the row in Settings is the surface (tapping the row text is a no-op). |
| `equalizer.png` | debug | Settings → Playback → Equalizer expanded panel (Presets Flat/Custom, AutoEq, Preamp 0 dB, ten-band curve, Reset) | None. Note: expanding the panel via its right-side tap also switched the EQ toggle **on** in debug (preset label flipped Flat→Custom during capture taps). Debug-only state; see below. |

No `player-styles.png` composite was created — the three variants are saved
individually (`player-m3.png`, `player-apple.png`, `player-soundcloud.png`)
so nothing is presented as a single authentic screenshot that isn't one.

## Screens not captured / limitations

- **player-m3.png top-of-player view**: M3 Expressive was set in debug
  Settings and the player opened at its remembered scroll position (Artists /
  description section, deep in the page, carried over from Classic-style
  scrolling). Every downward swipe on the M3 sheet — including slow/short
  drags — dismisses the sheet instead of scrolling back to the artwork/
  transport section, and the offset persisted across track changes and a
  force-stop/relaunch. `player-m3.png` therefore shows the M3 player at that
  Artists-section scroll position (dark M3 cards are visible and clearly
  distinct from Classic), not the top artwork/transport layout. The Apple
  and SoundCloud variants (which open at the top) are captured cleanly.
  Debug style was restored to Classic afterwards (verified in Settings).
- **Wrapped reel**: unreachable honestly — needs 30 active listening days in
  the last 12 months; fresh debug install has 0. Captured the Library
  Wrapped chip + taste card (`library.png`) and the Wrapped tab's
  "No month has enough listening yet" screen (`wrapped-entry.png`) instead.
- **Analytics (rich data)**: fresh debug install started empty
  ("Please play some music to see analytics", 0 songs). After enabling Local
  tracking (debug only) and playing tracks to completion, Analytics shows
  1 song / 5 min. Charts/sections that need more history (top artists/
  albums grids, fingerprint, month buckets) therefore show minimal data.
  This is the real debug state, not fabricated.
- **Production Home / production player**: deliberately not captured —
  production Home shows the owner's "Your recently played" shelf and its
  miniplayer shows the owner's last track. Debug equivalents were used.

## Debug-app state changes made (production untouched)

In `org.melora.music.dev` only:
- Installed the local debug APK (was absent), dismissed first-run dialogs
  without signing in.
- Enabled Settings → "Local tracking listening history" (required for the
  Analytics tab/Wrapped chip to exist at all), seeded 1 tracked play.
- Temporarily switched Now Playing style Classic→M3 Expressive→Apple
  Music→SoundCloud→**Classic (restored, verified)** for variant captures.
- Equalizer toggle ended up on with a Custom preset in debug (side effect
  of opening its panel). Playback left paused on the debug queue.

Production `org.melora.music` 2.5.5: opened Home (not captured) and Settings
list only; tapped "Check for update" once; **no settings changed**, left as
found (Now Playing style Classic, Theme Dark). No uninstalls, no data
clears, no sign-ins anywhere.
