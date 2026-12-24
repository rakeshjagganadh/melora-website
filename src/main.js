import { RELEASE, assetUrl, formatSize } from "./release-data.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const smallScreen = window.matchMedia("(max-width: 760px)").matches;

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
    toggle.querySelector(".toggle-label").textContent = open ? "Close" : "Menu";
  };
  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setOpen(false); toggle.focus(); }
  });
}

// ---------- Player switcher ----------
const styleBtns = [...document.querySelectorAll(".style-btn")];
const stagePanels = [...document.querySelectorAll(".stage-panel")];
function activateStyle(btn, focus = false) {
  styleBtns.forEach((b) => {
    const active = b === btn;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
    b.tabIndex = active ? 0 : -1;
  });
  if (focus) btn.focus();
}
styleBtns.forEach((btn, i) => {
  btn.tabIndex = btn.classList.contains("is-active") ? 0 : -1;
  btn.addEventListener("click", () => {
    activateStyle(btn);
    stagePanels.forEach((p) => {
      const active = p.dataset.panel === btn.dataset.style;
      p.hidden = !active;
      if (active && !reducedMotion) {
        gsap.fromTo(p, { opacity: 0, y: 22, rotate: 1.5 }, { opacity: 1, y: 0, rotate: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" });
      }
    });
  });
  btn.addEventListener("keydown", (e) => {
    let next = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = styleBtns[(i + 1) % styleBtns.length];
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = styleBtns[(i - 1 + styleBtns.length) % styleBtns.length];
    if (e.key === "Home") next = styleBtns[0];
    if (e.key === "End") next = styleBtns[styleBtns.length - 1];
    if (next) {
      e.preventDefault();
      activateStyle(next, true);
      next.click();
    }
  });
});

// ---------- Draggable glass panel (pointer + keyboard) ----------
const stage = document.getElementById("glass-stage");
const glassPanel = document.getElementById("glass-panel");
if (stage && glassPanel) {
  let dragging = false;
  const clampPos = () => {
    const s = stage.getBoundingClientRect();
    const p = glassPanel.getBoundingClientRect();
    let x = glassPanel.offsetLeft + p.width / 2;
    let y = glassPanel.offsetTop + p.height / 2;
    x = Math.min(Math.max(x, p.width / 2 + 8), s.width - p.width / 2 - 8);
    y = Math.min(Math.max(y, p.height / 2 + 8), s.height - p.height / 2 - 8);
    glassPanel.style.left = `${x}px`;
    glassPanel.style.top = `${y}px`;
    glassPanel.style.transform = "translate(-50%, -50%)";
    glassPanel.setAttribute("aria-valuenow", String(Math.round((x / s.width) * 100)));
  };
  let grabDX = 0, grabDY = 0;
  const moveTo = (clientX, clientY) => {
    const s = stage.getBoundingClientRect();
    const p = glassPanel.getBoundingClientRect();
    let x = clientX - s.left - grabDX;
    let y = clientY - s.top - grabDY;
    x = Math.min(Math.max(x, p.width / 2 + 8), s.width - p.width / 2 - 8);
    y = Math.min(Math.max(y, p.height / 2 + 8), s.height - p.height / 2 - 8);
    glassPanel.style.left = `${x}px`;
    glassPanel.style.top = `${y}px`;
    glassPanel.style.transform = "translate(-50%, -50%)";
    glassPanel.setAttribute("aria-valuenow", String(Math.round((x / s.width) * 100)));
  };
  glassPanel.addEventListener("pointerdown", (e) => {
    dragging = true;
    glassPanel.setPointerCapture(e.pointerId);
    const s = stage.getBoundingClientRect();
    const p = glassPanel.getBoundingClientRect();
    grabDX = e.clientX - s.left - (p.left - s.left + p.width / 2);
    grabDY = e.clientY - s.top - (p.top - s.top + p.height / 2);
    moveTo(e.clientX, e.clientY);
  });
  glassPanel.addEventListener("pointermove", (e) => { if (dragging) moveTo(e.clientX, e.clientY); });
  const endDrag = () => { dragging = false; };
  glassPanel.addEventListener("pointerup", endDrag);
  glassPanel.addEventListener("pointercancel", endDrag);
  glassPanel.addEventListener("keydown", (e) => {
    grabDX = 0; grabDY = 0;
    const step = 26;
    const rect = glassPanel.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (e.key === "ArrowLeft") { moveTo(cx - step, cy); e.preventDefault(); }
    if (e.key === "ArrowRight") { moveTo(cx + step, cy); e.preventDefault(); }
    if (e.key === "ArrowUp") { moveTo(cx, cy - step); e.preventDefault(); }
    if (e.key === "ArrowDown") { moveTo(cx, cy + step); e.preventDefault(); }
  });
  window.addEventListener("resize", clampPos);
  requestAnimationFrame(clampPos);
}

// ---------- Waveform canvas (honest scrub visualisation, no fake audio claim) ----------
const wave = document.getElementById("wave");
if (wave) {
  const ctx = wave.getContext("2d");
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, raf = null, visible = false, pointerX = 0.5, lastScrollY = window.scrollY, velocity = 0;
  const bars = 72;
  function resize() {
    const r = wave.getBoundingClientRect();
    w = r.width; h = r.height;
    wave.width = Math.round(w * DPR); wave.height = Math.round(h * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (reducedMotion) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const bw = w / bars;
    for (let i = 0; i < bars; i++) {
      const n = i / bars;
      const wave1 = Math.sin(n * 9 + t * 0.0016) * 0.5 + 0.5;
      const wave2 = Math.sin(n * 23 - t * 0.0026) * 0.5 + 0.5;
      const boost = 1 + velocity * 2.2 + Math.exp(-Math.pow((n - pointerX) * 6, 2)) * 0.7;
      const amp = Math.min(0.96, (0.18 + wave1 * 0.45 + wave2 * 0.3) * boost);
      const bh = Math.max(3, amp * h);
      ctx.fillStyle = i % 9 === 0 ? "#c8f31d" : "rgba(240,238,230,0.75)";
      const x = i * bw + bw * 0.22;
      const y = (h - bh) / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, bw * 0.56, bh, bw * 0.28);
      ctx.fill();
    }
  }
  const scrubInput = document.getElementById("wave-scrub");
  let scrubOffset = 0;
  if (scrubInput) {
    scrubInput.addEventListener("input", () => { scrubOffset = Number(scrubInput.value) * 12; draw(performance.now() + scrubOffset); });
  }
  function loop(t) {
    velocity *= 0.92;
    draw(t + scrubOffset);
    if (visible && !reducedMotion && !document.hidden) raf = requestAnimationFrame(loop);
    else raf = null;
  }
  new ResizeObserver(resize).observe(wave);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !reducedMotion && !raf) raf = requestAnimationFrame(loop);
  }, { threshold: 0.15 }).observe(wave);
  wave.parentElement.addEventListener("pointermove", (e) => {
    const r = wave.getBoundingClientRect();
    pointerX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  });
  window.addEventListener("scroll", () => {
    velocity = Math.min(1, Math.abs(window.scrollY - lastScrollY) / 60);
    lastScrollY = window.scrollY;
  }, { passive: true });
  resize();
}

// ---------- GSAP + Lenis motion ----------
let lenis = null;
const camProxy = { p: 0 }; // scroll progress 0..1, read by the Three.js loop each frame
if (!reducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  if (finePointer) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const pinTop = document.querySelector(".pin-spacer");
      const pinTopY = pinTop ? pinTop.getBoundingClientRect().top + window.scrollY : null;
      const y = target.getBoundingClientRect().top + window.scrollY - 80;
      // Anchor inside the pinned chapters section: land at the pin start, not mid-pin.
      const inPin = pinTop && target.closest("#chapters") && y > pinTopY;
      const destY = inPin ? pinTopY : y;
      if (lenis) lenis.scrollTo(destY, { duration: 1.2 });
      else window.scrollTo({ top: destY, behavior: "smooth" });
      history.pushState(null, "", id);
    });
  });

  gsap.fromTo("[data-hero]",
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.15, clearProps: "transform" });

  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 36 }, {
      opacity: 1, y: 0, duration: 0.85, ease: "power3.out", clearProps: "transform",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  // Camera dolly as the hero scrolls away (single scrubbed hero move).
  gsap.to(camProxy, {
    p: 1, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
  });

  // Chapters: pin ONLY the 100svh stage (progress + dots sit above the pin and
  // still take space). Vertical scroll drives a hold + crossfade timeline
  // between absolutely-positioned panels. No horizontal track, no 100vw.
  const progressBar = document.getElementById("chapter-progress-bar");
  const chapterPanels = [...document.querySelectorAll("[data-chapter-panel]")];
  const chapterTriggers = [];
  if (chapterPanels.length) {
    chapterPanels[0].classList.add("is-active");
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      // No-overlap sequencing: each panel fully fades out before the next fades
      // in, then holds. Settled states are therefore always a single panel.
      const HOLD = 1.4, OUT = 0.35, IN = 0.35;
      const SEG = HOLD + OUT + IN;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#chapter-stage", start: "top top",
          end: () => `+=${(chapterPanels.length - 1) * SEG * 100}%`,
          scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const settled = Math.round(p * (chapterPanels.length - 1));
            if (progressBar) progressBar.style.transform = `scaleX(${p})`;
            chapterPanels.forEach((panel, i) => panel.classList.toggle("is-active", i === settled));
          },
        },
      });
      chapterPanels.forEach((panel, i) => {
        const segStart = i * SEG;
        if (i === chapterPanels.length - 1) {
          tl.to({}, { duration: HOLD }, segStart + IN); // tail dwell so the last chapter settles
        }
        if (i === 0) {
          tl.set(panel, { autoAlpha: 1, y: 0 }, 0);
        } else {
          tl.fromTo(panel, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: IN, ease: "power2.out" }, segStart - IN);
          chapterTriggers[i] = () => tl.scrollTrigger.start + ((segStart + IN / 2 + (i === chapterPanels.length - 1 ? HOLD * 0.7 : HOLD * 0.5)) / tl.duration()) * (tl.scrollTrigger.end - tl.scrollTrigger.start);
        }
        if (i < chapterPanels.length - 1) {
          tl.to(panel, { autoAlpha: 0, y: -24, duration: OUT, ease: "power2.in" }, segStart + HOLD);
        }
      });
      const refreshAll = () => ScrollTrigger.refresh();
      window.addEventListener("resize", refreshAll);
      if (document.fonts?.ready) document.fonts.ready.then(refreshAll);
      return () => {
        window.removeEventListener("resize", refreshAll);
        tl.scrollTrigger?.kill();
        tl.kill();
        chapterPanels.forEach((panel, i) => {
          gsap.set(panel, { clearProps: "opacity,visibility,transform" });
          panel.classList.toggle("is-active", i === 0);
        });
        if (progressBar) progressBar.style.transform = "scaleX(0)";
      };
    });
    document.querySelectorAll("[data-chapter]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.dataset.chapter);
        const y = chapterTriggers[idx]?.();
        if (y != null && window.innerWidth >= 1024) {
          if (lenis) lenis.scrollTo(y, { duration: 1.1 });
          else window.scrollTo({ top: y, behavior: "smooth" });
        } else if (idx === 0) {
          document.getElementById("chapters")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        } else {
          chapterPanels[idx]?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        }
      });
    });
  }
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

// ---------- Three.js hero (lazy chunk, tiered quality, static fallback) ----------
async function initGL() {
  const wrap = document.querySelector(".gl-wrap");
  const canvas = document.getElementById("gl");
  if (!wrap || !canvas || reducedMotion) return;
  let glOK = false;
  try {
    const test = document.createElement("canvas");
    glOK = !!(window.WebGLRenderingContext && (test.getContext("webgl2") || test.getContext("webgl")));
  } catch { glOK = false; }
  if (!glOK) return;

  const cores = navigator.hardwareConcurrency || 4;
  const weak = smallScreen || cores <= 4;
  const tier = weak ? "B" : "A";
  // Tier C: poster only on very small screens (spec: <640px).
  if (window.innerWidth < 640) return;

  let THREE, RoomEnvironment;
  try {
    THREE = await import("three");
    ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
  } catch { return; }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const ratios = tier === "A" ? [1.75, 1.5, 1.25, 1] : [1.25, 1, 0.85];
  let ratioIdx = 0;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratios[0]));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  if ("environmentIntensity" in scene) scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  let baseZ = 7.2;
  camera.position.set(0, 0, baseZ);

  const group = new THREE.Group();
  group.position.x = smallScreen ? 0 : 1.4;
  scene.add(group);

  // Waveform sculpture: instanced bars whose heights are displaced by layered
  // sines (read from the scroll proxy + time), anchored by floating artwork tiles.
  const BAR_COUNT = tier === "A" ? 56 : 32;
  const barGeo = new THREE.BoxGeometry(0.09, 1, 0.09);
  barGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshStandardMaterial({ color: 0xe8e4d2, roughness: 0.35, metalness: 0.1, emissive: 0x1c2410, emissiveIntensity: 0.6 });
  const bars = new THREE.InstancedMesh(barGeo, barMat, BAR_COUNT);
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const dummy = new THREE.Object3D();
  group.add(bars);

  // Sleeve planes standing in the bar field: authored crops of real artwork.
  function cropTex(url, rx, ry, w, h) {
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(w, h);
    t.offset.set(rx, ry);
    t.anisotropy = 4;
    return t;
  }
  const tileBackMat = new THREE.MeshStandardMaterial({ color: 0x141c12, roughness: 0.6 });
  function makeTile(tex, w, hgt, x, y, z, ry) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    mat.color.setScalar(0.88);
    const geo = new THREE.PlaneGeometry(w, hgt);
    const m = new THREE.Group();
    const front = new THREE.Mesh(geo, mat);
    const back = new THREE.Mesh(geo, tileBackMat);
    back.position.z = -0.02;
    back.rotation.y = Math.PI;
    m.add(back, front);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    return m;
  }
  const tiles = [
    // Classic artwork square (anchor), Apple top band, Home song tiles.
    makeTile(cropTex("/shots2/player-classic.jpg", 0.14, 0.34, 0.72, 0.34), 2.5, 2.5, -0.6, 0.55, -1.1, 0.34),
    makeTile(cropTex("/shots2/player-apple.jpg", 0, 0.62, 1, 0.38), 2.9, 1.5, 2.5, 1.15, -2.3, -0.42),

  ];
  tiles.forEach((t) => group.add(t));

  // Two thin frosted glass slabs peeking behind the sleeves (depth, no transmission pass).
  const slabMat = new THREE.MeshPhongMaterial({ color: 0xdfe8d8, transparent: true, opacity: 0.13, shininess: 140, specular: 0xffffff });
  const slab = new THREE.Group();
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.7, 0.06), slabMat);
  s1.position.set(-0.9, 0.8, -1.7);
  s1.rotation.set(0.1, 0.35, 0.05);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.05, 0.06), slabMat);
  s2.position.set(2.2, -0.2, -1.9);
  s2.rotation.set(-0.08, -0.3, -0.04);
  slab.add(s1, s2);
  group.add(slab);

  const key = new THREE.PointLight(0xffffff, 60, 0, 1.8);
  key.position.set(4, 3, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0x9a9df5, 26, 0, 1.8);
  rim.position.set(-5, -2, 3);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0x404838, 0.7));

  // Particles.
  const pCount = tier === "A" ? 900 : 350;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 4.5 + Math.random() * 5;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.6;
    pos[i * 3 + 2] = r * Math.cos(ph) * 0.5 - 2;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xece7d8, size: 0.045, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(particles);

  wrap.classList.add("has-gl");
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    wrap.classList.remove("has-gl");
    renderer.setAnimationLoop(null);
  });

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseZ = camera.aspect < 0.75 ? 11.4 : camera.aspect < 1.15 ? 9.6 : 8.4;
    group.position.x = camera.aspect < 1.15 ? 0 : 1.4;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap);
  resize();

  let pointerX = 0, pointerY = 0, curP = 0;
  if (finePointer && !reducedMotion) {
    window.addEventListener("pointermove", (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  let inView = true;
  new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { threshold: 0.02 }).observe(wrap);

  let last = performance.now(), slowFrames = 0;
  function tick(now) {
    const dt = now - last; last = now;
    if (dt > 26 && dt < 200) {
      if (++slowFrames > 50 && ratioIdx < ratios.length - 1) {
        ratioIdx++;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratios[ratioIdx]));
        slowFrames = 0;
        resize();
      }
    } else slowFrames = Math.max(0, slowFrames - 1);

    curP += (camProxy.p - curP) * 0.06;
    camera.position.z = baseZ - curP * 1.9;
    camera.position.x = pointerX * 0.35;
    camera.position.y = -pointerY * 0.22;
    camera.lookAt(0, 0, 0);
    group.rotation.y = pointerX * 0.07 + Math.sin(now * 0.00016) * 0.04;
    group.rotation.x = 0.05 + pointerY * 0.03;
    // Waveform displacement: layered sines driven by time + scroll progress.
    const energy = 0.55 + curP * 0.9;
    for (let i = 0; i < BAR_COUNT; i++) {
      const n = i / (BAR_COUNT - 1);
      const x = (n - 0.5) * 7.2;
      const hgt = 0.25
        + Math.abs(Math.sin(n * 9 + now * 0.0011)) * 1.5 * energy
        + Math.abs(Math.sin(n * 23 - now * 0.0019)) * 0.85 * energy;
      dummy.position.set(x, -1.15, -0.4 + Math.sin(n * Math.PI) * 0.7);
      dummy.scale.set(1, Math.min(hgt, 3.1), 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bars.setMatrixAt(i, dummy.matrix);
    }
    bars.instanceMatrix.needsUpdate = true;
    slab.position.y = Math.sin(now * 0.0006) * 0.05;
    tiles.forEach((tile, i) => {
      tile.userData.baseY = tile.userData.baseY ?? tile.position.y;
      tile.position.y = tile.userData.baseY + Math.sin(now * 0.0008 + i * 1.7) * 0.06;
    });
    particles.rotation.y = now * 0.000012;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop((now) => {
    if (!inView || document.hidden) return;
    tick(now);
  });
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).catch(() => {});
}
initGL();

// ---------- Footer year ----------
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
