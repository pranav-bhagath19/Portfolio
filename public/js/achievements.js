import { ICONS, esc, fetchJson, initMotion, mountChrome } from "./components.js";

const MOS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const ARROW_20 = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5.5 14.5L14.5 5.5M14.5 5.5H7.5M14.5 5.5V12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TROPHY_56 = `<svg class="hack-trophy" width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" stroke="currentColor" stroke-width="1.3"/><path d="M7 6H4a1 1 0 0 0-1 1v1a3 3 0 0 0 3 3h1M17 6h3a1 1 0 0 1 1 1v1a3 3 0 0 1-3 3h-1M12 14v4M8 20h8M9.5 18h5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function cloudinaryUrl(url, width) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

function formatDate(ym) {
  const clean = String(ym || "").trim();
  if (!clean) return "";
  const [y, m] = clean.split("-");
  const mo = MOS[Number(m) - 1];
  return mo && y ? `${mo} ${y}` : clean;
}

function sortEntries(raw) {
  return (Array.isArray(raw) ? raw : [])
    .map((item, idx) => ({ ...item, _idx: idx }))
    .sort((a, b) => {
      const da = String(a.date || "").trim();
      const db = String(b.date || "").trim();
      if (da && db) return db.localeCompare(da);
      if (da && !db) return -1;
      if (!da && db) return 1;
      return a._idx - b._idx;
    });
}

function openLightbox(entry, startIdx, trigger) {
  const photos = (entry.photos || []).filter(Boolean);
  if (!photos.length) return;
  let idx = startIdx;

  const dialog = document.createElement("div");
  dialog.className = "hack-lightbox";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", `${entry.name || "Hackathon"} photo viewer`);

  const capParts = [
    entry.name ? `<strong class="hack-lb-title">${esc(entry.name)}</strong>` : "",
    entry.position ? `<span class="hack-lb-pos mono-label">${esc(entry.position)}</span>` : "",
    entry.description ? `<p class="hack-lb-desc">${esc(entry.description)}</p>` : "",
  ].filter(Boolean).join("");

  dialog.innerHTML = `
    <div class="hack-lightbox-backdrop" data-lb-close></div>
    <div class="hack-lightbox-panel">
      <div class="hack-lightbox-top">
        <span class="mono-label hack-lightbox-counter"></span>
        <button type="button" class="circle-btn hack-lightbox-close" data-lb-close aria-label="Close lightbox">&times;</button>
      </div>
      <div class="hack-lightbox-stage"><img class="hack-lightbox-img" alt=""></div>
      ${capParts ? `<div class="hack-lb-caption">${capParts}</div>` : ""}
      ${photos.length > 1 ? `<div class="hack-lightbox-nav"><button type="button" class="circle-btn" data-lb-prev aria-label="Previous photo">${ICONS.chevLeft}</button><button type="button" class="circle-btn" data-lb-next aria-label="Next photo">${ICONS.chevRight}</button></div>` : ""}
    </div>`;

  const img = dialog.querySelector(".hack-lightbox-img");
  const counter = dialog.querySelector(".hack-lightbox-counter");
  const update = () => {
    img.src = cloudinaryUrl(photos[idx], 1600);
    img.alt = `${entry.name || "Hackathon"} photo ${idx + 1} of ${photos.length}`;
    if (counter) counter.textContent = `${idx + 1} / ${photos.length}`;
  };
  const close = () => {
    document.removeEventListener("keydown", onKey);
    dialog.remove();
    trigger?.focus();
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft" && photos.length > 1) { idx = (idx - 1 + photos.length) % photos.length; update(); }
    else if (e.key === "ArrowRight" && photos.length > 1) { idx = (idx + 1) % photos.length; update(); }
  };

  dialog.querySelectorAll("[data-lb-close]").forEach((el) => el.addEventListener("click", close));
  dialog.querySelector("[data-lb-prev]")?.addEventListener("click", () => { idx = (idx - 1 + photos.length) % photos.length; update(); });
  dialog.querySelector("[data-lb-next]")?.addEventListener("click", () => { idx = (idx + 1) % photos.length; update(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(dialog);
  update();
  dialog.querySelector(".hack-lightbox-close")?.focus();
}

function renderCard(item, idx, total) {
  const winNum = String(total - idx).padStart(2, "0");
  const photos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
  const hasPhotos = photos.length > 0;
  const repo = String(item.repo || "").trim();
  const hasRepo = repo.length > 0;
  const isInteractive = hasPhotos || hasRepo;

  const name = String(item.name || "").trim();
  const pos = String(item.position || "").trim();
  const ach = String(item.achievement || "").trim();
  const dateText = formatDate(item.date);

  const displayName = name || `Hackathon win ${winNum}`;
  const isFirst = /^(1st|first|winner)\b/i.test(pos);
  const posClass = !pos ? "hack-pos--muted" : isFirst ? "hack-pos--gold" : "hack-pos--outline";
  const posText = pos || "Position to be added";

  const coverMedia = hasPhotos
    ? `<img src="${esc(cloudinaryUrl(photos[0], 900))}" alt="${esc(displayName)}" width="900" height="675" loading="lazy" decoding="async" class="notched-cover-img">`
    : `<div class="notched-dotgrid hack-placeholder-cover" aria-hidden="true">${TROPHY_56}<span class="hack-bg-num">${winNum}</span></div>`;

  const coverInner = `
    ${coverMedia}
    <span class="hack-pos ${posClass} mono-label">${esc(posText)}</span>
    <span class="hack-win-num mono-label">${winNum}</span>
    ${photos.length > 1 ? `<span class="hack-photo-count mono-label">+${photos.length - 1}</span>` : ""}
    <div class="notched-cutout" aria-hidden="true"></div>
    <div class="notched-fillet-top" aria-hidden="true"></div>
    <div class="notched-fillet-left" aria-hidden="true"></div>
    <div class="notched-disc${isInteractive ? "" : " notched-disc--muted"}" aria-hidden="true">${ARROW_20}</div>
  `;

  let coverEl = `<div class="notched-cover">${coverInner}</div>`;
  if (hasPhotos) {
    coverEl = `<button type="button" class="notched-cover hack-cover-trigger" data-lb-entry="${idx}" aria-label="Open ${esc(displayName)} photos">${coverInner}</button>`;
  } else if (hasRepo) {
    coverEl = `<a class="notched-cover hack-cover-trigger" href="${esc(repo)}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(displayName)} repository">${coverInner}</a>`;
  }

  const slotAttrs = isInteractive
    ? `class="hack-slot"`
    : `class="hack-slot hack-slot--empty" aria-label="Hackathon win ${winNum}, details coming soon"`;

  return `
    <article ${slotAttrs}>
      ${coverEl}
      <div class="notched-body">
        <h2 class="notched-title">${esc(displayName)}</h2>
        <p class="hack-achievement${ach ? "" : " hack-achievement--muted"}">${esc(ach || "Details coming soon.")}</p>
        ${(dateText || hasRepo) ? `<div class="hack-meta-foot">${dateText ? `<span class="hack-date mono-label">${esc(dateText)}</span>` : ""}${hasRepo ? `<a class="hack-repo-link mono-label" href="${esc(repo)}" target="_blank" rel="noopener noreferrer">View project</a>` : ""}</div>` : ""}
      </div>
    </article>
  `;
}

async function boot() {
  const { profile } = await mountChrome();
  const main = document.getElementById("main-content");
  const raw = await fetchJson("/data/hackathons.json");
  const entries = sortEntries(raw);
  const wins = Number(profile?.wins) || 9;

  main.innerHTML = `
    <section class="page-hero achievements-hero">
      <div class="container">
        <p class="eyebrow">ACHIEVEMENTS</p>
        <h1 class="achievements-9x">${wins}<em>x</em></h1>
        <p class="page-lead">Hackathon wins across applied machine learning, generative AI, and agentic systems.</p>
      </div>
    </section>
    <section class="section reveal">
      <div class="container">
        <div class="hack-grid">${entries.map((item, idx) => renderCard(item, idx, entries.length)).join("")}</div>
      </div>
    </section>
  `;

  main.querySelectorAll("[data-lb-entry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = entries[Number(btn.dataset.lbEntry)];
      if (entry) openLightbox(entry, 0, btn);
    });
  });
  initMotion();
}

document.addEventListener("DOMContentLoaded", boot);
