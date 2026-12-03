import { ICONS, esc, fetchJson, initMotion, mountChrome } from "./components.js";
import { fetchGitHubProjectData } from "./github.js";

function renderRows(items, start = 0) {
  return items
    .map((item, i) => {
      const num = String(start + i + 1).padStart(2, "0");
      const id = `proj-panel-${esc(item.id || i)}`;
      const tags = (item.tags || []).map((t) => `<span class="proj-tag mono-label">${esc(t)}</span>`).join("");
      const meta = [item.tech, item.stars > 0 ? `${item.stars} stars` : "", item.pushedAt ? `Last pushed ${item.pushedAt}` : ""].filter(Boolean).join(" · ");
      return `
        <div class="proj-table-item">
          <button type="button" class="proj-table-trigger" aria-expanded="false" aria-controls="${id}">
            <span class="proj-col-num mono-label">${num}</span>
            <span class="proj-col-name">${esc(item.title)}</span>
            <span class="proj-col-oneliner">${esc(item.description)}</span>
            <span class="proj-col-tags">${tags}</span>
            <span class="proj-col-lang mono-label">${esc(item.language || "—")}</span>
            <span class="proj-col-year mono-label">${esc(item.year || "—")}</span>
            <span class="proj-col-arrow circle-btn" aria-hidden="true">${ICONS.chevDown}</span>
          </button>
          <div class="proj-table-panel" id="${id}" hidden>
            <div class="proj-panel-inner">
              <p class="proj-panel-desc">${esc(item.description)}</p>
              <p class="proj-panel-meta mono-label">${esc(meta)}</p>
              <div class="proj-actions">
                <a class="pill-btn pill-btn-dark" href="${esc(item.repoUrl)}" target="_blank" rel="noopener noreferrer"><span>View repo</span>${ICONS.arrowUpRight}</a>
                ${item.secondaryRepoUrl ? `<a class="pill-btn pill-btn-outline" href="${esc(item.secondaryRepoUrl)}" target="_blank" rel="noopener noreferrer"><span>API repo</span>${ICONS.arrowUpRight}</a>` : ""}
                ${item.demoUrl ? `<a class="pill-btn pill-btn-orange" href="${esc(item.demoUrl)}" target="_blank" rel="noopener noreferrer"><span>Live demo</span>${ICONS.arrowUpRight}</a>` : ""}
              </div>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

function bindRows(root) {
  root.querySelectorAll(".proj-table-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const exp = btn.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!exp));
      if (panel) panel.hidden = exp;
    });
  });
}

async function boot() {
  await mountChrome();
  const main = document.getElementById("main-content");
  const projData = await fetchJson("/data/projects.json");

  main.innerHTML = `
    <section class="page-hero">
      <div class="container">
        <p class="eyebrow">${esc(projData.eyebrow)}</p>
        <h1 class="page-title">${esc(projData.headingBefore)}<span class="accent-word">${esc(projData.headingAccent)}</span></h1>
        <p class="page-lead">${esc(projData.lead)}</p>
      </div>
    </section>
    <section class="section reveal" id="projects-index">
      <div class="container">
        <div class="proj-toolbar">
          <div class="project-filters" id="proj-tag-filters" role="group" aria-label="Filter projects by tag">
            ${(projData.tags || []).map((t) => `<button type="button" class="filter-chip" aria-pressed="${t === "All"}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}
          </div>
          <div class="proj-toolbar-right">
            <label class="proj-search-wrap" for="proj-search"><span class="mono-label">Search</span><input type="search" id="proj-search" class="proj-search-input" aria-label="Search projects by name, tag, or tech" autocomplete="off"></label>
            <span class="mono-label sync-pill" id="proj-sync">Cached order</span>
          </div>
        </div>
        <h2 class="sr-only">AI and engineering repositories</h2>
        <div class="proj-table-head mono-label" aria-hidden="true"><span>No.</span><span>Project</span><span>Summary</span><span>Tags</span><span>Lang</span><span>Year</span><span></span></div>
        <div class="proj-table-body" id="proj-table-body"></div>
        <details class="other-builds" id="other-builds">
          <summary class="other-builds-summary"><span class="mono-label">OTHER BUILDS</span><span class="other-builds-count mono-label" id="other-builds-count"></span></summary>
          <div class="proj-table-body" id="other-builds-body"></div>
        </details>
      </div>
    </section>
  `;

  const searchInput = document.getElementById("proj-search");
  const tagFilters = document.getElementById("proj-tag-filters");
  const tableBody = document.getElementById("proj-table-body");
  const otherBody = document.getElementById("other-builds-body");
  const otherCount = document.getElementById("other-builds-count");
  const syncEl = document.getElementById("proj-sync");

  let activeTag = "All";
  let query = "";
  let allProjects = projData.projects || [];
  let otherBuilds = projData.otherBuilds || [];

  const render = () => {
    const q = query.trim().toLowerCase();
    const list = allProjects.filter((p) => {
      const tm = activeTag === "All" || (p.tags || []).includes(activeTag);
      const qm = !q || [p.title, p.repoName, p.description, p.tech, ...(p.tags || [])].some((v) => String(v).toLowerCase().includes(q));
      return tm && qm;
    });
    tableBody.innerHTML = list.length ? renderRows(list, 0) : `<p class="mono-label projects-empty">No projects match the current filter.</p>`;
    if (list.length) bindRows(tableBody);
    if (otherBody && otherCount) {
      otherCount.textContent = `${otherBuilds.length} repositories`;
      otherBody.innerHTML = renderRows(otherBuilds, allProjects.length);
      bindRows(otherBody);
    }
  };

  tagFilters?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (!btn) return;
    activeTag = btn.dataset.tag;
    tagFilters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
  });
  searchInput?.addEventListener("input", (e) => { query = e.target.value; render(); });

  render();
  initMotion();
  const hydrated = await fetchGitHubProjectData(projData);
  allProjects = hydrated.projects;
  otherBuilds = hydrated.otherBuilds;
  if (syncEl) syncEl.textContent = hydrated.synced ? "Live from GitHub" : "Cached order";
  render();
}

document.addEventListener("DOMContentLoaded", boot);
