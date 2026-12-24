// ===== [START] 07-discovery.js =====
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

const _jikanInflight = new Map();

function applyLocalJikanFilters(items) {
  if (!Array.isArray(items)) return [];
  return items.filter((a) => {
    if (selectedYear && String(a.seasonYear || "") !== String(selectedYear)) return false;
    if (selectedFormat && String(a.format || "").toUpperCase() !== String(selectedFormat).toUpperCase()) return false;
    if (selectedStatus && String(a.status || "").toUpperCase() !== String(selectedStatus).toUpperCase()) return false;
    if (selectedGenres.size) {
      const gSet = new Set((a.genres || []).map((g) => g.toLowerCase()));
      for (const req of selectedGenres) {
        if (!gSet.has(req.toLowerCase())) return false;
      }
    }
    return true;
  });
}

async function fetchJikanFallback(mode = "TRENDING", search = "", attempt = 0) {
  const sfwParam = maturityMode !== "MATURE" ? "&sfw=true" : "";
  const typeParam = selectedFormat && ["TV", "MOVIE", "OVA", "ONA", "SPECIAL"].includes(selectedFormat)
    ? `&type=${encodeURIComponent(selectedFormat.toLowerCase())}`
    : "";
  const endpoint = search
    ? `${JIKAN_API}/anime?q=${encodeURIComponent(search)}&limit=24${sfwParam}${typeParam}`
    : (mode === "AIRING"
      ? `${JIKAN_API}/seasons/now?limit=24${sfwParam}`
      : (mode === "MOVIES"
        ? `${JIKAN_API}/top/anime?type=movie&limit=24${sfwParam}`
        : (mode === "POPULAR"
          ? `${JIKAN_API}/top/anime?filter=bypopularity&limit=24${sfwParam}`
          : `${JIKAN_API}/top/anime?filter=airing&limit=24${sfwParam}`)));

  const cacheKey = hashQueryKey("jikan:" + endpoint);
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return applyLocalJikanFilters(JSON.parse(cached));
  } catch {}

  if (_jikanInflight.has(endpoint)) {
    const shared = await _jikanInflight.get(endpoint);
    return applyLocalJikanFilters(shared);
  }

  const reqPromise = (async () => {
    try {
      const res = await fetchWithTimeout(endpoint, { headers: { Accept: "application/json" } }, 12000);
      if ((res.status === 429 || res.status === 503) && attempt < 1) {
        await new Promise((r) => setTimeout(r, 1150));
        _jikanInflight.delete(endpoint);
        return await fetchJikanFallback(mode, search, attempt + 1);
      }
      if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`);
      const json = await res.json();
      const seen = new Set();
      const mapped = [];
      for (const m of (json.data || [])) {
        if (!m?.mal_id || seen.has(m.mal_id)) continue;
        seen.add(m.mal_id);
        const allGenres = [
          ...(m.genres || []).map((g) => g.name),
          ...(m.explicit_genres || []).map((g) => g.name)
        ];
        mapped.push({
          id: m.mal_id,
          idMal: m.mal_id,
          _fromJikan: true,
          isAdult: /^rx\b/i.test(String(m.rating || "")),
          title: { romaji: m.title, english: m.title_english || m.title, native: m.title_japanese || m.title },
          synonyms: m.title_synonyms || [],
          coverImage: {
            extraLarge: m.images?.webp?.large_image_url || m.images?.jpg?.large_image_url,
            large: m.images?.webp?.large_image_url || m.images?.jpg?.large_image_url || m.images?.jpg?.image_url
          },
          bannerImage: m.trailer?.images?.maximum_image_url || m.images?.webp?.large_image_url || m.images?.jpg?.large_image_url,
          episodes: m.episodes || null,
          status: m.airing ? "RELEASING" : (m.status === "Not yet aired" ? "NOT_YET_RELEASED" : "FINISHED"),
          format: (m.type || "TV").toUpperCase(),
          seasonYear: m.year || m.aired?.prop?.from?.year || "",
          averageScore: m.score ? Math.round(m.score * 10) : null,
          genres: Array.from(new Set(allGenres)),
          description: m.synopsis || ""
        });
      }
      try { sessionStorage.setItem(cacheKey, JSON.stringify(mapped)); } catch {}
      return mapped;
    } finally {
      _jikanInflight.delete(endpoint);
    }
  })();

  _jikanInflight.set(endpoint, reqPromise);
  const items = await reqPromise;
  return applyLocalJikanFilters(items);
}

async function resolveJikanAnimeIds(anime) {
  if (!anime?._fromJikan || !anime.idMal) return anime;
  try {
    const q = `query($idMal:Int){Media(idMal:$idMal,type:ANIME){${MEDIA_FIELDS}}}`;
    const data = await fetchAniList(q, { idMal: Number(anime.idMal) });
    if (data?.Media?.id) {
      Object.assign(anime, data.Media, { _fromJikan: false });
    }
  } catch {}
  return anime;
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
// ===== [END] 07-discovery.js =====

// ===== [START] 08-schedule-sandbox.js =====
const formatDateInput = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function setScheduleToday() {
  activeScheduleDate = new Date();
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

function shiftScheduleDate(delta) {
  activeScheduleDate.setDate(activeScheduleDate.getDate() + delta);
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

async function loadScheduleByDate(dateStr) {
  if (!dateStr) return;
  const [y, m, d] = dateStr.split("-").map(Number);
  activeScheduleDate = new Date(y, m - 1, d);
  const start = Math.floor(new Date(y, m - 1, d, 0, 0, 0).getTime() / 1000);
  $("schedule-subtitle").textContent = `Schedule for ${activeScheduleDate.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  })}`;
  const listEl = $("schedule-list");
  listEl.innerHTML = '<div class="loader">Loading airing schedule...</div>';
  try {
    const q = `query($s:Int,$e:Int){Page(page:1,perPage:50){airingSchedules(airingAt_greater:$s,airingAt_lesser:$e,sort:TIME){episode airingAt media{${MEDIA_FIELDS}}}}}`;
    const data = await fetchAniList(q, { s: start, e: start + 86400 });
    const raw = data?.Page?.airingSchedules || [];
    const allowed = new Set(filterAnimeByMaturity(raw.map((x) => x.media)).map((x) => x.id));
    const items = raw.filter((x) => x.media && allowed.has(x.media.id));
    if (!items.length) {
      listEl.innerHTML = '<div class="loader">No scheduled episodes found for this date.</div>';
      return;
    }
    const now = Math.floor(Date.now() / 1000);
    listEl.innerHTML = "";
    items.forEach((it) => {
      const a = it.media;
      const aired = it.airingAt <= now;
      const row = document.createElement("div");
      row.className = "sched-item";
      row.innerHTML = [
        `<div class="sched-time">${new Date(it.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>`,
        `<img src="${escapeHtml(getCoverImage(a))}" alt="" loading="lazy"/>`,
        `<div class="sched-info"><div class="sched-title">${escapeHtml(getDisplayTitle(a))}</div>`,
        `<div class="sched-meta">Episode ${it.episode} • ${a.format || "TV"} • ${(a.genres || []).slice(0, 3).join(", ")}</div></div>`,
        `<div class="sched-badge ${aired ? "aired" : ""}">${aired ? "✓ Aired — Watch" : `Ep ${it.episode} Upcoming`}</div>`
      ].join("");
      row.onclick = () => openAnime(a, Math.max(1, aired ? it.episode : it.episode - 1));
      listEl.appendChild(row);
    });
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Failed to load schedule: ${escapeHtml(e.message)}</div>`;
  }
}

// User-level Ad-Shield default for embed servers with no saved per-key rule.
// "auto" (the unset state) keeps each provider's own catalog default, so an
// untouched profile behaves exactly as before this preference existed.
function defaultSandboxMode() {
  const v = localStorage.getItem("vexin_default_sandbox");
  return v === "on" || v === "off" ? v : "auto";
}

const isServerSandboxed = (key) => {
  if (Object.prototype.hasOwnProperty.call(sandboxPrefs, key)) return Boolean(sandboxPrefs[key]);
  const mode = defaultSandboxMode();
  if (mode === "on") return true;
  if (mode === "off") return false;
  return Boolean(EMBED_SERVERS.find((s) => s.key === key)?.defaultSandbox);
};

function cycleDefaultSandbox() {
  const order = ["auto", "on", "off"];
  const next = order[(order.indexOf(defaultSandboxMode()) + 1) % order.length];
  localStorage.setItem("vexin_default_sandbox", next);
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function toggleServerAdShield() {
  if (currentServerType !== "embed") return;
  const k = EMBED_SERVERS[currentServerIndex].key;
  sandboxPrefs[k] = !isServerSandboxed(k);
  localStorage.setItem("vexin_sandbox_prefs", JSON.stringify(sandboxPrefs));
  renderServerButtons();
  loadEmbedServer(currentServerIndex);
  updateAppearanceUI();
}

function resetSandboxMemory() {
  sandboxPrefs = {};
  localStorage.removeItem("vexin_sandbox_prefs");
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function updateAdShieldUI(srv) {
  const btn = $("ad-shield-btn");
  const txt = $("shield-notice-text");
  const rec = $("adblock-recommend");
  if (currentServerType !== "embed") {
    btn.style.display = "none";
    txt.innerHTML = "<strong>⚡ Ad-Free Direct HLS Mode:</strong> Clean native stream with zero pop-ups, 144p–1080p quality, codec &amp; speed controls.";
    rec.style.display = "none";
    return;
  }
  btn.style.display = "inline-block";
  const on = isServerSandboxed(srv.key);
  btn.className = on ? "shield-on" : "shield-off";
  btn.textContent = on ? "🛡️ Ad-Shield: ON" : "⚠️ Ad-Shield: OFF";
  const hlsJumpBtn = API_SERVERS.length
    ? ` <button type="button" style="padding:0.2rem 0.55rem;font-size:0.72rem;margin-left:0.35rem;" onclick="loadApiServer(0)">⚡ Ad-Free HLS</button>`
    : "";
  txt.innerHTML = on
    ? `<strong>🛡️ Ad-Shield ON (${escapeHtml(srv.name)}):</strong> Pop-ups blocked. If video black-screens, tap <strong>Ad-Shield: ON</strong> to turn OFF or switch to${hlsJumpBtn}`
    : `<strong>▶️ Embed Player (${escapeHtml(srv.name)}):</strong> Third-party iframe active. Want zero ads?${hlsJumpBtn}`;
  rec.style.display = !on && !isBraveBrowser ? "block" : "none";
  if (rec && rec.style.display === "block") {
    rec.innerHTML = `💡 <strong>No Ads Tip:</strong> Tap <strong>⚡ Ad-Free HLS</strong> above for native ad-free playback, or use <a href="https://brave.com" target="_blank" rel="noopener noreferrer">Brave Browser</a> / <a href="https://ublockorigin.com" target="_blank" rel="noopener noreferrer">uBlock Origin</a>.`;
  }
}

function setWatchingMode(active) {
  document.body.classList.toggle("watching-mode", Boolean(active));
  const hideSelectors = [
    "#hero-banner",
    ".announce-strip",
    "#continue-section",
    "#content-layout",
    "#schedule-section",
    "#leaderboard-section",
    "#view-details",
    "#view-news",
    "#view-status",
    "#view-guides",
    "#view-settings",
    "#view-credits"
  ];
  for (const sel of hideSelectors) {
    document.querySelectorAll(sel).forEach((el) => {
      el.hidden = Boolean(active);
    });
  }
  const playerSec = $("player-section");
  if (playerSec) playerSec.hidden = !active;
  if (active) window.scrollTo({ top: 0, behavior: "instant" });
}
// ===== [END] 08-schedule-sandbox.js =====

// ===== [START] 09-player-shell.js =====
async function openAnime(anime, ep = 1) {
  setWatchingMode(true);
  if (anime?._fromJikan) await resolveJikanAnimeIds(anime);
  currentAnime = anime;
  currentEpisode = ep;
  anilistSyncedThisEp = xpAwardedThisEp = false;
  syncOptimizerUI();
  const sec = $("player-section");
  sec.style.display = "block";
  sec.scrollIntoView({ behavior: "smooth", block: "start" });
  $("now-playing-title").textContent = getDisplayTitle(anime);
  $("anilist-sync-toast").textContent = "";
  $("anime-synopsis").textContent = (anime.description || "No synopsis available.").replace(/<[^>]+>/g, "");
  renderServerButtons();
  renderEpisodeButtons();
  updateWatchlistButton();
  if ((preferDirectHls || networkMode === "ultralow") && API_SERVERS.length) {
    const apiIdx = audioPreference === "DUB"
      ? Math.max(0, API_SERVERS.findIndex((s) => s.lang === "dub"))
      : 0;
    return loadApiServer(apiIdx);
  }
  const dubIdx = audioPreference === "DUB" ? EMBED_SERVERS.findIndex((s) => s.lang === "dub") : -1;
  loadEmbedServer(dubIdx !== -1 ? dubIdx : 0);
}

function closePlayer() {
  setWatchingMode(false);
  ++apiLoadSeq;
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
    activeApiAbortCtrl = null;
  }
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  $("video-frame").src = "about:blank";
  $("player-section").style.display = "none";
  currentAnime = null;
  updatePageMetadata(null);
}

// Which server pills to show. Independent of `audioPreference`, which picks
// the default server; this only filters what is listed.
let preferredServerLang = localStorage.getItem("vexin_server_lang") || "sub";
let showAllServers = false;

function applyServerCollapse() {
  const collapsed = !showAllServers;
  ["embed-server-bar", "api-server-bar"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("server-list-collapsed", collapsed);
  });
  const btn = $("toggle-all-servers-btn");
  if (btn) btn.textContent = showAllServers ? "− Compact Servers" : "+ More Servers";
}

function setPreferredServerLang(lang) {
  preferredServerLang = lang;
  localStorage.setItem("vexin_server_lang", lang);
  document.querySelectorAll("#server-audio-pills .audio-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.serverAudio === lang);
  });
  renderServerButtons();
}

function toggleShowAllServers() {
  showAllServers = !showAllServers;
  applyServerCollapse();
}

function renderServerButtons() {
  const langOk = (s) => preferredServerLang === "all" || (s.lang || "sub") === preferredServerLang;
  const embBar = $("embed-server-bar");
  const apiBar = $("api-server-bar");
  embBar.innerHTML = "";
  apiBar.innerHTML = "";
  // Everything past the first five pills hides behind "+ More Servers".
  let shown = 0;
  EMBED_SERVERS.forEach((s, i) => {
    if (!langOk(s)) return;
    const b = document.createElement("button");
    b.className = "srv-btn"
      + (currentServerType === "embed" && currentServerIndex === i ? " active" : "")
      + (shown >= 5 ? " srv-extra" : "");
    shown++;
    b.innerHTML = `${escapeHtml(s.name)} <span class="shield-dot">${isServerSandboxed(s.key) ? "🛡️" : "▶️"}</span>`;
    b.onclick = () => loadEmbedServer(i);
    embBar.appendChild(b);
  });
  const avail = currentAnime ? (anivexaAvailability[currentAnime.id] || {}) : {};
  shown = 0;
  API_SERVERS.forEach((s, i) => {
    if (!langOk(s)) return;
    const b = document.createElement("button");
    b.className = "srv-btn"
      + (currentServerType === "api" && currentServerIndex === i ? " active" : "")
      + (shown >= 5 ? " srv-extra" : "");
    shown++;
    const status = avail[s.provider];
    const dot = status === true ? " 🟢" : (status === false ? " ⚪" : "");
    b.textContent = s.name + dot;
    b.onclick = () => loadApiServer(i);
    apiBar.appendChild(b);
  });
  applyServerCollapse();
}

const getReleasedEpisodeCount = (a) => a.nextAiringEpisode?.episode > 1 ? a.nextAiringEpisode.episode - 1 : (a.episodes > 0 ? a.episodes : 24);

function renderEpisodeButtons() {
  const g = $("episode-grid");
  g.innerHTML = "";
  const total = getReleasedEpisodeCount(currentAnime);
  const maxW = watchHistory.find((h) => h?.id === currentAnime.id)?.ep || 0;
  for (let ep = 1; ep <= total; ep++) {
    const b = document.createElement("button");
    b.className = "ep-btn" + (ep === currentEpisode ? " active" : (ep <= maxW ? " watched" : ""));
    b.textContent = ep;
    b.onclick = () => selectEpisode(ep);
    g.appendChild(b);
  }
}

function jumpToEpisode() {
  const v = parseInt($("ep-jump-input").value, 10);
  if (v >= 1 && currentAnime) {
    selectEpisode(Math.min(v, getReleasedEpisodeCount(currentAnime)));
    $("ep-jump-input").value = "";
  }
}

function selectEpisode(ep, markPrev = false) {
  if (markPrev && currentAnime && ep > currentEpisode) awardWatchXp(currentAnime, currentEpisode);
  currentEpisode = ep;
  anilistSyncedThisEp = xpAwardedThisEp = false;
  $("anilist-sync-toast").textContent = "";
  renderEpisodeButtons();
  currentServerType === "embed" ? loadEmbedServer(currentServerIndex) : loadApiServer(currentServerIndex);
}

function changeEpisode(d, markCur = false) {
  const n = currentEpisode + d;
  if (n >= 1 && n <= getReleasedEpisodeCount(currentAnime)) selectEpisode(n, markCur && d > 0);
}

function mountEmbedIframe(url, sandboxEnabled, labelText) {
  clearTimeout(embedWatchdogTimer);
  const nf = document.createElement("iframe");
  nf.id = "video-frame";
  // Wildcard origins so autoplay/fullscreen survive a redirect to a mirror or
  // nested video host. `allow` supersedes the legacy allowfullscreen attribute,
  // so that attribute is omitted to avoid the precedence warning.
  nf.allow = "autoplay *; encrypted-media *; fullscreen *; picture-in-picture *; screen-wake-lock *";
  nf.referrerPolicy = "origin";
  nf.style.display = "block";
  // NOTE: "allow-encrypted-media" is only valid inside allow="…", not sandbox="…".
  if (sandboxEnabled) nf.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-presentation");
  let loaded = false;
  nf.onload = () => {
    loaded = true;
    clearTimeout(embedWatchdogTimer);
  };
  nf.src = url;
  $("video-frame").replaceWith(nf);
  embedWatchdogTimer = setTimeout(() => {
    if (!loaded && currentAnime) {
      $("shield-notice-text").innerHTML = `<strong>⏳ ${escapeHtml(labelText)} is taking a while:</strong> Tap <strong>⚡ Next Server</strong> or pick another source below.`;
    }
  }, 10000);
}

function loadEmbedServer(idx) {
  ++apiLoadSeq;
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
    activeApiAbortCtrl = null;
  }
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  currentServerType = "embed";
  currentServerIndex = idx;
  renderServerButtons();
  const srv = EMBED_SERVERS[idx];
  const url = srv.url(currentAnime.id, currentEpisode, currentAnime.idMal);
  const sb = isServerSandboxed(srv.key);
  $("hls-status").style.display = $("hls-video").style.display = $("hls-hotkey-bar").style.display = "none";
  updateAdShieldUI(srv);
  updateStreamTechBadge();
  mountEmbedIframe(url, sb, srv.name);
  $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);
  saveWatchHistory(currentAnime, currentEpisode);
  logDebug(`Loaded embed [${srv.name}] sandbox=${sb}: ${url}`);
}
const switchToPrimaryServer = () => loadEmbedServer(0);
// ===== [END] 09-player-shell.js =====

// ===== [START] 10-stream-utils.js =====
function getStreamType(s) {
  const raw = String(s?.type || "").toLowerCase().trim();
  const u = String(s?.url || "").toLowerCase();
  if (raw === "hls" || u.includes(".m3u8")) return "hls";
  if (raw === "dash" || u.includes(".mpd")) return "dash";
  if (raw === "mp4" || /\.mp4(\?|$)/i.test(u)) return "mp4";
  if (raw === "embed") return "embed";
  if (/\/v1\/object\/|master|playlist|manifest|index\.m3u/i.test(u)) return "hls";
  return raw || "embed";
}

function getStreamReferer(s) {
  if (!s || typeof s !== "object") return "";
  if (typeof s.referer === "string" && s.referer.trim()) return s.referer.trim();
  if (s.headers && typeof s.headers === "object") {
    for (const [k, v] of Object.entries(s.headers)) {
      if (/^referer$/i.test(k) && typeof v === "string" && v.trim()) return v.trim();
    }
  }
  return "";
}

function getActiveHlsProxy() {
  const stored = (localStorage.getItem("vexin_hls_proxy") || "").trim();
  if (stored === "off" || stored === "disabled") return "";
  return (stored || DEFAULT_HLS_PROXY || "").replace(/\/+$/, "").trim();
}

function buildProxiedStreamUrl(rawUrl, referer, forceProxy = false) {
  const proxy = getActiveHlsProxy();
  if (!proxy || (!referer && !forceProxy)) return rawUrl;
  const sep = proxy.includes("?") ? "&" : "?";
  const refPart = referer ? `&referer=${encodeURIComponent(referer)}` : "";
  return `${proxy}${sep}url=${encodeURIComponent(rawUrl)}${refPart}`;
}

// Only an explicit "sub"/"dub" declaration is trusted for the audio lock.
// Provider-native values (`jpn`, `eng`, a language code) return "" so they can
// never cost a working stream its place in the list. Mirrors the addon's copy,
// which overrides this one at runtime.
function declaredAudioLang(s) {
  if (!s || typeof s !== "object") return "";
  for (const key of ["lang", "language", "audio", "audioLang", "audio_lang"]) {
    const v = String(s[key] ?? "").toLowerCase().trim();
    if (v === "sub" || v === "subbed" || v === "subtitle") return "sub";
    if (v === "dub" || v === "dubbed") return "dub";
  }
  return "";
}

function unwrapProxyTargetUrl(rawUrl) {
  const raw = String(rawUrl || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw, window.location.origin);
    const inner = parsed.searchParams.get("url");
    if (inner && /^https?:\/\//i.test(inner.trim())) return inner.trim();
  } catch {}
  return raw;
}

// animeheaven answers with a static commercial/anti-hotlink placeholder instead
// of the episode; kept as a host-level block even after catalog removal.
function isBlockedStreamHost(rawUrl) {
  const outer = String(rawUrl || "").trim();
  const inner = unwrapProxyTargetUrl(outer);
  return [outer, inner].some((u) => /(?:^|\/\/|\.)animeheaven\./i.test(u));
}

// Kept in sync with js/hls-tv-addon.js, which overrides window.rankAnivexaStreams
// and is therefore what actually runs. This copy is the fallback for when the
// addon fails to load, and the two must not drift apart.
function rankAnivexaStreams(streams, expectedLang) {
  if (!Array.isArray(streams)) return [];
  const want = /^(sub|dub)$/i.test(String(expectedLang || "").trim())
    ? String(expectedLang).trim().toLowerCase()
    : "";
  const candidates = streams
    .filter((s) => s && typeof s.url === "string" && /^https?:\/\//i.test(s.url.trim()))
    .filter((s) => !isBlockedStreamHost(s.url))
    .filter((s) => getStreamType(s) !== "subtitle");

  let pool = candidates;
  if (want) {
    const matching = candidates.filter((s) => {
      const declared = declaredAudioLang(s);
      return !declared || declared === want;
    });
    if (matching.length) pool = matching;
  }

  const ranked = pool.sort((a, b) => {
    const score = (item) => {
      const u = `${String(item?.url || "")} ${unwrapProxyTargetUrl(item?.url || "")}`.toLowerCase();
      const kind = String(getStreamType(item) || "").toLowerCase();
      let pts = kind === "hls" ? 105 : kind === "mp4" ? 95 : kind === "dash" ? 75 : 10;
      if (u.includes("animegg.org")) pts += 55;
      if (u.includes("media.settlar.io") || u.includes("beta.cno.to")) pts -= 140;
      if (u.includes("nexabloom.top")) pts -= 40;
      if (item?.playlist && item.playlist.ok === false) pts -= 150;
      if (item?.isActive === false) pts -= 60;
      if (!getStreamReferer(item)) pts += 20;
      if (item?.isActive) pts += 5;
      if (item?.subtitleType === "softsub") pts += 3;
      return pts + (Number(item.priority) || 0);
    };
    return score(b) - score(a);
  });

  const seen = new Set();
  return ranked.filter((item) => {
    const target = (unwrapProxyTargetUrl(item.url) || item.url).trim();
    if (!target || seen.has(target)) return false;
    seen.add(target);
    return true;
  });
}

function revokeSubtitleBlobs() {
  while (activeSubtitleBlobs.length) {
    const u = activeSubtitleBlobs.pop();
    try { URL.revokeObjectURL(u); } catch {}
  }
}

// Browsers will not render .srt tracks, and they enforce CORS on every <track>,
// so both kinds end up as a same-origin WebVTT Blob.
async function resolveTrackSrc(subUrl, signal) {
  const cleanUrl = sanitizeUrl(subUrl);
  if (!cleanUrl) return "";
  const isSrt = /\.srt(\?|$)/i.test(cleanUrl);
  if (!isSrt) {
    if (!/\.vtt(\?|$)/i.test(cleanUrl)) return cleanUrl;
    let crossOrigin = false;
    try { crossOrigin = new URL(cleanUrl, location.href).origin !== location.origin; } catch {}
    if (!crossOrigin) return cleanUrl;
  }
  const toBlob = (rawText) => {
    const vtt = rawText.trimStart().startsWith("WEBVTT")
      ? rawText
      : "WEBVTT\n\n" + rawText.replace(/\r+/g, "").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
    const blobUrl = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
    activeSubtitleBlobs.push(blobUrl);
    return blobUrl;
  };
  // anikoto's caption host is Referer-gated: a bare fetch of these two hosts is
  // always refused, so the Worker has to be told which origin to present.
  const inferredRef = /mysubsplay\.com|emeralddrift\.world/i.test(cleanUrl) ? "https://anikoto.to/" : "";
  const tryFetchText = async (url) => {
    try {
      const res = await fetchWithTimeout(url, { signal }, 10000);
      if (res.ok) return await res.text();
    } catch {}
    return "";
  };
  // A Referer-gated host refuses the bare request outright, so asking it first
  // only spends a round trip. Go straight through the Worker when a Referer is
  // known to be required.
  if (!inferredRef) {
    const direct = await tryFetchText(cleanUrl);
    if (direct) return toBlob(direct);
  }
  // A cross-origin .vtt that fails here was almost certainly refused by CORS
  // rather than missing, so retry it through the Worker and serve it from this
  // origin. Same-origin .vtt already returned above and is never proxied.
  if (!isSrt || inferredRef) {
    const proxied = buildProxiedStreamUrl(cleanUrl, inferredRef, true);
    if (proxied !== cleanUrl) {
      const viaWorker = await tryFetchText(proxied);
      if (viaWorker) return toBlob(viaWorker);
    }
    // The inferred Referer was a guess; a bare Worker request still carries the
    // app origin, which some caption hosts accept.
    if (inferredRef) {
      const bare = buildProxiedStreamUrl(cleanUrl, "", true);
      if (bare !== cleanUrl && bare !== proxied) {
        const viaBareWorker = await tryFetchText(bare);
        if (viaBareWorker) return toBlob(viaBareWorker);
      }
    }
  }
  // Nothing served the caption. Return "" so the caller drops the track instead
  // of mounting an empty <track> that shows up as a broken caption option.
  return "";
}

async function attachSubtitleTracks(video, subtitles, reqId = apiLoadSeq, signal = null) {
  revokeSubtitleBlobs();
  video.querySelectorAll("track").forEach((t) => t.remove());
  if (!Array.isArray(subtitles) || !subtitles.length) return;
  const preferredSubLang = (localStorage.getItem("vexin_sub_lang") || "").toLowerCase();
  // Thumbnail storyboards and metadata tracks arrive in the same list as real
  // captions; a <track> for either shows up as an empty caption option.
  const validSubs = subtitles.filter((s) =>
    Boolean(sanitizeUrl(s?.url)) &&
    !/thumbnails\.vtt/i.test(String(s.url)) &&
    String(s.kind || "").toLowerCase() !== "metadata"
  );
  const resolved = await Promise.all(validSubs.map(async (sub, i) => ({
    sub,
    i,
    src: await resolveTrackSrc(sub.url, signal)
  })));
  if (reqId !== apiLoadSeq) return;
  let chosenIdx = resolved.findIndex(({ sub }) => preferredSubLang && String(sub.srclang || sub.lang || sub.label || "").toLowerCase() === preferredSubLang);
  if (chosenIdx === -1) chosenIdx = resolved.findIndex(({ sub }) => Boolean(sub.default));
  if (chosenIdx === -1) chosenIdx = 0;
  resolved.forEach(({ sub, i, src }) => {
    if (!src) return;
    const tr = document.createElement("track");
    tr.kind = "subtitles";
    tr.src = src;
    tr.label = sub.label || sub.lang || `Subtitle ${i + 1}`;
    tr.srclang = sub.srclang || sub.lang || "en";
    if (i === chosenIdx) tr.default = true;
    video.appendChild(tr);
  });
  setTimeout(() => {
    if (reqId !== apiLoadSeq || !video.textTracks?.length) return;
    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].mode = i === chosenIdx ? "showing" : "disabled";
    }
    // Remember whichever caption track the user switches to.
    video.textTracks.onchange = () => {
      for (let i = 0; i < video.textTracks.length; i++) {
        if (video.textTracks[i].mode === "showing") {
          const langVal = video.textTracks[i].language || video.textTracks[i].label || "";
          if (langVal) localStorage.setItem("vexin_sub_lang", langVal.toLowerCase());
          break;
        }
      }
    };
  }, 60);
}
// ===== [END] 10-stream-utils.js =====

// ===== [START] 11-streaming.js =====
function findNextSameLangApiIndex(fromIdx, lang) {
  for (let i = fromIdx + 1; i < API_SERVERS.length; i++) {
    if (API_SERVERS[i].lang === lang) return i;
  }
  return -1;
}

function mergeAnivexaAvailability(anilistId, data) {
  if (!data || typeof data !== "object") return;
  const avail = anivexaAvailability[anilistId] || {};
  let changed = false;
  for (const p of VALID_ANIVEXA_PROVIDERS) {
    if (p === "auto") continue;
    if (data[p]) {
      avail[p] = Boolean(data[p]?.episodes?.sub?.length || data[p]?.episodes?.dub?.length);
      changed = true;
    }
  }
  if (changed) {
    anivexaAvailability[anilistId] = avail;
    if (currentAnime?.id === anilistId) renderServerButtons();
  }
}

async function fetchProviderEpisodesCached(providers, anilistId, signal = null) {
  const slugs = (Array.isArray(providers) ? providers : [providers])
    .map((p) => String(p || "").trim().toLowerCase())
    .filter((p) => p && p !== "auto" && VALID_ANIVEXA_PROVIDERS.has(p));
  if (!slugs.length) return null;
  const slugPath = slugs.join("/");
  const key = `vexin_anivexa_ep_${slugPath}_${anilistId}`;
  const cached = readStoredJson(sessionStorage, key, null);
  if (cached) return cached;
  try {
    const data = await fetchJsonWithTimeout(
      `${ANIVEXA_API_URL}/episodes/${slugPath}/${encodeURIComponent(anilistId)}?map=false`,
      { headers: { Accept: "application/json" }, signal },
      25000
    );
    if (data && typeof data === "object") {
      mergeAnivexaAvailability(anilistId, data);
      try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
      return data;
    }
  } catch {}
  return null;
}

async function fetchAllProviderEpisodesCached(anilistId, signal = null) {
  const key = `vexin_anivexa_epmap_${anilistId}`;
  const cached = readStoredJson(sessionStorage, key, null);
  if (cached) return cached;
  try {
    const data = await fetchJsonWithTimeout(`${ANIVEXA_API_URL}/episodes/${encodeURIComponent(anilistId)}`, {
      headers: { Accept: "application/json" },
      signal
    }, 35000);
    if (data && typeof data === "object") {
      mergeAnivexaAvailability(anilistId, data);
      try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
      return data;
    }
  } catch {}
  return null;
}

// Auto HLS provider priority. Promise.any resolves with whichever candidate
// answers first, so priority is expressed as a head start, not a sequential
// walk: preferred providers are asked immediately, the second wave joins a
// moment later, and any unlisted provider later still — all in the same race,
// so a dead favourite can never block a working provider behind it.
const AUTO_HLS_WAVES = [
  ["anikoto", "mmani", "animegg", "reanime", "anihq", "pahenime"],
  ["animesalt", "kaa"]
];
const AUTO_HLS_STAGGER_MS = 120;

// Only the providers confirmed to resolve live (anikoto, mmani) are raced in
// Stage 1; the rest join only when neither carries the title.
const AUTO_HLS_FAST_PROVIDERS = ["anikoto", "mmani"];
const AUTO_HLS_TIMEOUT_MS = 12000;

function autoHlsStartDelay(provider) {
  const first = AUTO_HLS_WAVES[0].indexOf(provider);
  if (first !== -1) return first * AUTO_HLS_STAGGER_MS;
  const second = AUTO_HLS_WAVES[1].indexOf(provider);
  if (second !== -1) return 900 + second * AUTO_HLS_STAGGER_MS;
  return 1800;
}

async function resolveAutoHlsPayload(lang, anilistId, ep, signal = null) {
  const extraFallbacks = [];
  let winnerDelivered = false;
  let timedOut = false;

  // One ceiling for the whole resolver. Whichever stage is running when it fires
  // loses, so Auto HLS can never hold the player open past the cap.
  let autoHlsTimer = null;
  const ceiling = new Promise((_, reject) => {
    autoHlsTimer = setTimeout(() => {
      timedOut = true;
      reject(new Error(`Auto HLS timed out after ${AUTO_HLS_TIMEOUT_MS} ms`));
    }, AUTO_HLS_TIMEOUT_MS);
  });

  const raceProviders = async (candidates, epMap, skipEpMap) => {
    logDebug(`Auto HLS racing ${candidates.map((c) => c.provider).join(", ")} (${lang.toUpperCase()})...`);
    const tasks = candidates.map(async (cand) => {
      const stagger = autoHlsStartDelay(cand.provider);
      if (stagger) await new Promise((r) => setTimeout(r, stagger));
      if (signal?.aborted) throw new Error(`${cand.name}: cancelled`);
      const res = await resolveAnivexaWatchPayload(cand, anilistId, ep, epMap, signal, skipEpMap);
      const raw = Array.isArray(res?.streams) ? res.streams : (Array.isArray(res?.sources) ? res.sources : []);
      // Pass the requested audio language so ranking drops streams that declare
      // the other one instead of handing a Dub request a Sub stream.
      const streams = rankAnivexaStreams(raw, lang);
      const direct = streams.filter((s) => getStreamType(s) !== "embed");
      if (!direct.length) throw new Error(`${cand.name}: no direct HLS`);
      if (!getActiveHlsProxy() && direct.every((s) => Boolean(getStreamReferer(s)))) {
        throw new Error(`${cand.name}: requires Referer proxy`);
      }
      const tagged = direct.map((s) => ({
        ...s,
        server: s.server || cand.name,
        subtitles: s.subtitles || res.subtitles || []
      }));
      if (winnerDelivered) {
        extraFallbacks.push(...tagged);
      }
      return { ...res, streams: tagged, _matchedServer: cand.name, _extraFallbacks: extraFallbacks };
    });
    const winner = await Promise.any([...tasks, ceiling]);
    winnerDelivered = true;
    return winner;
  };

  try {
    // Stage 1: the live-confirmed fast providers, raced with the /episodes/:id map
    // skipped. That call is the ~19s cold-start bottleneck and the fast
    // providers do not need it to answer.
    const fastSrvs = API_SERVERS.filter(
      (s) => s.provider !== "auto" && s.lang === lang && AUTO_HLS_FAST_PROVIDERS.includes(s.provider)
    );
    if (fastSrvs.length) {
      try {
        return await raceProviders(fastSrvs, null, true);
      } catch (fastErr) {
        if (signal?.aborted) throw fastErr;
        logDebug(`Auto HLS fast stage failed: ${fastErr?.message || fastErr}`);
      }
    }

    // Stage 2: query only the remaining eligible providers via Anivexa's filtered
    // /episodes/:provider/.../:id?map=false route so dead/excluded providers are skipped.
    const stage2Candidates = API_SERVERS.filter((s) =>
      s.provider !== "auto" &&
      s.lang === lang &&
      s.provider !== "animeonsen" &&
      !AUTO_HLS_FAST_PROVIDERS.includes(s.provider)
    );
    const stage2Slugs = Array.from(new Set(stage2Candidates.map((s) => s.provider)));
    const epMap = await Promise.race([
      fetchProviderEpisodesCached(stage2Slugs, anilistId, signal),
      ceiling
    ]);
    const fallbackPool = stage2Candidates.filter((s) => {
      if (!epMap) return true;
      return Boolean(epMap[s.provider]?.episodes?.[lang]?.length);
    });
    if (!fallbackPool.length) {
      throw new Error(`No Anivexa HLS providers have ${lang.toUpperCase()} episodes for AniList ${anilistId}`);
    }
    return await raceProviders(fallbackPool, epMap, false);
  } catch (err) {
    // Promise.any reports "All promises were rejected", which hides the one
    // reason worth logging.
    throw timedOut ? new Error(`Auto HLS timed out after ${AUTO_HLS_TIMEOUT_MS} ms`) : err;
  } finally {
    clearTimeout(autoHlsTimer);
  }
}

async function resolveAnivexaWatchPayload(srv, anilistId, ep, preloadedEpMap = null, signal = null, skipEpMap = false) {
  if (srv.provider === "auto") {
    return await resolveAutoHlsPayload(srv.lang, anilistId, ep, signal);
  }

  const tryFetchJson = async (path, timeout = 45000) => {
    const url = path.startsWith("http") ? path : `${ANIVEXA_API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
    logDebug(`Fetching Anivexa: ${url}`);
    return await fetchJsonWithTimeout(url, { headers: { Accept: "application/json" }, signal }, timeout);
  };

  // Use the single-provider filtered endpoint (?map=false) instead of scraping
  // all providers at once; avoids the ~19s full-catalog bottleneck while still
  // getting exact episode slugs (needed by providers like AnimeSalt).
  const epMap = preloadedEpMap || (skipEpMap ? null : await fetchProviderEpisodesCached(srv.provider, anilistId, signal));
  const provBlock = epMap?.[srv.provider];
  if (provBlock?.error && !provBlock?.episodes) {
    throw new Error(typeof provBlock.error === "string" ? provBlock.error : `${srv.name} unavailable for this title`);
  }

  // Reanime is tried first: its /stream/ route is more reliable than the
  // generic /watch/ path, and it needs no episode ID from /episodes/.
  if (srv.provider === "reanime") {
    try {
      const direct = await tryFetchJson(`/stream/reanime/${encodeURIComponent(anilistId)}/${encodeURIComponent(srv.lang)}/${encodeURIComponent(ep)}`, 30000);
      const list = Array.isArray(direct?.streams) ? direct.streams : (Array.isArray(direct?.sources) ? direct.sources : []);
      if (list.length) return direct;
    } catch (e) {
      if (signal?.aborted) throw e;
    }
  }

  const epList = provBlock?.episodes?.[srv.lang] || [];
  const exactEp = epList.find((x) => Number(x.number) === Number(ep));
  if (exactEp?.id) {
    // Anivexa can return ids such as "watch/reanime/16498/sub/reanime-1"
    // without a leading slash; tryFetchJson appends a bare path to the base URL.
    const epPath = exactEp.id.startsWith("http") || exactEp.id.startsWith("/") ? exactEp.id : `/${exactEp.id}`;
    const data = await tryFetchJson(epPath);
    const list = Array.isArray(data?.streams) ? data.streams : (Array.isArray(data?.sources) ? data.sources : []);
    if (list.length) return data;
  }

  const watchPath = `/watch/${encodeURIComponent(srv.provider)}/${encodeURIComponent(anilistId)}/${encodeURIComponent(srv.lang)}/${encodeURIComponent(srv.provider)}-${encodeURIComponent(ep)}`;
  const data = await tryFetchJson(watchPath);
  const list = Array.isArray(data?.streams) ? data.streams : (Array.isArray(data?.sources) ? data.sources : []);
  if (list.length) return data;

  throw new Error(`No streams returned on ${srv.name}`);
}

// A non-auto Direct HLS server can fail on a title the fast providers still
// carry. Those providers answer without the /episodes/:id map, so one bounded walk
// is worth it before dropping all the way to an embed.
async function tryWorkingHlsFailover(failedProvider, lang, anilistId, ep, outerSignal = null) {
  const order = AUTO_HLS_FAST_PROVIDERS.filter((p) => p !== failedProvider);
  if (!order.length) return null;

  const ctrl = new AbortController();
  const relay = () => { try { ctrl.abort(); } catch {} };
  if (outerSignal) {
    if (outerSignal.aborted) return null;
    outerSignal.addEventListener("abort", relay, { once: true });
  }
  // The failover is best-effort: it must not outlive the Auto HLS ceiling.
  const budget = setTimeout(relay, AUTO_HLS_TIMEOUT_MS);

  try {
    for (const provider of order) {
      if (ctrl.signal.aborted) return null;
      const srv = API_SERVERS.find((s) => s.provider === provider && s.lang === lang);
      if (!srv) continue;
      try {
        const payload = await resolveAnivexaWatchPayload(srv, anilistId, ep, null, ctrl.signal, true);
        const raw = Array.isArray(payload?.streams) ? payload.streams : (Array.isArray(payload?.sources) ? payload.sources : []);
        const streams = rankAnivexaStreams(raw, lang).filter((s) => getStreamType(s) !== "embed");
        if (!streams.length) continue;
        if (!getActiveHlsProxy() && streams.every((s) => Boolean(getStreamReferer(s)))) continue;
        const tagged = streams.map((s) => ({ ...s, server: s.server || srv.name, subtitles: s.subtitles || payload.subtitles || [] }));
        logDebug(`HLS failover: ${srv.name} served the episode after ${failedProvider} failed.`);
        return { srv, streams: tagged, subtitles: tagged[0].subtitles || payload.subtitles || [] };
      } catch (e) {
        logDebug(`HLS failover ${srv.name}: ${e?.message || e}`);
      }
    }
    return null;
  } finally {
    clearTimeout(budget);
    if (outerSignal) outerSignal.removeEventListener("abort", relay);
  }
}

async function loadApiServer(idx, retry = 0, seq = null) {
  const reqId = seq ?? ++apiLoadSeq;
  // Cancel anything still in flight for the previous server/episode, so a slow
  // response cannot hijack the player after the user has moved on.
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
  }
  const abortCtrl = new AbortController();
  activeApiAbortCtrl = abortCtrl;
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  currentServerType = "api";
  currentServerIndex = idx;
  renderServerButtons();
  const srv = API_SERVERS[idx];
  updateAdShieldUI(srv);
  const frame = $("video-frame");
  const video = $("hls-video");
  const box = $("hls-status");
  const txt = $("hls-status-text");
  frame.style.display = video.style.display = "none";
  frame.src = "about:blank";
  box.style.display = "flex";
  txt.textContent = `Connecting to ${srv.name} via Anivexa v2.3...`;
  $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);

  try {
    const anilistId = currentAnime.id;
    const ep = currentEpisode;
    const cacheKey = `vexin_anivexa_${srv.provider}_${anilistId}_${srv.lang}_${ep}`;
    // 3-minute TTL: provider stream URLs (e.g. media.settlar.io) carry tokens
    // that expire, so a longer cache hands the player a dead URL.
    let sd = readSessionCache(cacheKey);

    if (!sd) {
      sd = await resolveAnivexaWatchPayload(srv, anilistId, ep, null, abortCtrl.signal);
      if (reqId !== apiLoadSeq || !currentAnime) return;
      const list = Array.isArray(sd?.streams) ? sd.streams : (Array.isArray(sd?.sources) ? sd.sources : []);
      if (list.length) {
        writeSessionCache(cacheKey, sd, 3 * 60 * 1000);
      }
    }

    if (reqId !== apiLoadSeq || !currentAnime) return;
    const rawStreams = Array.isArray(sd?.streams) ? sd.streams : (Array.isArray(sd?.sources) ? sd.sources : []);
    const ranked = rankAnivexaStreams(rawStreams, srv.lang);
    if (!ranked.length) throw new Error("No streams returned for this episode");

    const playableDirect = ranked.filter((s) => getStreamType(s) !== "embed");
    if (!playableDirect.length) {
      const emb = ranked[0];
      box.style.display = "none";
      $("hls-hotkey-bar").style.display = "none";
      mountEmbedIframe(emb.url, true, `${srv.name} (${emb.server || "Embed"})`);
      $("now-playing-meta").textContent = `Episode ${currentEpisode} • ${srv.name} (${emb.server || "Embed Fallback"})`;
      saveWatchHistory(currentAnime, currentEpisode);
      logDebug(`Anivexa embed fallback [${srv.name}]: ${emb.url}`);
      return;
    }

    box.style.display = "none";
    video.style.display = "block";
    $("hls-hotkey-bar").style.display = "block";
    const dynamicFallbacks = Array.isArray(sd._extraFallbacks) ? sd._extraFallbacks : [];
    attachSubtitleTracks(video, playableDirect[0].subtitles || sd.subtitles, reqId, abortCtrl.signal);
    await attachHlsStream(video, playableDirect[0], playableDirect.slice(1), sd.subtitles, retry, reqId, dynamicFallbacks);
    if (reqId !== apiLoadSeq || !currentAnime) return;
    saveWatchHistory(currentAnime, currentEpisode);
    logDebug(`Anivexa stream [${srv.name} / ${playableDirect[0].server || "Direct"} / ${getStreamType(playableDirect[0])}]: ${playableDirect[0].url}`);
  } catch (err) {
    if (reqId !== apiLoadSeq || !currentAnime || abortCtrl.signal.aborted) return;
    logDebug(`Anivexa Error (${srv.name}): ${err.message}`);
    const nextIdx = findNextSameLangApiIndex(idx, srv.lang);
    if (retry < 2 && nextIdx !== -1) {
      txt.textContent = `⚠️ ${srv.name}: ${err.message} — trying ${API_SERVERS[nextIdx].name}...`;
      return setTimeout(() => {
        if (reqId === apiLoadSeq && currentAnime) loadApiServer(nextIdx, retry + 1, reqId);
      }, 300);
    }

    // Before giving up on Direct HLS, let the live-confirmed fast providers try
    // the same episode: the server that just failed is often the only one with a
    // stale route, not the only one carrying the title.
    if (srv.provider !== "auto") {
      const failover = await tryWorkingHlsFailover(srv.provider, srv.lang, currentAnime.id, currentEpisode, abortCtrl.signal);
      if (failover && reqId === apiLoadSeq && currentAnime && !abortCtrl.signal.aborted) {
        const fs = failover.streams;
        box.style.display = "none";
        video.style.display = "block";
        $("hls-hotkey-bar").style.display = "block";
        $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${failover.srv.name}`;
        logDebug(`Anivexa failover [${srv.name} → ${failover.srv.name}]`);
        attachSubtitleTracks(video, fs[0].subtitles || failover.subtitles, reqId, abortCtrl.signal);
        await attachHlsStream(video, fs[0], fs.slice(1), failover.subtitles, 0, reqId, []);
        if (reqId !== apiLoadSeq || !currentAnime) return;
        saveWatchHistory(currentAnime, currentEpisode);
        return;
      }
      if (reqId !== apiLoadSeq || !currentAnime || abortCtrl.signal.aborted) return;
    }

    if (preferDirectHls && EMBED_SERVERS.length) {
      const embIdx = srv.lang === "dub" ? Math.max(0, EMBED_SERVERS.findIndex((s) => s.lang === "dub")) : 0;
      pushToast(`ℹ️ No Direct HLS available for this episode — switched to <strong>${escapeHtml(EMBED_SERVERS[embIdx].name)}</strong>.`);
      return loadEmbedServer(embIdx);
    }
    txt.innerHTML = `⚠️ ${escapeHtml(srv.name)}: ${escapeHtml(err.message)}.<br/>Pick a 🟢 green-dot Direct HLS server or an Embed source above.`;
  }
}
// ===== [END] 11-streaming.js =====

// ===== [START] 12-hls-player.js =====
async function attachHlsStream(video, streamObj, fallbackStreams = [], topSubtitles = [], retryCount = 0, reqId = apiLoadSeq, dynamicFallbacks = []) {
  if (reqId !== apiLoadSeq || !currentAnime) return;
  const sObj = typeof streamObj === "string" ? { url: streamObj } : streamObj;
  const referer = getStreamReferer(sObj);
  const hasProxy = Boolean(getActiveHlsProxy());
  const useProxyNow = Boolean(sObj._forceProxy || (referer && hasProxy && !sObj._triedProxy));
  const streamUrl = useProxyNow ? buildProxiedStreamUrl(sObj.url, referer, true) : sObj.url;
  const streamType = sObj._forceType || getStreamType(sObj);
  const extraHeaders = sObj.headers && typeof sObj.headers === "object" ? sObj.headers : {};
  activeStreamUrl = streamUrl;

  const saved = watchHistory.find((h) => h?.id === currentAnime.id && h.ep === currentEpisode);
  const resumeAt = saved?.timestamp > 5 ? saved.timestamp : 0;
  video.playbackRate = playbackSpeed;
  const onReady = () => {
    if (reqId !== apiLoadSeq || !currentAnime) return;
    video.playbackRate = playbackSpeed;
    if (resumeAt > 0 && video.duration && resumeAt < video.duration - 15) video.currentTime = resumeAt;
    video.play().catch(() => {});
  };

  const tryNextCandidate = (reason = "") => {
    if (reqId !== apiLoadSeq || !currentAnime) return;
    logDebug(`Stream playback failed (${sObj.server || streamType}${useProxyNow ? " via proxy" : ""}) [${reason}]: ${sObj.url}`);

    // 1. Proxied -> Direct fallback (when referer-proxied request failed)
    if (useProxyNow && !sObj._triedDirect && sanitizeUrl(sObj.url)) {
      const directCandidate = { ...sObj, referer: "", headers: {}, _triedProxy: true, _triedDirect: true, _forceProxy: false };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachHlsStream(video, directCandidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 2. Direct -> Cloudflare Worker Proxy fallback (fixes Origin/Referer 403 on signed CDNs like Ani.pm / media.settlar.io)
    if (!useProxyNow && hasProxy && !sObj._triedProxy && sanitizeUrl(sObj.url)) {
      const proxyCandidate = { ...sObj, _triedDirect: true, _triedProxy: true, _forceProxy: true };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachHlsStream(video, proxyCandidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 3. Extensionless /v1/object/ URL that turned out to be MP4 instead of M3U8
    if (/MANIFEST_PARSING_ERROR/i.test(reason) && !sObj._triedMp4 && !/\.m3u8/i.test(sObj.url)) {
      const mp4Candidate = { ...sObj, _triedMp4: true, _forceType: "mp4", _forceProxy: useProxyNow };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      attachHlsStream(video, mp4Candidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 4. Merge any additional raced providers (e.g. AnimeGG finishing behind Ani.pm)
    const combinedFallbacks = fallbackStreams.length
      ? [...fallbackStreams, ...dynamicFallbacks.splice(0)]
      : dynamicFallbacks.splice(0);

    if (combinedFallbacks.length) {
      const next = combinedFallbacks[0];
      logDebug(`Trying next candidate (${next.server || getStreamType(next)}): ${next.url}`);
      if (getStreamType(next) === "embed") {
        destroyHls();
        video.style.display = "none";
        $("hls-hotkey-bar").style.display = "none";
        mountEmbedIframe(next.url, true, next.server || "Embed");
        return;
      }
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachSubtitleTracks(video, next.subtitles || topSubtitles, reqId, activeApiAbortCtrl?.signal || null);
      attachHlsStream(video, next, combinedFallbacks.slice(1), topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    destroyHls();
    const curSrv = API_SERVERS[currentServerIndex];
    const nextIdx = curSrv ? findNextSameLangApiIndex(currentServerIndex, curSrv.lang) : -1;
    if (retryCount < 2 && nextIdx !== -1) {
      loadApiServer(nextIdx, retryCount + 1, reqId);
      return;
    }
    if (preferDirectHls && EMBED_SERVERS.length) {
      const embIdx = curSrv?.lang === "dub" ? Math.max(0, EMBED_SERVERS.findIndex((s) => s.lang === "dub")) : 0;
      pushToast(`ℹ️ Direct HLS unavailable here — switched to <strong>${escapeHtml(EMBED_SERVERS[embIdx].name)}</strong>.`);
      loadEmbedServer(embIdx);
      return;
    }
    $("hls-status").style.display = "flex";
    $("hls-status-text").innerHTML = `⚠️ Stream blocked (${escapeHtml(reason || "403 / Offline")}). Pick a 🟢 green-dot Direct HLS server or Embed source above.`;
  };

  video.referrerPolicy = "no-referrer";
  if (!video.querySelector("track")) video.removeAttribute("crossorigin");
  const isMp4 = streamType === "mp4" || /\.mp4(\?|$)/i.test(String(sObj.url || ""));

  const clearStreamTimer = () => {
    if (window._vexinStreamTimer) {
      clearTimeout(window._vexinStreamTimer);
      window._vexinStreamTimer = null;
    }
  };

  // 18s for proxied MP4 metadata buffering, 10s for HLS manifests
  window._vexinStreamTimer = setTimeout(() => {
    if (reqId === apiLoadSeq && video.readyState === 0 && !video.error) {
      tryNextCandidate("Stream startup timeout");
    }
  }, isMp4 ? 18000 : 10000);

  video.addEventListener("loadedmetadata", clearStreamTimer, { once: true });
  video.addEventListener("canplay", clearStreamTimer, { once: true });
  video.addEventListener("playing", clearStreamTimer, { once: true });
  video.addEventListener("error", clearStreamTimer, { once: true });

  const applyCustomXhrHeaders = (xhr) => {
    Object.entries(extraHeaders).forEach(([k, v]) => {
      if (!v || /^(referer|origin|host|user-agent|cookie)$/i.test(k)) return;
      try { xhr.setRequestHeader(k, String(v)); } catch {}
    });
  };

  // Fetch the player library only when this stream actually needs it.
  if (streamType === "dash") {
    try { await ensureDashLibrary(); } catch {}
    if (reqId !== apiLoadSeq || !currentAnime) return;
  } else if (streamType === "hls" || streamUrl.includes(".m3u8")) {
    try { await ensureHlsLibrary(); } catch {}
    if (reqId !== apiLoadSeq || !currentAnime) return;
  }

  if (streamType === "dash" && window.dashjs) {
    dashInstance = window.dashjs.MediaPlayer().create();
    dashInstance.extend("RequestModifier", () => ({
      modifyRequestHeader: (xhr) => {
        applyCustomXhrHeaders(xhr);
        return xhr;
      }
    }), true);
    dashInstance.initialize(video, streamUrl, true);
    dashInstance.on(window.dashjs.MediaPlayer.events.ERROR, () => tryNextCandidate("DASH error"));
    video.onloadedmetadata = () => {
      updateStreamTechBadge();
      onReady();
    };
  } else if (window.Hls && Hls.isSupported() && (streamType === "hls" || streamUrl.includes(".m3u8"))) {
    const low = networkMode === "ultralow" || preferredQuality === "144" || preferredQuality === "240";
    const bal = networkMode === "balanced" || preferredQuality === "360" || preferredQuality === "480";
    hlsInstance = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      startLevel: low ? 0 : -1,
      testBandwidth: !low,
      abrEwmaDefaultEstimate: low ? 220000 : (bal ? 550000 : 1200000),
      abrBandWidthFactor: low ? 0.72 : 0.85,
      abrBandWidthUpFactor: low ? 0.5 : 0.7,
      capLevelToPlayerSize: true,
      backBufferLength: 30,
      maxBufferLength: low ? 12 : (bal ? 20 : 28),
      maxMaxBufferLength: low ? 24 : (bal ? 40 : 60),
      maxBufferHole: 0.5,
      nudgeMaxRetry: 4,
      fragLoadingMaxRetry: 2,
      manifestLoadingMaxRetry: 1,
      levelLoadingMaxRetry: 1,
      fragLoadingTimeOut: 12000,
      manifestLoadingTimeOut: 10000,
      levelLoadingTimeOut: 10000,
      xhrSetup: (xhr) => {
        xhr.withCredentials = false;
        applyCustomXhrHeaders(xhr);
      }
    });
    hlsInstance.loadSource(streamUrl);
    hlsInstance.attachMedia(video);
    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      populateDynamicHlsQualityOptions();
      applyHlsQualityAndCodec();
      updateStreamTechBadge();
      onReady();
    });
    hlsInstance.on(Hls.Events.LEVEL_SWITCHED, updateStreamTechBadge);
    let netRetries = 0;
    hlsInstance.on(Hls.Events.ERROR, (_e, d) => {
      if (!d?.fatal) return;
      const code = d.response?.code || 0;
      if (code === 401 || code === 403 || code === 404 || code === 410) {
        if (code === 403 && /media\.settlar\.io|beta\.cno\.to/i.test(String(sObj.url || ""))) {
          sObj._triedDirect = sObj._triedProxy = true;
        }
        return tryNextCandidate(`HTTP ${code}`);
      }
      if (d.type === Hls.ErrorTypes.NETWORK_ERROR && netRetries < 1) {
        netRetries++;
        hlsInstance.startLoad();
      } else if (d.type === Hls.ErrorTypes.MEDIA_ERROR) {
        hlsInstance.recoverMediaError();
      } else {
        tryNextCandidate(d.details || "HLS fatal");
      }
    });
  } else {
    video.src = streamUrl;
    video.onerror = () => tryNextCandidate(`MediaError ${video.error?.code || "unknown"}`);
    video.onloadedmetadata = () => {
      updateStreamTechBadge();
      onReady();
    };
  }

  let lastProgressTime = 0;
  let stallCount = 0;
  clearInterval(stallWatchdogTimer);
  stallWatchdogTimer = setInterval(() => {
    if (!currentAnime || currentServerType !== "api" || video.paused || video.ended || video.readyState >= 3) {
      stallCount = 0;
      return;
    }
    if (Math.abs(video.currentTime - lastProgressTime) < 0.1) {
      stallCount++;
      if (stallCount >= 4) {
        stallCount = 0;
        if (hlsInstance) {
          if (hlsInstance.currentLevel > 0) hlsInstance.nextLevel = hlsInstance.currentLevel - 1;
          hlsInstance.startLoad();
        }
        try { video.currentTime += 0.05; } catch {}
        logDebug("Anti-buffer watchdog recovered stalled playback");
      }
    } else {
      lastProgressTime = video.currentTime;
      stallCount = 0;
    }
  }, 1000);

  let lastSec = 0;
  video.ontimeupdate = () => {
    if (!currentAnime || !video.duration) return;
    const now = Math.floor(video.currentTime);
    if (Math.abs(now - lastSec) >= 5) {
      lastSec = now;
      saveWatchHistory(currentAnime, currentEpisode, video.currentTime, video.duration);
    }
    if (!anilistSyncedThisEp && video.currentTime / video.duration >= 0.82) {
      anilistSyncedThisEp = true;
      syncEpisodeToAniList(currentAnime.id, currentEpisode);
    }
    if (!xpAwardedThisEp && video.currentTime / video.duration >= 0.82) {
      xpAwardedThisEp = true;
      awardWatchXp(currentAnime, currentEpisode);
    }
  };

  video.onended = () => {
    if (!xpAwardedThisEp && currentAnime) {
      xpAwardedThisEp = true;
      awardWatchXp(currentAnime, currentEpisode);
    }
    if (autoNextEnabled) changeEpisode(1, false);
  };
}

function destroyHls() {
  clearInterval(stallWatchdogTimer);
  revokeSubtitleBlobs();
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
  if (dashInstance) {
    try { dashInstance.reset(); } catch {}
    dashInstance = null;
  }
  activeStreamUrl = "";
  const v = $("hls-video");
  v.ontimeupdate = v.onended = v.onerror = v.onloadedmetadata = null;
  v.pause();
  v.removeAttribute("src");
  v.load();
}
// ===== [END] 12-hls-player.js =====

// ===== [START] 13-navigation.js =====
document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) || currentServerType !== "api" || !currentAnime) return;
  const v = $("hls-video");
  if (!v || v.style.display === "none") return;
  if (e.code === "Space") { e.preventDefault(); v.paused ? v.play() : v.pause(); }
  else if (e.key === "f" || e.key === "F") { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen() : $("player-wrapper").requestFullscreen().catch(() => {}); }
  else if (e.key === "m" || e.key === "M") { e.preventDefault(); v.muted = !v.muted; }
  else if (e.key === "n" || e.key === "N") { e.preventDefault(); changeEpisode(1, true); }
  else if (e.key === "]") { e.preventDefault(); setPlaybackSpeed(Math.min(2, +(playbackSpeed + 0.25).toFixed(2))); }
  else if (e.key === "[") { e.preventDefault(); setPlaybackSpeed(Math.max(0.5, +(playbackSpeed - 0.25).toFixed(2))); }
});

const formatSeconds = (s) => `${Math.floor(Math.max(0, Math.floor(s || 0)) / 60)}:${String(Math.max(0, Math.floor(s || 0)) % 60).padStart(2, "0")}`;

function saveWatchHistory(a, ep, ts = 0, dur = 0) {
  if (!a?.id) return;
  const ex = watchHistory.find((h) => h?.id === a.id);
  watchHistory = [
    {
      ...a,
      ep,
      timestamp: ts > 0 ? ts : (ex?.ep === ep ? ex.timestamp : 0),
      duration: dur > 0 ? dur : (ex?.ep === ep ? ex.duration : 0),
      updatedAt: Date.now()
    },
    ...watchHistory.filter((h) => h?.id !== a.id)
  ].slice(0, 20);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function removeHistoryItem(e, id) {
  e.stopPropagation();
  watchHistory = watchHistory.filter((h) => h?.id !== id);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function renderContinueWatching() {
  const sec = $("continue-section");
  const strip = $("continue-strip");
  const items = filterAnimeByMaturity(watchHistory);
  if (!sec || !strip) return;
  if (!items.length) {
    sec.style.display = "none";
    return;
  }
  sec.style.display = "block";
  strip.innerHTML = "";
  items.forEach((it) => {
    const pct = it.duration > 0 ? Math.min(100, Math.round((it.timestamp / it.duration) * 100)) : 0;
    const c = document.createElement("div");
    c.className = "cw-card";
    c.innerHTML = [
      `<button class="cw-remove" title="Remove" onclick="removeHistoryItem(event,${it.id})">✕</button>`,
      `<img src="${escapeHtml(getCoverImage(it))}" alt="" loading="lazy"/>`,
      `<div class="cw-info"><div class="cw-title">${escapeHtml(getDisplayTitle(it))}</div>`,
      `<div class="cw-ep">Episode ${it.ep || 1}</div>`,
      `<div class="cw-time">${it.timestamp > 5 && it.duration > 0 ? `${formatSeconds(it.timestamp)} / ${formatSeconds(it.duration)}` : "Resume episode"}</div>`,
      `<div class="cw-progress-track"><div class="cw-progress-fill" style="width:${pct}%"></div></div></div>`
    ].join("");
    c.onclick = () => openAnime(it, it.ep || 1);
    strip.appendChild(c);
  });
}

function clearHistory() {
  watchHistory = [];
  localStorage.removeItem("vexin_history");
  renderContinueWatching();
}

function toggleWatchlist() {
  if (!currentAnime) return;
  const ex = watchlist.some((x) => x?.id === currentAnime.id);
  watchlist = ex ? watchlist.filter((x) => x?.id !== currentAnime.id) : [currentAnime, ...watchlist];
  localStorage.setItem("vexin_watchlist", JSON.stringify(watchlist));
  updateWatchlistButton();
  if (currentTab === "WATCHLIST") renderWatchlist();
}

const updateWatchlistButton = () => {
  if (currentAnime) $("watchlist-toggle-btn").textContent = watchlist.some((x) => x?.id === currentAnime.id) ? "✓ In My List" : "+ My List";
};

function renderWatchlist() {
  $("section-title").textContent = "My Saved List";
  $("hero-banner").style.display = "none";
  renderGrid(filterAnimeByMaturity(watchlist));
}

const setActiveNavTab = (tab) => document.querySelectorAll(".tab-btn, .rail-btn[data-tab], .mb-btn[data-tab], .re-mb-btn[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));

function showCatalogView() {
  $("schedule-section").style.display = $("leaderboard-section").style.display = "none";
  $("content-layout").style.display = "grid";
  renderContinueWatching();
}

function switchTab(tab) {
  setWatchingMode(false);
  // The left rail and mobile bar use lowercase data-tab values; normalise them
  // to the app's tab names so all nav surfaces drive the same state.
  const raw = String(tab || "").toLowerCase();
  const TAB_MAP = {
    home: "TRENDING", trending: "TRENDING", search: "SEARCH", schedule: "SCHEDULE",
    leaderboard: "LEADERBOARD", watchlist: "WATCHLIST", airing: "AIRING",
    popular: "POPULAR", movies: "MOVIES", news: "NEWS", status: "STATUS", details: "DETAILS",
    guides: "GUIDES", settings: "SETTINGS", preferences: "SETTINGS", credits: "CREDITS"
  };
  const RAIL_KEY = {
    TRENDING: "home", SEARCH: "search", SCHEDULE: "schedule", LEADERBOARD: "leaderboard",
    WATCHLIST: "watchlist", NEWS: "news", STATUS: "status", DETAILS: "details",
    GUIDES: "guides", SETTINGS: "settings", CREDITS: "credits"
  };
  currentTab = TAB_MAP[raw] || String(tab || "").toUpperCase();
  setActiveNavTab(currentTab);
  const railKey = RAIL_KEY[currentTab] || raw;
  document.querySelectorAll(".side-rail .rail-item[data-tab], .re-mobile-bar .re-mb-btn[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === railKey));

  const content = $("content-layout");
  const schedule = $("schedule-section");
  const board = $("leaderboard-section");
  const hero = $("hero-banner");
  const details = $("view-details");
  const news = $("view-news");
  const status = $("view-status");
  const guides = $("view-guides");
  const settingsView = $("view-settings");
  const creditsView = $("view-credits");
  const hidePanel = (el) => { if (el) el.hidden = true; };

  if (currentTab === "NEWS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(status); hidePanel(guides); hidePanel(settingsView); hidePanel(creditsView);
    if (news) news.hidden = false;
    return loadAnimeNewsFeed();
  }
  if (currentTab === "STATUS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(guides); hidePanel(settingsView); hidePanel(creditsView);
    if (status) status.hidden = false;
    return runLiveStatusChecks();
  }
  if (currentTab === "DETAILS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(settingsView); hidePanel(creditsView);
    if (details) details.hidden = false;
    return;
  }
  if (currentTab === "GUIDES") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(settingsView); hidePanel(creditsView);
    if (guides) guides.hidden = false;
    if (typeof renderGuidesView === "function") renderGuidesView();
    return;
  }
  if (currentTab === "SETTINGS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(creditsView);
    if (settingsView) settingsView.hidden = false;
    if (typeof renderSettingsView === "function") renderSettingsView();
    return;
  }
  if (currentTab === "CREDITS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(settingsView);
    if (creditsView) creditsView.hidden = false;
    if (typeof renderCreditsView === "function") renderCreditsView();
    return;
  }

  hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(settingsView); hidePanel(creditsView);

  // "SEARCH" is not a catalog feed — the rail's Search item focuses the header
  // input instead (loadCatalog("SEARCH") would silently render a popularity list).
  if (currentTab === "SEARCH") {
    showCatalogView();
    const inp = $("search-input");
    if (inp) { inp.focus(); inp.select?.(); }
    return;
  }

  if (currentTab === "SCHEDULE") {
    hero.style.display = content.style.display = board.style.display = "none";
    schedule.style.display = "block";
    // The week timeline mounts into #schedule-container and hides the legacy
    // Prev/Today/Next toolbar itself; without it, keep the legacy schedule.
    if (typeof renderFastReanimeSchedule === "function" && $("schedule-container")) {
      return renderFastReanimeSchedule();
    }
    return setScheduleToday();
  }
  if (currentTab === "LEADERBOARD") {
    hero.style.display = content.style.display = schedule.style.display = "none";
    board.style.display = "block";
    return loadLeaderboard();
  }
  showCatalogView();
  currentTab === "WATCHLIST" ? renderWatchlist() : loadCatalog(currentTab);
}

function resetHome() {
  $("search-input").value = "";
  currentSearchTerm = "";
  closePlayer();
  switchTab("TRENDING");
}
// ===== [END] 13-navigation.js =====