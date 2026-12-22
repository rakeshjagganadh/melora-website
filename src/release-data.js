// Single source of truth for release information shown on this site.
// Update this file (only) when a new MELORA release is published, then redeploy.
// Values verified against the GitHub release API and distribution/updates.json.

export const RELEASE = {
  versionName: "2.5.5",
  versionCode: 67,
  tag: "v2.5.5",
  publishedAt: "2026-12-22",
  packageId: "org.melora.music",
  releaseUrl: "https://github.com/rakeshjagganadh/Melora/releases/tag/v2.5.5",
  downloadBaseUrl:
    "https://github.com/rakeshjagganadh/Melora/releases/download/v2.5.5",
  // recommended first: most Android phones ship ARM64.
  assets: [
    {
      abi: "arm64-v8a",
      label: "ARM64",
      fileName: "Melora-full-arm64-v8a-release.apk",
      sizeBytes: 30251843,
      sha256:
        "f641f227ae76e474a82e48d666ca8155817e7e0c1c0b62445a65093ab72530de",
      note: "Recommended for most modern phones",
    },
    {
      abi: "universal",
      label: "Universal",
      fileName: "Melora-full-universal-release.apk",
      sizeBytes: 58234454,
      sha256:
        "d55b1a43bf8bc04dc14c74d22740b6242167852aed3fddb73f2a887115eb38f0",
      note: "Contains all architectures, largest download",
    },
    {
      abi: "armeabi-v7a",
      label: "ARMv7",
      fileName: "Melora-full-armeabi-v7a-release.apk",
      sizeBytes: 30210966,
      sha256:
        "ec3babc06c021816ff180113782386b648f795b8b892cbc5ce71ad939f27a723",
      note: "For older 32-bit ARM devices",
    },
    {
      abi: "x86_64",
      label: "x86_64",
      fileName: "Melora-full-x86_64-release.apk",
      sizeBytes: 31726349,
      sha256:
        "c3399f080b861fad96144d11ff8afef2e1f702a3b47a80e5b6eda0cefc3d2080",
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
