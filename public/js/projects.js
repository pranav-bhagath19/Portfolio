import { esc, fetchJson, initMotion, mountChrome } from "./components.js";
import { fetchGitHubProjectData, renderNotchedCard } from "./github.js";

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
        <div class="notched-grid" id="proj-card-grid"></div>
        <details class="other-builds" id="other-builds">
          <summary class="other-builds-summary"><span class="mono-label">OTHER BUILDS</span><span class="other-builds-count mono-label" id="other-builds-count"></span></summary>
          <div class="notched-grid other-builds-grid" id="other-builds-grid"></div>
        </details>
      </div>
    </section>
  `;

  const searchInput = document.getElementById("proj-search");
  const tagFilters = document.getElementById("proj-tag-filters");
  const cardGrid = document.getElementById("proj-card-grid");
  const otherGrid = document.getElementById("other-builds-grid");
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
    cardGrid.innerHTML = list.length
      ? list.map((p, i) => renderNotchedCard(p, i)).join("")
      : `<p class="mono-label projects-empty">No projects match the current filter.</p>`;

    if (otherGrid && otherCount) {
      otherCount.textContent = `${otherBuilds.length} repositories`;
      otherGrid.innerHTML = otherBuilds.map((p, i) => renderNotchedCard(p, i + allProjects.length)).join("");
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
