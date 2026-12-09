function pushToast(html, variant = "ok") {
  const stack = $("toast-stack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "xp-toast" + (variant === "levelup" ? " levelup" : "");
  el.innerHTML = html;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity .25s";
    setTimeout(() => el.remove(), 260);
  }, variant === "levelup" ? 5500 : 3600);
}

const isSupabaseConfigured = () => Boolean(SUPABASE_URL?.startsWith("https://") && SUPABASE_ANON_KEY && !SUPABASE_URL.includes("YOUR_PROJECT"));

async function fetchProfilesRest(queryStr) {
  const res = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/profiles?select=*&${queryStr}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Accept: "application/json"
    }
  }, 9000);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ""}`);
  }
  return await res.json();
}

async function initSupabase() {
  if (!isSupabaseConfigured() || !window.supabase) return updateAuthUI();
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    });
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (code) {
      await supabaseClient.auth.exchangeCodeForSession(code);
      url.searchParams.delete("code");
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    }
    const sessionRes = await Promise.race([
      supabaseClient.auth.getSession(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("Session timeout")), 4500))
    ]);
    if (sessionRes?.data?.session?.user) {
      supabaseUser = sessionRes.data.session.user;
      await loadOrCreateSupabaseProfile();
    }
    supabaseClient.auth.onAuthStateChange((_ev, s) => {
      supabaseUser = s?.user || null;
      if (!supabaseUser) {
        supabaseProfile = null;
        updateAuthUI();
        return;
      }
      setTimeout(async () => {
        await loadOrCreateSupabaseProfile();
        updateAuthUI();
        if (currentTab === "LEADERBOARD") loadLeaderboard();
      }, 0);
    });
  } catch (e) {
    logDebug("Supabase init warning: " + e.message);
  }
  updateAuthUI();
}

async function loadOrCreateSupabaseProfile() {
  if (!supabaseClient || !supabaseUser) return null;
  try {
    const { data, error } = await supabaseClient.from("profiles").select("*").eq("id", supabaseUser.id).maybeSingle();
    if (error) throw error;
    if (data) return (supabaseProfile = data);
    const m = supabaseUser.user_metadata || {};
    const name = m.display_name || m.full_name || m.name || supabaseUser.email?.split("@")[0] || "VexinViewer";
    const { data: ins } = await supabaseClient
      .from("profiles")
      .insert({ id: supabaseUser.id, display_name: String(name).slice(0, 28) })
      .select("*")
      .single();
    if (ins) supabaseProfile = ins;
  } catch (e) {
    logDebug("Profile load warning: " + e.message);
  }
  return supabaseProfile;
}

async function awardWatchXp(anime, epNum) {
  if (!anime?.id) return;
  const ep = Math.max(1, parseInt(epNum, 10) || 1);
  const key = `${anime.id}:${ep}`;
  if (xpSessionAwarded.has(key)) return;
  if (!supabaseClient || !supabaseUser) {
    xpSessionAwarded.add(key);
    return pushToast(`✨ Sign in to bank <strong>+${XP_PER_EPISODE} XP</strong> &amp; unlock cosmetics!`);
  }
  // Once the server-side daily cap is hit, remember it for the rest of the UTC
  // day so we stop firing an RPC on every episode. Keyed per user so switching
  // accounts is not affected.
  const dailyLockKey = `vexin_xp_cap_${supabaseUser.id}_${new Date().toISOString().slice(0, 10)}`;
  if (localStorage.getItem(dailyLockKey) === "1") return;

  xpSessionAwarded.add(key);
  try {
    const { data, error } = await supabaseClient.rpc("award_watch_xp", { p_anime_id: Number(anime.id), p_episode_num: ep });
    if (error) {
      // Some server implementations raise on the cap instead of returning a
      // reason; treat a cap/limit error the same way so the client still backs off.
      if (/daily|cap|limit/i.test(error.message || "")) {
        localStorage.setItem(dailyLockKey, "1");
        pushToast("<strong>Daily XP Cap Reached:</strong> XP will resume at 00:00 UTC.");
      }
      xpSessionAwarded.delete(key);
      return;
    }
    if (data?.reason === "daily_cap") {
      localStorage.setItem(dailyLockKey, "1");
      pushToast(`<strong>Daily XP Cap Reached:</strong> ${data.daily_xp || 1500}/${data.daily_cap || 1500} XP earned today. Resets at 00:00 UTC.`);
      return;
    }
    // Cooldown is transient — drop the session key so a later attempt can retry.
    if (data?.reason === "cooldown") {
      xpSessionAwarded.delete(key);
      return;
    }
    if (data?.awarded) {
      const prev = supabaseProfile ? levelFromXp(supabaseProfile.xp) : 1;
      supabaseProfile = {
        ...(supabaseProfile || {}),
        xp: data.xp,
        level: data.level,
        episodes_watched: data.episodes_watched
      };
      updateAuthUI();
      pushToast(
        data.level > prev
          ? `🎉 <strong>LEVEL UP! You reached Level ${data.level}!</strong><br/>Check Profile &amp; Cosmetics for new unlocks.`
          : `⚡ <strong>+${data.xp_gained || XP_PER_EPISODE} XP</strong> • Lv ${data.level} (${data.xp.toLocaleString()} XP)`,
        data.level > prev ? "levelup" : "ok"
      );
      if (currentTab === "LEADERBOARD") loadLeaderboard();
    }
  } catch {
    xpSessionAwarded.delete(key);
  }
}

