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

export function renderNotchedCard(item, idx) {
  const variant = idx % 6;
  const mainTech = String(item.tech || item.language || "AI").split("·")[0].trim();
  const coverMedia = item.image
    ? `<img src="${esc(item.image)}" alt="${esc(item.title)} cover" width="800" height="600" loading="lazy" decoding="async" class="notched-cover-img">`
    : `<div class="notched-gen notched-gen--${variant}" aria-hidden="true">
        <span class="notched-gen-word">${esc(item.title)}</span>
        <span class="notched-gen-line"></span>
        <span class="notched-gen-tech mono-label">${esc(mainTech)}</span>
      </div>`;

  const screenLayer = item.screen
    ? `<span class="notched-wash" aria-hidden="true"></span><img src="${esc(item.screen)}" alt="" width="656" height="492" loading="lazy" decoding="async" class="notched-screen-img">`
    : "";

  const tagsHtml = (item.tags || [])
    .map((t) => `<span class="notched-tag mono-label">${esc(t)}</span>`)
    .join("");

  return `
    <a class="notched-card" href="${esc(item.repoUrl)}" target="_blank" rel="noopener noreferrer">
      <div class="notched-cover">
        ${coverMedia}
        ${screenLayer}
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
