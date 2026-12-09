function openCurrentAnimeDetails() {
  const anime = currentAnime;
  if (!anime?.id) return;
  closePlayer();
  openAnimeDetails(anime);
}

async function openAnimeDetails(anime) {
  if (!anime?.id) return;
  // Entering the Details view must not leave a stream playing (with audio)
  // behind it: setWatchingMode(false) only un-hides the catalog, and
  // #player-section's inline display is restored solely by closePlayer().
  if (currentAnime) closePlayer();
  switchTab("details");
  // The Details view is its own page: name it in the tab title and the
  // OG/Twitter tags. No episode is in context here, so this call sets only the
  // series-level metadata (closePlayer() has just reset the title to generic).
  updatePageMetadata(anime);
  _showSpoilerTags = false;
  const box = $("details-container");
  if (!box) return;
  box.innerHTML = `<div class="details-card">Loading anime details &amp; related seasons...</div>`;

  const query = `query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id idMal title { romaji english native } synonyms
      bannerImage coverImage { extraLarge large }
      description(asHtml: false) format episodes duration status season seasonYear
      startDate { year month day } averageScore genres
      studios(isMain: true) { nodes { name } }
      tags { name rank isMediaSpoiler }
      relations {
        edges {
          relationType
          node {
            id idMal type format episodes seasonYear
            startDate { year month day }
            title { romaji english native }
            bannerImage coverImage { extraLarge large }
          }
        }
      }
    }
  }`;

  try {
    const data = await fetchJsonWithTimeout(ANILIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables: { id: Number(anime.id) } })
    }, 12000);
    _lastDetailsMedia = data?.data?.Media || data?.Media || anime;
    renderAnimeDetailsHTML(_lastDetailsMedia);
  } catch {
    _lastDetailsMedia = anime;
    renderAnimeDetailsHTML(anime);
  }
}

function buildChronologicalFranchise(m) {
  const allowed = new Set(["PREQUEL", "SEQUEL", "PARENT", "SIDE_STORY", "SPIN_OFF", "ALTERNATIVE", "SUMMARY"]);
  const dateNum = (d, y) => ((d?.year || y || 9999) * 10000) + ((d?.month || 1) * 100) + (d?.day || 1);
  const items = [{
    id: m.id, idMal: m.idMal, title: m.title, format: m.format || "TV",
    seasonYear: m.seasonYear, startDate: m.startDate, episodes: m.episodes,
    bannerImage: m.bannerImage, coverImage: m.coverImage,
    relationType: "SEASON 1 / CURRENT", isCurrent: true
  }];
  const seen = new Set([m.id]);
  for (const edge of m.relations?.edges || []) {
    const n = edge?.node;
    if (!n || n.type !== "ANIME" || !allowed.has(edge.relationType) || seen.has(n.id)) continue;
    seen.add(n.id);
    items.push({ ...n, relationType: edge.relationType.replace("_", " "), isCurrent: false });
  }
  return items.sort((a, b) => dateNum(a.startDate, a.seasonYear) - dateNum(b.startDate, b.seasonYear));
}

function renderAnimeDetailsHTML(m) {
  const box = $("details-container");
  if (!box) return;
  const banner = sanitizeUrl(m.bannerImage) || sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "";
  const poster = sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "";
  const title = getDisplayTitle(m);
  const altTitles = [m.title?.romaji, m.title?.native, ...(m.synonyms || []).slice(0, 3)].filter(Boolean);
  const studios = (m.studios?.nodes || []).map((s) => s.name);
  const tags = (m.tags || []).slice().sort((a, b) => (b.rank || 0) - (a.rank || 0));
  const spoilerCount = tags.filter((t) => t.isMediaSpoiler).length;
  const franchise = buildChronologicalFranchise(m);
  const startStr = m.startDate?.year
    ? `${m.startDate.year}-${String(m.startDate.month || 1).padStart(2, "0")}-${String(m.startDate.day || 1).padStart(2, "0")}`
    : "TBA";

  box.innerHTML = `
    <div class="details-hero-banner" style="background-image:url('${banner.replace(/'/g, "%27")}')"></div>
    <div class="details-header-grid">
      <img class="details-poster" src="${escapeHtml(poster)}" alt="${escapeHtml(title)}" />
      <div>
        <h1 style="margin:0;font-size:1.85rem;">${escapeHtml(title)}</h1>
        <div class="details-subtitle">${escapeHtml(m.title?.romaji || "")}</div>
        <p style="color:#cbd5e1;font-size:0.9rem;line-height:1.55;">${escapeHtml((m.description || "No synopsis available.").replace(/<[^>]+>/g, ""))}</p>
        <div class="details-chips">
          ${(m.genres || []).map((g) => `<span class="details-chip">${escapeHtml(g)}</span>`).join("")}
        </div>
        <div class="hero-actions" style="margin-top:0.8rem;">
          <button class="primary" id="details-watch-btn">▶ Watch Now</button>
          <button class="secondary" id="details-list-btn">+ Add to List</button>
          <button class="secondary" onclick="switchTab('home')">← Back</button>
        </div>
        <div class="details-chips">
          <span class="details-chip">${escapeHtml(m.format || "TV")}</span>
          <span class="details-chip">${m.episodes || "?"} episodes</span>
          <span class="details-chip">${m.duration || 24} min</span>
          <span class="details-chip">${escapeHtml(m.status || "RELEASING")}</span>
          <span class="details-chip">${escapeHtml((m.season || "") + " " + (m.seasonYear || ""))}</span>
        </div>
      </div>
    </div>
    <div class="details-body-grid">
      <aside class="details-meta-sidebar">
        <div class="details-meta-item"><span>Type</span><strong>${escapeHtml(m.format || "ANIME")}</strong></div>
        <div class="details-meta-item"><span>Episodes</span><strong>${m.episodes || "?"}</strong></div>
        <div class="details-meta-item"><span>Duration</span><strong>${m.duration || 24} min</strong></div>
        <div class="details-meta-item"><span>Status</span><strong>${escapeHtml(m.status || "Unknown")}</strong></div>
        <div class="details-meta-item"><span>Start Date</span><strong>${startStr}</strong></div>
        <div class="details-meta-item"><span>Season</span><strong>${escapeHtml((m.season || "") + " " + (m.seasonYear || ""))}</strong></div>
        <a href="https://anilist.co/anime/${Number(m.id)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;color:var(--accent);">AniList ↗</a>
        ${m.idMal ? `<a href="https://myanimelist.net/anime/${Number(m.idMal)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;color:var(--accent);">MyAnimeList ↗</a>` : ""}
      </aside>
      <div>
        <div class="details-card">
          <h3 style="margin:0 0 0.5rem;font-size:0.95rem;">Alternative Titles</h3>
          <div class="details-chips">${altTitles.map((t) => `<span class="details-chip">${escapeHtml(t)}</span>`).join("")}</div>
          <h3 style="margin:0.9rem 0 0.5rem;font-size:0.95rem;">Studios</h3>
          <div class="details-chips">${(studios.length ? studios : ["TBA"]).map((s) => `<span class="details-chip">${escapeHtml(s)}</span>`).join("")}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.9rem;">
            <h3 style="margin:0;font-size:0.95rem;">Tags</h3>
            ${spoilerCount ? `<button class="secondary" style="font-size:0.75rem;padding:0.2rem 0.55rem;" onclick="toggleDetailsSpoilers()">${_showSpoilerTags ? "Hide" : "Show"} ${spoilerCount} spoiler tags</button>` : ""}
          </div>
          <div class="tag-pill-grid">
            ${tags.filter((t) => _showSpoilerTags || !t.isMediaSpoiler).slice(0, 22).map((t) => `<span class="tag-pill ${t.isMediaSpoiler ? "spoiler" : ""}">${escapeHtml(t.name)}<b>${t.rank}%</b></span>`).join("")}
          </div>
        </div>
        <div class="details-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;font-size:0.95rem;">📺 RELATED SEASONS &amp; SERIES</h3>
            <span style="font-size:0.75rem;color:#94a3b8;">${franchise.length} ENTRIES</span>
          </div>
          <div class="franchise-grid">
            ${franchise.map((f) => {
              const fBg = sanitizeUrl(f.bannerImage) || sanitizeUrl(f.coverImage?.extraLarge) || sanitizeUrl(f.coverImage?.large) || "";
              return `<div class="franchise-card ${f.isCurrent ? "current" : ""}" onclick="openAnimeDetails({id:${Number(f.id)}})">
                <div class="franchise-card-bg" style="background-image:url('${fBg.replace(/'/g, "%27")}')"></div>
                <div class="franchise-card-rel">${escapeHtml(f.relationType)}</div>
                <div class="franchise-card-title">${escapeHtml(getDisplayTitle(f))}</div>
                <div class="franchise-card-sub">${escapeHtml(f.format || "TV")} • ${f.seasonYear || "TBA"}</div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>
    </div>`;

  const watchBtn = $("details-watch-btn");
  if (watchBtn) watchBtn.onclick = () => openAnime(m, 1);
  const listBtn = $("details-list-btn");
  if (listBtn) listBtn.onclick = () => {
    currentAnime = m;
    if (typeof toggleWatchlist === "function") toggleWatchlist();
  };
}

function toggleDetailsSpoilers() {
  _showSpoilerTags = !_showSpoilerTags;
  if (_lastDetailsMedia) renderAnimeDetailsHTML(_lastDetailsMedia);
}

/* --------------------------------------------------------------------------
   Live web & server status
   -------------------------------------------------------------------------- */
