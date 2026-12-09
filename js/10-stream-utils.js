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
    .filter((s) => getStreamType(s) !== "subtitle");

  // Audio lock: drop only entries that explicitly declare the OTHER language,
  // so a Dub button never plays a Sub track (and vice versa). If that filter
  // would empty the list entirely, keep everything — a provider that mislabels
  // all of its streams must stay playable rather than vanish.
  let pool = candidates;
  if (want) {
    const matching = candidates.filter((s) => {
      const declared = declaredAudioLang(s);
      return !declared || declared === want;
    });
    if (matching.length) pool = matching;
  }

  return pool.sort((a, b) => {
    const score = (item) => {
      const u = String(item && item.url ? item.url : "").toLowerCase();
      const kind = String(getStreamType(item) || "").toLowerCase();
      let pts = kind === "hls" ? 105 : kind === "mp4" ? 95 : kind === "dash" ? 75 : 10;
      // Prefer hosts that serve us directly. Most Referer-gated hosts work fine
      // through the Worker, but IP/Origin-bound signed CDNs (Ani.pm's
      // media.settlar.io, beta.cno.to) stall Auto HLS on a 403 either way.
      if (u.includes("animegg.org")) pts += 55;
      if (u.includes("media.settlar.io") || u.includes("beta.cno.to")) pts -= 140;
      // Anivexa v2.3 reports per-stream health as playlist.ok; a stream whose
      // own playlist is known-broken must never win an Auto HLS race.
      if (item && item.playlist && item.playlist.ok === false) pts -= 150;
      // isActive === false means the provider itself flagged the stream down.
      if (item && item.isActive === false) pts -= 60;
      // Prefer streams that do NOT need a Referer header first
      if (!getStreamReferer(item)) pts += 20;
      if (item && item.isActive) pts += 5;
      if (item && item.subtitleType === "softsub") pts += 3;
      return pts + (Number(item && item.priority) || 0);
    };
    return score(b) - score(a);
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
  try {
    const res = await fetchWithTimeout(cleanUrl, { signal }, 10000);
    if (res.ok) return toBlob(await res.text());
  } catch {}
  // A cross-origin .vtt that fails here was almost certainly refused by CORS
  // rather than missing, so retry it through the Worker and serve it from this
  // origin. Same-origin .vtt already returned above and is never proxied.
  if (!isSrt || inferredRef) {
    try {
      const proxied = buildProxiedStreamUrl(cleanUrl, inferredRef, true);
      if (proxied !== cleanUrl) {
        const res = await fetchWithTimeout(proxied, { signal }, 10000);
        if (res.ok) return toBlob(await res.text());
      }
    } catch {}
  }
  return cleanUrl;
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

