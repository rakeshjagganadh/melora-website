import { RELEASE, assetUrl, formatSize } from "./release-data.js";

const root = document.documentElement;

// Footer year
document.getElementById("year").textContent = String(new Date().getFullYear());

// Header state on scroll
const header = document.getElementById("site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.getElementById("nav-toggle");
const menu = document.getElementById("nav-menu");
toggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

// Reveal on scroll (immediately visible when motion is reduced)
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(
  ".section-title, .section-lead, .shot, .cell, .platform, .repo-card, .download-panel, .glass-stage, .glass-copy, .attribution",
);
revealTargets.forEach((el) => el.classList.add("reveal"));
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((el) => el.classList.add("in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );
  revealTargets.forEach((el) => observer.observe(el));
}

// Release data: version chips, checksum table, architecture picker.
const chips = document.getElementById("version-chips");
if (chips) {
  chips.textContent = `v${RELEASE.versionName} · build ${RELEASE.versionCode} · Full · ${RELEASE.publishedAt}`;
}
const releaseDate = document.getElementById("release-date");
if (releaseDate) {
  releaseDate.textContent = `Released ${RELEASE.publishedAt}`;
}

const tbody = document.getElementById("checksum-rows");
if (tbody) {
  tbody.replaceChildren(
    ...RELEASE.assets.map((asset) => {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      name.className = "file-name";
      name.textContent = asset.fileName;
      const size = document.createElement("td");
      size.className = "mono";
      size.textContent = formatSize(asset.sizeBytes);
      const sha = document.createElement("td");
      sha.className = "mono";
      sha.title = asset.sha256;
      sha.textContent = asset.sha256;
      row.append(name, size, sha);
      return row;
    }),
  );
}

const downloadBtn = document.getElementById("download-btn");
const downloadLabel = document.getElementById("download-btn-label");
const downloadMeta = document.getElementById("download-meta");
const heroDownload = document.getElementById("hero-download");
const archButtons = [...document.querySelectorAll(".arch-btn")];

function selectAsset(abi, userChosen = false) {
  const asset = RELEASE.assets.find((a) => a.abi === abi) ?? RELEASE.assets[0];
  archButtons.forEach((btn) => {
    const active = btn.dataset.abi === asset.abi;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  const url = assetUrl(asset);
  if (downloadBtn) downloadBtn.href = url;
  if (heroDownload) heroDownload.href = url;
  if (downloadLabel) downloadLabel.textContent = `Download ${asset.label} APK`;
  if (downloadMeta) {
    downloadMeta.textContent = `${asset.note} · ${formatSize(asset.sizeBytes)} · SHA-256 ${asset.sha256.slice(0, 12)}…`;
  }
  if (userChosen) root.dataset.arch = asset.abi;
}
archButtons.forEach((btn) =>
  btn.addEventListener("click", () => selectAsset(btn.dataset.abi, true)),
);

// Preselect from the device architecture when the browser reports it.
async function preselectFromDevice() {
  try {
    const uaData = navigator.userAgentData;
    if (!uaData?.getHighEntropyValues) return;
    const hints = await uaData.getHighEntropyValues(["architecture", "bitness"]);
    const arch = (hints.architecture || "").toLowerCase();
    if (arch.includes("arm")) selectAsset("arm64-v8a");
    else if (arch.includes("x86")) selectAsset("x86_64");
  } catch {
    // Keep the ARM64 default.
  }
}
selectAsset("arm64-v8a");
preselectFromDevice();
