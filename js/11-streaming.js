function findNextSameLangApiIndex(fromIdx, lang) {
  for (let i = fromIdx + 1; i < API_SERVERS.length; i++) {
    if (API_SERVERS[i].lang === lang) return i;
  }
  return -1;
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
      const avail = {};
      for (const p of VALID_ANIVEXA_PROVIDERS) {
        if (p === "auto") continue; // Auto HLS is a race mode, not a real Anivexa provider — never track its availability.
        if (data[p]) avail[p] = Boolean(data[p]?.episodes?.sub?.length || data[p]?.episodes?.dub?.length);
      }
      anivexaAvailability[anilistId] = avail;
      if (currentAnime?.id === anilistId) renderServerButtons();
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
  ["anikoto", "mmani", "animeheaven", "animegg", "reanime", "anihq", "pahenime"],
  ["animesalt", "aniwaves", "kaa"]
];
const AUTO_HLS_STAGGER_MS = 120;

// Racing every eligible provider at once made the browser ask Anivexa to scrape
// a dozen-plus providers in parallel on a single request, which is what pushed
// Render's instance into 500/502 territory. Only the providers confirmed to
// resolve live (anikoto, mmani, animeheaven) are raced; the rest join only when
// none of the three carries the title. The whole race is capped so one slow
// provider cannot hold the player open indefinitely.
const AUTO_HLS_FAST_PROVIDERS = ["anikoto", "mmani", "animeheaven"];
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
    // Stage 1: the live-confirmed three, raced with the /episodes/:id map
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

    // Stage 2: everything else, now with the episode map so availability can
    // narrow the list. Whatever is left of the ceiling applies.
    const epMap = await Promise.race([fetchAllProviderEpisodesCached(anilistId, signal), ceiling]);
    const fallbackPool = API_SERVERS.filter((s) => {
      if (s.provider === "auto" || s.lang !== lang) return false;
      if (s.provider === "animeonsen") return false; // DASH-only; slow to hand back a playable stream
      if (AUTO_HLS_FAST_PROVIDERS.includes(s.provider)) return false;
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

  // skipEpMap: the /episodes/:id map is the ~19s cold-start bottleneck, so a
  // caller that only needs one provider can opt out and go straight to the
  // provider's own route.
  const epMap = preloadedEpMap || (skipEpMap ? null : await fetchAllProviderEpisodesCached(anilistId, signal));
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
// carry. Those three answer without the /episodes/:id map, so one bounded walk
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

