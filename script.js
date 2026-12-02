const USER = "pranav-bhagath19";
const SKIP = new Set([USER, USER + ".github.io"]);
const COLORS = {Python:"#3572A5",JavaScript:"#f1e05a",TypeScript:"#3178c6",Dart:"#00B4AB","C#":"#178600",HTML:"#e34c26"};

// Fallback used if the GitHub API is unreachable or rate-limited.
const FALLBACK = [
 ["RAVEN","Python"],["StratOS-AI","Python"],["Satyacheck","Python"],["EDU-VISION-AI",""],
 ["CLIENT-INTELLIGENCE","JavaScript"],["Skill-Growth-Navigator","TypeScript"],["Vibhava-Collections","TypeScript"],
 ["Yatrasuraksha-Backend","JavaScript"],["gdg-rag-chatbot","TypeScript"],["gdg-ragbot","Python"],
 ["attendance-system","Dart"],["Certificate-Automation","Python"],["Edge-ai-p-m","Python"],
 ["paisa-kyun-ruka","JavaScript"],["Bank-Marketing","Python"],["HEART-DISEASE-PREDICTION","Python"],
 ["TITANIC-SURVIVAL","Python"],["Adult-Census-Income",""]
].map(([name,language])=>({name,language,description:"",html_url:`https://github.com/${USER}/${name}`,fork:false,pushed_at:""}));

const grid = document.getElementById("grid"), filters = document.getElementById("filters");
let repos = [], active = "All";

const pretty = n => n.replace(/[-_]+/g," ");
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function render(){
  const list = repos.filter(r => active==="All" || r.language===active);
  grid.innerHTML = list.map(r => `
    <a class="card" href="${r.html_url}" target="_blank" rel="noopener">
      <h3><span>${esc(pretty(r.name))}</span><i>↗</i></h3>
      <p>${esc(r.description || "Source on GitHub.")}</p>
      <div class="meta mono">
        ${r.language ? `<span class="l" style="--c:${COLORS[r.language]||"#888"}">${esc(r.language)}</span>` : ""}
        ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ""}
      </div>
    </a>`).join("");
}

function setup(){
  const langs = [...new Set(repos.map(r=>r.language).filter(Boolean))].sort();
  filters.innerHTML = ["All",...langs].map(l=>`<button class="chip" aria-pressed="${l===active}" data-l="${l}">${l}</button>`).join("");
  document.getElementById("langs").innerHTML = langs.map(l=>`<li>${l}</li>`).join("");
  render();
}
filters.addEventListener("click", e => {
  const b = e.target.closest("button"); if(!b) return;
  active = b.dataset.l;
  filters.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed", x===b));
  render();
});

(async () => {
  document.getElementById("yr").textContent = new Date().getFullYear();
  try{
    const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`);
    if(!res.ok) throw 0;
    const all = await res.json();
    document.getElementById("stat-repos").textContent = all.length;
    repos = all.filter(r => !SKIP.has(r.name))
      .sort((a,b)=> (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at)));
  }catch{
    repos = FALLBACK;
    document.getElementById("sync").textContent = "Cached list";
  }
  setup();
})();
