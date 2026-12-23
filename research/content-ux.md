# MELORA website copy, verified facts only

Sources: `product-truth.md` and `design-direction.md` in this folder. No feature, number or claim below goes beyond those two files, except where the brief itself supplied required wording (Play Protect guidance in section 10, GPL-3.0-or-later in section 11). Anything not settled by the sources is marked [VERIFY] and must be resolved before publishing, not guessed at.

Known conflicts flagged in this draft:

- Default player style name: product-truth section 1 records "Spotify (default)"; design-direction section 4 lists "Classic". Both names appear in section 3 below with a [VERIFY] note. The app's visible settings label decides the published name.
- Liquid Glass: design-direction describes a web approximation of a material, not a verified app specification. Section 4 stays at that level and adds no optical claims about the app itself.
- Open source: neither source gives repository names, links or licence text. Section 11 names no URLs and marks the links [VERIFY].

## 1. Hero

Headline options, each 7 words or fewer:

1. Music from YouTube, your way
2. Search, play and download music
3. A player built around listening

Subcopy, one sentence, 16 words or fewer:

Stream from YouTube Music and YouTube on Android, with background playback and offline downloads. (14 words)

Call to action labels:

- Primary: Download for Android
- Secondary: See the tour

## 2. Tour

### Home

Heading: Start where you left off

Your Home surfaces music from YouTube Music and YouTube, and it works signed out. Some shelves, including the live Station shelf, appear only when you are signed in to YouTube.

### Now Playing

Heading: The player, in four layouts

Pick one of four Now Playing layouts in Settings, then keep listening in the background with the screen off. The queue can be reordered, and radio can keep the queue going when it runs out.

### Lyrics

Heading: Lyrics that follow the song

Synced lyrics, including word-synced lines where a provider has them, can come from SimpMusic Lyrics, YouTube, LRCLIB, BetterLyrics or Spotify, and they are cached for offline use where available. You can shift lyric timing by a set offset, switch rendering style, or type lyrics yourself for a song no provider covers.

### Library

Heading: Your library, on your device

Liked songs, local playlists and downloads are stored on your phone. Monthly recap playlists appear in Library when local listening history is turned on.

### Search

Heading: Search, then recognise a song

Search and browse YouTube Music and YouTube, then play audio, or video where the track is a video. On Android, a 12 second microphone recording in Search can be matched to identify a song playing nearby.

## 3. Player styles

One line per style. All four are MELORA-made layouts inspired by the named apps. None of them is an official player from Spotify, Apple, SoundCloud or Google. [VERIFY: layout-specific details beyond the style names are not described in the sources, so none are claimed here.]

- Spotify: The default Now Playing layout, inspired by Spotify. [VERIFY: design-direction calls this style "Classic". Confirm the label shown in the app before publishing.]
- M3 Expressive: A Now Playing layout in the Material 3 Expressive style, inspired by Google's design language.
- Apple Music: A Now Playing layout inspired by Apple Music.
- SoundCloud: A Now Playing layout inspired by SoundCloud, including timed YouTube comments in this style where available.

## 4. Liquid Glass

Liquid Glass is MELORA's own material, inspired by the look of Apple's design language. It is not an official Apple material, and MELORA has no affiliation with Apple.

On this site, the material appears as translucent layers over a blurred backdrop, with a hairline border and a highlight along the top edge. Three weights are used: bar, sheet and button. Where transparency is turned off by the visitor's system settings, pages fall back to solid surfaces so text stays readable.

- Translucent white layers sit over backdrop blur and saturation, so artwork behind a bar or sheet still tints the surface.
- A hairline border and an inset top highlight give each layer a defined edge without a heavy outline.
- Shadows are tinted to the surface beneath, and solid fallbacks replace glass for text on busy imagery or when reduced transparency is requested.

## 5. Your story

Heading: Your story, kept on your phone

Analytics, Wrapped and your listening receipt are built from listening history recorded on your device. Local tracking is off by default, so none of this exists until you turn it on in Settings.

Analytics shows top tracks, artists and albums, charts and period comparison for the history already held on the phone. Wrapped needs local tracking on and at least 30 active days, and a listening receipt needs local tracking on and enough data loaded for the period you pick. One button in Settings clears listening history; liked songs and downloads are kept.

## 6. YouTube connection

Heading: Connect YouTube, only if you want to

Sign-in is optional, it happens on Google's own sign-in page through a web view, and only the resulting session cookies are stored by MELORA. There is no MELORA account and no MELORA sign-in: connecting YouTube is the only account involved, and it uses YouTube's unofficial API rather than an official Google integration.

### Works without an account

Search, browse, playback, downloads, lyrics and radio queues all work signed out. Signed out is a supported mode, not a trial or a paywall, and when YouTube refuses a playback request MELORA can retry anonymously.

### Connecting adds

Connecting adds your YouTube library, liked songs, playlists and account switching between several signed-in accounts. It also adds personalised shelves, commenting actions, and higher-quality stream entitlements where your account already carries them. [VERIFY: do not promise Premium benefits for any specific account.]

### Your data stays yours

The session is stored on your device, and saved account cookies in the app database are protected with encryption at rest. Credentials are entered on Google's sign-in page, and MELORA does not write cookies to logs. Playback and search requests still go to YouTube, because that is where the music comes from. [VERIFY: keep this heading only with the qualification in the last sentence.]

## 7. Under the surface

Each row states its condition. Nothing here is presented as unconditional where the build, a setting, a network or another server decides whether it works.

### Offline downloads

Download tracks to listen offline, and fully cached streamed songs are listed as playable offline without a formal download. Live broadcasts cannot be downloaded.

### Crossfade

With the setting on, music fades between tracks, and Auto and DJ modes can adjust fade length, tempo and key. Crossfade is skipped for video tracks, very short tracks, in Listen Together rooms and while casting.

### Equalizer and effects

Enable the built-in ten-band equalizer, from 31 Hz to 16 kHz with a preamp, or hand playback to a system equalizer app on Android. Delay and convolution reverb effects sit under the equalizer in Settings, and measured headphone profiles can be imported from AutoEq.

### Sleep timer

Set a sleep timer and playback stops after the chosen time or at the end of the track, fading volume out over about 5 seconds.

### SponsorBlock

Turn SponsorBlock on and MELORA skips sponsor, intro, outro and similar segments in the categories you choose. It is off by default, and when it is on, segment queries go to the SponsorBlock API.

### Return YouTube Dislike

Estimated dislike counts from the Return YouTube Dislike API appear where that service is reachable.

### Android Auto

Browse and play from an Android Auto-capable car or head unit through MELORA's car service.

### Smart downloads

On Android, with local tracking on, smart downloads can auto-download your most-played recent songs, 25, 50 or 100 of them, with 50 as the default. It runs at most once a day, only on an unmetered network.

### QR login sync

From the Android app, a QR code can send sign-ins you choose to the desktop app over your own local network, encrypted, while the dialog is open. [VERIFY: the desktop receiver has no official published download yet, so do not present this as a working phone-to-desktop feature until that changes.]

### Listen Together

Listen Together plays the same track at the same position for everyone in a shared room, and rooms are compatible with Metrolist rooms. Rooms depend on internet access and an external server that MELORA does not run, and crossfade is off inside a room.

Excluded or downgraded from launch copy:

- QR login sync end to end: excluded as a launch claim. Only the phone-side sender is verified in the public Android build; the desktop receiver is built but has no official download, per product-truth sections 1 and 5.
- Everything else in the brief's list is verified for the public Android build, with the conditions stated in each row above. Nothing was excluded outright.

## 8. Update Centre

Heading: Updates you check, verify and install

In the Full Android build, tap Check for update in Settings and MELORA looks for the newest release newer than the version you have. It then picks the automatic match for your build: the Universal artifact first, or otherwise the first architecture your device reports support for.

Before anything reaches you, the downloaded file is checked twice. Its SHA-256 checksum must match the manifest, byte for byte, and the APK itself must carry the MELORA package name, the expected version code and a signing certificate from the trusted set. Any mismatch throws the download away, and nothing installs until you tap install and Android's own installer confirms it. Updates keep your app data, settings and downloads in place.

## 9. Platforms

- Android: available now. MELORA needs Android 8.0 or later.
- iOS: coming soon. No download is available for iOS yet.
- Desktop, Windows, macOS and Linux: coming soon. No download is available for desktop yet.

## 10. Download

Heading: Download MELORA for Android

MELORA publishes several builds of the same release, matched to your phone's processor architecture. Most Android phones use ARM64, so that is the download to start with. If your phone is not ARM64, the Universal build covers the architectures MELORA ships for, and older or less common devices are listed under Other devices below.

Steps:

1. Download the ARM64 build, or the Universal build if you are unsure which architecture your phone uses.
2. Compare the SHA-256 checksum of the file with the checksum published for that release. If they differ, delete the file and download it again.
3. Open the downloaded file from your browser or file manager. If Android asks, allow installs from that one app only, so this source can install apps. Leave Play Protect switched on.
4. Tap Install and wait for Android to finish. A Play Protect scan message during install is normal: Play Protect scans apps before they install, including APKs you downloaded yourself.
5. Open MELORA. Installing over an existing copy updates it in place, so your settings, library and downloads are kept.
6. Later updates come through the Update Centre, which checks the checksum and signing certificate before handing the file to Android's installer.

If the install is blocked:

- Do not turn Play Protect off globally and do not look for ways around a block. Warnings about apps from outside the Play Store are expected for any sideloaded APK, including MELORA from GitHub Releases.
- Check that the file came from the MELORA Releases page, that its checksum still matches, and that your phone runs Android 8.0 or later.
- Allow installs for the single browser or file manager you opened the file from, then retry. That permission is per source app, not a phone-wide setting.

[VERIFY: architecture names and which build is primary follow the download flow in design-direction. Confirm against the current Releases page before publishing, and link the Releases page rather than a hard-coded version number.]

## 11. Open source

MELORA is free and open source software, released under the GPL-3.0-or-later licence. Its source is published in both project repositories. [VERIFY: insert both repository names and links before publishing.]

MELORA is an independent client built on the open-source SimpMusic foundation, and it credits the original SimpMusic creators whose work it builds on. It is not an official YouTube, YouTube Music or Google client, and it claims no partnership with any of them.

## 12. Footer microcopy

This website sets no cookies and runs no analytics. [VERIFY: confirm against the final site build before publishing.]
