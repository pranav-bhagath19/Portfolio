export const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

const icon = (w, vb, body, fill = 0) =>
  `<svg width="${w}" height="${w}" viewBox="${vb}" fill="${fill ? "currentColor" : "none"}" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  arrowUpRight: icon(15, "0 0 16 16", `<path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  arrowRight: icon(14, "0 0 16 16", `<path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  chevRight: icon(15, "0 0 16 16", `<path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  chevLeft: icon(15, "0 0 16 16", `<path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  menu: icon(18, "0 0 24 24", `<path d="M4 8H20M4 16H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`),
  email: icon(18, "0 0 24 24", `<rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M4 7L12 13L20 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`),
  whatsapp: icon(18, "0 0 24 24", `<path d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.64-1.18A9 9 0 1 0 12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 8.8c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .5.4.7 1 1.4 1.8 1.9.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.5c0 .4-.3.8-.7 1-.6.3-1.4.4-2.4.1-1.6-.5-3.2-1.8-4.2-3.4-.6-1-.8-2-.5-2.8Z" fill="currentColor"/>`),
  phone: icon(18, "0 0 24 24", `<path d="M5.5 4h3.2c.4 0 .8.3.9.7l.9 3.1c.1.4 0 .8-.3 1.1l-1.5 1.3a12.5 12.5 0 0 0 5.1 5.1l1.3-1.5c.3-.3.7-.4 1.1-.3l3.1.9c.4.1.7.5.7.9v3.2c0 .6-.5 1.1-1.1 1.1C10.9 19.6 4.4 13.1 4.4 5.1 4.4 4.5 4.9 4 5.5 4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`),
  linkedin: icon(18, "0 0 24 24", `<path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.44 13.02c0-3.14-1.68-4.8-4.28-4.8-1.79 0-2.68.99-3.14 1.71V8.5H9.65v11h3.37v-6.14c0-.34.03-.67.13-.91.27-.67.88-1.36 1.92-1.36 1.34 0 1.99 1.02 1.99 2.51v5.9h3.38v-6.48Z"/>`, 1),
  github: icon(18, "0 0 24 24", `<path d="M12 2C6.48 2 2 6.48 2 12.02c0 4.42 2.87 8.18 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10.02 10.02 0 0 0 22 12.02C22 6.48 17.52 2 12 2Z"/>`, 1),
  instagram: icon(18, "0 0 24 24", `<rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/>`),
  copy: icon(14, "0 0 24 24", `<rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="1.7"/>`),
};

const norm = (p) => {
  const c = p.replace(/\.html$/, "").replace(/\/+$/, "");
  return c === "" || c === "/index" ? "/" : c;
};

export function assembleContactChannels(p) {
  const emailAddr = `${p.email.user}@${p.email.domain}`;
  const wa = `${p.whatsapp.countryCode}${p.whatsapp.part1}${p.whatsapp.part2}`;
  const tel = `${p.phone.countryPrefix} ${p.phone.part1} ${p.phone.part2}`;
  return {
    emailAddr,
    channels: [
      { key: "email", label: p.email.label, value: emailAddr, href: `mailto:${emailAddr}`, copy: 1 },
      { key: "whatsapp", label: p.whatsapp.label, value: `+${p.whatsapp.countryCode} ${p.whatsapp.part1} ${p.whatsapp.part2}`, href: `${p.whatsapp.baseUrl}${wa}`, ext: 1 },
      { key: "phone", label: p.phone.label, value: tel, href: `tel:${p.phone.countryPrefix}${p.phone.part1}${p.phone.part2}` },
      { key: "linkedin", label: p.linkedin.label, value: p.linkedin.display, href: p.linkedin.url, ext: 1 },
      { key: "github", label: p.github.label, value: p.github.display, href: p.github.url, ext: 1 },
      ...(p.instagram ? [{ key: "instagram", label: p.instagram.label, value: p.instagram.display, href: p.instagram.url, ext: 1 }] : []),
    ],
  };
}

export function renderContactRows(profile) {
  const { channels } = assembleContactChannels(profile);
  return `<div class="contact-list">${channels
    .map((ch) => {
      const ext = ch.ext ? 'target="_blank" rel="noopener noreferrer"' : "";
      const copy = ch.copy
        ? `<button type="button" class="copy-email-btn" data-copy-email aria-label="Copy email address">${ICONS.copy}<span>Copy email</span></button>`
        : "";
      return `<div class="contact-row-wrap"><a class="contact-row" href="${esc(ch.href)}" ${ext}><span class="contact-row-icon" aria-hidden="true">${ICONS[ch.key] || ""}</span><span class="contact-row-label mono-label">${esc(ch.label)}</span><span class="contact-row-value">${esc(ch.value)}</span><span class="contact-row-arrow circle-btn" aria-hidden="true">${ICONS.arrowUpRight}</span></a>${copy}</div>`;
    })
    .join("")}</div>`;
}

export function bindCopyEmailButtons(root, emailAddr) {
  root?.querySelectorAll("[data-copy-email]").forEach((btn) => {
    let timer = null;
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const span = btn.querySelector("span");
      try {
        await navigator.clipboard.writeText(emailAddr);
        if (span) span.textContent = "Copied";
        btn.classList.add("is-copied");
        clearTimeout(timer);
        timer = setTimeout(() => { if (span) span.textContent = "Copy email"; btn.classList.remove("is-copied"); }, 2400);
      } catch {
        if (span) span.textContent = emailAddr;
      }
    });
  });
}

const linkAttrs = (i) => `href="${esc(i.url || i.href)}"${i.external ? ' target="_blank" rel="noopener noreferrer"' : ""}`;

export async function mountChrome() {
  const hm = document.getElementById("site-header");
  const fm = document.getElementById("site-footer");
  const [site, profile] = await Promise.all([fetchJson("/data/site.json"), fetchJson("/data/profile.json")]);
  const cur = norm(location.pathname);

  if (hm) {
    const ann = (site.announcement?.links || []).map((l) => `<a ${linkAttrs(l)}>${esc(l.label)}</a>`).join('<span class="announce-sep" aria-hidden="true">/</span>');
    const nav = (site.nav || []).map((i) => `<a href="${esc(i.href)}"${norm(i.href) === cur ? ' aria-current="page"' : ""}>${esc(i.label)}</a>`).join("");
    const cta = site.navCta;
    hm.innerHTML = `<div class="announce-bar" role="region" aria-label="Availability and profile links"><div class="container announce-inner"><p class="mono-label">${esc(site.announcement?.text)}</p><div class="announce-links mono-label">${ann}</div></div></div><header class="site-nav"><div class="container nav-shell"><a class="brand" href="/" aria-label="${esc(site.brand?.fullName)} home"><span class="brand-mark" aria-hidden="true"></span><span>${esc(site.brand?.name)}<span class="accent-word">.</span></span></a><nav class="nav-pill" aria-label="Primary">${nav}</nav><div class="nav-actions">${cta ? `<a class="pill-btn pill-btn-dark nav-cta" ${linkAttrs(cta)}><span>${esc(cta.label)}</span>${ICONS.arrowUpRight}</a>` : ""}<button type="button" class="nav-toggle circle-btn" id="nav-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Toggle navigation menu">${ICONS.menu}</button></div></div><div class="container"><nav class="mobile-menu" id="mobile-menu" aria-label="Mobile" hidden>${nav}${cta ? `<a class="pill-btn pill-btn-dark" ${linkAttrs(cta)}>${esc(cta.label)}</a>` : ""}</nav></div></header>`;
  }

  if (fm) {
    const { channels } = assembleContactChannels(profile);
    const fnav = (site.nav || []).map((i) => `<a href="${esc(i.href)}">${esc(i.label)}</a>`).join("");
    const iconLinks = channels
      .filter((c) => c.key !== "phone")
      .map((c) => `<a class="circle-btn" href="${esc(c.href)}" ${c.ext ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${esc(c.label)}">${ICONS[c.key] || ""}</a>`)
      .join("");
    fm.innerHTML = `<footer class="site-footer"><div class="container footer-row-main"><a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span><span>${esc(site.brand?.name)}<span class="accent-word">.</span></span></a><nav class="footer-nav" aria-label="Footer">${fnav}</nav><p class="mono-label footer-copy">&copy; ${new Date().getFullYear()} ${esc(site.footer?.copyrightName)} &middot; ${esc(site.footer?.location)}</p></div><div class="container footer-row-icons">${iconLinks}</div></footer>`;
  }

  const nav = document.querySelector(".site-nav");
  const tog = document.getElementById("nav-toggle");
  const menu = document.getElementById("mobile-menu");
  const onScroll = () => nav?.classList.toggle("is-scrolled", scrollY > 24);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  if (tog && menu) {
    const close = () => { tog.setAttribute("aria-expanded", "false"); menu.hidden = true; };
    tog.addEventListener("click", () => { const exp = tog.getAttribute("aria-expanded") === "true"; tog.setAttribute("aria-expanded", String(!exp)); menu.hidden = exp; });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { close(); tog.focus(); } });
  }
  return { site, profile };
}

export function initMotion() {
  const red = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const els = document.querySelectorAll(".reveal");
  if (red || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-visible")); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });
  els.forEach((e) => io.observe(e));
  const hero = document.querySelector(".hero-stage");
  const port = document.querySelector(".hero-portrait-wrap");
  if (hero && port && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); port.style.setProperty("--px", `${(((e.clientX - r.left) / r.width - 0.5) * 18).toFixed(2)}px`); port.style.setProperty("--py", `${(((e.clientY - r.top) / r.height - 0.5) * 10).toFixed(2)}px`); });
    hero.addEventListener("pointerleave", () => { port.style.setProperty("--px", "0px"); port.style.setProperty("--py", "0px"); });
  }
}
