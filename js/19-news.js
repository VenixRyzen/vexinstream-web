async function loadAnimeNewsFeed() {
  const grid = $("news-grid");
  if (!grid) return;

  const cached = readStoredJson(sessionStorage, "vexin_news_cache_v2", null, "array");
  if (cached?.length) {
    _cachedNewsItems = cached;
    return renderNewsGrid();
  }

  const releaseAnnouncements = [
    {
      id: "vexin-release", category: "Announcement",
      title: "VexinStream Live: Ad-Free Direct HLS, Franchise Strip & Performance Overhaul",
      excerpt: "Zero backdrop-filter GPU pass, instant live status telemetry, chronological franchise order, and AnimeGG direct HLS priority.",
      date: new Date().toISOString(), author: "VexinStream Team",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/269-0836966634.jpg",
      animeId: 269
    },
    {
      id: "vexin-guide-hls", category: "Community",
      title: "How to Watch Ad-Free on Any Browser with Auto HLS",
      excerpt: "VexinStream starts episodes in native Direct HLS automatically — 1080p playback without pop-up ads.",
      date: new Date(Date.now() - 86400000).toISOString(), author: "VexinStream Guide",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-wf37VakJmZqs.jpg",
      animeId: 21
    }
  ];

  // Show the release notes immediately instead of a blank grid.
  _cachedNewsItems = [...releaseAnnouncements];
  renderNewsGrid();

  try {
    const query = `{
      Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: [TRENDING_DESC, POPULARITY_DESC], isAdult: false) {
          id status season seasonYear episodes
          title { english romaji }
          bannerImage coverImage { extraLarge large }
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }`;
    const json = await fetchJsonWithTimeout(ANILIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query })
    }, 10000);
    const mediaList = json?.data?.Page?.media || [];
    const dynamicNews = mediaList.map((m, i) => {
      const title = getDisplayTitle(m);
      const epInfo = m.nextAiringEpisode
        ? `Episode ${m.nextAiringEpisode.episode} airs ${new Date(m.nextAiringEpisode.airingAt * 1000).toLocaleDateString()}`
        : `${m.status || "RELEASING"} • ${m.season || ""} ${m.seasonYear || "TBA"}`;
      return {
        id: `ani-${m.id}`,
        category: m.nextAiringEpisode ? "Seasonal" : "Community",
        title: m.nextAiringEpisode ? `${title} — Episode ${m.nextAiringEpisode.episode} Broadcast Update` : `${title} Trending in ${m.seasonYear || "TBA"}`,
        excerpt: `${epInfo}. ${(m.description || "").replace(/<[^>]+>/g, "").slice(0, 120)}`,
        date: new Date(Date.now() - (i + 1) * 3600000 * 6).toISOString(),
        author: "AniList Seasonal",
        image: sanitizeUrl(m.bannerImage) || sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "",
        animeId: m.id
      };
    });
    if (dynamicNews.length) {
      _cachedNewsItems = [...releaseAnnouncements, ...dynamicNews];
      try { sessionStorage.setItem("vexin_news_cache_v2", JSON.stringify(_cachedNewsItems)); } catch {}
      renderNewsGrid();
    }
  } catch {}
}

function setNewsCategory(cat) {
  _currentNewsCat = cat;
  document.querySelectorAll("#news-cat-pills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
  renderNewsGrid();
}

// Placeholder for news thumbs whose upstream CDN image 404s (the release-note
// banner points at an AniList CDN file that can be retired without notice).
function newsImageFallback() {
  const box = document.createElement("div");
  box.className = "news-thumb-fallback";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="180" fill="#111524"/><g fill="none" stroke="#7c5cff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M96 50h32l10 15h86a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8V58a8 8 0 0 1 8-8Z"/><circle cx="160" cy="100" r="19"/></g><text x="160" y="158" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="17" font-weight="700" letter-spacing="2.5" fill="#8b93a7">VEXINSTREAM</text></svg>`;
  return box;
}

function renderNewsGrid() {
  const grid = $("news-grid");
  if (!grid) return;
  const q = ($("news-search-input")?.value || "").trim().toLowerCase();
  const sort = $("news-sort-select")?.value || "newest";
  const items = _cachedNewsItems
    .filter((n) => (_currentNewsCat === "all" || n.category === _currentNewsCat) && (!q || n.title.toLowerCase().includes(q) || (n.excerpt || "").toLowerCase().includes(q)))
    .sort((a, b) => (sort === "newest" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date)));

  if (!items.length) {
    grid.innerHTML = `<div class="loader">No news articles match this filter.</div>`;
    return;
  }
  grid.innerHTML = items.map((n) => `<article class="news-card" data-url="${escapeHtml(n.url || "")}" data-anime-id="${n.animeId ? Number(n.animeId) : ""}">
    <div class="news-thumb-wrap">
      ${n.image ? `<img src="${escapeHtml(n.image)}" alt="" loading="lazy" />` : ""}
      <span class="news-cat-badge">${escapeHtml(n.category)}</span>
    </div>
    <div class="news-card-body">
      <div class="news-card-title">${escapeHtml(n.title)}</div>
      <div class="news-card-excerpt">${escapeHtml(n.excerpt || "")}</div>
      <div class="news-card-footer"><span>${new Date(n.date).toLocaleDateString()}</span><span>${escapeHtml(n.author)}</span></div>
    </div>
  </article>`).join("");
  grid.querySelectorAll(".news-thumb-wrap img").forEach((img) => {
    img.addEventListener("error", () => { img.replaceWith(newsImageFallback()); }, { once: true });
  });
  grid.querySelectorAll(".news-card").forEach((el) => {
    el.onclick = () => {
      // Internal AniList-sourced cards open the in-app details view; external ones open a tab.
      const animeId = Number(el.dataset.animeId);
      if (Number.isInteger(animeId) && animeId > 0) return openAnimeDetails({ id: animeId });
      const u = el.dataset.url || "";
      if (u && u !== "#") window.open(u, "_blank", "noopener");
    };
  });
}

if (localStorage.getItem("vexin_sidebar_hidden") === "1") {
  toggleSidebarHidden(true);
}

