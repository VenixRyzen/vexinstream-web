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
    authModalTab === "signup" ? `<input type="text" id="auth-name-input" maxlength="28" placeholder="Display Name (shown on Leaderboard)" required/>` : "",
    `<input type="email" id="auth-email-input" placeholder="Email address" required autocomplete="email"/>`,
    `<input type="password" id="auth-pass-input" placeholder="Password (min 6 characters)" minlength="6" required/>`,
    `<button type="submit" id="auth-submit-btn">${authModalTab === "signin" ? "Sign In with Email" : "Create Account"}</button>`,
    `</form>`,
    `<div class="auth-divider">or continue with</div>`,
    `<button type="button" class="btn-google" onclick="signInWithGoogle()">Continue with Google</button>`,
    `<button type="button" class="secondary" onclick="closeAuthModal()">Cancel</button>`
  ].join("");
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
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { display_name: $("auth-name-input").value.trim().slice(0, 28) } }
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
    showAuthModalError(err.message || "Authentication failed.");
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
const closeProfileModal = () => {
  resetBannerCropState();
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
  const tabs = [
    ["titles", "🏷️ Titles"],
    ["nameColors", "🎨 Name Colors"],
    ["nameEffects", "✨ Name Effects"],
    ["avatarFrames", "🖼️ Frames"],
    ["banners", "🌌 Banners"]
  ];
  const eqMap = {
    titles: p.equipped_title,
    nameColors: p.equipped_name_color,
    nameEffects: p.equipped_name_effect,
    avatarFrames: p.equipped_avatar_frame,
    banners: p.equipped_banner
  };

  const customBannerUrl = getCustomBannerUrl(p);
  const customBannerCardHtml = (profileCosmeticTab === "banners" && customBannerUrl) ? [
    `<button type="button" class="cos-item ${p.equipped_banner === "custom" ? "equipped" : ""}" onclick="equipCustomBanner()">`,
    `<div class="cos-item-top"><span class="cos-item-label">✨ Custom Upload</span>`,
    `<span class="cos-item-tag">${p.equipped_banner === "custom" ? "Equipped" : "Equip"}</span></div>`,
    `<div class="cos-banner-swatch" style="background:linear-gradient(90deg,var(--accent),#ec4899);"></div></button>`
  ].join("") : "";

  const itemsHtml = customBannerCardHtml + (COSMETICS_CATALOG[profileCosmeticTab] || []).map((it) => {
    const unl = lvl >= it.requiredLevel;
    const eq = it.id === eqMap[profileCosmeticTab];
    const pCls = (profileCosmeticTab === "nameColors" || profileCosmeticTab === "nameEffects") ? it.css : "";
    const clickAttr = unl ? `onclick="equipCosmeticItem('${profileCosmeticTab}','${it.id}')"` : "disabled";
    const tagTxt = eq ? "Equipped" : (unl ? "Equip" : `🔒 Lv ${it.requiredLevel}`);
    const bannerSwatch = profileCosmeticTab === "banners" ? `<div class="cos-banner-swatch ${it.css}"></div>` : "";
    return [
      `<button type="button" class="cos-item ${eq ? "equipped" : ""} ${unl ? "" : "locked"}" ${clickAttr}>`,
      `<div class="cos-item-top"><span class="cos-item-label ${pCls}">${it.icon ? it.icon + " " : ""}${escapeHtml(it.label)}</span>`,
      `<span class="cos-item-tag">${tagTxt}</span></div>${bannerSwatch}</button>`
    ].join("");
  }).join("");

  const customBannerStudioHtml = profileCosmeticTab === "banners" ? renderCustomBannerStudio(lvl, p) : "";

  const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
  const anilistRowHtml = !anilistUser
    ? `<div class="profile-inline-row"><input type="text" id="anilist-client-id-input" placeholder="AniList OAuth Client ID" value="${escapeHtml(ANILIST_CLIENT_ID)}"/><button type="button" onclick="startAniListOAuth()">Connect</button></div>`
    : "";

  body.innerHTML = [
    `<div class="profile-card-preview">`,
    renderProfileBannerBg(p),
    `<div class="profile-card-main"><div class="profile-identity">`,
    `<div class="profile-avatar-wrap ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
    `<div class="profile-name-block"><div class="profile-name-row">`,
    `<div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</div>`,
    `${renderTitleBadge(p, "pc-title-pill")}</div>`,
    `<div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div></div></div>`,
    `<div style="display:flex;gap:.45rem;flex-wrap:wrap;">`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .72rem;" onclick="copyUserProfileLink('${escapeHtml(supabaseUser.id)}')">🔗 Share Profile</button>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .78rem;" onclick="closeProfileModal();switchTab('LEADERBOARD');">🏆 Ranks</button>`,
    `</div></div>`,
    `<div class="xp-bar-box"><div class="xp-bar-labels"><span>Level ${lvl}</span>`,
    `<span>${(xp - cur).toLocaleString()} / ${(nxt - cur).toLocaleString()} XP to Lv ${lvl + 1}</span></div>`,
    `<div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div></div></div>`,
    `<div class="profile-edit-grid"><div class="profile-field">`,
    `<label for="profile-display-name">Display Name (1–28 characters)</label>`,
    `<input type="text" id="profile-display-name" maxlength="28" value="${escapeHtml(name)}"/></div>`,
    `<button type="button" onclick="saveProfileDisplayName()">Save Name</button></div>`,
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
}

async function saveProfileDisplayName() {
  const clean = ($("profile-display-name")?.value || "").trim().slice(0, 28);
  if (!clean) return pushToast("Display name cannot be empty.");
  const { data, error } = await supabaseClient.from("profiles").update({ display_name: clean }).eq("id", supabaseUser.id).select("*").single();
  if (error) return pushToast("Failed to update name: " + escapeHtml(error.message));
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
  const map = { titles: "title", nameColors: "name_color", nameEffects: "name_effect", avatarFrames: "avatar_frame", banners: "banner" };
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
    `<div class="profile-card-preview">${renderProfileBannerBg(p)}`,
    `<div class="profile-card-main"><div class="profile-identity">`,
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
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Title</span><span class="pub-loadout-v">${escapeHtml(p.custom_title?.trim() || (tObj ? `${tObj.icon || ""} ${tObj.label}` : "Newcomer"))}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Color</span><span class="pub-loadout-v ${nv.css}" style="${nv.style}">${escapeHtml(p.custom_name_color?.trim() ? "Custom Owner Palette" : (cObj?.label || "Default"))}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Effect</span><span class="pub-loadout-v">${escapeHtml(eObj?.label || "None")}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Avatar Frame</span><span class="pub-loadout-v">${escapeHtml(fObj?.label || "None")}</span></div>`,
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
      return [
        `<div class="lb-row clickable ${isMe ? "is-me" : ""}" onclick="viewPublicProfile('${escapeHtml(p.id)}',${rank})">`,
        `<div class="lb-rank ${rank <= 3 ? `top-${rank}` : ""}">${rankBadge}</div>`,
        `<div class="lb-avatar ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
        `<div class="lb-info"><div class="lb-name-line">`,
        `<span class="lb-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</span>`,
        `${renderTitleBadge(p, "lb-title-pill")}`,
        isMe ? `<span class="lb-title-pill" style="color:var(--accent);border-color:var(--accent);">You</span>` : "",
        `</div><div class="lb-sub">${p.episodes_watched || 0} episodes watched • <span class="lb-view-hint">View Profile →</span></div></div>`,
        `<div class="lb-xp-col"><div class="lb-lvl-badge">Lv ${levelFromXp(xp)}</div>`,
        `<div class="lb-xp-val">${xp.toLocaleString()} XP</div></div></div>`
      ].join("");
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Unable to load leaderboard (${escapeHtml(e.message)}).<br/><button style="margin-top:.65rem;" onclick="loadLeaderboard()">Retry</button></div>`;
  }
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
  const p = supabaseProfile;
  const xp = Number(p.xp) || 0;
  const hex = (p.custom_name_color || "").match(/#[0-9a-f]{6}/gi) || [];
  $("dev-xp-input").value = xp;
  $("dev-level-input").value = levelFromXp(xp);
  $("dev-eps-input").value = Number(p.episodes_watched) || 0;
  $("dev-title-input").value = p.custom_title || "";
  $("dev-use-custom-color").checked = hex.length > 0;
  $("dev-color-1").value = hex[0] || "#fbbf24";
  $("dev-use-gradient").checked = hex.length > 1;
  $("dev-color-2").value = hex[1] || "#ec4899";
  $("dev-modal").style.display = "flex";
}

const closeDevModal = () => { $("dev-modal").style.display = "none"; };
const syncDevLevelFromXp = () => { $("dev-level-input").value = levelFromXp(Math.max(0, parseInt($("dev-xp-input").value, 10) || 0)); };
const syncDevXpFromLevel = () => { $("dev-xp-input").value = Math.pow(Math.max(1, parseInt($("dev-level-input").value, 10) || 1) - 1, 2) * 100; };
const addDevXp = (d) => {
  $("dev-xp-input").value = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0) + d;
  syncDevLevelFromXp();
};
const setDevLevel = (l) => {
  $("dev-level-input").value = l;
  syncDevXpFromLevel();
};
const setDevColorPreset = (c1, c2) => {
  $("dev-use-custom-color").checked = true;
  $("dev-color-1").value = c1;
  $("dev-use-gradient").checked = Boolean(c2);
  if (c2) $("dev-color-2").value = c2;
};

async function saveDevProfile() {
  if (!supabaseClient || !supabaseUser) return;
  const xp = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0);
  const eps = Math.max(0, parseInt($("dev-eps-input").value, 10) || 0);
  const title = $("dev-title-input").value.trim() || null;
  const color = $("dev-use-custom-color").checked
    ? ($("dev-use-gradient").checked ? `linear-gradient(90deg, ${$("dev-color-1").value}, ${$("dev-color-2").value})` : $("dev-color-1").value)
    : null;
  try {
    const { data, error } = await supabaseClient.rpc("dev_update_profile", {
      p_xp: xp,
      p_episodes_watched: eps,
      p_custom_title: title,
      p_custom_name_color: color
    });
    if (error) throw error;
    if (data) supabaseProfile = data;
    updateAuthUI();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    closeDevModal();
    pushToast("<strong>🛠️ Owner Dev Panel updated!</strong>");
  } catch (e) {
    pushToast(`<strong>Dev update blocked:</strong> ${escapeHtml(e.message)}`);
  }
}

