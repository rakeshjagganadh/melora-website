// Single source of truth for release information shown on this site.
// Update this file (only) when a new MELORA release is published, then redeploy.
// Values verified against the GitHub release API (asset digests) for v2.5.6.

export const RELEASE = {
  versionName: "2.5.6",
  versionCode: 68,
  tag: "v2.5.6",
  publishedAt: "2026-12-23",
  packageId: "org.melora.music",
  releaseUrl: "https://github.com/rakeshjagganadh/Melora/releases/tag/v2.5.6",
  downloadBaseUrl:
    "https://github.com/rakeshjagganadh/Melora/releases/download/v2.5.6",
  // Universal first: one download for every supported architecture.
  // Architecture-specific builds live under Advanced downloads.
  assets: [
    {
      abi: "universal",
      label: "Universal",
      fileName: "Melora-full-universal-release.apk",
      sizeBytes: 58234454,
      sha256:
        "47223b73150288916f0baa811d438eafa9af2273edf1a2a59fa2ad4efe197f3e",
      note: "One download for all supported Android architectures",
    },
    {
      abi: "arm64-v8a",
      label: "ARM64",
      fileName: "Melora-full-arm64-v8a-release.apk",
      sizeBytes: 30251843,
      sha256:
        "c7c216e80b853d9d9a4ac28341a53b536e1afdd1ddfed6319513fed772fac9ee",
      note: "Recommended for most modern phones",
    },
    {
      abi: "armeabi-v7a",
      label: "ARMv7",
      fileName: "Melora-full-armeabi-v7a-release.apk",
      sizeBytes: 30210966,
      sha256:
        "316aee9176916dc4bd5453217a20190f888dd8f96215509c28e729fc04d533ba",
      note: "For older 32-bit ARM devices",
    },
    {
      abi: "x86_64",
      label: "x86_64",
      fileName: "Melora-full-x86_64-release.apk",
      sizeBytes: 31726349,
      sha256:
        "2bd8fe46efe1f4f26dc14c542d987985407c7c3c10be88a0c419db22fb4f2724",
      note: "For emulators and x86 devices",
    },
  ],
};

export const PROJECT = {
  appRepo: "https://github.com/rakeshjagganadh/Melora",
  coreRepo: "https://github.com/rakeshjagganadh/Melora-Core",
  licenseName: "GPL-3.0",
  licenseUrl: "https://www.gnu.org/licenses/gpl-3.0.html",
};

export function assetUrl(asset) {
  return `${RELEASE.downloadBaseUrl}/${asset.fileName}`;
}

export function formatSize(bytes) {
  // Decimal MB everywhere on the page, matching how the release page reports sizes.
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
