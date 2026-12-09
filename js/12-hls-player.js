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

  // Fast-fail: if the candidate has produced no metadata at all (readyState 0)
  // after ~10s (18s for MP4), treat it as dead — e.g. an Ani.pm signed URL
  // returning 403 — instead of letting the anti-buffer watchdog grind for ~25s.
  // Proxy-vs-direct ordering is already decided further up by `useProxyNow`
  // (proxy first only when the stream needs a Referer), and the rest is covered
  // by tryNextCandidate()'s staged two-way fallback: proxied -> direct, then
  // direct -> proxy via _forceProxy. That handles animegg.org (Referer required,
  // so proxy first) and media.settlar.io (direct-first, proxy as the retry)
  // without a second, duplicate attempt list.
  // crossOrigin is only needed when external WebVTT tracks are attached;
  // leaving it set makes direct <video> loads fail CORS-Origin on some CDNs.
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
        // media.settlar.io / beta.cno.to sign their URLs to the IP that asked for
        // them, so neither this browser nor the Worker can replay one. Mark both
        // transport attempts spent so the candidate is skipped instead of paying
        // for a direct→proxy→candidate chain that cannot succeed.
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

