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

  const cached = readStoredJson(sessionStorage, "vexin_news_cache_v3", null, "array");
  if (cached?.length) {
    _cachedNewsItems = cached;
    return renderNewsGrid();
  }

  const releaseAnnouncements = [
    {
      id: "vexin-v130", category: "Announcement",
      title: "VexinStream v1.3.0 — Anivexa API v2.3, Credits Hub & Expanded Guides",
      excerpt: "Adopted Anivexa v2.3 filtered episode lookups, removed dead VidSrc.cc / AniWaves / AnimeHeaven & MMani-Dub, unified Settings & Themes, added 9 detailed Guides, and launched the new Credits hub.",
      date: new Date().toISOString(), author: "VenixRyzen • Release v1.3.0",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg",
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
      try { sessionStorage.setItem("vexin_news_cache_v3", JSON.stringify(_cachedNewsItems)); } catch {}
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

