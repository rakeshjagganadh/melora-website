# MELORA website redesign — design direction

Design read: premium consumer product site for Android music listeners, expressive
editorial language built from MELORA's own Liquid Glass material. Variance 7,
motion 4 (deliberate, scarce), density 3.

## Lessons from v1 (what changes and why)

- The split hero + mosaic + bento stack read as a template. New page is built
  around one signature idea and removes repetitive card grids.
- Screenshots were small and cropped awkwardly. New presentation: large,
  consistent device frames (status/nav bars cropped out), one hero device,
  an interactive tour for the rest.
- Features were a generic list. New structure tells five stories: Listen,
  See the glass, Your story (analytics), Connect (YouTube/privacy),
  Update with confidence.
- Download asked users to choose among four equal architectures. New flow:
  one primary ARM64 download, Universal as the named fallback, ARMv7/x86_64
  behind an "Other devices" disclosure, checksums visible but quiet.
- Eyebrow labels and tracked capitals removed (Hallmark floor). Labels are
  sentence case in the body face.

## Signature

The hero is the app itself at large scale: a real Now Playing capture filling
the right half of the first viewport, bleeding to the edge, with the glass
miniplayer from the same capture carrying the primary action's context.
One sentence, one primary action, nothing else competing.

## Material system (web approximation of the app's Liquid Glass)

- Ground: deep navy-charcoal sampled from the app's dark surfaces.
- Glass: translucent white layers over backdrop blur + saturation; hairline
  border lightened per theme; inset top highlight (specular edge); shadow
  tinted to the surface beneath. Three weights only: bar, sheet, button.
- Solid fallbacks under prefers-reduced-transparency and for text-bearing
  glass on busy imagery.
- Accent: single violet-periwinkle taken from the icon wave, used sparingly
  (active states, focus, small highlights). No purple-blue CSS gradients;
  the only gradient is inside the real app-icon artwork itself.
- Type: Poppins (the app's face), self-hosted subsets; Space Mono only for
  version/checksum data. Display headlines tight, one weight, one colour.
- Icons: Google Material Symbols Rounded webfont (the app's icon set is
  generated from the same family), consistent optical size and weight.
- Radius: phones 44px, sheets 28px, pills full, chips 16px. One system.

## Page architecture (each section earns its place)

1. Nav: wordmark + sections + GitHub + Download. Sentence-case links.
2. Hero: signature device capture, one sentence, Download CTA (direct ARM64).
3. Tour: tabbed showcase (Home / Now Playing / Lyrics / Library / Search)
   with real captures and per-screen copy. The interactive centrepiece.
4. Player styles: four captures (Classic, M3 Expressive, Apple Music,
   SoundCloud) as a lineup, not cards-inside-cards.
5. Liquid Glass: live specimens switching light/dark over a real blurred
   screenshot backdrop; material explained in three short points.
6. Your story: Analytics + Wrapped + receipt from sanitised test captures,
   privacy-forward copy (history stays on the phone).
7. YouTube connection & privacy: honest three-column explainer
   (works without an account / what connecting adds / what never leaves
   the device), informed by the research file.
8. Under the surface: editorial rows for offline, crossfade, equalizer and
   effects, sleep timer, SponsorBlock/RYD, Android Auto, smart downloads,
   QR login sync, Listen Together (only what research verifies as public).
9. Update Centre: how matching, checksum and signature verification work,
   user-controlled install. Screenshot of the real Update Centre row.
10. Platforms: one line each. Android available; iOS/Desktop coming soon.
11. Download: primary ARM64, Universal fallback, disclosure for the rest,
    quiet checksum table, six-step install guide with Play Protect honesty.
12. Open source + footer: GPL-3.0, both repos, upstream attribution,
    complete footer with privacy statement (no cookies/analytics on site).

## Motion (Emil rules)

Transform/opacity only; ease-out custom curve; UI motion under 300ms;
press feedback scale(0.97); one reveal pattern, visible by default when
scripting is off; everything wrapped for prefers-reduced-motion.

## Imagery rules

Real captures only, from the installed apps (production for generic screens,
debug/test data for anything personal). Status and nav bars cropped in
post. Consistent frame, no overlays/pills on images, no fabricated screens.
