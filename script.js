/* =========================================================
   INSTELLINGEN — pas deze aan naar jouw gegevens
   ========================================================= */
const CONFIG = {
  // Optie 1 (aanbevolen): maak gratis een formulier aan op https://formspree.io
  // en plak hier de link, bv. "https://formspree.io/f/abcdwxyz".
  formEndpoint: "",
  // Optie 2: als formEndpoint leeg is, opent het formulier het mailprogramma van de bezoeker.
  email: "info@jouwdomein.nl",
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Intro ---------- */
setTimeout(() => document.body.classList.add("ready"), 100);

$("#year").textContent = new Date().getFullYear();

/* ---------- Navigatie ---------- */
const nav = $("#nav");
const burger = $("#burger");
const navLinks = $("#navLinks");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  navLinks.classList.toggle("open");
});
$$("#navLinks a").forEach((a) =>
  a.addEventListener("click", () => {
    burger.classList.remove("open");
    navLinks.classList.remove("open");
  })
);

const sections = $$("section[id]");
function updateActiveNav() {
  const y = window.scrollY + window.innerHeight * 0.35;
  let current = "";
  sections.forEach((s) => { if (s.offsetTop <= y) current = s.id; });
  $$("#navLinks a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }),
  { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
);
$$(".reveal").forEach((el, i) => {
  // kleine vertraging voor elementen in dezelfde rij
  el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  io.observe(el);
});

/* ---------- Tellers in hero ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    $$("[data-count]", e.target).forEach((el) => {
      const end = +el.dataset.count, suffix = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const p = clamp((t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    countIO.unobserve(e.target);
  });
}, { threshold: 0.5 });
countIO.observe($(".hero-stats"));

/* ---------- Hero drone volgt muis een beetje ---------- */
const heroDrone = $(".hero-drone");
if (heroDrone)
window.addEventListener("mousemove", (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 40;
  const y = (e.clientY / window.innerHeight - 0.5) * 30;
  heroDrone.style.translate = `${x}px ${y}px`;
});

/* ---------- Promotievideo ---------- */
const video = $("#promoVideo");
const frame = $("#videoFrame");
$("#playBtn").addEventListener("click", () => {
  // overlay meteen weg, zodat de bediening van de video altijd klikbaar is
  frame.classList.add("playing");
  video.controls = true;
  video.play().catch(() => {});
});
video.addEventListener("error", () => { frame.classList.remove("playing"); video.controls = false; }, true);
video.addEventListener("pause", () => { if (video.currentTime === 0 || video.ended) frame.classList.remove("playing"); });
video.addEventListener("ended", () => frame.classList.remove("playing"));

/* ---------- YouTube (laadt pas na klik) ---------- */
const yt = $("#ytFrame");
yt.addEventListener("click", () => {
  if (yt.querySelector("iframe")) return;
  const f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${yt.dataset.id}?autoplay=1&rel=0&modestbranding=1`;
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.title = "Omgevingsvideo Asterplas Breda";
  yt.appendChild(f);
});

/* ---------- Gemeente video's: voorproefje bij hover, volledig in lightbox ---------- */
const lb = $("#lightbox"), lbVideo = $("#lbVideo");
const canHover = window.matchMedia("(hover: hover)").matches;
$$(".vcard").forEach((card) => {
  const v = $("video", card);
  if (canHover) {
    card.addEventListener("mouseenter", () => { v.preload = "auto"; v.play().catch(() => {}); });
    card.addEventListener("mouseleave", () => { v.pause(); });
  }
  card.addEventListener("click", () => {
    lb.classList.remove("photo", "multi");
    lbVideo.src = card.dataset.src;
    $("#lbTitle").innerHTML = card.dataset.title;
    lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
    lbVideo.play().catch(() => {});
  });
});
// op telefoons: voorproefje spelen zodra hij in beeld is
if (!canHover) {
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = $("video", e.target);
    if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.6 });
  $$(".vcard").forEach((c) => vio.observe(c));
}
function closeLb() { lb.classList.remove("open", "photo", "multi"); lb.setAttribute("aria-hidden", "true"); lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load(); }
$(".lb-close").addEventListener("click", closeLb);
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

/* ---------- Gemeente filter: soort + plaats ---------- */
let catFilter = "all", placeFilter = null;
const placeOf = (el) => (el.querySelector("figcaption, .vc-info b")?.textContent || "");
function applyFilters() {
  let shown = 0;
  $$("#gemGrid figure").forEach((fig) => {
    const okCat = catFilter === "all" || fig.dataset.cat === catFilter;
    const okPlace = !placeFilter || placeOf(fig).includes(placeFilter);
    const show = okCat && okPlace;
    if (show) shown++;
    fig.classList.toggle("hide", !show);
    fig.classList.remove("pop");
    if (show) { void fig.offsetWidth; fig.classList.add("pop"); }
  });
  let vids = 0;
  $$(".vgrid .vcard").forEach((v) => {
    const show = !placeFilter || placeOf(v).includes(placeFilter);
    if (show) vids++;
    v.classList.toggle("hide", !show);
  });
  const note = $("#placeNote");
  if (placeFilter) {
    note.hidden = false;
    note.innerHTML = shown
      ? `Je ziet nu alles uit <b>${placeFilter}</b>: ${shown} foto${shown === 1 ? "" : "'s"}${vids ? ` en ${vids} video${vids === 1 ? "" : "'s"} (verderop)` : ""}. Klik nog een keer op ${placeFilter} om alles te zien.`
      : `Van <b>${placeFilter}</b> staan hier geen foto's${catFilter !== "all" ? " in deze categorie" : ""}${vids ? `, maar wel ${vids} video${vids === 1 ? "" : "'s"} — scroll naar beneden` : ""}.`;
  } else note.hidden = true;
}
$$("#filters button").forEach((btn) =>
  btn.addEventListener("click", () => {
    $$("#filters button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    catFilter = btn.dataset.filter;
    applyFilters();
  })
);
$$("#villageTags button").forEach((btn) =>
  btn.addEventListener("click", () => {
    const p = btn.dataset.place;
    placeFilter = placeFilter === p ? null : p;
    $$("#villageTags button").forEach((b) => b.classList.toggle("active", b.dataset.place === placeFilter));
    applyFilters();
    $("#filters").scrollIntoView({ behavior: "smooth", block: "start" });
  })
);

/* ---------- Foto's groot bekijken ---------- */
const lbImg = $("#lbImg");
let lbList = [], lbIndex = 0;
const imgOf = (el) => (el.tagName === "IMG" ? el : el.querySelector("img"));
const zoomFigures = () => $$("#gemGrid figure, .agri-row figure, .float-gallery figure, .collage img").filter((f) => imgOf(f));
function showPhoto(i) {
  lbIndex = (i + lbList.length) % lbList.length;
  const el = lbList[lbIndex], img = imgOf(el);
  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.alt;
  const cap = el.tagName === "IMG" ? null : el.querySelector("figcaption");
  $("#lbTitle").textContent = cap ? cap.textContent.replace(/^(Kerk|Dorpskern|Voetbal|Spoor|Landbouw|Polder)/, "$1 · ") : img.alt;
}
function openPhoto(fig) {
  // alleen zichtbare foto's uit dezelfde groep, zodat je kunt doorbladeren
  const group = fig.closest("#gemGrid, .agri-row, .float-gallery, .collage");
  lbList = [...group.querySelectorAll(group.classList.contains("collage") ? "img" : "figure")]
    .filter((f) => imgOf(f) && !f.classList.contains("hide"));
  if (!lbList.includes(fig)) lbList = [fig];
  lbVideo.pause(); lbVideo.removeAttribute("src");
  lb.classList.add("open", "photo");
  lb.classList.toggle("multi", lbList.length > 1);
  lb.setAttribute("aria-hidden", "false");
  showPhoto(lbList.indexOf(fig));
}
zoomFigures().forEach((fig) => {
  fig.classList.add("zoomable");
  fig.setAttribute("tabindex", "0");
  fig.setAttribute("role", "button");
  fig.addEventListener("click", () => openPhoto(fig));
  fig.addEventListener("keydown", (e) => { if (e.key === "Enter") openPhoto(fig); });
});
$(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); showPhoto(lbIndex - 1); });
$(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); showPhoto(lbIndex + 1); });
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("photo") || !lb.classList.contains("open")) return;
  if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
  if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
});
// swipen op telefoon
let tx = null;
lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (tx === null || !lb.classList.contains("photo")) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
  tx = null;
});

/* =========================================================
   LANDSCAN SCÈNE (scroll-gestuurd)
   ========================================================= */
const scanSection = $("#scannen");
const flightPath = $("#flightPath");
const maskPath = $("#scanMaskPath");
const boundary = $("#boundary");
const droneG = $("#scanDrone");
const shotsG = $("#shots");
const alerts = $("#alerts");
const steps = $$("#steps li");
const pctEl = $("#scanPct");
const barEl = $("#scanBar");
const shotCountEl = $("#shotCount");

// Grasmaaierpatroon over het perceel
const X0 = 78, X1 = 722, Y0 = 67, LANE = 64, LANES = 7;
let d = `M ${X0} ${Y0}`;
for (let i = 0; i < LANES; i++) {
  const y = Y0 + i * LANE;
  d += ` H ${i % 2 === 0 ? X1 : X0}`;
  if (i < LANES - 1) d += ` V ${y + LANE}`;
}
flightPath.setAttribute("d", d);
maskPath.setAttribute("d", d);
const L = flightPath.getTotalLength();
maskPath.style.strokeDasharray = `${L} ${L}`;

// Boundary "teken"-effect
const bLen = 2 * (700 + 450);
boundary.style.strokeDasharray = "10 8";

// Foto-markers langs de route
const SHOT_EVERY = 46;
const shots = [];
for (let s = 10; s < L; s += SHOT_EVERY) {
  const p = flightPath.getPointAtLength(s);
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", 2);
  c.setAttribute("class", "shot"); c.style.opacity = 0;
  shotsG.appendChild(c);
  shots.push({ len: s, el: c, on: false });
}

// Fly-by animatie bij binnenkomst van de sectie
const flyby = $(".flyby");
new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      flyby.classList.remove("go"); void flyby.offsetWidth; flyby.classList.add("go");
    }
  });
}, { threshold: 0.02 }).observe(scanSection);

let lastAngle = 0;
function updateScan() {
  const rect = scanSection.getBoundingClientRect();
  const total = scanSection.offsetHeight - window.innerHeight;
  const p = clamp(-rect.top / total);

  // Fases
  const planP = clamp(p / 0.12);                 // 0 – 0.12  vlieggebied tekenen
  const flyP = clamp((p - 0.12) / 0.66);         // 0.12 – 0.78 vliegen + foto's
  const mapP = clamp((p - 0.78) / 0.08);         // 0.78 – 0.86 kaart
  const analyseP = clamp((p - 0.86) / 0.1);      // 0.86 – 0.96 analyse

  // 1. grens + route verschijnen
  boundary.style.opacity = 0.2 + planP * 0.8;
  boundary.style.strokeDashoffset = (1 - planP) * bLen;
  flightPath.style.opacity = planP;

  // 2. drone vliegt
  const len = flyP * L;
  const pt = flightPath.getPointAtLength(len);
  const ahead = flightPath.getPointAtLength(Math.min(L, len + 2));
  let angle = lastAngle;
  if (ahead.x !== pt.x || ahead.y !== pt.y) angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI + 90;
  lastAngle = angle;
  droneG.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${angle})`);
  droneG.style.opacity = analyseP > 0.5 ? 1 - (analyseP - 0.5) * 2 : 1;

  // gescande laag onthullen
  maskPath.style.strokeDashoffset = L - len;
  maskPath.style.opacity = len > 1 ? 1 : 0;
  // bij "kaart"-fase: hele perceel ingevuld
  maskPath.setAttribute("stroke-width", 64 + mapP * 40);

  // 3. foto's
  let count = 0;
  shots.forEach((s) => {
    const on = s.len <= len;
    if (on) count++;
    if (on !== s.on) {
      s.on = on;
      s.el.style.opacity = on ? 1 - mapP * 0.9 : 0;
      if (on) { s.el.classList.remove("flash"); void s.el.getBBox(); s.el.classList.add("flash"); }
    } else if (on) s.el.style.opacity = 1 - mapP * 0.9;
  });
  shotCountEl.textContent = count * 4; // elke marker ≈ 4 foto's
  flightPath.style.opacity = planP * (1 - mapP);

  // 4. probleemzones
  alerts.style.opacity = analyseP;

  // Stappen markeren
  let active = 0;
  if (p >= 0.12) active = 1;
  if (p >= 0.3) active = 2;
  if (p >= 0.78) active = 3;
  if (p >= 0.86) active = 4;
  steps.forEach((li, i) => {
    li.classList.toggle("active", i === active);
    li.classList.toggle("done", i < active);
  });

  const pct = Math.round(clamp((p - 0.12) / 0.74) * 100);
  pctEl.textContent = p >= 0.86 ? "ANALYSE KLAAR" : pct + "%";
  barEl.style.width = p * 100 + "%";
}

/* ---------- Parallax ---------- */
const parallaxEls = $$(".parallax");
function updateParallax() {
  parallaxEls.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const speed = +el.dataset.speed || 0.2;
    el.style.transform = `translate3d(0, ${r.top * -speed}px, 0)`;
  });
}

/* ---------- Voor/na slider ---------- */
const compare = $("#compare");
let dragging = false;
function setCompare(clientX) {
  const r = compare.getBoundingClientRect();
  compare.style.setProperty("--pos", clamp((clientX - r.left) / r.width, 0.02, 0.98) * 100 + "%");
}
compare.addEventListener("pointerdown", (e) => { dragging = true; compare.setPointerCapture(e.pointerId); setCompare(e.clientX); });
compare.addEventListener("pointermove", (e) => { if (dragging || e.pointerType === "mouse") setCompare(e.clientX); });
compare.addEventListener("pointerup", () => (dragging = false));

const floatBtn = $(".float-btn");

/* ---------- Scroll loop ---------- */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    nav.classList.toggle("scrolled", window.scrollY > 40);
    floatBtn.classList.toggle("show", window.scrollY > window.innerHeight * 0.8);
    updateActiveNav();
    updateScan();
    updateParallax();
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

/* =========================================================
   CONTACTFORMULIER
   ========================================================= */
const form = $("#contactForm");
const msg = $("#formMsg");

form.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("error"));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.className = "form-msg"; msg.textContent = "";

  // Validatie
  let ok = true;
  $$("[required]", form).forEach((input) => {
    const bad = !input.value.trim() || (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
    input.closest(".field").classList.toggle("error", bad);
    if (bad) ok = false;
  });
  if (!ok) {
    msg.classList.add("err");
    msg.textContent = "Vul je naam, een geldig e-mailadres en een korte omschrijving in.";
    return;
  }

  const data = new FormData(form);
  const diensten = data.getAll("dienst").join(", ") || "—";
  const btn = $("button[type=submit] span", form);

  if (CONFIG.formEndpoint) {
    btn.textContent = "Bezig met versturen…";
    try {
      const res = await fetch(CONFIG.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      $$(".field", form).forEach((f) => f.classList.remove("error"));
      msg.classList.add("ok");
      msg.textContent = "Bedankt! Je bericht is verzonden — je hoort snel van me.";
    } catch {
      msg.classList.add("err");
      msg.textContent = "Er ging iets mis. Probeer het opnieuw of mail direct naar " + CONFIG.email;
    }
    btn.textContent = "Verstuur bericht";
  } else {
    const body =
      `Naam: ${data.get("naam")}\nBedrijf: ${data.get("bedrijf") || "—"}\nE-mail: ${data.get("email")}\n` +
      `Telefoon: ${data.get("telefoon") || "—"}\nDiensten: ${diensten}\nLocatie: ${data.get("locatie") || "—"}\n` +
      `Datum: ${data.get("datum") || "—"}\n\n${data.get("bericht")}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Bericht via overvlucht.nl — " + data.get("naam"))}&body=${encodeURIComponent(body)}`;
    msg.classList.add("ok");
    msg.textContent = "Je mailprogramma wordt geopend om je bericht te versturen.";
  }
});
