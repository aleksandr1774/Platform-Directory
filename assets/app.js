const grid = document.getElementById("grid");
const meta = document.getElementById("meta");

const searchInput = document.getElementById("searchInput");
const countryFilter = document.getElementById("countryFilter");
const categoryFilter = document.getElementById("categoryFilter");
const tierFilter = document.getElementById("tierFilter");
const scoreFilter = document.getElementById("scoreFilter");

let platforms = [];

fetch("data/platforms.json")
  .then(r => r.json())
  .then(d => {
    platforms = d;
    fillSelect(countryFilter, uniqueSorted(platforms.map(p => p.country)));
    fillSelect(categoryFilter, uniqueSorted(platforms.map(p => p.category)));
    render();
  });

function uniqueSorted(arr){
  return [...new Set(arr)].filter(Boolean).sort((a,b)=>a.localeCompare(b));
}

function fillSelect(select, items){
  items.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  });
}

function fmtNum(n){
  if (!Number.isFinite(n)) return "-";
  if (n >= 1_000_000_000) return (n/1_000_000_000).toFixed(1) + "B";
  if (n >= 1_000_000) return (n/1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n/1_000).toFixed(1) + "K";
  return String(n);
}

function logoUrl(url){
  try{
    const domain = new URL(url).hostname;
    return "https://www.google.com/s2/favicons?sz=64&domain=" + domain;
  }catch(e){
    return "https://www.google.com/s2/favicons?sz=64&domain=example.com";
  }
}

function passScore(p){
  const min = scoreFilter.value === "all" ? null : parseInt(scoreFilter.value,10);
  if (min === null) return true;
  return (p.popularity?.score ?? 0) >= min;
}

function render(){
  grid.innerHTML = "";

  const q = (searchInput.value || "").toLowerCase().trim();
  const ctry = countryFilter.value;
  const cat = categoryFilter.value;
  const tier = tierFilter.value;

  const filtered = platforms
    .filter(p => {
      if (!q) return true;
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.type || "").toLowerCase().includes(q) ||
        (p.country || "").toLowerCase().includes(q)
      );
    })
    .filter(p => ctry === "all" || p.country === ctry)
    .filter(p => cat === "all" || p.category === cat)
    .filter(p => tier === "all" || (p.popularity?.tier === tier))
    .filter(passScore);

  meta.textContent = `Showing ${filtered.length} of ${platforms.length} platforms • Popularity: estimates (API-ready fields included)`;

  filtered.forEach(p => {
    const pop = p.popularity || {};
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="headerRow">
        <img class="logo" src="${logoUrl(p.url)}" alt="logo">
        <div>
          <div class="name">${p.name}</div>
          <div class="small">${p.category} • ${p.type}</div>
        </div>
      </div>

      <div class="tags">
        <div class="badge">🌍 ${p.country}</div>
        <div class="badge">🏷️ Tier ${pop.tier ?? "-"}</div>
        <div class="badge">⭐ Score ${pop.score ?? "-"}</div>
      </div>

      <div class="kv"><span>Estimated monthly visits</span><strong>${fmtNum(pop.monthly_visits_est)}</strong></div>
      <div class="kv"><span>Estimated global rank</span><strong>${pop.global_rank_est ? "#" + pop.global_rank_est : "-"}</strong></div>

      <a class="link" href="${p.url}" target="_blank" rel="noopener">Visit Website</a>
      <div class="muted">As of: ${pop.as_of ?? "-"} • Method: ${pop.method ?? "-"}</div>
    `;

    grid.appendChild(card);
  });
}

searchInput.addEventListener("input", render);
countryFilter.addEventListener("change", render);
categoryFilter.addEventListener("change", render);
tierFilter.addEventListener("change", render);
scoreFilter.addEventListener("change", render);
