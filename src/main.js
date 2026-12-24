import { RELEASE, assetUrl, formatSize } from "./release-data.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

// ---------- Release data (single source: src/release-data.js) ----------
const universal = RELEASE.assets.find((a) => a.abi === "universal") ?? RELEASE.assets[0];
for (const id of ["hero-download", "download-btn"]) {
  const btn = document.getElementById(id);
  if (btn) btn.href = assetUrl(universal);
}
const universalSha = document.getElementById("universal-sha");
if (universalSha) universalSha.textContent = `SHA-256 ${universal.sha256}`;

const chips = document.getElementById("version-chips");
if (chips) {
  const date = RELEASE.publishedAt.replaceAll("-", "‑");
  chips.textContent = `v${RELEASE.versionName}, build ${RELEASE.versionCode}, Full, ${date}`;
}

const downloadMeta = document.getElementById("download-meta");
if (downloadMeta) {
  downloadMeta.textContent =
    `Universal · ${formatSize(universal.sizeBytes)} · one download for all supported Android architectures`;
}

const tbody = document.getElementById("checksum-rows");
if (tbody) {
  const others = RELEASE.assets.filter((a) => a.abi !== "universal");
  tbody.replaceChildren(
    ...others.map((asset) => {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      const link = document.createElement("a");
      link.className = "file-name";
      link.href = assetUrl(asset);
      link.textContent = asset.fileName;
      const note = document.createElement("span");
      note.className = "file-note";
      note.textContent = asset.note;
      name.append(link, note);

      const size = document.createElement("td");
      size.textContent = formatSize(asset.sizeBytes);

      const sha = document.createElement("td");
      sha.className = "mono";
      sha.textContent = asset.sha256;

      row.append(name, size, sha);
      return row;
    }),
  );
}

// ---------- Mobile menu ----------
const toggle = document.getElementById("nav-toggle");
const menu = document.getElementById("nav-menu");
if (toggle && menu) {
  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !e.target.closest(".nav")) setOpen(false);
  });
}

// ---------- Tour tabs ----------
const tabs = [...document.querySelectorAll(".tour-tab")];
const panels = [...document.querySelectorAll(".tour-panel")];
document.querySelectorAll(".tour-panel img").forEach((img) => {
  img.decode?.().catch(() => {});
});

function activateTab(tab, focus = false) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });
  panels.forEach((p) => {
    const active = p.dataset.panel === tab.dataset.tab;
    p.hidden = !active;
    p.classList.toggle("is-active", active);
    if (active && !reducedMotion && window.gsap) {
      gsap.fromTo(p, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "transform" });
    }
  });
  if (focus) tab.focus();
  tab.scrollIntoView?.({ block: "nearest", inline: "center", behavior: reducedMotion ? "auto" : "smooth" });
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (e) => {
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === "Home") next = tabs[0];
    if (e.key === "End") next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      activateTab(next, true);
    }
  });
});

// ---------- Smooth scroll (Lenis) + GSAP ----------
let lenis = null;
if (!reducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  // Lenis smoothing is desktop fine-pointer only; touch keeps native scrolling.
  if (finePointer) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Anchor links: account for the fixed header (Lenis on desktop, native elsewhere).
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -92, duration: 1.2 });
      } else {
        const y = target.getBoundingClientRect().top + window.scrollY - 92;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
      history.pushState(null, "", id);
    });
  });

  // Hero entrance.
  gsap.fromTo(
    "[data-hero]",
    { opacity: 0, y: 34 },
    { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.1, clearProps: "transform" },
  );
  gsap.fromTo(
    ".hero-backdrop img",
    { scale: 1.14 },
    { scale: 1.06, duration: 2.4, ease: "power2.out" },
  );

  // Section reveals.
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      },
    );
  });

}

// ---------- Footer year ----------
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
