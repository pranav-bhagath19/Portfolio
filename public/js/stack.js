import { ICONS, esc, fetchJson, initMotion, mountChrome } from "./components.js";

async function boot() {
  await mountChrome();
  const main = document.getElementById("main-content");
  const stackData = await fetchJson("/data/stack.json");
  const filters = stackData.filters || ["All", "LLMs", "Agents", "CV", "ML"];
  let activeCat = "All";

  main.innerHTML = `
    <div class="stack-map-page">
      <section class="page-hero stack-map-hero">
        <div class="container">
          <p class="eyebrow eyebrow-light">${esc(stackData.eyebrow)}</p>
          <h1 class="page-title heading-light">${esc(stackData.headingBefore)}<span class="accent-word">${esc(stackData.headingAccent)}</span></h1>
          <p class="page-lead stack-map-lead">${esc(stackData.lead)}</p>
          <div class="stack-filter-bar">
            <span class="mono-label stack-filter-label">Show tools used in:</span>
            <div class="project-filters" id="stack-cat-filters" role="group" aria-label="Filter tools by AI category">
              ${filters.map((c) => `<button type="button" class="filter-chip filter-chip--dark" aria-pressed="${c === "All"}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
            </div>
          </div>
        </div>
      </section>
      <section class="stack-map-section">
        <div class="container stack-map-layout">
          <aside class="stack-mini-nav" aria-label="System layers">
            <p class="mono-label stack-mini-title">LAYERS</p>
            <ol class="stack-mini-list">${(stackData.layers || []).map((l, i) => `<li><a href="#layer-${esc(l.id)}" class="stack-mini-link${i === 0 ? " is-active" : ""}" data-layer-link="${esc(l.id)}"><span class="mono-label">${esc(l.number)}</span><span>${esc(l.title)}</span></a></li>`).join("")}</ol>
          </aside>
          <div class="stack-layers" id="stack-layers"></div>
        </div>
      </section>
    </div>
  `;

  const layersEl = document.getElementById("stack-layers");
  const filterGroup = document.getElementById("stack-cat-filters");
  let observer = null;

  const spy = () => {
    observer?.disconnect();
    const secs = layersEl.querySelectorAll(".stack-layer[data-layer-id]");
    if (!secs.length || !("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.dataset.layerId;
        document.querySelectorAll("[data-layer-link]").forEach((l) => l.classList.toggle("is-active", l.dataset.layerLink === id));
      });
    }, { rootMargin: "-25% 0px -55% 0px", threshold: 0.01 });
    secs.forEach((s) => observer.observe(s));
  };

  const render = () => {
    layersEl.innerHTML = (stackData.layers || [])
      .map((layer) => {
        const tools = (layer.tools || []).filter((t) => activeCat === "All" || (t.categories || []).includes(activeCat));
        const body = tools.length
          ? tools.map((t) => `<div class="stack-tool-row"><div class="stack-tool-main"><h3 class="stack-tool-name">${esc(t.name)}</h3><p class="stack-tool-use">${esc(t.use)}</p></div>${t.repos?.length ? `<div class="stack-tool-repos">${t.repos.map((r) => `<a class="stack-repo-link mono-label" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ${ICONS.arrowUpRight}</a>`).join("")}</div>` : ""}</div>`).join("")
          : `<p class="stack-layer-empty mono-label">No tools in this layer match "${esc(activeCat)}".</p>`;
        return `<section class="stack-layer" id="layer-${esc(layer.id)}" data-layer-id="${esc(layer.id)}"><span class="stack-layer-node" aria-hidden="true"></span><div class="stack-layer-head"><span class="mono-label stack-layer-num">${esc(layer.number)}</span><h2 class="stack-layer-title">${esc(layer.title)}</h2></div><div class="stack-tool-list">${body}</div></section>`;
      })
      .join("");
    spy();
  };

  filterGroup?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    filterGroup.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
  });

  render();
  initMotion();
}

document.addEventListener("DOMContentLoaded", boot);
