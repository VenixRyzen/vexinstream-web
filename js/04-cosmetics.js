const levelFromXp = (xp) => Math.floor(Math.sqrt(Math.max(0, Math.floor(Number(xp) || 0)) / 100)) + 1;
const xpForLevel = (lvl) => Math.pow(Math.max(1, Math.floor(Number(lvl) || 1)) - 1, 2) * 100;
const cosmeticCss = (cat, id) => ((COSMETICS_CATALOG[cat] || []).find((x) => x.id === id) || (COSMETICS_CATALOG[cat] || [])[0])?.css || "";
const cosmeticLabel = (cat, id) => (COSMETICS_CATALOG[cat] || []).find((x) => x.id === id) || (COSMETICS_CATALOG[cat] || [])[0] || null;

const getCustomBannerUrl = (p) => (p?.custom_banner_url || p?.custom_banner || "").trim();
const isVideoBannerUrl = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(url || "");

function renderProfileBannerBg(p) {
  const customUrl = sanitizeUrl(getCustomBannerUrl(p));
  if (p?.equipped_banner === "custom" && customUrl) {
    return isVideoBannerUrl(customUrl)
      ? `<div class="profile-banner-bg"><video src="${escapeHtml(customUrl)}" autoplay loop muted playsinline></video></div>`
      : `<div class="profile-banner-bg"><img src="${escapeHtml(customUrl)}" alt="Profile Banner" loading="lazy"/></div>`;
  }
  return `<div class="profile-banner-bg ${cosmeticCss("banners", p?.equipped_banner)}"></div>`;
}

let bannerCropState = {
  file: null,
  objectUrl: "",
  isAnimated: false,
  isVideo: false,
  zoom: 1,
  x: 0,
  y: 0,
  imgW: 0,
  imgH: 0
};

function resetBannerCropState() {
  if (bannerCropState.objectUrl) {
    try { URL.revokeObjectURL(bannerCropState.objectUrl); } catch {}
  }
  bannerCropState = { file: null, objectUrl: "", isAnimated: false, isVideo: false, zoom: 1, x: 0, y: 0, imgW: 0, imgH: 0 };
}

function handleCustomBannerFile(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4", "video/webm"];
  if (!allowed.includes(file.type)) {
    input.value = "";
    return pushToast("⚠️ Supported formats: PNG, JPG, WebP, GIF, MP4, or WebM.");
  }
  if (file.size > 4 * 1024 * 1024) {
    input.value = "";
    return pushToast("⚠️ File too large (max 4 MB).");
  }
  resetBannerCropState();
  const isVideo = file.type.startsWith("video/");
  const isAnimated = isVideo || file.type === "image/gif";
  bannerCropState = {
    file,
    objectUrl: URL.createObjectURL(file),
    isAnimated,
    isVideo,
    zoom: 1,
    x: 0,
    y: 0,
    imgW: 0,
    imgH: 0
  };
  renderProfileModal();
}

function onBannerCropImgLoad(img) {
  bannerCropState.imgW = img.naturalWidth || 1200;
  bannerCropState.imgH = img.naturalHeight || 320;
  updateBannerCropTransform();
  const stage = $("banner-crop-stage");
  if (!stage || stage.dataset.dragBound) return;
  stage.dataset.dragBound = "1";
  let dragging = false;
  let startX = 0;
  let startY = 0;
  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX - bannerCropState.x;
    startY = e.clientY - bannerCropState.y;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    bannerCropState.x = e.clientX - startX;
    bannerCropState.y = e.clientY - startY;
    updateBannerCropTransform();
  });
  const stopDrag = () => { dragging = false; };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
}

function setBannerCropZoom(val) {
  bannerCropState.zoom = Math.min(3, Math.max(1, parseFloat(val) || 1));
  updateBannerCropTransform();
}

function recenterBannerCrop() {
  bannerCropState.zoom = 1;
  bannerCropState.x = 0;
  bannerCropState.y = 0;
  if ($("banner-zoom-range")) $("banner-zoom-range").value = "1";
  updateBannerCropTransform();
}

function updateBannerCropTransform() {
  const stage = $("banner-crop-stage");
  const img = $("banner-crop-img");
  if (!stage || !img || !bannerCropState.imgW) return;
  const stageW = stage.clientWidth || 520;
  const stageH = stage.clientHeight || 112;
  const baseScale = Math.max(stageW / bannerCropState.imgW, stageH / bannerCropState.imgH);
  const scale = baseScale * bannerCropState.zoom;
  const dispW = bannerCropState.imgW * scale;
  const dispH = bannerCropState.imgH * scale;
  const maxX = Math.max(0, (dispW - stageW) / 2);
  const maxY = Math.max(0, (dispH - stageH) / 2);
  bannerCropState.x = Math.min(maxX, Math.max(-maxX, bannerCropState.x));
  bannerCropState.y = Math.min(maxY, Math.max(-maxY, bannerCropState.y));
  img.style.width = `${dispW}px`;
  img.style.height = `${dispH}px`;
  img.style.transform = `translate(calc(-50% + ${bannerCropState.x}px), calc(-50% + ${bannerCropState.y}px))`;
}

function renderCroppedBannerBlob() {
  return new Promise((resolve, reject) => {
    const stage = $("banner-crop-stage");
    const img = $("banner-crop-img");
    if (!stage || !img || !bannerCropState.imgW) return reject(new Error("Crop preview not ready."));
    const stageW = stage.clientWidth || 520;
    const stageH = stage.clientHeight || 112;
    const baseScale = Math.max(stageW / bannerCropState.imgW, stageH / bannerCropState.imgH);
    const scale = baseScale * bannerCropState.zoom;
    const dispW = bannerCropState.imgW * scale;
    const dispH = bannerCropState.imgH * scale;
    const srcX = ((dispW / 2) - (stageW / 2) - bannerCropState.x) / scale;
    const srcY = ((dispH / 2) - (stageH / 2) - bannerCropState.y) / scale;
    const srcW = stageW / scale;
    const srcH = stageH / scale;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = Math.max(240, Math.round(1200 * (stageH / stageW)));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed to encode banner image.")), "image/webp", 0.9);
  });
}

async function saveCustomBanner() {
  if (!supabaseClient || !supabaseUser || !bannerCropState.file) return;
  const btn = $("save-custom-banner-btn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Uploading...";
  }
  try {
    let uploadBlob = bannerCropState.file;
    let ext = (bannerCropState.file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    let contentType = bannerCropState.file.type;
    if (!bannerCropState.isAnimated) {
      uploadBlob = await renderCroppedBannerBlob();
      ext = "webp";
      contentType = "image/webp";
    }
    const oldPath = (supabaseProfile?.custom_banner_path || "").trim();
    const path = `${supabaseUser.id}/banner_${Date.now()}.${ext}`;
    let bucketUsed = "banners";
    let up = await supabaseClient.storage.from("banners").upload(path, uploadBlob, { upsert: true, contentType });
    if (up.error) {
      bucketUsed = "avatars";
      up = await supabaseClient.storage.from("avatars").upload(`banners/${path}`, uploadBlob, { upsert: true, contentType });
      if (up.error) throw up.error;
    }
    const finalPath = bucketUsed === "banners" ? path : `banners/${path}`;
    const { data: pub } = supabaseClient.storage.from(bucketUsed).getPublicUrl(finalPath);
    const publicUrl = pub?.publicUrl;
    if (!publicUrl) throw new Error("Could not resolve public banner URL.");

    let savedRow = null;
    let rpcRes = await supabaseClient.rpc("save_custom_banner", { p_banner_url: publicUrl, p_banner_path: finalPath });
    if (rpcRes.error && /Could not find the function|parameter|p_banner_url/i.test(rpcRes.error.message)) {
      rpcRes = await supabaseClient.rpc("save_custom_banner", { p_url: publicUrl, p_path: finalPath });
    }
    if (rpcRes.error && /Could not find the function|parameter|p_url/i.test(rpcRes.error.message)) {
      rpcRes = await supabaseClient.rpc("save_custom_banner", { p_custom_banner_url: publicUrl, p_custom_banner_path: finalPath });
    }
    if (!rpcRes.error) {
      savedRow = rpcRes.data && typeof rpcRes.data === "object" && rpcRes.data.id ? rpcRes.data : null;
    } else {
      const upd = await supabaseClient
        .from("profiles")
        .update({ custom_banner_url: publicUrl, custom_banner_path: finalPath, equipped_banner: "custom" })
        .eq("id", supabaseUser.id)
        .select("*")
        .single();
      if (upd.error) throw new Error(rpcRes.error.message || upd.error.message);
      savedRow = upd.data;
    }

    if (oldPath && oldPath !== finalPath) {
      const oldBucket = oldPath.startsWith("banners/") ? "avatars" : "banners";
      supabaseClient.storage.from(oldBucket).remove([oldPath]).catch(() => {});
    }

    supabaseProfile = savedRow || await loadOrCreateSupabaseProfile();
    resetBannerCropState();
    renderProfileModal();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    pushToast("🌌 <strong>Custom Banner saved &amp; equipped!</strong>");
  } catch (err) {
    pushToast(`⚠️ Banner upload failed: ${escapeHtml(err.message)}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "💾 Save Custom Banner";
    }
  }
}

async function equipCustomBanner() {
  if (!supabaseClient || !supabaseUser || !getCustomBannerUrl(supabaseProfile)) return;
  let res = await supabaseClient.rpc("equip_cosmetic", { p_category: "banner", p_value: "custom" });
  if (res.error) {
    res = await supabaseClient
      .from("profiles")
      .update({ equipped_banner: "custom" })
      .eq("id", supabaseUser.id)
      .select("*")
      .single();
  }
  if (res.error) return pushToast("⚠️ " + escapeHtml(res.error.message));
  supabaseProfile = (res.data && res.data.id) ? res.data : await loadOrCreateSupabaseProfile();
  renderProfileModal();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

function renderCustomBannerStudio(lvl, p) {
  const unlocked = lvl >= 50 || Boolean(p?.is_dev);
  if (!unlocked) {
    return [
      `<div class="custom-banner-box" style="opacity:.72;">`,
      `<div class="custom-banner-head">`,
      `<span class="custom-banner-title">🌌 Custom &amp; Animated Banner</span>`,
      `<span class="cos-item-tag">🔒 Unlocks at Lv. 30</span></div>`,
      `<div class="custom-banner-sub">Reach Level 50 to upload PNG, JPG, WebP (with crop) or animated GIF / MP4 / WebM banners.</div>`,
      `</div>`
    ].join("");
  }

  let editorHtml = "";
  if (bannerCropState.objectUrl) {
    if (bannerCropState.isAnimated) {
      const mediaTag = bannerCropState.isVideo
        ? `<video class="anim-preview" src="${escapeHtml(bannerCropState.objectUrl)}" autoplay loop muted playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"></video>`
        : `<img class="anim-preview" src="${escapeHtml(bannerCropState.objectUrl)}" alt="Animated Banner Preview" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"/>`;
      editorHtml = [
        `<div class="banner-crop-stage" id="banner-crop-stage" style="position:relative;width:100%;height:112px;max-height:112px;overflow:hidden;border-radius:10px;background:#06070b;border:1px solid var(--accent);">${mediaTag}</div>`,
        `<div class="banner-crop-hint">✨ Animated ${bannerCropState.isVideo ? "video" : "GIF"} ready — loops automatically on your profile</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">💾 Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    } else {
      editorHtml = [
        `<div class="banner-crop-stage draggable" id="banner-crop-stage" style="position:relative;width:100%;height:112px;max-height:112px;overflow:hidden;border-radius:10px;background:#06070b;border:1px solid var(--accent);">`,
        `<img class="crop-target" id="banner-crop-img" src="${escapeHtml(bannerCropState.objectUrl)}" onload="onBannerCropImgLoad(this)" alt="Crop Preview" style="position:absolute;left:50%;top:50%;max-width:none;"/>`,
        `</div>`,
        `<div class="banner-crop-hint">Drag inside the 112px banner strip to reposition • Use slider to zoom</div>`,
        `<div class="banner-crop-controls">`,
        `<label for="banner-zoom-range">Zoom</label>`,
        `<input type="range" id="banner-zoom-range" min="1" max="3" step="0.02" value="${bannerCropState.zoom}" oninput="setBannerCropZoom(this.value)"/>`,
        `<button type="button" class="secondary" style="padding:.28rem .55rem;font-size:.72rem;" onclick="recenterBannerCrop()">Reset</button>`,
        `</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">💾 Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    }
  }

  return [
    `<div class="custom-banner-box">`,
    `<div class="custom-banner-head">`,
    `<span class="custom-banner-title">🌌 Custom &amp; Animated Banner</span>`,
    `<span class="cos-item-tag" style="color:#34d399;border-color:rgba(52,211,153,.35);">✓ Lv. 30 Unlocked</span></div>`,
    `<div class="custom-banner-sub">Upload PNG, JPG, WebP (with crop) or animated GIF / MP4 / WebM (max 4 MB).</div>`,
    `<label class="custom-banner-file-label">📁 Choose Photo, GIF, or Video`,
    `<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" style="display:none;" onchange="handleCustomBannerFile(this)"/>`,
    `</label>`,
    editorHtml,
    `</div>`
  ].join("");
}

function renderTitleBadge(p, cls) {
  if (p?.custom_title?.trim()) return `<span class="${cls}">${escapeHtml(p.custom_title.trim())}</span>`;
  const t = cosmeticLabel("titles", p?.equipped_title);
  return t ? `<span class="${cls}">${escapeHtml((t.icon || "") + " " + t.label)}</span>` : "";
}

function getCustomNameVisuals(p) {
  const raw = (p?.custom_name_color ? String(p.custom_name_color) : "").trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return { css: "", style: `color:${raw};` };
  if (/^linear-gradient\(90deg,\s*#[0-9a-f]{6},\s*#[0-9a-f]{6}\)$/i.test(raw)) {
    return {
      css: "",
      style: `background-image:${raw};color:transparent;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;`
    };
  }
  return { css: cosmeticCss("nameColors", p?.equipped_name_color), style: "" };
}

