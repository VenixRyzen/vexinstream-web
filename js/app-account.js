// ===== [START] 14-account.js =====
async function syncEpisodeToAniList(mediaId, progress) {
  if (!anilistToken || !mediaId) return;
  try {
    const d = await fetchAniList(`mutation($m:Int,$p:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s){id}}`, {
      m: mediaId,
      p: progress,
      s: "CURRENT"
    });
    if (d?.SaveMediaListEntry) $("anilist-sync-toast").textContent = `✓ Synced Ep ${progress} to AniList`;
  } catch (e) {
    logDebug("AniList sync error: " + e.message);
  }
}

async function handleAuthCallback() {
  const h = window.location.hash;
  if (!h?.includes("access_token=")) return;
  const tok = new URLSearchParams(h.slice(1)).get("access_token");
  if (!tok) return;
  anilistToken = tok;
  localStorage.setItem("vexin_anilist_token", tok);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  try {
    const d = await fetchAniList(`query{Viewer{id name avatar{medium}}}`);
    if (d?.Viewer) {
      anilistUser = d.Viewer;
      localStorage.setItem("vexin_anilist_user", JSON.stringify(anilistUser));
      updateAuthUI();
    }
  } catch {}
}

function updateAuthUI() {
  if ($("rail-dev-btn")) $("rail-dev-btn").style.display = supabaseProfile?.is_dev ? "flex" : "none";
  const mb = $("mobile-auth-btn");
  if (mb) {
    mb.innerHTML = supabaseUser && supabaseProfile
      ? `<span class="mb-ico">⭐</span><span>Lv ${levelFromXp(supabaseProfile.xp)}</span>`
      : `<span class="mb-ico">👤</span><span>${supabaseUser ? "Profile" : "Sign In"}</span>`;
  }
  const btn = $("auth-btn");
  if (!btn) return;
  if (supabaseUser && supabaseProfile) {
    const p = supabaseProfile;
    const nv = getCustomNameVisuals(p);
    const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
    btn.className = "user-pill";
    btn.title = "Open Profile & Cosmetics";
    btn.innerHTML = [
      `<span class="up-level">Lv ${levelFromXp(p.xp)}</span>`,
      `<span class="up-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(p.display_name || "Viewer")}</span>`,
      renderTitleBadge(p, "up-title")
    ].join("");
  } else if (supabaseUser) {
    btn.className = "user-pill";
    btn.innerHTML = `<span class="up-level">Lv 1</span><span>${escapeHtml(supabaseUser.email?.split("@")[0] || "Account")}</span>`;
  } else if (anilistUser) {
    btn.className = "secondary";
    btn.textContent = `AniList: ${anilistUser.name}`;
  } else {
    btn.className = "signin-cta";
    btn.textContent = "SIGN IN";
  }
}

const handleAuthButtonClick = () => supabaseUser ? openProfileModal() : openAuthModal();
const openAuthModal = () => {
  authModalTab = "signin";
  renderAuthModalBody();
  $("auth-modal").style.display = "flex";
};
const closeAuthModal = () => { $("auth-modal").style.display = "none"; };
const switchAuthModalTab = (t) => {
  authModalTab = t;
  renderAuthModalBody();
};
const showAuthModalError = (m) => {
  const e = $("auth-modal-err");
  if (e) {
    e.textContent = m;
    e.style.display = m ? "block" : "none";
  }
};

function renderAuthModalBody() {
  const body = $("modal-body");
  const title = $("modal-title");
  const desc = $("modal-desc");
  if (!isSupabaseConfigured()) {
    title.textContent = "Connect VexinStream Cloud";
    desc.textContent = "Add your Supabase URL and Anon Key in js/00-config.js to enable Sign-In, XP Leveling, Cosmetics, and Global Leaderboards.";
    body.innerHTML = [
      `<div class="ios-step"><strong>1.</strong> Create a free project at <strong>supabase.com</strong> and run <code>supabase/schema.sql</code>.</div>`,
      `<div class="ios-step"><strong>2.</strong> Paste your Project URL and Anon Key into <code>js/00-config.js</code>.</div>`,
      `<button class="secondary" onclick="closeAuthModal()">Close</button>`
    ].join("");
    return;
  }
  title.textContent = authModalTab === "signin" ? "Sign In to VexinStream" : "Create VexinStream Account";
  desc.textContent = "Earn +50 XP per episode, unlock level-gated titles, colors, frames & banners, and climb the Global Leaderboard.";
  body.innerHTML = [
    `<div class="auth-tabs">`,
    `<button type="button" class="auth-tab ${authModalTab === "signin" ? "active" : ""}" onclick="switchAuthModalTab('signin')">Sign In</button>`,
    `<button type="button" class="auth-tab ${authModalTab === "signup" ? "active" : ""}" onclick="switchAuthModalTab('signup')">Create Account</button>`,
    `</div>`,
    `<div class="auth-error" id="auth-modal-err"></div>`,
    `<form onsubmit="submitEmailAuth(event)" style="display:flex;flex-direction:column;gap:.65rem;">`,
    authModalTab === "signup"
      ? `<div style="display:flex;flex-direction:column;gap:.3rem;"><input type="text" id="auth-name-input" maxlength="28" placeholder="Display Name (shown on Leaderboard)" oninput="scheduleUsernameCheck(this.value)" required/><div id="auth-name-status" class="auth-name-status"></div></div>`
      : "",
    `<input type="email" id="auth-email-input" placeholder="Email address" required autocomplete="email"/>`,
    `<input type="password" id="auth-pass-input" placeholder="Password (min 6 characters)" minlength="6" required/>`,
    `<button type="submit" id="auth-submit-btn">${authModalTab === "signin" ? "Sign In with Email" : "Create Account"}</button>`,
    `</form>`,
    `<div class="auth-divider">or continue with</div>`,
    `<button type="button" class="btn-google" onclick="signInWithGoogle()">Continue with Google</button>`,
    `<button type="button" class="secondary" onclick="closeAuthModal()">Cancel</button>`
  ].join("");
}

let _usernameCheckTimer = null;
let _usernameCheckSeq = 0;

async function checkDisplayNameAvailable(rawName) {
  const clean = String(rawName || "").trim().slice(0, 28);
  if (!clean) return { available: false, reason: "Display name cannot be empty." };
  if (!supabaseClient) return { available: true, reason: "" };

  // Own current name (case-insensitive) is always allowed on rename
  if (supabaseProfile?.display_name && supabaseProfile.display_name.trim().toLowerCase() === clean.toLowerCase()) {
    return { available: true, reason: "" };
  }

  try {
    const { data, error } = await supabaseClient.rpc("is_display_name_available", { p_name: clean });
    if (!error && typeof data === "boolean") {
      return data ? { available: true, reason: "" } : { available: false, reason: "Name already used" };
    }
  } catch {}

  // Fallback query if RPC hasn't been installed yet
  try {
    const escaped = clean.replace(/[\\%_]/g, "\\$&");
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("id,display_name")
      .ilike("display_name", escaped)
      .limit(10);
    if (!error && Array.isArray(data)) {
      const taken = data.some(
        (r) => String(r.display_name || "").trim().toLowerCase() === clean.toLowerCase() && r.id !== supabaseUser?.id
      );
      return taken ? { available: false, reason: "Name already used" } : { available: true, reason: "" };
    }
  } catch {}
  return { available: true, reason: "" };
}

function scheduleUsernameCheck(val) {
  const statusEl = $("auth-name-status");
  const clean = String(val || "").trim();
  clearTimeout(_usernameCheckTimer);
  if (!statusEl) return;
  if (!clean) {
    statusEl.textContent = "";
    statusEl.className = "auth-name-status";
    return;
  }
  statusEl.textContent = "Checking username...";
  statusEl.className = "auth-name-status checking";
  const seq = ++_usernameCheckSeq;
  _usernameCheckTimer = setTimeout(async () => {
    const res = await checkDisplayNameAvailable(clean);
    if (seq !== _usernameCheckSeq) return;
    if (res.available) {
      statusEl.textContent = "✓ Name is available";
      statusEl.className = "auth-name-status ok";
      showAuthModalError("");
    } else {
      statusEl.textContent = "✕ " + (res.reason || "Name already used");
      statusEl.className = "auth-name-status taken";
    }
  }, 320);
}

async function submitEmailAuth(e) {
  e.preventDefault();
  if (!supabaseClient) return;
  const email = $("auth-email-input").value.trim();
  const password = $("auth-pass-input").value;
  const btn = $("auth-submit-btn");
  btn.disabled = true;
  showAuthModalError("");
  try {
    if (authModalTab === "signup") {
      const displayName = ($("auth-name-input")?.value || "").trim().slice(0, 28);
      const nameCheck = await checkDisplayNameAvailable(displayName);
      if (!nameCheck.available) {
        const statusEl = $("auth-name-status");
        if (statusEl) {
          statusEl.textContent = "✕ " + (nameCheck.reason || "Name already used");
          statusEl.className = "auth-name-status taken";
        }
        showAuthModalError(nameCheck.reason || "Name already used");
        return;
      }
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } }
      });
      if (error) throw error;
      if (data.session) {
        supabaseUser = data.session.user;
        await loadOrCreateSupabaseProfile();
        updateAuthUI();
        closeAuthModal();
        pushToast("🎉 <strong>Welcome to VexinStream!</strong> Watch episodes to earn XP.");
      } else {
        showAuthModalError("Check your email inbox to confirm your account, then sign in.");
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      supabaseUser = data.user;
      await loadOrCreateSupabaseProfile();
      updateAuthUI();
      closeAuthModal();
      pushToast(`👋 Welcome back, <strong>${escapeHtml(supabaseProfile?.display_name || "Viewer")}</strong>!`);
    }
  } catch (err) {
    const msg = String(err?.message || "");
    if (/23505|duplicate key|profiles_display_name_unique_ci/i.test(msg)) {
      showAuthModalError("Name already used");
    } else {
      showAuthModalError(msg || "Authentication failed.");
    }
  } finally {
    btn.disabled = false;
  }
}

async function signInWithGoogle() {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) showAuthModalError(error.message);
}

async function signOutSupabase() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  supabaseUser = supabaseProfile = null;
  closeProfileModal();
  updateAuthUI();
  pushToast("Signed out of VexinStream.");
}

function startAniListOAuth() {
  const cid = $("anilist-client-id-input")?.value?.trim() || ANILIST_CLIENT_ID;
  if (!cid) return pushToast("Enter your AniList App Client ID first.");
  localStorage.setItem("vexin_anilist_client_id", cid);
  window.location.href = `https://anilist.co/api/v2/oauth/authorize?client_id=${encodeURIComponent(cid)}&response_type=token`;
}

function disconnectAniList() {
  anilistToken = "";
  anilistUser = null;
  localStorage.removeItem("vexin_anilist_token");
  localStorage.removeItem("vexin_anilist_user");
  updateAuthUI();
  if (supabaseUser) renderProfileModal();
}

async function openProfileModal() {
  if (!supabaseUser) return openAuthModal();
  if (!supabaseProfile) await loadOrCreateSupabaseProfile();
  renderProfileModal();
  $("profile-modal").style.display = "flex";
}
const CUSTOM_BANNER_UNLOCK_LEVEL = 50;
const AVATAR_STAGE_SIZE = 220;
const _avatarCrop = {
  open: false,
  objUrl: "",
  img: null,
  naturalW: 0,
  naturalH: 0,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  startX: 0,
  startY: 0,
  startOffX: 0,
  startOffY: 0,
  uploading: false
};

function resetAvatarCropState() {
  if (_avatarCrop.objUrl) {
    try { URL.revokeObjectURL(_avatarCrop.objUrl); } catch {}
  }
  Object.assign(_avatarCrop, {
    open: false,
    objUrl: "",
    img: null,
    naturalW: 0,
    naturalH: 0,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    uploading: false
  });
}

function toggleAvatarStudio(force) {
  const next = typeof force === "boolean" ? force : !_avatarCrop.open;
  if (!next) resetAvatarCropState();
  else _avatarCrop.open = true;
  renderProfileModal();
}

function clampAvatarOffsets() {
  if (!_avatarCrop.naturalW || !_avatarCrop.naturalH) return;
  const baseScale = Math.max(AVATAR_STAGE_SIZE / _avatarCrop.naturalW, AVATAR_STAGE_SIZE / _avatarCrop.naturalH);
  const drawW = _avatarCrop.naturalW * baseScale * _avatarCrop.zoom;
  const drawH = _avatarCrop.naturalH * baseScale * _avatarCrop.zoom;
  const maxX = Math.max(0, (drawW - AVATAR_STAGE_SIZE) / 2);
  const maxY = Math.max(0, (drawH - AVATAR_STAGE_SIZE) / 2);
  _avatarCrop.offsetX = Math.min(maxX, Math.max(-maxX, _avatarCrop.offsetX));
  _avatarCrop.offsetY = Math.min(maxY, Math.max(-maxY, _avatarCrop.offsetY));
}

function updateAvatarCropPreview() {
  const imgEl = $("avatar-crop-img");
  const zoomLabel = $("avatar-zoom-val");
  if (zoomLabel) zoomLabel.textContent = `${Math.round(_avatarCrop.zoom * 100)}%`;
  if (!imgEl || !_avatarCrop.naturalW || !_avatarCrop.naturalH) return;
  clampAvatarOffsets();
  const baseScale = Math.max(AVATAR_STAGE_SIZE / _avatarCrop.naturalW, AVATAR_STAGE_SIZE / _avatarCrop.naturalH);
  const drawW = _avatarCrop.naturalW * baseScale * _avatarCrop.zoom;
  const drawH = _avatarCrop.naturalH * baseScale * _avatarCrop.zoom;
  const left = (AVATAR_STAGE_SIZE - drawW) / 2 + _avatarCrop.offsetX;
  const top = (AVATAR_STAGE_SIZE - drawH) / 2 + _avatarCrop.offsetY;
  imgEl.style.width = `${drawW}px`;
  imgEl.style.height = `${drawH}px`;
  imgEl.style.left = `${left}px`;
  imgEl.style.top = `${top}px`;
}

function bindAvatarCropStageEvents() {
  const stage = $("avatar-crop-stage");
  if (!stage || stage.dataset.bound) return;
  stage.dataset.bound = "1";
  stage.addEventListener("pointerdown", (e) => {
    if (!_avatarCrop.img) return;
    _avatarCrop.dragging = true;
    _avatarCrop.startX = e.clientX;
    _avatarCrop.startY = e.clientY;
    _avatarCrop.startOffX = _avatarCrop.offsetX;
    _avatarCrop.startOffY = _avatarCrop.offsetY;
    try { stage.setPointerCapture(e.pointerId); } catch {}
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!_avatarCrop.dragging) return;
    _avatarCrop.offsetX = _avatarCrop.startOffX + (e.clientX - _avatarCrop.startX);
    _avatarCrop.offsetY = _avatarCrop.startOffY + (e.clientY - _avatarCrop.startY);
    updateAvatarCropPreview();
  });
  const stopDrag = () => {
    _avatarCrop.dragging = false;
    stage.classList.remove("dragging");
  };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
}

function handleAvatarFileSelect(input) {
  const file = input?.files?.[0];
  if (!file) return;
  if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)) {
    return pushToast("⚠️ Please choose a JPG, PNG, WebP, or GIF image.", "levelup");
  }
  if (file.size > 6 * 1024 * 1024) {
    return pushToast("⚠️ Image is too large (max 6 MB before cropping).", "levelup");
  }
  if (_avatarCrop.objUrl) {
    try { URL.revokeObjectURL(_avatarCrop.objUrl); } catch {}
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    _avatarCrop.open = true;
    _avatarCrop.objUrl = url;
    _avatarCrop.img = img;
    _avatarCrop.naturalW = img.naturalWidth || 1;
    _avatarCrop.naturalH = img.naturalHeight || 1;
    _avatarCrop.zoom = 1;
    _avatarCrop.offsetX = 0;
    _avatarCrop.offsetY = 0;
    renderProfileModal();
  };
  img.onerror = () => {
    try { URL.revokeObjectURL(url); } catch {}
    pushToast("⚠️ Could not read that image file.", "levelup");
  };
  img.src = url;
}

function setAvatarCropZoom(val) {
  _avatarCrop.zoom = Math.min(3, Math.max(1, parseFloat(val) || 1));
  updateAvatarCropPreview();
}

function resetAvatarCropTransform() {
  _avatarCrop.zoom = 1;
  _avatarCrop.offsetX = 0;
  _avatarCrop.offsetY = 0;
  const slider = $("avatar-zoom-slider");
  if (slider) slider.value = "1";
  updateAvatarCropPreview();
}

async function applyCroppedAvatar() {
  if (!_avatarCrop.img || !supabaseClient || !supabaseUser || _avatarCrop.uploading) return;
  _avatarCrop.uploading = true;
  const applyBtn = $("avatar-apply-btn");
  if (applyBtn) {
    applyBtn.disabled = true;
    applyBtn.textContent = "Uploading...";
  }
  try {
    clampAvatarOffsets();
    const outSize = 512;
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;
    const ctx = canvas.getContext("2d");
    const baseScale = Math.max(AVATAR_STAGE_SIZE / _avatarCrop.naturalW, AVATAR_STAGE_SIZE / _avatarCrop.naturalH);
    const drawW = _avatarCrop.naturalW * baseScale * _avatarCrop.zoom;
    const drawH = _avatarCrop.naturalH * baseScale * _avatarCrop.zoom;
    const ratio = outSize / AVATAR_STAGE_SIZE;
    const dx = ((AVATAR_STAGE_SIZE - drawW) / 2 + _avatarCrop.offsetX) * ratio;
    const dy = ((AVATAR_STAGE_SIZE - drawH) / 2 + _avatarCrop.offsetY) * ratio;
    ctx.drawImage(_avatarCrop.img, dx, dy, drawW * ratio, drawH * ratio);

    let mime = "image/webp";
    let ext = "webp";
    let blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.9));
    if (!blob) {
      mime = "image/jpeg";
      ext = "jpg";
      blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.9));
    }
    if (!blob) throw new Error("Failed to encode cropped avatar.");

    const uid = supabaseUser.id;
    const newPath = `${uid}/avatar-${Date.now()}.${ext}`;
    const { data: oldFiles } = await supabaseClient.storage.from("avatars").list(uid, { limit: 50 });

    const { error: upErr } = await supabaseClient.storage
      .from("avatars")
      .upload(newPath, blob, { contentType: mime, cacheControl: "3600", upsert: true });
    if (upErr) throw upErr;

    const { data: pub } = supabaseClient.storage.from("avatars").getPublicUrl(newPath);
    const publicUrl = `${pub.publicUrl}?t=${Date.now()}`;

    const { data: updated, error: dbErr } = await supabaseClient
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", uid)
      .select("*")
      .single();
    if (dbErr) throw dbErr;

    // Clean up previous avatar file(s) so duplicate photos never pile up
    const stalePaths = (oldFiles || [])
      .map((f) => `${uid}/${f.name}`)
      .filter((p) => p !== newPath);
    if (stalePaths.length) {
      supabaseClient.storage.from("avatars").remove(stalePaths).catch(() => {});
    }

    supabaseProfile = updated;
    resetAvatarCropState();
    updateAuthUI();
    renderProfileModal();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    pushToast("✅ <strong>Profile picture updated!</strong>");
  } catch (err) {
    pushToast("⚠️ Avatar upload failed: " + escapeHtml(err?.message || "Unknown error"), "levelup");
  } finally {
    _avatarCrop.uploading = false;
    const b = $("avatar-apply-btn");
    if (b) {
      b.disabled = false;
      b.textContent = "✓ Apply Photo";
    }
  }
}

async function removeProfileAvatar() {
  if (!supabaseClient || !supabaseUser) return;
  try {
    const uid = supabaseUser.id;
    const { data: existing } = await supabaseClient.storage.from("avatars").list(uid, { limit: 50 });
    const { data: updated, error } = await supabaseClient
      .from("profiles")
      .update({ avatar_url: null })
      .eq("id", uid)
      .select("*")
      .single();
    if (error) throw error;
    const paths = (existing || []).map((f) => `${uid}/${f.name}`);
    if (paths.length) supabaseClient.storage.from("avatars").remove(paths).catch(() => {});
    supabaseProfile = updated;
    resetAvatarCropState();
    updateAuthUI();
    renderProfileModal();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    pushToast("🗑️ Profile picture removed.");
  } catch (err) {
    pushToast("⚠️ Could not remove photo: " + escapeHtml(err?.message || "Error"), "levelup");
  }
}

function renderAvatarStudioHtml(p) {
  if (!_avatarCrop.open) return "";
  const hasImg = Boolean(_avatarCrop.img && _avatarCrop.objUrl);
  return [
    `<div class="avatar-studio-box">`,
    `<div class="avatar-studio-head">`,
    `<div><strong>📷 Profile Picture Studio</strong><div class="setting-sub">Upload a photo, drag to adjust &amp; zoom, then press Apply.</div></div>`,
    `<button type="button" class="secondary" style="font-size:.74rem;padding:.28rem .58rem;" onclick="toggleAvatarStudio(false)">✕ Close</button>`,
    `</div>`,
    `<div class="avatar-studio-actions">`,
    `<label class="avatar-file-btn">📁 Choose Photo<input type="file" id="avatar-file-input" accept="image/png,image/jpeg,image/webp,image/gif" onchange="handleAvatarFileSelect(this)" hidden/></label>`,
    p.avatar_url ? `<button type="button" class="secondary" style="font-size:.78rem;" onclick="removeProfileAvatar()">🗑️ Remove Current</button>` : "",
    `</div>`,
    hasImg ? [
      `<div class="avatar-crop-workspace">`,
      `<div class="avatar-crop-stage" id="avatar-crop-stage" title="Drag to reposition">`,
      `<img id="avatar-crop-img" src="${escapeHtml(_avatarCrop.objUrl)}" alt="Crop preview" draggable="false"/>`,
      `<div class="avatar-crop-ring" aria-hidden="true"></div>`,
      `</div>`,
      `<div class="avatar-crop-controls">`,
      `<div class="avatar-zoom-row"><span>Zoom</span><input type="range" id="avatar-zoom-slider" min="1" max="3" step="0.02" value="${_avatarCrop.zoom}" oninput="setAvatarCropZoom(this.value)"/><span id="avatar-zoom-val">${Math.round(_avatarCrop.zoom * 100)}%</span></div>`,
      `<div class="avatar-crop-hint">Drag image inside the circle to position your face cleanly.</div>`,
      `<div class="avatar-crop-btns">`,
      `<button type="button" id="avatar-apply-btn" onclick="applyCroppedAvatar()">✓ Apply Photo</button>`,
      `<button type="button" class="secondary" onclick="resetAvatarCropTransform()">Reset</button>`,
      `<button type="button" class="secondary" onclick="toggleAvatarStudio(false)">Cancel</button>`,
      `</div></div></div>`
    ].join("") : `<div class="avatar-studio-empty">Select a JPG, PNG, WebP, or GIF image to crop and preview here before applying.</div>`,
    `</div>`
  ].join("");
}

function renderLockedBannerStudioLv50(lvl) {
  return [
    `<div class="custom-banner-studio locked-studio" style="margin-top:0.85rem;padding:1rem;border-radius:12px;border:1px dashed var(--border);background:rgba(255,255,255,0.02);">`,
    `<div style="display:flex;align-items:center;justify-content:space-between;gap:0.65rem;flex-wrap:wrap;margin-bottom:0.4rem;">`,
    `<strong>✨ Level ${CUSTOM_BANNER_UNLOCK_LEVEL}+ Custom &amp; Animated Banner Studio</strong>`,
    `<span class="cos-item-tag" style="padding:0.2rem 0.55rem;border-radius:999px;background:rgba(255,255,255,0.08);font-size:0.74rem;font-weight:700;">🔒 Unlock at Level ${CUSTOM_BANNER_UNLOCK_LEVEL}</span>`,
    `</div>`,
    `<p style="margin:0;font-size:0.8rem;color:var(--muted);line-height:1.5;">Upload a custom image (JPG, PNG, WebP) with interactive crop/zoom or an animated GIF / looping MP4 / WebM banner (max 4 MB). Currently <strong>Level ${lvl} / ${CUSTOM_BANNER_UNLOCK_LEVEL}</strong>.</p>`,
    `</div>`
  ].join("");
}

const closeProfileModal = () => {
  resetBannerCropState();
  resetAvatarCropState();
  $("profile-modal").style.display = "none";
};
const switchProfileCosmeticTab = (c) => {
  profileCosmeticTab = c;
  renderProfileModal();
};

function renderProfileModal() {
  const body = $("profile-modal-body");
  if (!body || !supabaseUser) return;
  const p = supabaseProfile || {
    display_name: supabaseUser.email?.split("@")[0] || "Viewer",
    xp: 0,
    episodes_watched: 0,
    is_public: true,
    equipped_title: "newcomer",
    equipped_name_color: "default",
    equipped_name_effect: "none",
    equipped_avatar_frame: "none",
    equipped_banner: "sunset-drift"
  };
  const xp = Number(p.xp) || 0;
  const lvl = levelFromXp(xp);
  const cur = xpForLevel(lvl);
  const nxt = xpForLevel(lvl + 1);
  const pct = Math.min(100, Math.max(0, Math.round(((xp - cur) / Math.max(1, nxt - cur)) * 100)));
  const name = p.display_name || "Viewer";
  const nv = getCustomNameVisuals(p);
  const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
  const canUseCustomBanner = lvl >= CUSTOM_BANNER_UNLOCK_LEVEL || p.is_dev === true;
  const customBannerUrl = getCustomBannerUrl(p);
  const slotName = (cat, id, fallback) => {
    if (id === "custom") return cat === "titles" ? (p.custom_title || "Special Gifted") : (cat === "banners" ? "Custom Upload" : "Special Gifted");
    const it = typeof window.findCosmeticItem === "function" ? window.findCosmeticItem(cat, id) : null;
    return it ? `${it.icon ? it.icon + " " : ""}${it.label}` : fallback;
  };
  const tabs = [];
  const itemsHtml = [
    `<div style="grid-column:1/-1;background:rgba(255,255,255,0.025);border:1px solid var(--border);border-radius:14px;padding:.9rem 1rem;">`,
    `<div style="display:flex;align-items:center;justify-content:space-between;gap:.65rem;flex-wrap:wrap;margin-bottom:.65rem;">`,
    `<div><div style="font-weight:800;font-size:.95rem;">🎒 Cosmetic Locker &amp; Inventory</div>`,
    `<div style="font-size:.76rem;color:var(--muted);">Equip Titles, Name Colors, Avatar Frames, Profile FX, Banners &amp; Special Gifted items in full view.</div></div>`,
    `<div style="display:flex;gap:.45rem;flex-wrap:wrap;">`,
    `<button type="button" onclick="closeProfileModal();switchTab('locker');">🎒 Open Full Locker</button>`,
    `<button type="button" class="secondary" onclick="closeProfileModal();switchTab('shop');">💎 Monthly Shop</button>`,
    `</div></div>`,
    `<div class="vlocker-summary-grid">`,
    `<div class="vlocker-slot-pill"><small>Title</small><strong>${escapeHtml(slotName("titles", p.equipped_title, "Newcomer"))}</strong></div>`,
    `<div class="vlocker-slot-pill"><small>Name Color</small><strong>${escapeHtml(slotName("nameColors", p.equipped_name_color, "Default"))}</strong></div>`,
    `<div class="vlocker-slot-pill"><small>Name Effect</small><strong>${escapeHtml(slotName("nameEffects", p.equipped_name_effect, "None"))}</strong></div>`,
    `<div class="vlocker-slot-pill"><small>Avatar Frame</small><strong>${escapeHtml(slotName("avatarFrames", p.equipped_avatar_frame, "None"))}</strong></div>`,
    `<div class="vlocker-slot-pill"><small>Profile Effect</small><strong>${escapeHtml(slotName("profileEffects", p.equipped_profile_effect, "None"))}</strong></div>`,
    `<div class="vlocker-slot-pill"><small>Banner</small><strong>${escapeHtml(slotName("banners", p.equipped_banner, "Sunset Drift"))}</strong></div>`,
    `</div></div>`
  ].join("");

  const customBannerStudioHtml = profileCosmeticTab === "banners"
    ? (canUseCustomBanner
        ? String(renderCustomBannerStudio(lvl, p) || "").replace(/Level 30/gi, `Level ${CUSTOM_BANNER_UNLOCK_LEVEL}`)
        : renderLockedBannerStudioLv50(lvl))
    : "";

  const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
  const anilistRowHtml = !anilistUser
    ? `<div class="profile-inline-row"><input type="text" id="anilist-client-id-input" placeholder="AniList OAuth Client ID" value="${escapeHtml(ANILIST_CLIENT_ID)}"/><button type="button" onclick="startAniListOAuth()">Connect</button></div>`
    : "";

  body.innerHTML = [
    `<div class="profile-card-preview">`,
    renderProfileBannerBg(p),
    typeof window.renderProfileEffectLayer === "function" ? window.renderProfileEffectLayer(p, "card") : "",
    `<div class="profile-card-main" style="position:relative;z-index:5;"><div class="profile-identity">`,
    `<div class="profile-avatar-wrap profile-avatar-editable ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}" onclick="toggleAvatarStudio()" title="Change Profile Picture">${avatarHtml}<span class="avatar-edit-badge" aria-hidden="true">📷</span></div>`,
    `<div class="profile-name-block"><div class="profile-name-row">`,
    `<div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</div>`,
    `${renderTitleBadge(p, "pc-title-pill")}</div>`,
    `<div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • 💎 ${(Number(p.vex_orbs) || 0).toLocaleString()} VexOrbs • ${p.episodes_watched || 0} Eps</div></div></div>`,
    `<div style="display:flex;gap:.45rem;flex-wrap:wrap;">`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .72rem;" onclick="toggleAvatarStudio()">📷 Change Picture</button>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .72rem;" onclick="closeProfileModal();switchTab('shop');">💎 Shop</button>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .72rem;" onclick="copyUserProfileLink('${escapeHtml(supabaseUser.id)}')">🔗 Share</button>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .78rem;" onclick="closeProfileModal();switchTab('LEADERBOARD');">🏆 Ranks</button>`,
    `</div></div>`,
    `<div class="xp-bar-box"><div class="xp-bar-labels"><span>Level ${lvl}</span>`,
    `<span>${(xp - cur).toLocaleString()} / ${(nxt - cur).toLocaleString()} XP to Lv ${lvl + 1}</span></div>`,
    `<div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div></div></div>`,
    renderAvatarStudioHtml(p),
    `<div class="profile-edit-grid"><div class="profile-field">`,
    `<label for="profile-display-name">Display Name (1–28 characters)</label>`,
    `<input type="text" id="profile-display-name" maxlength="28" value="${escapeHtml(name)}"/></div>`,
    `<button type="button" onclick="saveProfileDisplayName()">Save Name</button></div>`,
    `<div id="profile-name-err" class="auth-name-status taken" style="margin-top:-0.35rem;"></div>`,
    `<div class="setting-row"><div><div class="setting-label">🌐 Public Profile &amp; Leaderboard Visibility</div>`,
    `<div class="setting-sub">Allow other viewers to view your profile card and rank</div></div>`,
    `<button type="button" class="secondary" onclick="toggleProfilePublic()">${p.is_public !== false ? "Public: ON" : "Public: OFF"}</button></div>`,
    `<div class="cosmetic-section"><div class="cosmetic-tabs">`,
    tabs.map(([k, l]) => `<button type="button" class="cos-tab ${profileCosmeticTab === k ? "active" : ""}" onclick="switchProfileCosmeticTab('${k}')">${l}</button>`).join(""),
    `</div><div class="cosmetic-grid">${itemsHtml}</div>${customBannerStudioHtml}</div>`,
    `<div class="setting-row" style="flex-direction:column;align-items:stretch;">`,
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:.75rem;">`,
    `<div><div class="setting-label">🔗 AniList Auto-Sync (Optional)</div>`,
    `<div class="setting-sub">${anilistUser ? `Connected as ${escapeHtml(anilistUser.name)} — syncs at 82% watched` : "Connect AniList to auto-update episode progress"}</div></div>`,
    anilistUser ? `<button type="button" class="secondary" onclick="disconnectAniList()">Disconnect</button>` : "",
    `</div>${anilistRowHtml}</div>`,
    `<div class="profile-footer-actions">`,
    p.is_dev ? `<button type="button" class="secondary" onclick="closeProfileModal();openDevModal();">🛠️ Open Dev Panel</button>` : `<span></span>`,
    `<button type="button" class="secondary" onclick="signOutSupabase()">Sign Out</button></div>`
  ].join("");

  if (_avatarCrop.open && _avatarCrop.img) {
    bindAvatarCropStageEvents();
    updateAvatarCropPreview();
  }
}

async function saveProfileDisplayName() {
  const clean = ($("profile-display-name")?.value || "").trim().slice(0, 28);
  const errEl = $("profile-name-err");
  if (errEl) errEl.textContent = "";
  if (!clean) return pushToast("Display name cannot be empty.");

  const check = await checkDisplayNameAvailable(clean);
  if (!check.available) {
    const msg = check.reason || "Name already used";
    if (errEl) errEl.textContent = "✕ " + msg;
    return pushToast(`⚠️ <strong>${escapeHtml(msg)}</strong>`, "levelup");
  }

  const { data, error } = await supabaseClient.from("profiles").update({ display_name: clean }).eq("id", supabaseUser.id).select("*").single();
  if (error) {
    const isDup = /23505|duplicate key|profiles_display_name_unique_ci/i.test(String(error.message || ""));
    const msg = isDup ? "Name already used" : error.message;
    if (errEl) errEl.textContent = "✕ " + msg;
    return pushToast("Failed to update name: " + escapeHtml(msg), "levelup");
  }
  supabaseProfile = data;
  updateAuthUI();
  renderProfileModal();
  pushToast("✓ Display name updated!");
}

async function toggleProfilePublic() {
  const next = !(supabaseProfile?.is_public !== false);
  const { data, error } = await supabaseClient.from("profiles").update({ is_public: next }).eq("id", supabaseUser.id).select("*").single();
  if (error) return pushToast("Failed to update visibility: " + escapeHtml(error.message));
  supabaseProfile = data;
  renderProfileModal();
  pushToast(next ? "🌐 Profile is now public!" : "🔒 Profile set to private.");
}

async function equipCosmeticItem(cat, id) {
  const map = { titles: "title", nameColors: "name_color", nameEffects: "name_effect", avatarFrames: "avatar_frame", profileEffects: "profile_effect", banners: "banner" };
  const { data, error } = await supabaseClient.rpc("equip_cosmetic", { p_category: map[cat] || cat, p_value: id });
  if (error) return pushToast("⚠️ " + escapeHtml(error.message));
  supabaseProfile = data || await loadOrCreateSupabaseProfile();
  updateAuthUI();
  renderProfileModal();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

function copyUserProfileLink(uid) {
  const u = new URL(window.location.origin + window.location.pathname);
  u.searchParams.set("user", uid);
  navigator.clipboard?.writeText(u.toString())
    .then(() => pushToast("🔗 <strong>Profile link copied!</strong>"))
    .catch(() => pushToast(escapeHtml(u.toString())));
}

async function viewPublicProfile(uid, knownRank = null) {
  if (!uid) return;
  if (supabaseUser?.id === uid) return openProfileModal();
  const modal = $("public-profile-modal");
  const body = $("public-profile-body");
  modal.style.display = "flex";
  body.innerHTML = `<div class="loader">Loading viewer profile...</div>`;
  const cached = leaderboardCache.find((r) => r.id === uid);
  if (cached) renderPublicProfileCard(cached, knownRank);
  if (!isSupabaseConfigured()) return;
  try {
    const rows = await fetchProfilesRest(`id=eq.${encodeURIComponent(uid)}&limit=1`);
    const data = rows[0] || null;
    if (!data || data.is_public === false) {
      $("pub-profile-heading").textContent = "👤 Private or Unknown Profile";
      body.innerHTML = `<div class="loader">This profile is private or does not exist.</div>`;
      return;
    }
    const idx = leaderboardCache.findIndex((r) => r.id === data.id);
    renderPublicProfileCard(data, knownRank || (idx !== -1 ? idx + 1 : null));
  } catch (e) {
    if (!cached) body.innerHTML = `<div class="loader">Unable to load profile: ${escapeHtml(e.message)}</div>`;
  }
}

function renderPublicProfileCard(p, rank) {
  const xp = Number(p.xp) || 0;
  const lvl = levelFromXp(xp);
  const cur = xpForLevel(lvl);
  const nxt = xpForLevel(lvl + 1);
  const pct = Math.min(100, Math.max(0, Math.round(((xp - cur) / Math.max(1, nxt - cur)) * 100)));
  const name = p.display_name || "Viewer";
  const nv = getCustomNameVisuals(p);
  const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
  const bCss = cosmeticCss("banners", p.equipped_banner);
  $("pub-profile-heading").textContent = `👤 ${name}'s Profile`;
  const tObj = cosmeticLabel("titles", p.equipped_title);
  const cObj = cosmeticLabel("nameColors", p.equipped_name_color);
  const eObj = cosmeticLabel("nameEffects", p.equipped_name_effect);
  const fObj = cosmeticLabel("avatarFrames", p.equipped_avatar_frame);
  const bObj = cosmeticLabel("banners", p.equipped_banner);
  const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
  const hasCustomBanner = p.equipped_banner === "custom" && Boolean(getCustomBannerUrl(p));

  $("public-profile-body").innerHTML = [
    `<div class="profile-card-preview">${renderProfileBannerBg(p)}${typeof window.renderProfileEffectLayer === "function" ? window.renderProfileEffectLayer(p, "card") : ""}`,
    `<div class="profile-card-main" style="position:relative;z-index:5;"><div class="profile-identity">`,
    `<div class="profile-avatar-wrap ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
    `<div class="profile-name-block"><div class="profile-name-row">`,
    `<div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</div>`,
    `${renderTitleBadge(p, "pc-title-pill")}`,
    rank ? `<span class="pc-title-pill" style="color:#fbbf24;border-color:rgba(251,191,36,.4);">🏆 Rank #${rank}</span>` : "",
    `</div><div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div></div></div>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .78rem;" onclick="copyUserProfileLink('${escapeHtml(p.id)}')">🔗 Share Link</button></div>`,
    `<div class="xp-bar-box"><div class="xp-bar-labels"><span>Level ${lvl}</span>`,
    `<span>${(xp - cur).toLocaleString()} / ${(nxt - cur).toLocaleString()} XP to Lv ${lvl + 1}</span></div>`,
    `<div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div></div></div>`,
    `<div><div class="label-sm" style="margin-bottom:.55rem;">✨ Equipped Loadout</div>`,
    `<div class="pub-loadout-grid">`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Title</span><span class="pub-loadout-v">${renderTitleBadge(p, "pc-title-pill") || "Newcomer"}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Color</span><span class="pub-loadout-v ${nv.css}" style="${nv.style}">${escapeHtml(p.custom_name_color?.trim() ? "Custom Owner Palette" : (cObj?.label || "Default"))}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Effect</span><span class="pub-loadout-v">${escapeHtml(eObj?.label || "None")}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Avatar Frame</span><span class="pub-loadout-v">${escapeHtml(fObj?.label || "None")}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Profile Effect</span><span class="pub-loadout-v">${escapeHtml(typeof window.getProfileEffectLabel === "function" ? window.getProfileEffectLabel(p.equipped_profile_effect) : "None")}</span></div>`,
    `<div class="pub-loadout-card" style="grid-column:1/-1;"><span class="pub-loadout-k">Profile Banner</span>`,
    `<div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-top:.2rem;">`,
    `<span class="pub-loadout-v">${escapeHtml(hasCustomBanner ? "✨ Custom Banner" : (bObj?.label || "Sunset Drift"))}</span>`,
    `<span class="cos-banner-swatch ${hasCustomBanner ? "" : bCss}" style="width:120px;height:18px;margin:0;${hasCustomBanner ? "background:linear-gradient(90deg,var(--accent),#ec4899);" : ""}"></span></div></div>`,
    `</div></div>`
  ].join("");
}
const closePublicProfileModal = () => { $("public-profile-modal").style.display = "none"; };

function handleLeaderboardPlayerSearch(q) {
  clearTimeout(lbSearchTimer);
  lbSearchTimer = setTimeout(() => loadLeaderboard((q || "").trim()), 280);
}

async function loadLeaderboard(filter = "") {
  const listEl = $("lb-list");
  const meSlot = $("lb-me-slot");
  if (!listEl) return;
  if (!isSupabaseConfigured()) {
    meSlot.innerHTML = "";
    listEl.innerHTML = `<div class="loader">Connect Supabase in <code>js/00-config.js</code> to enable the Global XP Leaderboard.</div>`;
    return;
  }
  listEl.innerHTML = `<div class="loader">${filter ? `Searching players matching "${escapeHtml(filter)}"...` : "Loading global rankings..."}</div>`;
  try {
    const f = filter ? `&display_name=ilike.*${encodeURIComponent(filter)}*` : "";
    let rows = [];
    try {
      rows = await fetchProfilesRest(`is_public=eq.true${f}&order=xp.desc&limit=50`);
    } catch {
      rows = (await fetchProfilesRest(`${filter ? `display_name=ilike.*${encodeURIComponent(filter)}*&` : ""}order=xp.desc&limit=50`))
        .filter((r) => r.is_public !== false);
    }
    if (!filter) leaderboardCache = rows || [];
    if (supabaseUser && supabaseProfile) {
      const idx = leaderboardCache.findIndex((r) => r.id === supabaseUser.id);
      meSlot.innerHTML = [
        `<div class="lb-me-card"><div><strong>Your Standing:</strong> ${idx !== -1 ? `#${idx + 1}` : "Unranked"} • Level ${levelFromXp(supabaseProfile.xp)} (${(supabaseProfile.xp || 0).toLocaleString()} XP)</div>`,
        `<button type="button" class="secondary" style="padding:.35rem .7rem;font-size:.78rem;" onclick="openProfileModal()">Customize Card</button></div>`
      ].join("");
    } else {
      meSlot.innerHTML = [
        `<div class="lb-me-card"><div>Sign in to track your XP and appear on the Global Leaderboard.</div>`,
        `<button type="button" style="padding:.35rem .75rem;font-size:.78rem;" onclick="openAuthModal()">Sign In</button></div>`
      ].join("");
    }
    if (!rows.length) {
      listEl.innerHTML = `<div class="loader">${filter ? `No public players found matching "${escapeHtml(filter)}".` : "No public profiles ranked yet — watch an episode to claim #1!"}</div>`;
      return;
    }
    listEl.innerHTML = rows.map((p, i) => {
      const gIdx = leaderboardCache.findIndex((r) => r.id === p.id);
      const rank = gIdx !== -1 ? gIdx + 1 : i + 1;
      const isMe = Boolean(supabaseUser && p.id === supabaseUser.id);
      const xp = Number(p.xp) || 0;
      const name = p.display_name || "Viewer";
      const nv = getCustomNameVisuals(p);
      const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
      const rankBadge = rank === 1 ? "🥇 #1" : (rank === 2 ? "🥈 #2" : (rank === 3 ? "🥉 #3" : `#${rank}`));
      const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
      const pfxHtml = typeof window.renderProfileEffectLayer === "function" ? window.renderProfileEffectLayer(p, "row") : "";
      const hasPfx = Boolean(pfxHtml);
      return [
        `<div class="lb-row clickable ${isMe ? "is-me" : ""} ${hasPfx ? "has-pfx" : ""}" tabindex="0" onclick="viewPublicProfile('${escapeHtml(p.id)}',${rank})">`,
        pfxHtml,
        `<div class="lb-rank ${rank <= 3 ? `top-${rank}` : ""}">${rankBadge}</div>`,
        `<div class="lb-avatar ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
        `<div class="lb-info"><div class="lb-name-line">`,
        `<span class="lb-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</span>`,
        `${renderTitleBadge(p, "lb-title-pill")}`,
        isMe ? `<span class="lb-title-pill" style="color:var(--accent);border-color:var(--accent);">You</span>` : "",
        `</div><div class="lb-sub">${p.episodes_watched || 0} episodes watched${hasPfx ? ` • <span class="lb-pfx-hint">✨ Hover FX</span>` : ""} • <span class="lb-view-hint">View Profile →</span></div></div>`,
        `<div class="lb-xp-col"><div class="lb-lvl-badge">Lv ${levelFromXp(xp)}</div>`,
        `<div class="lb-xp-val">${xp.toLocaleString()} XP</div></div></div>`
      ].join("");
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Unable to load leaderboard (${escapeHtml(e.message)}).<br/><button style="margin-top:.65rem;" onclick="loadLeaderboard()">Retry</button></div>`;
  }
}

const DEV_TITLE_PRESETS = [
  { label: "Void",      c1: "#4c1d95", c2: "#9333ea" },
  { label: "Monarch",   c1: "#f59e0b", c2: "#dc2626" },
  { label: "Phantom",   c1: "#06b6d4", c2: "#6366f1" },
  { label: "Ascendant", c1: "#10b981", c2: "#38bdf8" },
  { label: "Eclipse",   c1: "#312e81", c2: "#ec4899" },
  { label: "Sovereign", c1: "#eab308", c2: "#f97316" },
  { label: "Owner",     c1: "#fbbf24", c2: "#ec4899" }
];

function sanitizeDevCssColor(raw) {
  const s = String(raw || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s;
  if (/^linear-gradient\(\s*90deg\s*,\s*#[0-9a-f]{6}\s*,\s*#[0-9a-f]{6}\s*\)$/i.test(s)) return s;
  return "";
}

function getTitleContrastText(colorStr) {
  const hexes = String(colorStr || "").match(/#[0-9a-f]{6}/gi) || [];
  if (!hexes.length) return { fg: "#ffffff", shadow: "0 1px 2px rgba(0,0,0,0.65)" };
  const avgLum = hexes.reduce((sum, h) => {
    const r = parseInt(h.slice(1, 3), 16) / 255;
    const g = parseInt(h.slice(3, 5), 16) / 255;
    const b = parseInt(h.slice(5, 7), 16) / 255;
    return sum + (0.299 * r + 0.587 * g + 0.114 * b);
  }, 0) / hexes.length;
  return avgLum > 0.68
    ? { fg: "#0b0f19", shadow: "none" }
    : { fg: "#ffffff", shadow: "0 1px 2px rgba(0,0,0,0.7)" };
}

window.renderTitleBadge = function (p, cls = "pc-title-pill") {
  if (!p) return "";
  const eq = String(p.equipped_title || "newcomer").trim();
  const custom = String(p.custom_title || "").trim();
  if (eq === "custom" && custom) {
    const safeColor = sanitizeDevCssColor(p.custom_title_color);
    if (safeColor) {
      const hex = (safeColor.match(/#[0-9a-f]{6}/i) || ["#a855f7"])[0];
      const { fg, shadow } = getTitleContrastText(safeColor);
      return `<span class="${cls} dev-custom-title" style="background:${safeColor};color:${fg};border:1px solid rgba(255,255,255,0.25);text-shadow:${shadow};box-shadow:0 0 10px ${hex}55;font-weight:800;">${escapeHtml(custom)}</span>`;
    }
    return `<span class="${cls} dev-custom-title" style="background:linear-gradient(90deg,rgba(251,191,36,0.22),rgba(236,72,153,0.22));border:1px solid rgba(251,191,36,0.45);color:#fde68a;font-weight:700;">${escapeHtml(custom)}</span>`;
  }
  const tObj = (typeof window.findCosmeticItem === "function" ? window.findCosmeticItem("titles", eq) : null)
    || (typeof cosmeticLabel === "function" ? cosmeticLabel("titles", eq) : null);
  if (!tObj) return "";
  const shopStyle = tObj.isShopExclusive
    ? ` style="background:rgba(168,85,247,0.18);border-color:rgba(192,132,252,0.5);color:#f3e8ff;font-weight:800;"`
    : "";
  return `<span class="${cls}"${shopStyle}>${tObj.icon ? `${escapeHtml(tObj.icon)} ` : ""}${escapeHtml(tObj.label)}</span>`;
};

let _devUsersCache = [];
let _devTargetUser = null;
let _devSearchTimer = null;

function ensureDevModalMarkup() {
  const modal = $("dev-modal");
  if (!modal || modal.dataset.v133Ready) return;
  modal.dataset.v133Ready = "1";
  const box = modal.querySelector(".modal") || modal;
  box.style.maxWidth = "640px";
  box.style.width = "100%";
  box.style.maxHeight = "90vh";
  box.style.overflowY = "auto";
  box.innerHTML = [
    `<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.8rem;">`,
    `<h3 style="margin:0;font-size:1.1rem;">🛠️ Owner Dev Panel</h3>`,
    `<button type="button" class="secondary" onclick="closeDevModal()">✕</button></div>`,

    `<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:.75rem;margin-bottom:.8rem;">`,
    `<div style="font-size:.76rem;font-weight:700;color:var(--muted);margin-bottom:.45rem;">🎯 TARGET USER</div>`,
    `<div style="display:flex;gap:.45rem;margin-bottom:.5rem;">`,
    `<input type="text" id="dev-user-search" placeholder="Search any user by name..." oninput="scheduleDevUserSearch(this.value)" style="flex:1;"/>`,
    `<button type="button" class="secondary" onclick="selectDevTargetUser(supabaseUser?.id)">Myself</button></div>`,
    `<select id="dev-user-select" onchange="selectDevTargetUser(this.value)" style="width:100%;margin-bottom:.55rem;"></select>`,
    `<div id="dev-target-preview" style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:.45rem .65rem;border-radius:8px;background:rgba(0,0,0,0.28);border:1px solid var(--border);font-size:.86rem;"></div>`,
    `</div>`,

    `<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:.75rem;margin-bottom:.8rem;">`,
    `<div style="font-size:.76rem;font-weight:700;color:var(--muted);margin-bottom:.45rem;">🏷️ CUSTOM TITLE BAR &amp; PRESETS</div>`,
    `<div style="display:flex;gap:.45rem;margin-bottom:.5rem;">`,
    `<input type="text" id="dev-title-input" maxlength="32" placeholder="Any custom title (e.g. Void, Monarch, Owner)..." oninput="updateDevLivePreview()" style="flex:1;"/>`,
    `<button type="button" class="secondary" onclick="clearDevCustomTitle()">Clear</button></div>`,
    `<div style="display:flex;flex-wrap:wrap;gap:.35rem;margin-bottom:.6rem;">`,
    DEV_TITLE_PRESETS.map((pr, idx) => {
      const bg = pr.c2 ? `linear-gradient(90deg, ${pr.c1}, ${pr.c2})` : pr.c1;
      const { fg, shadow } = getTitleContrastText(bg);
      return `<button type="button" onclick="applyDevTitlePreset(${idx})" style="padding:.25rem .6rem;border-radius:999px;font-size:.75rem;font-weight:800;border:1px solid rgba(255,255,255,0.22);background:${bg};color:${fg};text-shadow:${shadow};">${escapeHtml(pr.label)}</button>`;
    }).join(""),
    `</div>`,
    `<div style="display:flex;align-items:center;gap:.65rem;flex-wrap:wrap;font-size:.82rem;">`,
    `<label style="display:flex;align-items:center;gap:.3rem;"><input type="checkbox" id="dev-use-title-color" onchange="updateDevLivePreview()"/> Title Color</label>`,
    `<input type="color" id="dev-title-color-1" value="#4c1d95" oninput="enableDevTitleColor();updateDevLivePreview()"/>`,
    `<label style="display:flex;align-items:center;gap:.3rem;"><input type="checkbox" id="dev-title-use-gradient" onchange="enableDevTitleColor();updateDevLivePreview()"/> Gradient</label>`,
    `<input type="color" id="dev-title-color-2" value="#9333ea" oninput="enableDevTitleColor(true);updateDevLivePreview()"/>`,
    `</div></div>`,

    `<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:.75rem;margin-bottom:.8rem;">`,
    `<div style="font-size:.76rem;font-weight:700;color:var(--muted);margin-bottom:.45rem;">🎁 GIFT XP TO SELECTED USER</div>`,
    `<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.5rem;">`,
    `<input type="number" id="dev-gift-xp-input" value="500" step="50" style="width:120px;"/>`,
    `<button type="button" onclick="grantDevXpToTarget()">🎁 Gift XP</button>`,
    [100, 500, 1000, 5000, 25000].map((amt) =>
      `<button type="button" class="secondary" style="font-size:.75rem;padding:.3rem .55rem;" onclick="grantDevXpToTarget(${amt})">+${amt.toLocaleString()}</button>`
    ).join(""),
    `</div>`,
    `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:.55rem;">`,
    `<div><label style="font-size:.72rem;color:var(--muted);">Exact XP</label><input type="number" id="dev-xp-input" min="0" oninput="syncDevLevelFromXp();updateDevLivePreview()" style="width:100%;"/></div>`,
    `<div><label style="font-size:.72rem;color:var(--muted);">Level</label><input type="number" id="dev-level-input" min="1" oninput="syncDevXpFromLevel();updateDevLivePreview()" style="width:100%;"/></div>`,
    `<div><label style="font-size:.72rem;color:var(--muted);">Episodes</label><input type="number" id="dev-eps-input" min="0" style="width:100%;"/></div>`,
    `</div></div>`,

    `<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:.75rem;margin-bottom:.8rem;">`,
    `<div style="font-size:.76rem;font-weight:700;color:var(--muted);margin-bottom:.45rem;">💎 GIFT VEXORBS TO SELECTED USER</div>`,
    `<div style="display:flex;gap:.4rem;flex-wrap:wrap;">`,
    `<input type="number" id="dev-gift-orbs-input" value="1000" step="50" style="width:120px;"/>`,
    `<button type="button" onclick="grantDevOrbsToTarget()">💎 Gift Orbs</button>`,
    [250, 1000, 3000, 10000].map((amt) =>
      `<button type="button" class="secondary" style="font-size:.75rem;padding:.3rem .55rem;" onclick="grantDevOrbsToTarget(${amt})">+${amt.toLocaleString()}</button>`
    ).join(""),
    `</div></div>`,

    `<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:.75rem;margin-bottom:.85rem;">`,
    `<div style="font-size:.76rem;font-weight:700;color:var(--muted);margin-bottom:.45rem;">🎨 CUSTOM NAME COLOR</div>`,
    `<div style="display:flex;align-items:center;gap:.65rem;flex-wrap:wrap;font-size:.82rem;">`,
    `<label style="display:flex;align-items:center;gap:.3rem;"><input type="checkbox" id="dev-use-custom-color" onchange="updateDevLivePreview()"/> Name Color</label>`,
    `<input type="color" id="dev-color-1" value="#fbbf24" oninput="updateDevLivePreview()"/>`,
    `<label style="display:flex;align-items:center;gap:.3rem;"><input type="checkbox" id="dev-use-gradient" onchange="updateDevLivePreview()"/> Gradient</label>`,
    `<input type="color" id="dev-color-2" value="#ec4899" oninput="updateDevLivePreview()"/>`,
    `<button type="button" class="secondary" style="font-size:.74rem;padding:.24rem .5rem;" onclick="setDevColorPreset('#fbbf24','#ec4899')">Gold/Pink</button>`,
    `<button type="button" class="secondary" style="font-size:.74rem;padding:.24rem .5rem;" onclick="setDevColorPreset('#38bdf8','#a855f7')">Cyber</button>`,
    `</div></div>`,

    `<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;">`,
    `<button type="button" id="dev-cleanup-btn" class="secondary" style="font-size:.78rem;" onclick="cleanDuplicateStorageMedia()">🧹 Clean Orphan Media</button>`,
    `<div style="display:flex;gap:.5rem;"><button type="button" class="secondary" onclick="closeDevModal()">Cancel</button>`,
    `<button type="button" id="dev-save-btn" onclick="saveDevProfile()">💾 Save Changes</button></div></div>`,
    `<div id="dev-cleanup-status" style="font-size:.75rem;color:var(--muted);margin-top:.45rem;"></div>`
  ].join("");
}

function populateDevFormForUser(p) {
  if (!p) return;
  _devTargetUser = p;
  const xp = Number(p.xp) || 0;
  const nameHex = (p.custom_name_color || "").match(/#[0-9a-f]{6}/gi) || [];
  const titleHex = (p.custom_title_color || "").match(/#[0-9a-f]{6}/gi) || [];
  $("dev-xp-input").value = xp;
  $("dev-level-input").value = levelFromXp(xp);
  $("dev-eps-input").value = Number(p.episodes_watched) || 0;
  $("dev-title-input").value = p.custom_title || "";
  $("dev-use-title-color").checked = titleHex.length > 0;
  $("dev-title-color-1").value = titleHex[0] || "#4c1d95";
  $("dev-title-use-gradient").checked = titleHex.length > 1;
  $("dev-title-color-2").value = titleHex[1] || "#9333ea";
  $("dev-use-custom-color").checked = nameHex.length > 0;
  $("dev-color-1").value = nameHex[0] || "#fbbf24";
  $("dev-use-gradient").checked = nameHex.length > 1;
  $("dev-color-2").value = nameHex[1] || "#ec4899";
  if ($("dev-user-select")) $("dev-user-select").value = p.id;
  updateDevLivePreview();
}

function renderDevUserOptions() {
  const sel = $("dev-user-select");
  if (!sel) return;
  const list = _devUsersCache.length ? _devUsersCache : (supabaseProfile ? [supabaseProfile] : []);
  sel.innerHTML = list.map((u) => {
    const isMe = u.id === supabaseUser?.id;
    const lvl = levelFromXp(Number(u.xp) || 0);
    const titleTag = u.custom_title ? ` • [${u.custom_title}]` : "";
    return `<option value="${escapeHtml(u.id)}">${escapeHtml(u.display_name || "Viewer")}${isMe ? " (You)" : ""} — Lv ${lvl} (${(Number(u.xp) || 0).toLocaleString()} XP)${escapeHtml(titleTag)}</option>`;
  }).join("");
  if (_devTargetUser && list.some((u) => u.id === _devTargetUser.id)) sel.value = _devTargetUser.id;
}

async function loadDevUsersList(query = "") {
  if (!supabaseClient || !supabaseProfile?.is_dev) return;
  try {
    let rows = [];
    const { data, error } = await supabaseClient.rpc("dev_search_profiles", { p_query: query });
    if (!error && Array.isArray(data)) {
      rows = data;
    } else {
      const f = query ? `display_name=ilike.*${encodeURIComponent(query)}*&` : "";
      rows = await fetchProfilesRest(`${f}order=xp.desc&limit=40`);
    }
    if (!query && supabaseProfile && !rows.some((r) => r.id === supabaseProfile.id)) {
      rows = [supabaseProfile, ...rows];
    }
    _devUsersCache = rows;
    renderDevUserOptions();
    if (!_devTargetUser || (query && rows.length && !rows.some((r) => r.id === _devTargetUser.id))) {
      populateDevFormForUser(rows[0] || supabaseProfile);
    }
  } catch {}
}

function scheduleDevUserSearch(q) {
  clearTimeout(_devSearchTimer);
  _devSearchTimer = setTimeout(() => loadDevUsersList((q || "").trim()), 260);
}

function selectDevTargetUser(uid) {
  if (!uid) return;
  const found = _devUsersCache.find((u) => u.id === uid) || (uid === supabaseUser?.id ? supabaseProfile : null);
  if (found) populateDevFormForUser(found);
}

function getDevFormTitleColor() {
  if (!$("dev-use-title-color")?.checked) return null;
  return $("dev-title-use-gradient")?.checked
    ? `linear-gradient(90deg, ${$("dev-title-color-1").value}, ${$("dev-title-color-2").value})`
    : $("dev-title-color-1").value;
}

function getDevFormNameColor() {
  if (!$("dev-use-custom-color")?.checked) return null;
  return $("dev-use-gradient")?.checked
    ? `linear-gradient(90deg, ${$("dev-color-1").value}, ${$("dev-color-2").value})`
    : $("dev-color-1").value;
}

function updateDevLivePreview() {
  const el = $("dev-target-preview");
  const base = _devTargetUser || supabaseProfile;
  if (!el || !base) return;
  const draft = {
    ...base,
    xp: Math.max(0, parseInt($("dev-xp-input")?.value, 10) || 0),
    custom_title: ($("dev-title-input")?.value || "").trim() || null,
    custom_title_color: getDevFormTitleColor(),
    custom_name_color: getDevFormNameColor()
  };
  const nv = getCustomNameVisuals(draft);
  const ef = cosmeticCss("nameEffects", draft.equipped_name_effect);
  el.innerHTML = [
    `<span style="font-size:.72rem;color:var(--muted);">Preview:</span>`,
    `<span class="up-level">Lv ${levelFromXp(draft.xp)}</span>`,
    `<span class="up-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(draft.display_name || "Viewer")}</span>`,
    renderTitleBadge(draft, "pc-title-pill")
  ].join("");
}

function enableDevTitleColor(gradient = false) {
  if ($("dev-use-title-color")) $("dev-use-title-color").checked = true;
  if (gradient && $("dev-title-use-gradient")) $("dev-title-use-gradient").checked = true;
}

function applyDevTitlePreset(idx) {
  const pr = DEV_TITLE_PRESETS[idx];
  if (!pr) return;
  $("dev-title-input").value = pr.label;
  $("dev-use-title-color").checked = true;
  $("dev-title-color-1").value = pr.c1;
  $("dev-title-use-gradient").checked = Boolean(pr.c2);
  if (pr.c2) $("dev-title-color-2").value = pr.c2;
  updateDevLivePreview();
}

function clearDevCustomTitle() {
  $("dev-title-input").value = "";
  $("dev-use-title-color").checked = false;
  updateDevLivePreview();
}

function openDevModal() {
  if (!supabaseUser || !supabaseProfile) {
    pushToast("<strong>Sign in first</strong> to open the Dev Panel.");
    return openAuthModal();
  }
  // Authorization is enforced server-side by dev_update_profile(), which checks
  // profiles.is_dev. This guard only stops the panel opening for non-developers.
  // There is deliberately no client-side secret.
  if (supabaseProfile.is_dev !== true) {
    pushToast("<strong>Unauthorized:</strong> the Dev Panel is limited to verified developer accounts.");
    return;
  }
  ensureDevModalMarkup();
  if ($("dev-user-search")) $("dev-user-search").value = "";
  _devTargetUser = supabaseProfile;
  populateDevFormForUser(supabaseProfile);
  $("dev-modal").style.display = "flex";
  loadDevUsersList("");
}

const closeDevModal = () => { $("dev-modal").style.display = "none"; };
const syncDevLevelFromXp = () => { $("dev-level-input").value = levelFromXp(Math.max(0, parseInt($("dev-xp-input").value, 10) || 0)); };
const syncDevXpFromLevel = () => { $("dev-xp-input").value = Math.pow(Math.max(1, parseInt($("dev-level-input").value, 10) || 1) - 1, 2) * 100; };
const addDevXp = (d) => {
  $("dev-xp-input").value = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0) + d;
  syncDevLevelFromXp();
  updateDevLivePreview();
};
const setDevLevel = (l) => {
  $("dev-level-input").value = l;
  syncDevXpFromLevel();
  updateDevLivePreview();
};
const setDevColorPreset = (c1, c2) => {
  $("dev-use-custom-color").checked = true;
  $("dev-color-1").value = c1;
  $("dev-use-gradient").checked = Boolean(c2);
  if (c2) $("dev-color-2").value = c2;
  updateDevLivePreview();
};

function syncUpdatedDevProfileLocal(updated) {
  if (!updated?.id) return;
  if (updated.id === supabaseUser?.id) supabaseProfile = updated;
  const idx = _devUsersCache.findIndex((u) => u.id === updated.id);
  if (idx !== -1) _devUsersCache[idx] = updated;
  const lbIdx = leaderboardCache.findIndex((u) => u.id === updated.id);
  if (lbIdx !== -1) leaderboardCache[lbIdx] = updated;
  _devTargetUser = updated;
  renderDevUserOptions();
  populateDevFormForUser(updated);
  updateAuthUI();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

async function grantDevXpToTarget(quickAmount = null) {
  if (!supabaseClient || !supabaseProfile?.is_dev) return;
  const target = _devTargetUser || supabaseProfile;
  const delta = quickAmount !== null ? quickAmount : parseInt($("dev-gift-xp-input")?.value, 10);
  if (!Number.isFinite(delta) || delta === 0) return pushToast("Enter a non-zero XP amount to gift.");
  try {
    const { data, error } = await supabaseClient.rpc("dev_grant_xp", {
      p_target_user_id: target.id,
      p_xp_delta: delta
    });
    if (error) throw error;
    if (data) syncUpdatedDevProfileLocal(data);
    const sign = delta > 0 ? "+" : "";
    pushToast(`🎁 <strong>${sign}${delta.toLocaleString()} XP</strong> sent to <strong>${escapeHtml(target.display_name || "User")}</strong> (Lv ${levelFromXp(data?.xp || 0)})!`);
  } catch (e) {
    pushToast(`<strong>XP gift blocked:</strong> ${escapeHtml(e.message)}`);
  }
}

async function saveDevProfile() {
  if (!supabaseClient || !supabaseUser) return;
  const target = _devTargetUser || supabaseProfile;
  const xp = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0);
  const eps = Math.max(0, parseInt($("dev-eps-input").value, 10) || 0);
  const title = $("dev-title-input").value.trim() || null;
  const titleColor = getDevFormTitleColor();
  const nameColor = getDevFormNameColor();
  try {
    const { data, error } = await supabaseClient.rpc("dev_update_profile", {
      p_target_user_id: target.id,
      p_xp: xp,
      p_episodes_watched: eps,
      p_custom_title: title,
      p_custom_title_color: titleColor,
      p_custom_name_color: nameColor
    });
    if (error) throw error;
    if (data) syncUpdatedDevProfileLocal(data);
    closeDevModal();
    pushToast(`<strong>🛠️ Updated ${escapeHtml(target.display_name || "profile")}!</strong>`);
  } catch (e) {
    pushToast(`<strong>Dev update blocked:</strong> ${escapeHtml(e.message)}`);
  }
}

async function cleanDuplicateStorageMedia() {
  if (!supabaseClient || !supabaseProfile?.is_dev) return;
  const btn = $("dev-cleanup-btn");
  const statusEl = $("dev-cleanup-status");
  if (btn) btn.disabled = true;
  if (statusEl) statusEl.textContent = "Scanning avatars & banner buckets for orphan/duplicate files...";
  try {
    const { data: targets, error } = await supabaseClient.rpc("get_storage_cleanup_targets");
    if (error) throw error;
    const rows = Array.isArray(targets) ? targets : [];
    if (!rows.length) {
      if (statusEl) statusEl.textContent = "✨ Storage is clean — 0 duplicate or orphaned photos/videos found.";
      return pushToast("✨ Storage is already clean!");
    }
    const totalKb = Math.round(rows.reduce((s, r) => s + (Number(r.size_bytes) || 0), 0) / 1024);
    const ok = window.confirm(
      `Found ${rows.length} duplicate/orphaned media file(s) (~${totalKb.toLocaleString()} KB).\n\nDelete them permanently from Supabase Storage?`
    );
    if (!ok) {
      if (statusEl) statusEl.textContent = `Cancelled — ${rows.length} file(s) (~${totalKb.toLocaleString()} KB) left untouched.`;
      return;
    }

    const byBucket = {};
    for (const r of rows) {
      if (!r.bucket_id || !r.object_name) continue;
      (byBucket[r.bucket_id] ||= []).push(r.object_name);
    }

    let deleted = 0;
    const errors = [];
    for (const [bucket, paths] of Object.entries(byBucket)) {
      const { data: rem, error: remErr } = await supabaseClient.storage.from(bucket).remove(paths);
      if (remErr) errors.push(`${bucket}: ${remErr.message}`);
      else deleted += Array.isArray(rem) ? rem.length : paths.length;
    }

    if (errors.length) {
      if (statusEl) statusEl.textContent = `Removed ${deleted}/${rows.length}. Errors: ${errors.join("; ")}`;
      pushToast(`⚠️ Removed ${deleted} file(s) with some policy errors.`, "levelup");
    } else {
      if (statusEl) statusEl.textContent = `✅ Cleaned ${deleted} duplicate/orphan file(s) (~${totalKb.toLocaleString()} KB freed).`;
      pushToast(`🧹 <strong>Cleaned ${deleted} media file(s)</strong> (~${totalKb.toLocaleString()} KB freed)!`);
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = "Error: " + (err?.message || "Cleanup failed.");
    pushToast("⚠️ Cleanup failed: " + escapeHtml(err?.message || "Run the v1.3.1 SQL first."), "levelup");
  } finally {
    if (btn) btn.disabled = false;
  }
}
// ===== [END] 14-account.js =====

// ===== [START] 15-player-extras.js =====
function togglePlayerFullscreen() {
  const wrap = $("player-wrapper");
  const video = $("hls-video");
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    if (exit) { try { const p = exit.call(document); p?.catch?.(() => {}); } catch {} }
    return;
  }
  // iOS Safari has no element fullscreen — it can only fullscreen the video element.
  if (currentServerType === "api" && video && video.style.display !== "none"
      && typeof video.webkitEnterFullscreen === "function" && !wrap?.requestFullscreen) {
    try { video.webkitEnterFullscreen(); return; } catch {}
  }
  const req = wrap?.requestFullscreen || wrap?.webkitRequestFullscreen;
  if (req) { try { const p = req.call(wrap); p?.catch?.(() => {}); } catch {} }
}

function showSeekFeedback(text) {
  const pill = $("seek-feedback-pill");
  if (!pill) return;
  pill.textContent = text;
  pill.classList.add("show");
  clearTimeout(pill._t);
  pill._t = setTimeout(() => pill.classList.remove("show"), 650);
}

// Double-tap the left/right third of the player to jump ±10 seconds.
function initPlayerTouchGestures() {
  const wrap = $("player-wrapper");
  if (!wrap || wrap.dataset.touchBound) return;
  wrap.dataset.touchBound = "1";
  let lastTapTime = 0;
  let lastTapSide = "";
  wrap.addEventListener("touchend", (e) => {
    if (currentServerType !== "api" || !currentAnime || e.touches.length > 0) return;
    const video = $("hls-video");
    if (!video || video.style.display === "none" || !video.duration) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const rect = wrap.getBoundingClientRect();
    const relX = (touch.clientX - rect.left) / Math.max(1, rect.width);
    const side = relX < 0.35 ? "left" : (relX > 0.65 ? "right" : "");
    if (!side) return;
    const now = Date.now();
    if (now - lastTapTime < 300 && lastTapSide === side) {
      e.preventDefault();
      const delta = side === "left" ? -10 : 10;
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
      showSeekFeedback(delta < 0 ? "⏪ -10s" : "⏩ +10s");
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      lastTapSide = side;
    }
  }, { passive: false });
}

// Loads the full media record so a schedule row opens the real player view
// (same pattern checkDeepLinkOnLoad uses).
async function openAnimeById(id, ep = 1) {
  const animeId = Number(id);
  if (!Number.isInteger(animeId) || animeId <= 0) return;
  try {
    const data = await fetchAniList(`query($id:Int){Media(id:$id,type:ANIME){${MEDIA_FIELDS}}}`, { id: animeId });
    if (data?.Media) openAnime(data.Media, Math.max(1, parseInt(ep, 10) || 1));
  } catch {}
}

async function initSidebarSchedule(dayOffset = 0) {
  const daysEl = $("sched-mini-days");
  const listEl = $("sched-mini-list");
  if (!daysEl || !listEl) return;

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  daysEl.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label = i === 0 ? "Today" : dayNames[d.getDay()];
    return `<button type="button" class="sched-mini-day ${i === dayOffset ? "active" : ""}" onclick="initSidebarSchedule(${i})">${label}</button>`;
  }).join("");

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);

  try {
    const data = await fetchAniList(`
      query ($s: Int, $e: Int) {
        Page(page: 1, perPage: 7) {
          airingSchedules(airingAt_greater: $s, airingAt_lesser: $e, sort: TIME) {
            airingAt
            episode
            media {
              id
              idMal
              isAdult
              title { romaji english }
              coverImage { medium large }
            }
          }
        }
      }
    `, { s: Math.floor(start.getTime() / 1000), e: Math.floor(end.getTime() / 1000) });

    const items = (data?.Page?.airingSchedules || []).filter((x) => x?.media && !x.media.isAdult);
    if (!items.length) {
      listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;padding:0.4rem 0;">No scheduled releases for this day.</div>`;
      return;
    }
    listEl.innerHTML = items.map((item) => {
      const m = item.media;
      const title = escapeHtml(m.title?.english || m.title?.romaji || "Untitled");
      const time = new Date(item.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const epNum = Number(item.episode) || 1;
      return `
        <div class="sched-mini-row" onclick="openAnimeById(${Number(m.id)}, ${epNum})">
          <span style="color:var(--muted);font-variant-numeric:tabular-nums;flex-shrink:0;">${escapeHtml(time)}</span>
          <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;">${title}</span>
          <span style="background:var(--accent-soft);color:var(--accent);padding:1px 6px;border-radius:6px;font-size:0.7rem;font-weight:700;flex-shrink:0;">EP ${epNum}</span>
        </div>
      `;
    }).join("");
  } catch {
    listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;">Unable to load schedule.</div>`;
  }
}

/* --------------------------------------------------------------------------
   Lite FX performance mode — trims shadows/transitions for low-end GPUs and
   TV boxes. Stored as `vexin_lite_fx` ("auto" | "on" | "off").
   -------------------------------------------------------------------------- */
// ===== [END] 15-player-extras.js =====

// ===== [START] 16-rail-litefx.js =====
let liteFxMode = localStorage.getItem("vexin_lite_fx") || "auto";

function applyLiteFxMode() {
  const isLowEnd =
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.body.classList.contains("tv-mode");
  const active = liteFxMode === "on" || (liteFxMode === "auto" && isLowEnd);
  document.body.classList.toggle("lite-fx", active);
  const btn = $("setting-litefx-btn");
  if (btn) btn.textContent = liteFxMode.toUpperCase();
}

function cycleLiteFxMode() {
  const order = ["auto", "on", "off"];
  liteFxMode = order[(order.indexOf(liteFxMode) + 1) % order.length];
  localStorage.setItem("vexin_lite_fx", liteFxMode);
  applyLiteFxMode();
}

/* --------------------------------------------------------------------------
   Rail drawer / sidebar collapse
   -------------------------------------------------------------------------- */
let _heroActiveLayer = "b"; // "b" so the first render writes into #hero-layer-a (already .active in markup → no first-paint flash)
let _currentNewsCat = "all";
let _cachedNewsItems = [];
let _showSpoilerTags = false;
let _lastDetailsMedia = null;

function toggleRailMoreDrawer() {
  const drawer = $("rail-more-drawer");
  const btn = $("rail-more-btn");
  if (!drawer) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

function toggleSidebarHidden(hide) {
  document.body.classList.toggle("sidebar-hidden", hide);
  localStorage.setItem("vexin_sidebar_hidden", hide ? "1" : "0");
  const fab = $("rail-show-fab");
  if (fab) fab.hidden = !hide;
}

/* --------------------------------------------------------------------------
   Anime Details view + chronologically ordered franchise strip
   -------------------------------------------------------------------------- */
// "ⓘ Details" button inside the player: remember what is playing, shut the
// player down cleanly (closePlayer() restores #player-section's inline
// display and clears currentAnime), then open the Details view for it.
// ===== [END] 16-rail-litefx.js =====

// ===== [START] 17-details.js =====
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
// ===== [END] 17-details.js =====

// ===== [START] 18-status.js =====
async function runLiveStatusChecks() {
  const container = $("status-groups-container");
  if (!container) return;

  const coreTargets = [
    { group: "VexinStream Core", id: "web", name: "VexinStream Web", url: "./catalog.json", method: "HEAD" },
    { group: "VexinStream Core", id: "anilist", name: "AniList GraphQL", url: ANILIST_API, method: "POST", body: '{"query":"{ Page(perPage:1){ media(type:ANIME){ id } } }"}' },
    { group: "VexinStream Core", id: "jikan", name: "Jikan Metadata Fallback", url: "https://api.jikan.moe/v4/anime/21", method: "GET" },
    // /map/<id> is the cheapest endpoint that proves the API and its mapping
    // database answer; the site root only proves the HTML shell was served.
    { group: "VexinStream Core", id: "anivexa", name: "Anivexa API", url: `${ANIVEXA_API_URL}/map/21`, method: "GET", probeKey: "anivexa-map" },
    { group: "VexinStream Core", id: "cfproxy", name: "Cloudflare Referer Proxy", url: getActiveHlsProxy() || "https://referercloudflarevexin.venix-ryzen.workers.dev", method: "GET" }
  ];

  // Every Direct HLS provider row shares one /map/21 probe. Probing each provider
  // through /watch/<provider>/... asked the API to scrape a provider per row on
  // every tick, which is the load that was answering 500/502 on Render.
  const seenProviders = new Set();
  const hlsTargets = [];
  for (const srv of (typeof API_SERVERS !== "undefined" ? API_SERVERS : [])) {
    const prov = String(srv?.provider || "").trim().toLowerCase();
    if (!prov || prov === "auto" || seenProviders.has(prov)) continue;
    seenProviders.add(prov);
    const cleanName = String(srv.name || prov).replace(/\s*•\s*(Sub|Dub)\)/i, ")").trim();
    hlsTargets.push({
      group: "Direct HLS / Anivexa Providers",
      id: `hls-${prov}`,
      name: cleanName,
      url: `${ANIVEXA_API_URL}/map/21`,
      method: "GET",
      probeKey: "anivexa-map"
    });
  }

  // Probe each Embed server origin from catalog.json (deduplicated per origin so Sub/Dub share one ping)
  const embedTargets = [];
  for (const srv of (typeof EMBED_SERVERS !== "undefined" ? EMBED_SERVERS : [])) {
    const rawTpl = String(srv?.template || "").trim();
    let probeUrl = rawTpl;
    let originKey = srv.key;
    try {
      const sampleUrl = rawTpl
        .replace(/\{id\}/g, "21")
        .replace(/\{idMal\}/g, "21")
        .replace(/\{ep\}/g, "1")
        .replace(/\{accent\}/g, "7c5cff");
      const u = new URL(sampleUrl);
      probeUrl = `${u.origin}/`;
      originKey = `embed-origin:${u.origin}`;
    } catch {}
    embedTargets.push({
      group: "Embed Player Servers",
      id: `embed-${srv.key}`,
      name: srv.name || srv.key,
      url: probeUrl,
      method: "GET",
      noCors: true,
      probeKey: originKey
    });
  }

  const allTargets = [...coreTargets, ...hlsTargets, ...embedTargets];
  const hist = readStoredJson(localStorage, "vexin_status_history", {}, "object");
  const stateMap = {};
  for (const t of allTargets) {
    const slots = Array.isArray(hist[t.id]) ? hist[t.id] : Array(24).fill("up");
    stateMap[t.id] = { ...t, ms: null, state: "checking", slots };
  }

  const paintStatus = () => {
    const list = Object.values(stateMap);
    const done = list.filter((r) => r.state !== "checking");
    const anyDown = done.some((r) => r.state === "down");
    if ($("status-overall-icon")) {
      $("status-overall-icon").className = `status-badge-circle ${anyDown ? "warn" : "ok"}`;
      $("status-overall-icon").textContent = done.length < list.length ? "…" : (anyDown ? "!" : "✓");
    }
    if ($("status-overall-title")) {
      $("status-overall-title").textContent = done.length < list.length
        ? `Checking ${list.length} services & servers (${done.length}/${list.length})...`
        : (anyDown ? "Some upstream servers degraded" : `All ${list.length} services & servers online`);
    }
    if ($("status-overall-time")) $("status-overall-time").textContent = `Last updated on ${new Date().toLocaleString()}`;

    const groups = [...new Set(list.map((r) => r.group))];
    container.innerHTML = groups.map((g) => {
      const rows = list.filter((r) => r.group === g);
      const upCount = rows.filter((r) => r.state === "up" || r.state === "slow").length;
      const checkingCount = rows.filter((r) => r.state === "checking").length;
      const groupStatusLabel = checkingCount > 0
        ? `● Checking (${rows.length - checkingCount}/${rows.length})`
        : `● ${upCount}/${rows.length} Online`;
      const groupColor = checkingCount > 0 ? "#f59e0b" : (upCount === rows.length ? "#10b981" : "#f59e0b");

      return `<div class="status-group-card">
        <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;">
          <strong>${escapeHtml(g)}</strong>
          <span style="color:${groupColor};font-size:0.82rem;font-weight:700;">${groupStatusLabel}</span>
        </div>
        ${rows.map((r) => {
          const upPct = Math.round((r.slots.filter((s) => s !== "down").length / r.slots.length) * 100);
          const dot = r.state === "checking" ? "🟡" : r.state === "down" ? "🔴" : (r.state === "slow" ? "🟠" : "🟢");
          const statusText = r.state === "checking" ? "checking" : (r.state === "down" ? "DOWN" : (r.state === "slow" ? "SLOW" : "UP"));
          const msLabel = r.ms == null ? "pinging..." : `${statusText} • ${r.ms} ms`;
          return `<div class="status-service-row">
            <div class="status-service-top">
              <span>${dot} <strong>${escapeHtml(r.name)}</strong> <span style="color:#64748b;font-size:0.78rem;">${msLabel}</span></span>
              <span style="color:${upPct >= 80 ? "#10b981" : "#f59e0b"};font-size:0.78rem;font-weight:700;">${upPct}% uptime</span>
            </div>
            <div class="status-bars">${r.slots.map((s) => `<span class="status-bar-slot ${s}"></span>`).join("")}</div>
          </div>`;
        }).join("")}
      </div>`;
    }).join("");
  };

  paintStatus();

  const uniqueProbes = [];
  const probeGroups = new Map();
  for (const t of allTargets) {
    const key = t.probeKey || t.id;
    if (!probeGroups.has(key)) {
      probeGroups.set(key, []);
      uniqueProbes.push({ key, sample: t });
    }
    probeGroups.get(key).push(t);
  }

  let cursor = 0;
  const workerCount = 4;
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (cursor < uniqueProbes.length) {
      const item = uniqueProbes[cursor++];
      const t = item.sample;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const t0 = performance.now();
      let state = "up";
      try {
        const res = await fetch(t.url, {
          method: t.method || "GET",
          mode: t.noCors ? "no-cors" : "cors",
          cache: "no-store",
          headers: t.method === "POST" ? { "Content-Type": "application/json" } : undefined,
          body: t.body,
          signal: ctrl.signal
        });
        if (!t.noCors && !res.ok) {
          const ct = (res.headers.get("content-type") || "").toLowerCase();
          if (!(t.acceptJson404 && res.status === 404 && ct.includes("application/json"))) {
            state = "down";
          }
        }
      } catch {
        state = "down";
      } finally {
        clearTimeout(timer);
      }
      const ms = Math.max(12, Math.round(performance.now() - t0));
      if (state === "up" && ms > 2500) state = "slow";

      for (const target of probeGroups.get(item.key)) {
        const arr = Array.isArray(hist[target.id]) ? hist[target.id] : Array(23).fill("up");
        arr.push(state);
        hist[target.id] = arr.slice(-24);
        stateMap[target.id] = { ...target, ms, state, slots: hist[target.id] };
      }
      paintStatus();
    }
  }));

  try { localStorage.setItem("vexin_status_history", JSON.stringify(hist)); } catch {}
}

/* Warm background status pinger. Keeps `vexin_status_history` current so the
   Status view paints real data on open instead of starting from scratch. Idle
   or backgrounded tabs never ping. */
let _statusCheckRunning = false;
let _statusHeartbeatArmed = false;
function armStatusHeartbeat() {
  if (_statusHeartbeatArmed) return;
  _statusHeartbeatArmed = true;
  const tick = () => {
    if (document.visibilityState !== "visible" || _statusCheckRunning) return;
    _statusCheckRunning = true;
    runLiveStatusChecks()
      .catch(() => {})
      .finally(() => { _statusCheckRunning = false; });
  };
  const first = () => setTimeout(tick, 1800);
  if (document.readyState === "complete") first();
  else window.addEventListener("load", first, { once: true });
  setInterval(tick, 60000);
}

/* --------------------------------------------------------------------------
   Anime news feed — release notes render instantly, then an AniList seasonal
   feed fills in (single request, so it is never rate-limited like sequential
   Jikan calls).
   -------------------------------------------------------------------------- */
// ===== [END] 18-status.js =====

// ===== [START] 19-news.js =====
async function loadAnimeNewsFeed() {
  const grid = $("news-grid");
  if (!grid) return;

  const cached = readStoredJson(sessionStorage, "vexin_news_cache_v7", null, "array");
  if (cached?.length) {
    _cachedNewsItems = cached;
    return renderNewsGrid();
  }

  const releaseAnnouncements = [
    {
      id: "vexin-v140", category: "Announcement",
      title: "VexinStream v1.4.0 — VexOrbs Currency, Monthly Shop & Discord-Inspired Profile VFX",
      excerpt: "Earn +50 VexOrbs per episode watched and unlock rotating monthly Avatar Frames, layered Profile Effects (which play smoothly when hovering players on the Leaderboard!), Banners, Titles & Name FX. Lite FX disables other users' VFX to save GPU/CPU load.",
      date: new Date().toISOString(), author: "VenixRyzen • Release v1.4.0",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg",
      tab: "shop"
    },
    {
      id: "vexin-v133", category: "Announcement",
      title: "VexinStream v1.3.3 — Multi-User Owner Dev Panel, Colored Titles & Sidebar Icon Fix",
      excerpt: "Owners can now pick any user to assign custom colored or gradient titles (including Void, Monarch, Phantom & Ascendant presets), gift XP directly to other viewers, and the sidebar Install button now renders a clean icon.",
      date: new Date().toISOString(), author: "VenixRyzen • Release v1.3.3",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg",
      tab: "leaderboard"
    },
    {
      id: "vexin-v132", category: "Announcement",
      title: "VexinStream v1.3.2 — Decluttered Header, Protected Level Badges & Smooth Rail Drawer",
      excerpt: "Consolidated duplicate Install buttons into a single compact button, fixed Level badge clipping on smaller laptop screens, and added a smooth bottom-sliding More drawer animation with an upward-pointing close chevron.",
      date: new Date().toISOString(), author: "VenixRyzen • Release v1.3.2",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg",
      tab: "home"
    },
    {
      id: "vexin-v131", category: "Announcement",
      title: "VexinStream v1.3.1 — Profile Picture Crop Studio, Unique Usernames & Lv 50 Banners",
      excerpt: "Upload and interactively crop/zoom your own profile picture before applying, live duplicate-username protection on sign-up, and Custom & Animated Banner Studio now unlocks at Level 50.",
      date: new Date(Date.now() - 43200000).toISOString(), author: "VenixRyzen • Release v1.3.1",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKBUDDS6L.jpg",
      tab: "leaderboard"
    },
    {
      id: "vexin-v130", category: "Announcement",
      title: "VexinStream v1.3.0 — Anivexa API v2.3, Credits Hub & Expanded Guides",
      excerpt: "Adopted Anivexa v2.3 filtered episode lookups, removed dead VidSrc.cc / AniWaves / AnimeHeaven & MMani-Dub, unified Settings & Themes, added 9 detailed Guides, and launched the new Credits hub.",
      date: new Date(Date.now() - 43200000).toISOString(), author: "VenixRyzen • Release v1.3.0",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKBUDDS6L.jpg",
      tab: "credits"
    },
    {
      id: "vexin-v129", category: "Announcement",
      title: "VexinStream v1.2.9 — Jikan Fallback Hardening & Unified Preferences",
      excerpt: "Hardened Jikan/MyAnimeList fallback with caching, 429 retry, and idMal → AniList resolution, plus merged Settings & Preferences into one dedicated view.",
      date: new Date(Date.now() - 86400000).toISOString(), author: "VenixRyzen • Release v1.2.9",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-wf37VakJmZqs.jpg",
      tab: "settings"
    },
    {
      id: "vexin-guide-hls", category: "Community",
      title: "New Guides: Cold Starts, Subtitles, Ad-Shield & TV Mode Explained",
      excerpt: "Read all 9 Guides covering Auto HLS, why first loads take 15–30s, Sub/Dub language lock, data-saver modes, and Level 50 animated banners.",
      date: new Date(Date.now() - 172800000).toISOString(), author: "VexinStream Guides",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKBUDDS6L.jpg",
      tab: "guides"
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
      try { sessionStorage.setItem("vexin_news_cache_v7", JSON.stringify(_cachedNewsItems)); } catch {}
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
  grid.innerHTML = items.map((n) => `<article class="news-card" data-url="${escapeHtml(n.url || "")}" data-tab="${escapeHtml(n.tab || "")}" data-anime-id="${n.animeId ? Number(n.animeId) : ""}">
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
      const targetTab = (el.dataset.tab || "").trim();
      if (targetTab) return switchTab(targetTab);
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
// ===== [END] 19-news.js =====

// ===== [START] 20-init.js =====
(async function init() {
  fetch(`${ANIVEXA_API_URL}/`, { mode: "no-cors", cache: "no-store" }).catch(() => {});
  detectSupportedCodecs();
  applyLiteFxMode();
  initPlayerTouchGestures();
  initSidebarSchedule();
  await loadCatalogConfig();
  armStatusHeartbeat();
  syncOptimizerUI();
  applySavedAppearance();
  initMaturityPrompt();
  initFilterDropdowns();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  detectBrowserEnvironment();
  renderContinueWatching();
  await loadCatalog("TRENDING");
  initSupabase().then(() => handleAuthCallback()).catch(() => {});
  await checkDeepLinkOnLoad();
})();
// ===== [END] 20-init.js =====

