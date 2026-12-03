import { ICONS, assembleContactChannels, bindCopyEmailButtons, esc, fetchJson, initMotion, mountChrome, renderContactRows } from "./components.js";
import { fetchGitHubProjectData } from "./github.js";

const CARD_ICONS = {
  spark: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  nodes: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="6" cy="12" r="2.5" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="7" r="2.5" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="17" r="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8.3 11L15.7 8M8.3 13L15.7 16" stroke="currentColor" stroke-width="1.6"/></svg>`,
  chip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  cube: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 4l7 4v8l-7 4-7-4V8l7-4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 12l7-4M12 12v8M12 12L5 8" stroke="currentColor" stroke-width="1.6"/></svg>`,
};
const CAP_VIS = {
  wave: `<svg viewBox="0 0 220 110" fill="none"><path d="M-10 92C45 30 120 115 230 32v88H-10Z" fill="#1b1b1b"/><path d="M-10 92C45 30 120 115 230 32" stroke="#ff5a1f" stroke-width="2.5"/></svg>`,
  orb: `<svg viewBox="0 0 220 110" fill="none"><circle cx="122" cy="78" r="56" fill="#1b1b1b"/><circle cx="106" cy="58" r="20" fill="#ff5a1f"/></svg>`,
  blocks: `<svg viewBox="0 0 220 110" fill="none"><rect x="28" y="34" width="66" height="66" rx="18" fill="#181818" transform="rotate(-12 61 67)"/><rect x="106" y="24" width="76" height="76" rx="22" fill="#3a3733" transform="rotate(9 144 62)"/><circle cx="102" cy="54" r="10" fill="#ff5a1f"/></svg>`,
  bolt: `<svg viewBox="0 0 220 110" fill="none"><path d="M18 88L88 26l54 48 62-54" stroke="#181818" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 88L88 26l54 48 62-54" stroke="#ff5a1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
const STAR = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/></svg>`;
const MOS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (ym) => (!ym || ym.toLowerCase() === "present" ? "Present" : `${MOS[(Number(ym.split("-")[1]) || 1) - 1]} ${ym.split("-")[0]}`);
const durText = (s, e) => {
  const [sy, sm] = s.split("-").map(Number), now = new Date(), cur = !e || e.toLowerCase() === "present";
  const t = Math.max(1, ((cur ? now.getFullYear() : Number(e.split("-")[0])) - sy) * 12 + ((cur ? now.getMonth() + 1 : Number(e.split("-")[1])) - sm) + 1);
  const y = Math.floor(t / 12), m = t % 12;
  return [y ? `${y} ${y === 1 ? "yr" : "yrs"}` : "", m ? `${m} ${m === 1 ? "mo" : "mos"}` : ""].filter(Boolean).join(" ");
};

function renderProjects(items, user) {
  return items.map((it, i) => {
    const thumb = it.image || `https://opengraph.githubassets.com/1/${encodeURIComponent(user)}/${encodeURIComponent(it.repoName)}`;
    const meta = [it.tech, it.stars > 0 ? `${it.stars} stars` : "", it.pushedAt ? `Updated ${it.pushedAt}` : ""].filter(Boolean).join(" · ");
    return `<article class="proj-editorial-row${i % 2 ? " proj-editorial-row--reverse" : ""}"><div class="proj-editorial-copy"><span class="proj-editorial-num mono-label">${String(i + 1).padStart(2, "0")}</span><h3 class="proj-editorial-title">${esc(it.title)}</h3><p class="proj-editorial-desc">${esc(it.description)}</p><div class="proj-tags">${(it.tags || []).map((t) => `<span class="proj-tag mono-label">${esc(t)}</span>`).join("")}</div><p class="proj-tech mono-label">${esc(meta)}</p><div class="proj-actions"><a class="pill-btn pill-btn-dark" href="${esc(it.repoUrl)}" target="_blank" rel="noopener noreferrer"><span>View repo</span>${ICONS.arrowUpRight}</a>${it.demoUrl ? `<a class="pill-btn pill-btn-outline" href="${esc(it.demoUrl)}" target="_blank" rel="noopener noreferrer"><span>Live demo</span>${ICONS.arrowUpRight}</a>` : ""}</div></div><a class="proj-editorial-visual" href="${esc(it.repoUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(it.title)} repository"><img src="${esc(thumb)}" alt="${esc(it.title)} preview" width="1280" height="640" loading="lazy" decoding="async" class="proj-thumb"><span class="proj-duotone" aria-hidden="true"></span></a></article>`;
  }).join("");
}

function renderExperience(exp, linkedinUrl) {
  const sorted = [...(exp || [])].map((e) => ({ ...e, roles: [...(e.roles || [])].sort((a, b) => String(b.start).localeCompare(String(a.start))) })).sort((a, b) => String(b.roles[0]?.start || "").localeCompare(String(a.roles[0]?.start || "")));
  const orgs = sorted.map((e) => {
    const curOrg = e.roles.some((r) => String(r.end || "").toLowerCase() === "present");
    const roles = e.roles.map((r) => {
      const cur = String(r.end || "").toLowerCase() === "present";
      const km = [r.type, r.mode].filter(Boolean).map((v) => v.toUpperCase()).join(" · ");
      const sk = r.skills?.length ? `<ul class="exp-skills">${r.skills.map((s) => `<li class="exp-skill-pill">${esc(s)}</li>`).join("")}</ul>` : "";
      const pr = r.proof?.url ? `<div class="exp-proof"><a class="exp-proof-link mono-label" href="${esc(r.proof.url)}" target="_blank" rel="noopener noreferrer">${esc(r.proof.label || "View proof")} ${ICONS.arrowUpRight}</a></div>` : "";
      return `<div class="exp-role"><div class="exp-role-head"><h4 class="exp-role-title">${esc(r.title)}</h4>${cur ? `<span class="exp-present-pill mono-label">Present</span>` : ""}</div>${km ? `<p class="exp-role-meta mono-label">${esc(km)}</p>` : ""}<p class="exp-role-dates mono-label">${esc(fmtDate(r.start))} to ${esc(fmtDate(r.end))} &middot; ${esc(durText(r.start, r.end))}</p>${sk}${pr}</div>`;
    }).join("");
    return `<li class="exp-org-item"><span class="exp-node ${curOrg ? "exp-node--current" : "exp-node--past"}" aria-hidden="true"></span><div class="exp-org-card"><h3 class="exp-org-name">${esc(e.org)}</h3><div class="exp-roles">${roles}</div></div></li>`;
  }).join("");
  return `<section id="experience" class="section experience reveal"><div class="container"><div class="section-head"><div><p class="eyebrow">EXPERIENCE</p><h2 class="section-heading">Roles &amp; <span class="accent-word">leadership.</span></h2></div></div><ol class="exp-timeline">${orgs}</ol>${linkedinUrl ? `<div class="exp-footer"><a class="pill-btn pill-btn-outline" href="${esc(linkedinUrl)}" target="_blank" rel="noopener noreferrer"><span>View full profile on LinkedIn</span>${ICONS.arrowUpRight}</a></div>` : ""}</div></section>`;
}

async function boot() {
  const { profile } = await mountChrome();
  const main = document.getElementById("main-content");
  const [home, projData, expData, stackData] = await Promise.all([fetchJson("/data/home.json"), fetchJson("/data/projects.json"), fetchJson("/data/experience.json"), fetchJson("/data/stack.json")]);
  const h = home.hero, cap = home.capabilities, proc = home.process, t = stackData.teaser, cta = home.ctaBar;

  main.innerHTML = `
    <section id="top" class="hero">
      <div class="container hero-top"><p class="eyebrow">${esc(h.eyebrow)}</p><div class="rot-badge" aria-hidden="true"><svg viewBox="0 0 120 120" width="96" height="96" class="rot-badge-svg"><defs><path id="badge-circle" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"/></defs><text class="rot-badge-text"><textPath href="#badge-circle" startOffset="0%" textLength="254">${esc(h.badgeText)}</textPath></text></svg><svg class="rot-badge-star" viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z" fill="currentColor"/></svg></div></div>
      <div class="container hero-stage">
        <svg class="hero-streak" viewBox="0 0 1200 540" fill="none" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="120" y1="420" x2="1080" y2="120" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ff5a1f" stop-opacity="0"/><stop offset="50%" stop-color="#ff5a1f" stop-opacity="0.65"/><stop offset="100%" stop-color="#ff5a1f" stop-opacity="0"/></linearGradient><filter id="sb" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="14"/></filter></defs><path d="M80 410C310 390 410 190 620 240c190 45 300-110 510-100" stroke="url(#sg)" stroke-width="26" stroke-linecap="round" filter="url(#sb)"/></svg>
        <svg class="hero-connectors" viewBox="0 0 1200 560" fill="none" aria-hidden="true"><path d="M225 145C310 215 395 255 495 275M240 405C345 385 420 355 495 330M975 135C885 205 800 245 705 270M960 400C860 385 780 355 705 330" stroke="currentColor" stroke-width="1"/></svg>
        <p class="hero-wordmark" aria-hidden="true">${esc(h.wordmark)}</p>
        <div class="hero-portrait-wrap"><img src="${esc(h.portrait.src)}" alt="${esc(h.portrait.alt)}" width="${h.portrait.width}" height="${h.portrait.height}" class="hero-portrait" fetchpriority="high" decoding="sync"></div>
        <div class="hero-cards">${(h.floatingCards || []).map((c) => `<div class="glass-card glass-card--${esc(c.position)}"><span class="glass-icon" aria-hidden="true">${CARD_ICONS[c.icon] || ""}</span><p class="glass-title">${esc(c.title)}</p><p class="glass-sub">${esc(c.subtitle)}</p></div>`).join("")}</div>
      </div>
      <div class="container hero-statement"><h1 class="hero-serif">${esc(h.headlineBefore)}<em>${esc(h.headlineItalic)}</em></h1><p class="hero-lead">${esc(h.lead)}</p><div class="hero-cta"><a class="pill-btn pill-btn-dark" href="${esc(h.primaryCta.href)}">${esc(h.primaryCta.label)}</a><a class="pill-btn pill-btn-outline" href="${esc(h.secondaryCta.href)}"><span>${esc(h.secondaryCta.label)}</span>${ICONS.arrowUpRight}</a></div></div>
      <div class="container hero-corners mono-label">${(h.corners || []).map((c) => `<span class="corner-item">${STAR}${esc(c)}</span>`).join("")}</div>
    </section>
    <section id="capabilities" class="section capabilities reveal"><div class="container"><div class="section-head"><div><p class="eyebrow">${esc(cap.eyebrow)}</p><h2 class="section-heading">${esc(cap.headingBefore)}<span class="accent-word">${esc(cap.headingAccent)}</span></h2></div><a class="pill-btn pill-btn-outline" href="${esc(cap.ctaHref)}"><span>${esc(cap.ctaLabel)}</span>${ICONS.arrowRight}</a></div><div class="cap-grid">${(cap.items || []).map((it, i) => `<article class="cap-card cap-card--${i + 1}"><div class="cap-body"><h3>${esc(it.title)}</h3><p>${esc(it.description)}</p></div><div class="cap-visual" aria-hidden="true">${CAP_VIS[it.variant] || ""}</div><a class="circle-btn circle-btn-solid cap-arrow" href="${esc(it.href)}" aria-label="Explore ${esc(it.title)}">${ICONS.chevRight}</a></article>`).join("")}</div></div></section>
    <section id="projects" class="section projects reveal"><div class="container"><div class="section-head"><div><p class="eyebrow">${esc(projData.eyebrow)}</p><h2 class="section-heading">${esc(projData.headingBefore)}<span class="accent-word">${esc(projData.headingAccent)}</span></h2></div><a class="pill-btn pill-btn-outline" href="/projects"><span>View all projects</span>${ICONS.arrowRight}</a></div><div class="proj-editorial-list" id="home-projects-list">${renderProjects((projData.projects || []).slice(0, 4), projData.githubUser)}</div></div></section>
    ${renderExperience(expData, profile?.linkedin?.url)}
    <section id="stack" class="section stack-teaser reveal"><div class="container"><div class="stack-teaser-card"><div class="stack-teaser-copy"><p class="eyebrow eyebrow-light">${esc(t.eyebrow)}</p><h2 class="section-heading heading-light">${esc(t.headingBefore)}<span class="accent-word">${esc(t.headingAccent)}</span></h2><p class="stack-note">${esc(t.description)}</p><a class="pill-btn pill-btn-orange" href="${esc(t.ctaHref)}"><span>${esc(t.ctaLabel)}</span>${ICONS.arrowRight}</a></div><div class="stack-teaser-layers" aria-label="Five AI system layers">${(t.layersPreview || []).map((n, i) => `<div class="teaser-layer-pill"><span class="teaser-node" aria-hidden="true"></span><span class="mono-label">${String(i + 1).padStart(2, "0")}</span><span>${esc(n)}</span></div>`).join("")}</div></div></div></section>
    <section id="process" class="section process reveal"><div class="container process-grid"><div class="process-visual"><img src="${esc(proc.image.src)}" alt="${esc(proc.image.alt)}" width="${proc.image.width}" height="${proc.image.height}" loading="lazy" class="process-ring-img"></div><div class="process-content"><p class="eyebrow">${esc(proc.eyebrow)}</p><h2 class="section-heading">${esc(proc.headingLine1)}<br>${esc(proc.headingLine2Before)}<span class="accent-word">${esc(proc.headingLine2Accent)}</span></h2><ol class="process-steps">${(proc.steps || []).map((s) => `<li class="process-step"><span class="step-num mono-label">${esc(s.number)}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></div></li>`).join("")}</ol></div></div></section>
    <section id="proof" class="section proof-contact reveal"><div class="container"><div class="stats-row" aria-label="Highlights">${(home.stats || []).map((s) => `<div class="stat-cell"><strong class="stat-val"${s.id ? ` id="${esc(s.id)}"` : ""}>${esc(s.value)}${s.accent ? `<span class="accent-word">${esc(s.accent)}</span>` : ""}</strong><span class="mono-label stat-key">${esc(s.label)}</span></div>`).join("")}</div><div class="cta-bar"><div class="cta-bar-text"><h2 class="cta-bar-title">${esc(cta.headingBefore)}<span class="accent-word">${esc(cta.headingAccent)}</span></h2><p class="cta-bar-sub">${esc(cta.subtitle)}</p></div><a class="pill-btn pill-btn-orange cta-bar-btn" href="${esc(cta.buttonHref)}"><span>${esc(cta.buttonLabel)}</span>${ICONS.arrowRight}</a></div></div></section>
    <section id="contact" class="section contact-section reveal"><div class="container"><div class="section-head"><div><p class="eyebrow">${esc(profile.eyebrow)}</p><h2 class="section-heading">${esc(profile.headingBefore)}<span class="accent-word">${esc(profile.headingAccent)}</span></h2></div><p class="contact-lead">${esc(profile.lead)}</p></div>${renderContactRows(profile, "section")}</div></section>
  `;

  bindCopyEmailButtons(document.getElementById("contact"), assembleContactChannels(profile).emailAddr);
  initMotion();
  if (location.hash === "#contact") document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  const hydrated = await fetchGitHubProjectData(projData);
  const hl = document.getElementById("home-projects-list");
  if (hl && hydrated.synced) hl.innerHTML = renderProjects(hydrated.projects.slice(0, 4), projData.githubUser);
}

document.addEventListener("DOMContentLoaded", boot);
