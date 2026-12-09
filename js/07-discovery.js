function initFilterDropdowns() {
  const ySel = $("year-filter");
  for (let y = new Date().getFullYear() + 1; y >= 1980; y--) {
    ySel.add(new Option(String(y), String(y)));
  }
  buildGenrePills();
}

function buildGenrePills() {
  const d = $("genre-pill-drawer");
  if (!d) return;
  d.innerHTML = "";
  const base = CATALOG.baseGenres || DEFAULT_CATALOG.baseGenres;
  const genres = maturityMode === "SFW" ? base : [...base, "Ecchi"];
  if (maturityMode === "SFW") selectedGenres.delete("Ecchi");
  genres.forEach((g) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "genre-pill" + (selectedGenres.has(g) ? " active" : "");
    b.textContent = g;
    b.onclick = () => {
      selectedGenres.has(g) ? selectedGenres.delete(g) : selectedGenres.add(g);
      buildGenrePills();
      applyFilters();
    };
    d.appendChild(b);
  });
  $("genre-toggle-btn").textContent = `🏷️ Genres (${selectedGenres.size}) ▾`;
  $("clear-filters-btn").style.display = hasActiveFilters() ? "inline-block" : "none";
}

const toggleGenreDrawer = () => $("genre-pill-drawer").classList.toggle("open");
const hasActiveFilters = () => selectedGenres.size > 0 || Boolean(selectedYear || selectedFormat || selectedStatus);

function setAudioPreference(pref) {
  audioPreference = pref;
  document.querySelectorAll("#audio-filter-pills .audio-pill").forEach((b) => b.classList.toggle("active", b.dataset.audio === pref));
  if (currentAnime && (pref === "SUB" || pref === "DUB")) {
    if (currentServerType === "api") {
      const ai = API_SERVERS.findIndex((s) => s.lang === pref.toLowerCase());
      if (ai !== -1) return loadApiServer(ai);
    }
    const i = EMBED_SERVERS.findIndex((s) => s.lang === pref.toLowerCase());
    if (i !== -1) loadEmbedServer(i);
  }
}

function applyFilters() {
  selectedYear = $("year-filter").value;
  selectedFormat = $("format-filter").value;
  selectedStatus = $("status-filter").value;
  buildGenrePills();
  refreshCurrentCatalog();
}

function clearFilters() {
  selectedGenres.clear();
  selectedYear = selectedFormat = selectedStatus = "";
  $("year-filter").value = $("format-filter").value = $("status-filter").value = "";
  buildGenrePills();
  refreshCurrentCatalog();
}

function refreshCurrentCatalog() {
  if (currentTab === "SEARCH" && currentSearchTerm) runSearchQuery(currentSearchTerm);
  else if (currentTab === "WATCHLIST") renderWatchlist();
  else if (!["SCHEDULE", "LEADERBOARD"].includes(currentTab)) loadCatalog(currentTab);
}

function hashQueryKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "vexin_gql_" + (h >>> 0).toString(36);
}

async function fetchAniList(query, variables = {}, attempt = 0) {
  const cacheKey = !query.trim().startsWith("mutation") && !anilistToken
    ? hashQueryKey(query + JSON.stringify(variables))
    : null;
  if (cacheKey) {
    try {
      const c = sessionStorage.getItem(cacheKey);
      if (c) return JSON.parse(c);
    } catch {}
  }
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (anilistToken) headers.Authorization = `Bearer ${anilistToken}`;
  try {
    const res = await fetchWithTimeout(ANILIST_API, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables })
    }, 12000);
    if (!res.ok) throw new Error(`AniList HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0].message);
    if (cacheKey && json.data) {
      try { sessionStorage.setItem(cacheKey, JSON.stringify(json.data)); } catch {}
    }
    return json.data;
  } catch (err) {
    if (attempt < 1) {
      await new Promise((r) => setTimeout(r, 650));
      return fetchAniList(query, variables, attempt + 1);
    }
    throw err;
  }
}

async function fetchJikanFallback(mode = "TRENDING", search = "") {
  const endpoint = search
    ? `${JIKAN_API}/anime?q=${encodeURIComponent(search)}&limit=24&sfw=true`
    : (mode === "AIRING"
      ? `${JIKAN_API}/seasons/now?limit=24&sfw=true`
      : (mode === "MOVIES" ? `${JIKAN_API}/top/anime?type=movie&limit=24` : `${JIKAN_API}/top/anime?filter=airing&limit=24`));
  const res = await fetchWithTimeout(endpoint, {}, 10000);
  if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`);
  const json = await res.json();
  return (json.data || []).map((m) => ({
    id: m.mal_id,
    idMal: m.mal_id,
    isAdult: false,
    title: { romaji: m.title, english: m.title_english || m.title, native: m.title_japanese || m.title },
    synonyms: m.title_synonyms || [],
    coverImage: {
      extraLarge: m.images?.jpg?.large_image_url,
      large: m.images?.jpg?.large_image_url || m.images?.jpg?.image_url
    },
    bannerImage: m.trailer?.images?.maximum_image_url || m.images?.jpg?.large_image_url,
    episodes: m.episodes || 24,
    status: m.airing ? "RELEASING" : "FINISHED",
    format: (m.type || "TV").toUpperCase(),
    seasonYear: m.year || m.aired?.prop?.from?.year || "",
    averageScore: m.score ? Math.round(m.score * 10) : null,
    genres: (m.genres || []).map((g) => g.name),
    description: m.synopsis || ""
  }));
}

const buildFilterVariables = (base = {}) => ({
  ...base,
  ...(selectedGenres.size ? { genres: Array.from(selectedGenres) } : {}),
  ...(selectedYear ? { seasonYear: parseInt(selectedYear, 10) } : {}),
  ...(selectedFormat ? { format: selectedFormat } : {}),
  ...(selectedStatus ? { status: selectedStatus } : {}),
  ...(maturityMode !== "MATURE" ? { isAdult: false } : {})
});

function setupHeroCarousel(list) {
  heroSlides = (list || []).filter((a) => a.bannerImage || getCoverImage(a)).slice(0, 6);
  if (!heroSlides.length) {
    $("hero-banner").style.display = "none";
    return;
  }
  $("hero-dots").innerHTML = heroSlides
    .map((_, i) => `<button type="button" class="hero-dot${i === 0 ? " active" : ""}" onclick="renderHeroSlide(${i})"></button>`)
    .join("");
  renderHeroSlide(0);
  clearInterval(heroAutoTimer);
  heroAutoTimer = setInterval(() => {
    if (currentTab === "TRENDING" && $("player-section").style.display !== "block") stepHeroSlide(1);
  }, 7500);
}

const stepHeroSlide = (d) => heroSlides.length && renderHeroSlide((heroSlideIndex + d + heroSlides.length) % heroSlides.length);

function renderHeroSlide(idx) {
  const a = heroSlides[idx];
  if (!a) return;
  heroSlideIndex = idx;
  const img = sanitizeUrl(a.bannerImage) || getCoverImage(a) || "";

  // Two-layer GPU crossfade: write the incoming slide into the inactive layer,
  // then flip .active so the compositor crossfades opacity + scale only.
  const layerA = $("hero-layer-a");
  const layerB = $("hero-layer-b");
  if (layerA && layerB) {
    const incoming = _heroActiveLayer === "a" ? layerB : layerA;
    const outgoing = incoming === layerA ? layerB : layerA;
    incoming.style.backgroundImage = img ? `url("${img.replace(/"/g, "%22")}")` : "none";
    incoming.style.backgroundPosition = a.bannerImage ? "center 22%" : "center 18%";
    incoming.classList.add("active");
    outgoing.classList.remove("active");
    _heroActiveLayer = incoming === layerA ? "a" : "b";
  }

  const score = a.averageScore ? `★ ${(a.averageScore / 10).toFixed(1)}` : "★ NEW";
  if ($("hero-meta")) $("hero-meta").textContent = `${score} • ${a.format || "TV"} • ${a.seasonYear || "TBA"}`;
  if ($("hero-title")) $("hero-title").textContent = getDisplayTitle(a);
  if ($("hero-desc")) $("hero-desc").textContent = (a.description || "Click Watch Now to stream immediately in HD.").replace(/<[^>]+>/g, "");
  if ($("hero-watch-btn")) $("hero-watch-btn").onclick = () => openAnime(a, 1);
  if ($("hero-details-btn")) $("hero-details-btn").onclick = () => openAnimeDetails(a);
  const heroListBtn = $("hero-list-btn");
  if (heroListBtn) {
    heroListBtn.textContent = watchlist.some((w) => w?.id === a.id) ? "✓ In My List" : "+ My List";
    heroListBtn.onclick = () => {
      currentAnime = a;
      toggleWatchlist();
      heroListBtn.textContent = watchlist.some((w) => w?.id === a.id) ? "✓ In My List" : "+ My List";
    };
  }
  document.querySelectorAll("#hero-dots .hero-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
  $("hero-banner").style.display = "flex";
}

function renderSidebarItems(items) {
  const el = $("trending-sidebar-list");
  if (!el) return;
  el.innerHTML = "";
  items.slice(0, 10).forEach((a, i) => {
    const r = i + 1;
    const ep = a.nextAiringEpisode ? `Ep ${a.nextAiringEpisode.episode - 1}` : (a.episodes ? `${a.episodes} Eps` : "Movie");
    const row = document.createElement("div");
    row.className = "ts-item";
    row.onclick = () => openAnime(a, 1);
    row.innerHTML = [
      `<div class="ts-rank ${r <= 3 ? `top-${r}` : ""}">${r}</div>`,
      `<img class="ts-thumb" src="${escapeHtml(getCoverImage(a))}" alt="" loading="lazy"/>`,
      `<div class="ts-info">`,
      `<div class="ts-title">${escapeHtml(getDisplayTitle(a))}</div>`,
      `<div class="ts-meta"><span class="ts-score">★ ${a.averageScore ? (a.averageScore / 10).toFixed(1) : "—"}</span>`,
      `<span>•</span><span>${escapeHtml(a.format || "TV")}</span>`,
      `<span class="ts-ep-pill">${escapeHtml(ep)}</span></div></div>`
    ].join("");
    el.appendChild(row);
  });
}

async function loadSidebarTrending(mode = "TRENDING") {
  currentSidebarTab = mode;
  document.querySelectorAll("#trending-sidebar .ts-tab").forEach((b) => b.classList.toggle("active", b.dataset.ts === mode));
  const el = $("trending-sidebar-list");
  if (!el) return;
  try {
    const q = `query($sort:[MediaSort],$status:MediaStatus,$isAdult:Boolean){Page(page:1,perPage:16){media(type:ANIME,sort:$sort,status:$status,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, {
      sort: [mode === "TRENDING" ? "TRENDING_DESC" : "POPULARITY_DESC"],
      ...(mode === "AIRING" ? { status: "RELEASING" } : {}),
      isAdult: maturityMode === "MATURE" ? undefined : false
    });
    renderSidebarItems(filterAnimeByMaturity(data?.Page?.media || []));
  } catch {
    try {
      renderSidebarItems(filterAnimeByMaturity(await fetchJikanFallback(mode)));
    } catch {
      el.innerHTML = `<div style="color:var(--muted);font-size:.78rem;">Unable to load Top 10.</div>`;
    }
  }
}

async function loadCatalog(cat = "TRENDING") {
  const grid = $("anime-grid");
  const titles = {
    TRENDING: "Trending Now",
    AIRING: "Top Airing This Season",
    POPULAR: "All-Time Most Popular",
    MOVIES: "Top Anime Movies"
  };
  $("section-title").textContent = titles[cat] || "Trending Now";
  grid.innerHTML = '<div class="loader">Loading anime catalog...</div>';
  const vars = buildFilterVariables({
    sort: [cat === "TRENDING" ? "TRENDING_DESC" : (cat === "MOVIES" ? "SCORE_DESC" : "POPULARITY_DESC")],
    ...(cat === "AIRING" ? { status: "RELEASING" } : {}),
    ...(cat === "MOVIES" ? { format: "MOVIE" } : {})
  });
  let list = [];
  try {
    const q = `query($sort:[MediaSort],$status:MediaStatus,$format:MediaFormat,$genres:[String],$seasonYear:Int,$isAdult:Boolean){Page(page:1,perPage:36){media(type:ANIME,sort:$sort,status:$status,format:$format,genre_in:$genres,seasonYear:$seasonYear,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, vars);
    list = filterAnimeByMaturity(data?.Page?.media || []);
  } catch (e) {
    logDebug("AniList catalog fallback triggered: " + e.message);
    try {
      list = filterAnimeByMaturity(await fetchJikanFallback(cat));
    } catch (e2) {
      grid.innerHTML = `<div class="loader">Failed to load catalog (${escapeHtml(e2.message)}). <button style="margin-top:.6rem;" onclick="loadCatalog('${cat}')">Retry</button></div>`;
      return;
    }
  }
  renderGrid(list);
  if (cat === "TRENDING" && !hasActiveFilters() && list.length) {
    setupHeroCarousel(list);
    if (currentSidebarTab === "TRENDING") renderSidebarItems(list);
  } else {
    $("hero-banner").style.display = "none";
  }
}

function handleSearch(e) {
  e.preventDefault();
  const inp = $("search-input");
  const term = inp.value.trim();
  if (!term) return switchTab("TRENDING");
  currentTab = "SEARCH";
  currentSearchTerm = term;
  runSearchQuery(term);
}

async function runSearchQuery(term) {
  setActiveNavTab("");
  showCatalogView();
  $("section-title").textContent = `Search Results for "${term}"`;
  $("hero-banner").style.display = "none";
  const grid = $("anime-grid");
  grid.innerHTML = '<div class="loader">Searching anime...</div>';
  try {
    const q = `query($search:String,$genres:[String],$seasonYear:Int,$format:MediaFormat,$status:MediaStatus,$isAdult:Boolean){Page(page:1,perPage:36){media(type:ANIME,search:$search,sort:SEARCH_MATCH,genre_in:$genres,seasonYear:$seasonYear,format:$format,status:$status,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, buildFilterVariables({ search: term }));
    renderGrid(filterAnimeByMaturity(data?.Page?.media || []));
  } catch {
    try {
      renderGrid(filterAnimeByMaturity(await fetchJikanFallback("SEARCH", term)));
    } catch (e) {
      grid.innerHTML = `<div class="loader">Search failed: ${escapeHtml(e.message)}</div>`;
    }
  }
}

async function playRandomAnime() {
  try {
    const q = `query($page:Int,$isAdult:Boolean){Page(page:$page,perPage:20){media(type:ANIME,sort:POPULARITY_DESC,averageScore_greater:70,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, {
      page: Math.floor(Math.random() * 25) + 1,
      isAdult: maturityMode === "MATURE" ? undefined : false
    });
    const list = filterAnimeByMaturity(data?.Page?.media || []);
    if (list.length) openAnime(list[Math.floor(Math.random() * list.length)], 1);
  } catch (e) {
    logDebug("Random anime error: " + e.message);
  }
}

function renderGrid(list) {
  const grid = $("anime-grid");
  grid.innerHTML = "";
  if ($("result-count")) $("result-count").textContent = `(${list?.length || 0} ${list?.length ? "titles" : "results"})`;
  if (!list?.length) {
    grid.innerHTML = '<div class="loader">No anime found matching your current filters or maturity setting.</div>';
    return;
  }
  list.forEach((a) => {
    const t = getDisplayTitle(a);
    const eps = a.episodes ? `${a.episodes} Eps` : (a.status === "RELEASING" ? "Airing" : "Movie");
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = [
      `<div class="card-poster-wrap">`,
      `<div class="card-badge">★ ${a.averageScore ? (a.averageScore / 10).toFixed(1) : "N/A"}</div>`,
      `<div class="card-format-badge">${escapeHtml(a.format || "TV")}</div>`,
      `<div class="card-ep-pill">${escapeHtml(eps)}</div>`,
      (a.genres || []).includes("Ecchi") ? '<div class="card-ecchi-badge">ECCHI</div>' : "",
      `<img class="card-cover" src="${escapeHtml(getCoverImage(a))}" alt="${escapeHtml(t)}" loading="lazy"/>`,
      `<div class="card-play-overlay"><div class="card-play-circle">▶</div></div></div>`,
      `<div class="card-body"><div class="card-title">${escapeHtml(t)}</div>`,
      `<div class="card-meta">${a.seasonYear || ""} • ${escapeHtml((a.genres || []).slice(0, 2).join(", "))}</div></div>`
    ].join("");
    card.onclick = (e) => {
  e.preventDefault();
  e.stopPropagation();
  openAnimeDetails(a);
};
    const playOverlay = card.querySelector(".card-play-overlay");
    if (playOverlay) {
      playOverlay.onclick = (ev) => {
        ev.stopPropagation();
        openAnimeDetails(a);
      };
    }
    grid.appendChild(card);
  });
}

