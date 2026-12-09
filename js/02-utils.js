const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

// Only http(s) URLs are allowed through; javascript:, data: and anything else
// are rejected. blob: is opt-in for locally generated banner-crop previews.
function sanitizeUrl(url, allowBlob = false) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (allowBlob && raw.startsWith("blob:")) return raw;
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch {}
  return "";
}

function getCoverImage(a) {
  if (!a) return "";
  const raw = (typeof a.coverImage === "object" && a.coverImage)
    ? (a.coverImage.large || a.coverImage.extraLarge || a.coverImage.medium || a.bannerImage || "")
    : (a.coverImage || a.image || a.bannerImage || "");
  return sanitizeUrl(raw);
}

// Timeout covers the whole operation and any caller-supplied AbortSignal is
// composed in, so switching servers can cancel an in-flight request.
async function fetchWithTimeout(url, opts = {}, ms = 12000) {
  const ctrl = new AbortController();
  let timedOut = false;
  const externalSignal = opts.signal;
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } catch (e) {
    if (e.name === "AbortError" && timedOut) {
      throw new Error(`Request timed out (${Math.round(ms / 1000)}s)`);
    }
    throw e;
  } finally {
    clearTimeout(t);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

// Same, but consumes the body inside the window so a stalled response body
// cannot hang the caller after headers have already arrived.
async function fetchJsonWithTimeout(url, opts = {}, ms = 12000) {
  const ctrl = new AbortController();
  let timedOut = false;
  const externalSignal = opts.signal;
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!r.ok) {
      const errBody = await r.json().catch(() => ({}));
      throw new Error(errBody.error || errBody.message || `HTTP ${r.status}`);
    }
    return await r.json();
  } catch (e) {
    if (e.name === "AbortError" && timedOut) {
      throw new Error(`Request timed out (${Math.round(ms / 1000)}s)`);
    }
    throw e;
  } finally {
    clearTimeout(t);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

// hls.js (~400KB) and dash.js (~900KB) are only fetched when a stream actually
// needs them, and a second request for the same library reuses the first.
function loadExternalScript(src) {
  if (loadedScripts.has(src)) return loadedScripts.get(src);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loadedScripts.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(s);
  });
  loadedScripts.set(src, p);
  return p;
}

const ensureHlsLibrary = () => window.Hls
  ? Promise.resolve()
  : loadExternalScript("https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js");

const ensureDashLibrary = () => window.dashjs
  ? Promise.resolve()
  : loadExternalScript("https://cdn.dashjs.org/v4.7.4/dash.all.min.js");

function detectSupportedCodecs() {
  const ok = (m) => {
    try {
      return (window.MediaSource && MediaSource.isTypeSupported?.(m)) || Boolean(document.createElement("video").canPlayType?.(m));
    } catch {
      return false;
    }
  };
  supportedCodecs = {
    av01: ok('video/mp4; codecs="av01.0.04M.08"'),
    hvc1: ok('video/mp4; codecs="hvc1.1.6.L93.B0"') || ok('video/mp4; codecs="hev1.1.6.L93.B0"'),
    vp09: ok('video/webm; codecs="vp09.00.10.08"'),
    avc1: ok('video/mp4; codecs="avc1.42E01E"')
  };
}

