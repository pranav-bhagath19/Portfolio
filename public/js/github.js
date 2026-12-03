import { esc } from "./components.js";

function hydrateList(items, ghMap) {
  return items.map((item) => {
    const live = ghMap.get(item.repoName);
    const sec = item.secondaryRepoName ? ghMap.get(item.secondaryRepoName) : null;
    const pushedAt = live?.pushed_at || sec?.pushed_at || "";
    return {
      ...item,
      stars: Math.max(live?.stargazers_count || 0, sec?.stargazers_count || 0, item.stars || 0),
      pushedAt: pushedAt ? pushedAt.slice(0, 10) : "",
      year: pushedAt ? pushedAt.slice(0, 4) : item.year || "",
      language: item.language || live?.language || "",
      demoUrl: item.demoUrl || live?.homepage || "",
    };
  });
}

export async function fetchGitHubProjectData(projData) {
  const ghMap = new Map();
  let synced = false;
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(projData.githubUser)}/repos?per_page=100`);
    if (!res.ok) throw new Error("GitHub API error");
    const nonForks = (await res.json()).filter((r) => !r.fork);
    nonForks.forEach((r) => ghMap.set(r.name, r));
    synced = true;
    const statEl = document.getElementById("stat-repos");
    if (statEl) statEl.textContent = String(nonForks.length);
  } catch {
    synced = false;
  }
  return {
    synced,
    projects: hydrateList(projData.projects || [], ghMap),
    otherBuilds: hydrateList(projData.otherBuilds || [], ghMap),
  };
}

const ARROW_20 = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5.5 14.5L14.5 5.5M14.5 5.5H7.5M14.5 5.5V12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FLOW_ARROW = `<svg class="notched-flow-arrow" width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true"><path d="M0 4H14.5M11.5 1L14.8 4L11.5 7" stroke="currentColor" stroke-width="1"/></svg>`;

function renderFallbackCover(item, idx) {
  const gx = (idx * 7) % 24;
  const gy = (idx * 11) % 24;
  const primaryTag = (item.tags && item.tags[0]) || item.language || "AI";
  const parts = String(item.tech || item.language || "Python")
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean);

  const flowHtml = parts
    .map((part, pIdx) => {
      const isLast = pIdx === parts.length - 1;
      const pill = `<span class="notched-flow-pill${isLast ? " notched-flow-pill--last" : ""} mono-label">${isLast ? `<span class="notched-flow-dot" aria-hidden="true"></span>` : ""}${esc(part)}</span>`;
      return isLast ? pill : `${pill}${FLOW_ARROW}`;
    })
    .join("");

  return `
    <div class="notched-dotgrid" style="--gx:${gx}px;--gy:${gy}px" aria-hidden="true">
      <span class="notched-primary-tag mono-label">${esc(primaryTag)}</span>
      <div class="notched-flow">${flowHtml}</div>
    </div>
  `;
}

export function renderNotchedCard(item, idx) {
  const gx = (idx * 7) % 24;
  const gy = (idx * 11) % 24;

  let coverContent = "";
  if (item.image) {
    coverContent = `<img src="${esc(item.image)}" alt="${esc(item.title)} cover" width="800" height="600" loading="lazy" decoding="async" class="notched-cover-img">`;
  } else if (item.screen) {
    coverContent = `
      <div class="notched-dotgrid" style="--gx:${gx}px;--gy:${gy}px" aria-hidden="true"></div>
      <span class="notched-wash" aria-hidden="true"></span>
      <img src="${esc(item.screen)}" alt="${esc(item.title)} interface" width="1280" height="800" loading="lazy" decoding="async" class="notched-screen-img">
    `;
  } else {
    coverContent = renderFallbackCover(item, idx);
  }

  const tagsHtml = (item.tags || [])
    .map((t) => `<span class="notched-tag mono-label">${esc(t)}</span>`)
    .join("");

  return `
    <a class="notched-card" href="${esc(item.repoUrl)}" target="_blank" rel="noopener noreferrer">
      <div class="notched-cover">
        ${coverContent}
        ${item.year ? `<span class="notched-year mono-label">${esc(item.year)}</span>` : ""}
        <div class="notched-cutout" aria-hidden="true"></div>
        <div class="notched-fillet-top" aria-hidden="true"></div>
        <div class="notched-fillet-left" aria-hidden="true"></div>
        <div class="notched-disc" aria-hidden="true">${ARROW_20}</div>
      </div>
      <div class="notched-body">
        <h3 class="notched-title">${esc(item.title)}</h3>
        <p class="notched-desc">${esc(item.description)}</p>
        ${tagsHtml ? `<div class="notched-tags">${tagsHtml}</div>` : ""}
      </div>
    </a>
  `;
}
