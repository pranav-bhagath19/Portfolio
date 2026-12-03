import { ICONS, esc, fetchJson, initMotion, mountChrome } from "./components.js";

function cloudinaryUrl(url, width) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

function openLightbox(photos, startIdx, title, trigger) {
  let idx = startIdx;
  const dialog = document.createElement("div");
  dialog.className = "hack-lightbox";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", `${title || "Hackathon"} photo viewer`);
  dialog.innerHTML = `<div class="hack-lightbox-backdrop" data-lb-close></div><div class="hack-lightbox-panel"><div class="hack-lightbox-top"><span class="mono-label hack-lightbox-counter"></span><button type="button" class="circle-btn hack-lightbox-close" data-lb-close aria-label="Close lightbox">&times;</button></div><div class="hack-lightbox-stage"><img class="hack-lightbox-img" alt=""></div>${photos.length > 1 ? `<div class="hack-lightbox-nav"><button type="button" class="circle-btn" data-lb-prev aria-label="Previous photo">${ICONS.chevLeft}</button><button type="button" class="circle-btn" data-lb-next aria-label="Next photo">${ICONS.chevRight}</button></div>` : ""}</div>`;

  const img = dialog.querySelector(".hack-lightbox-img");
  const counter = dialog.querySelector(".hack-lightbox-counter");
  const update = () => {
    img.src = cloudinaryUrl(photos[idx], 1200);
    img.alt = `${title || "Hackathon"} photo ${idx + 1} of ${photos.length}`;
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

async function boot() {
  await mountChrome();
  const main = document.getElementById("main-content");
  const raw = await fetchJson("/data/hackathons.json");
  const entries = Array.isArray(raw) ? [...raw].sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))) : [];

  const timeline = entries.length
    ? `<section class="section reveal"><div class="container"><ol class="hack-timeline">${entries
        .map((item, idx) => {
          const photos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
          const gallery = photos.length
            ? `<div class="hack-gallery"><button type="button" class="hack-photo-main" data-lb-entry="${idx}" data-lb-idx="0" aria-label="Open ${esc(item.name || "hackathon")} photo 1"><img src="${esc(cloudinaryUrl(photos[0], 1200))}" alt="${esc(item.name || "Hackathon")} photo 1" width="1200" height="800" loading="lazy" decoding="async"></button>${photos.length > 1 ? `<div class="hack-thumbs">${photos.slice(1).map((u, pi) => `<button type="button" class="hack-thumb-btn" data-lb-entry="${idx}" data-lb-idx="${pi + 1}" aria-label="Open ${esc(item.name || "hackathon")} photo ${pi + 2}"><img src="${esc(cloudinaryUrl(u, 400))}" alt="${esc(item.name || "Hackathon")} thumbnail ${pi + 2}" width="400" height="300" loading="lazy" decoding="async"></button>`).join("")}</div>` : ""}</div>`
            : "";
          const meta = [item.date ? `<span class="mono-label hack-date">${esc(item.date)}</span>` : "", item.result ? `<span class="hack-result mono-label">${esc(item.result)}</span>` : ""].filter(Boolean).join("");
          return `<li class="hack-card${photos.length ? "" : " hack-card--no-photo"}">${gallery}<div class="hack-body">${meta ? `<div class="hack-meta">${meta}</div>` : ""}${item.name ? `<h2 class="hack-name">${esc(item.name)}</h2>` : ""}${item.organizer ? `<p class="hack-organizer mono-label">${esc(item.organizer)}</p>` : ""}${item.project ? `<p class="hack-project">Project: <strong>${esc(item.project)}</strong></p>` : ""}${item.description ? `<p class="hack-desc">${esc(item.description)}</p>` : ""}${item.repo ? `<div class="hack-actions"><a class="pill-btn pill-btn-dark" href="${esc(item.repo)}" target="_blank" rel="noopener noreferrer"><span>View repo</span>${ICONS.arrowUpRight}</a></div>` : ""}</div></li>`;
        })
        .join("")}</ol></div></section>`
    : "";

  main.innerHTML = `<section class="page-hero achievements-hero"><div class="container"><p class="eyebrow">ACHIEVEMENTS</p><h1 class="achievements-9x">9<em>x</em></h1><p class="page-lead">Hackathon wins across applied machine learning, generative AI, and agentic systems.</p></div></section>${timeline}`;

  main.querySelectorAll("[data-lb-entry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = entries[Number(btn.dataset.lbEntry)];
      const photos = Array.isArray(entry?.photos) ? entry.photos.filter(Boolean) : [];
      if (photos.length) openLightbox(photos, Number(btn.dataset.lbIdx) || 0, entry.name, btn);
    });
  });
  initMotion();
}

document.addEventListener("DOMContentLoaded", boot);
