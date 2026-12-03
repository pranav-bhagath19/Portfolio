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
