import { RELEASE, assetUrl, formatSize } from "./release-data.js";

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
function closeMenu(returnFocus = false) {
  menu.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
  if (returnFocus) toggle.focus();
}
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) closeMenu(true);
});
document.addEventListener("click", (event) => {
  if (menu.classList.contains("open") && !event.target.closest(".nav")) closeMenu();
});

// Reveal on scroll. The head inline script arms this only when IO exists and
// motion is allowed, so content is visible by default (no-JS, reduced motion,
// and fast anchor jumps all land on visible content).
if (document.documentElement.classList.contains("reveal-armed")) {
  const revealTargets = document.querySelectorAll(
    ".section-title, .section-lead, .tour, .styles-lineup, .glass-stage, .glass-copy, .story-copy, .story-shots figure, .privacy-cols article, .privacy-foot, .row-item, .updates-copy, .updates-shot, .platform, .download-panel, .repo-card, .attribution",
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0, rootMargin: "120px 0px 120px 0px" },
  );
  revealTargets.forEach((el) => observer.observe(el));
}

// Tour tabs
const tabs = [...document.querySelectorAll(".tour-tab")];
const panels = [...document.querySelectorAll(".tour-panel")];
function selectTab(tab, focus = false) {
  document.querySelector(".tour-tabs")?.classList.add("scrolled-once");
  tabs.forEach((t) => {
    const active = t === tab;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });
  panels.forEach((p) => {
    const active = p.dataset.panel === tab.dataset.tab;
    p.classList.toggle("is-active", active);
    p.hidden = !active;
  });
  if (window.matchMedia("(max-width: 1024px)").matches) {
    tab.scrollIntoView({ inline: "center", block: "nearest" });
  }
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    let next = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === "Home") next = tabs[0];
    if (event.key === "End") next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      selectTab(next, true);
    }
  });
});

// Pre-decode tour images so the first tab switch never flashes an empty frame.
document.querySelectorAll(".tour-panel img").forEach((img) => {
  img.decode?.().catch(() => {});
});

// Release data: version chips and the checksum table.
const chips = document.getElementById("version-chips");
if (chips) {
  const date = RELEASE.publishedAt.replaceAll("-", "‑");
  chips.textContent = `v${RELEASE.versionName} · build ${RELEASE.versionCode} · Full · ${date}`;
}
const tbody = document.getElementById("checksum-rows");
if (tbody) {
  // The disclosure covers only the builds not offered as primary buttons above.
  const others = RELEASE.assets.filter((a) => a.abi === "armeabi-v7a" || a.abi === "x86_64");
  tbody.replaceChildren(
    ...others.map((asset) => {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      const link = document.createElement("a");
      link.className = "file-name";
      link.href = assetUrl(asset);
      link.textContent = asset.fileName;
      name.append(link);
      const size = document.createElement("td");
      size.className = "mono size";
      size.textContent = formatSize(asset.sizeBytes);
      const sha = document.createElement("td");
      sha.className = "mono";
      sha.title = asset.sha256;
      // One clean break halfway instead of a ragged mid-hash wrap.
      sha.append(asset.sha256.slice(0, 32));
      const br = document.createElement("wbr");
      sha.append(br, asset.sha256.slice(32));
      row.append(name, size, sha);
      return row;
    }),
  );
}

const downloadMeta = document.getElementById("download-meta");
if (downloadMeta) {
  const arm64 = RELEASE.assets.find((a) => a.abi === "arm64-v8a") ?? RELEASE.assets[0];
  downloadMeta.textContent = `ARM64 · ${formatSize(arm64.sizeBytes)} · recommended for most phones`;
}
