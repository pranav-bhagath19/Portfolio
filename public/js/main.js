const USER = "pranav-bhagath19";
const SKIP = new Set([USER, `${USER}.github.io`, "Portfolio", "portfolio"]);

const LANG_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Dart: "#00B4AB",
  "C#": "#178600",
  HTML: "#e34c26",
  Jupyter: "#DA5B0B",
};

/* TODO: Add real descriptions on GitHub (or customize here) for repos that currently fall back to "Source on GitHub." */
const FALLBACK_REPOS = [
  ["RAVEN", "Python"],
  ["StratOS-AI", "Python"],
  ["Satyacheck", "Python"],
  ["EDU-VISION-AI", ""],
  ["CLIENT-INTELLIGENCE", "JavaScript"],
  ["Skill-Growth-Navigator", "TypeScript"],
  ["Vibhava-Collections", "TypeScript"],
  ["Yatrasuraksha-Backend", "JavaScript"],
  ["gdg-rag-chatbot", "TypeScript"],
  ["gdg-ragbot", "Python"],
  ["attendance-system", "Dart"],
  ["Certificate-Automation", "Python"],
  ["Edge-ai-p-m", "Python"],
  ["paisa-kyun-ruka", "JavaScript"],
  ["Bank-Marketing", "Python"],
  ["HEART-DISEASE-PREDICTION", "Python"],
  ["TITANIC-SURVIVAL", "Python"],
  ["Adult-Census-Income", ""],
].map(([name, language]) => ({
  name,
  language,
  description: "",
  html_url: `https://github.com/${USER}/${name}`,
  stargazers_count: 0,
  pushed_at: "",
}));

const track = document.getElementById("projects-track");
const filtersEl = document.getElementById("project-filters");
const syncStatus = document.getElementById("sync-status");
const statRepos = document.getElementById("stat-repos");
const prevBtn = document.getElementById("proj-prev");
const nextBtn = document.getElementById("proj-next");

let repos = [];
let activeLang = "All";

const prettyName = (name) => name.replace(/[-_]+/g, " ");
const esc = (str) =>
  String(str).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function renderProjects() {
  if (!track) return;
  const filtered = repos.filter((r) => activeLang === "All" || r.language === activeLang);

  if (!filtered.length) {
    track.innerHTML = `<p class="mono-label projects-empty">No repositories match "${esc(activeLang)}".</p>`;
    updateCarouselButtons();
    return;
  }

  track.innerHTML = filtered
    .map((repo, idx) => {
      const desc = repo.description ? esc(repo.description) : "Source on GitHub.";
      const color = LANG_COLORS[repo.language] || "#8c877f";
      const stars =
        repo.stargazers_count > 0
          ? `<span class="proj-stars" aria-label="${repo.stargazers_count} stars">&#9733; ${repo.stargazers_count}</span>`
          : "";
      const langBadge = repo.language
        ? `<span class="proj-lang"><span class="proj-dot" style="--dot:${color}" aria-hidden="true"></span>${esc(repo.language)}</span>`
        : `<span class="proj-lang"><span class="proj-dot" style="--dot:#8c877f" aria-hidden="true"></span>Repo</span>`;

      return `
        <article class="project-tile" data-index="${idx % 3}">
          <a class="project-link" href="${esc(repo.html_url)}" target="_blank" rel="noopener noreferrer">
            <div class="project-art" aria-hidden="true">
              <span class="project-num mono-label">${String(idx + 1).padStart(2, "0")}</span>
              <span class="project-glow"></span>
            </div>
            <div class="project-body">
              <div class="project-meta mono-label">
                ${langBadge}
                ${stars}
              </div>
              <h3 class="project-title">${esc(prettyName(repo.name))}</h3>
              <p class="project-desc">${desc}</p>
            </div>
            <span class="project-arrow circle-btn" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </a>
        </article>`;
    })
    .join("");

  track.scrollLeft = 0;
  updateCarouselButtons();
}

function setupFilters() {
  if (!filtersEl) return;
  const langs = [...new Set(repos.map((r) => r.language).filter(Boolean))].sort();
  filtersEl.innerHTML = ["All", ...langs]
    .map(
      (lang) =>
        `<button type="button" class="filter-chip" aria-pressed="${lang === activeLang}" data-lang="${esc(lang)}">${esc(lang)}</button>`
    )
    .join("");
  renderProjects();
}

filtersEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-lang]");
  if (!btn) return;
  activeLang = btn.dataset.lang;
  filtersEl.querySelectorAll("button").forEach((el) => {
    el.setAttribute("aria-pressed", String(el === btn));
  });
  renderProjects();
});

function updateCarouselButtons() {
  if (!track || !prevBtn || !nextBtn) return;
  const maxScroll = track.scrollWidth - track.clientWidth;
  prevBtn.disabled = track.scrollLeft <= 4;
  nextBtn.disabled = maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;
}

function scrollProjects(direction) {
  if (!track) return;
  const tile = track.querySelector(".project-tile");
  const step = tile ? tile.getBoundingClientRect().width + 20 : 360;
  track.scrollBy({ left: direction * step, behavior: "smooth" });
}

prevBtn?.addEventListener("click", () => scrollProjects(-1));
nextBtn?.addEventListener("click", () => scrollProjects(1));
track?.addEventListener("scroll", updateCarouselButtons, { passive: true });
window.addEventListener("resize", updateCarouselButtons, { passive: true });

async function loadProjects() {
  try {
    const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`);
    if (!res.ok) throw new Error("GitHub API error");
    const all = await res.json();
    if (statRepos && Array.isArray(all)) {
      statRepos.textContent = String(all.length);
    }
    repos = all
      .filter((r) => !SKIP.has(r.name))
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
    if (syncStatus) syncStatus.textContent = "Live from GitHub";
  } catch {
    repos = FALLBACK_REPOS;
    if (syncStatus) syncStatus.textContent = "Cached list";
  }
  setupFilters();
}

function initNavAndMobileMenu() {
  const nav = document.querySelector(".site-nav");
  const toggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (!toggle || !mobileMenu) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    mobileMenu.hidden = expanded;
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !mobileMenu.hidden) {
      closeMenu();
      toggle.focus();
    }
  });
}

function initMotion() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );

  reveals.forEach((el) => observer.observe(el));

  // Subtle desktop mouse parallax (8-12px) on portrait
  const hero = document.querySelector(".hero-stage");
  const portrait = document.querySelector(".hero-portrait-wrap");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hero && portrait && canHover) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      portrait.style.setProperty("--px", `${(nx * 18).toFixed(2)}px`);
      portrait.style.setProperty("--py", `${(ny * 10).toFixed(2)}px`);
    });

    hero.addEventListener("pointerleave", () => {
      portrait.style.setProperty("--px", "0px");
      portrait.style.setProperty("--py", "0px");
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
  initNavAndMobileMenu();
  initMotion();
  loadProjects();
});
