/* ==========================================================================
   VexinStream v1.4.1 — VexOrbs Monthly Shop (36 Live Exclusives / 6 per Cat),
   Full-Page Cosmetic Locker & Inventory, Discord-Inspired Avatar Frames & VFX
   ========================================================================== */
(function () {
  const MONTHLY_THEMES = {
    1:  { name: "Glacial Eclipse",    accent: "#38bdf8", soft: "rgba(56,189,248,0.3)",   blurb: "Sub-zero crystal frames, frostfall overlays, and icy winter exclusives." },
    2:  { name: "Crimson Velvet",     accent: "#fb7185", soft: "rgba(225,29,72,0.32)",   blurb: "Blood moon skies, crimson thorn halos, and velvet ruby name effects." },
    3:  { name: "Sakura Drift",       accent: "#f472b6", soft: "rgba(244,114,182,0.32)", blurb: "Drifting cherry blossom storms, shrine banners, and pastel petals." },
    4:  { name: "Cyber Overdrive",    accent: "#22d3ee", soft: "rgba(34,211,238,0.3)",   blurb: "Neon scanline overdrives, HUD avatar rings, and glitch-flicker VFX." },
    5:  { name: "Emerald Spirit",     accent: "#34d399", soft: "rgba(16,185,129,0.3)",   blurb: "Northern aurora veils, jade dragon rings, and ethereal forest banners." },
    6:  { name: "Solar Zenith",       accent: "#fbbf24", soft: "rgba(245,158,11,0.32)",  blurb: "Radiant solar flares, golden corona frames, and sunlit horizons." },
    7:  { name: "Abyssal Tide",       accent: "#38bdf8", soft: "rgba(14,165,233,0.32)",  blurb: "Phantom ocean mist, bioluminescent depths, and abyssal neon waves." },
    8:  { name: "Stormbreaker",       accent: "#a78bfa", soft: "rgba(139,92,246,0.34)",  blurb: "Crackling thunderclap overlays, plasma arc frames, and high-voltage text." },
    9:  { name: "Astral Twilight",    accent: "#c084fc", soft: "rgba(129,140,248,0.32)", blurb: "Twinkling constellation nebulas, astral halos, and observatory skies." },
    10: { name: "Void Dominion",      accent: "#a855f7", soft: "rgba(147,51,234,0.36)",  blurb: "Abyssal void rifts, spinning dark vortexes, and Void Monarch prestige." },
    11: { name: "Ember Reign",        accent: "#fb923c", soft: "rgba(234,88,12,0.34)",   blurb: "Rising monarch embers, molten crowns, and obsidian forge aesthetics." },
    12: { name: "Starlight Solstice", accent: "#e879f9", soft: "rgba(168,85,247,0.34)",  blurb: "Prismatic holographic solstice exclusives, prism rings, and aurora skies." }
  };

  const STARTER_PROFILE_EFFECTS = [
    { id: "none",        label: "None",        css: "",                requiredLevel: 1,  desc: "Clean profile card with no overlay effect." },
    { id: "soft-aurora", label: "Soft Aurora", css: "pfx-soft-aurora", requiredLevel: 10, desc: "Gentle emerald & sky ambient glow across your profile card and hover row." },
    { id: "cyber-pulse", label: "Cyber Pulse", css: "pfx-cyber-pulse", requiredLevel: 20, desc: "Subtle cyan scanlines with magenta neon bloom." }
  ];

  const SHOP_ITEMS = [
    // 1 - Jan: Glacial Eclipse
    { month: 1, category: "profile_effect", tab: "profileEffects", id: "frostfall",       label: "Frostfall",        css: "pfx-frostfall",       price: 1900, desc: "Falling crystal snow glints & glacial vignette on profile and leaderboard hover." },
    { month: 1, category: "avatar_frame",   tab: "avatarFrames",   id: "frost-shards",    label: "Frost Shards",     css: "af-frost-shards",     price: 1400, desc: "Rotating cryo-blue crystalline orbital ring with icy bloom." },
    { month: 1, category: "banner",         tab: "banners",        id: "glacier-rift",    label: "Glacier Rift",     css: "pbn-glacier-rift",    price: 2600, desc: "Deep glacial sapphire skies lit by arctic moonlight." },
    { month: 1, category: "title",          tab: "titles",         id: "frost-sovereign", label: "Frost Sovereign",  icon: "❄️",                  price: 700,  desc: "Exclusive January sovereign title badge." },
    { month: 1, category: "name_color",     tab: "nameColors",     id: "glacial-ice",     label: "Glacial Ice",      css: "nc-glacial-ice",      price: 1000, desc: "Crystalline ice-to-indigo gradient nameplate." },
    { month: 1, category: "name_effect",    tab: "nameEffects",    id: "frost-glint",     label: "Frost Glint",      css: "ne-frost-glint",      price: 1500, desc: "Breathing arctic sky glow around your display name." },
    // 2 - Feb: Crimson Velvet
    { month: 2, category: "profile_effect", tab: "profileEffects", id: "blood-moon",      label: "Blood Moon",       css: "pfx-blood-moon",      price: 2000, desc: "Crimson eclipse halo with drifting scarlet sparks." },
    { month: 2, category: "avatar_frame",   tab: "avatarFrames",   id: "crimson-thorns",  label: "Crimson Thorns",   css: "af-crimson-thorns",   price: 1500, desc: "Spinning dark ruby ring with pulsing rose-crimson aura." },
    { month: 2, category: "banner",         tab: "banners",        id: "velvet-eclipse",  label: "Velvet Eclipse",   css: "pbn-velvet-eclipse",  price: 2600, desc: "Velvet noir horizon pierced by a crimson moon." },
    { month: 2, category: "title",          tab: "titles",         id: "crimson-vow",     label: "Crimson Vow",      icon: "🌹",                  price: 700,  desc: "Exclusive February crimson title badge." },
    { month: 2, category: "name_color",     tab: "nameColors",     id: "crimson-velvet",  label: "Crimson Velvet",   css: "nc-crimson-velvet",   price: 1000, desc: "Rich rose-to-ruby metallic gradient." },
    { month: 2, category: "name_effect",    tab: "nameEffects",    id: "ruby-pulse",      label: "Ruby Pulse",       css: "ne-ruby-pulse",       price: 1500, desc: "Deep crimson heartbeat glow." },
    // 3 - Mar: Sakura Drift
    { month: 3, category: "profile_effect", tab: "profileEffects", id: "sakura-storm",    label: "Sakura Storm",     css: "pfx-sakura-storm",    price: 2000, desc: "Drifting pink cherry blossom petals & warm sakura sunlight." },
    { month: 3, category: "avatar_frame",   tab: "avatarFrames",   id: "sakura-bloom",    label: "Sakura Bloom",     css: "af-sakura-bloom",     price: 1500, desc: "Dual counter-rotating sakura pastel halo." },
    { month: 3, category: "banner",         tab: "banners",        id: "sakura-shrine",   label: "Sakura Shrine",    css: "pbn-sakura-shrine",   price: 2700, desc: "Twilight violet shrine bathed in cherry blossom glow." },
    { month: 3, category: "title",          tab: "titles",         id: "petal-blade",     label: "Petal Blade",      icon: "🌸",                  price: 750,  desc: "Exclusive March sakura title badge." },
    { month: 3, category: "name_color",     tab: "nameColors",     id: "cherry-blossom",  label: "Cherry Blossom",   css: "nc-cherry-blossom",   price: 1050, desc: "Soft blush-to-gold blossom gradient." },
    { month: 3, category: "name_effect",    tab: "nameEffects",    id: "sakura-glow",     label: "Sakura Glow",      css: "ne-sakura-glow",      price: 1600, desc: "Dreamy pink blossom aura." },
    // 4 - Apr: Cyber Overdrive
    { month: 4, category: "profile_effect", tab: "profileEffects", id: "cyber-overdrive", label: "Cyber Overdrive",  css: "pfx-cyber-overdrive", price: 2100, desc: "Neon scanlines, crackling cyber sparks & magenta edge sweep." },
    { month: 4, category: "avatar_frame",   tab: "avatarFrames",   id: "cyber-hud",       label: "Cyber HUD",        css: "af-cyber-hud",        price: 1550, desc: "Segmented neon cyan/rose targeting HUD ring with micro-glitch." },
    { month: 4, category: "banner",         tab: "banners",        id: "cyber-grid",      label: "Cyber Grid",       css: "pbn-cyber-grid",      price: 2700, desc: "Dark synthwave telemetry grid with crimson neon accents." },
    { month: 4, category: "title",          tab: "titles",         id: "netrunner",       label: "Netrunner",        icon: "⚡",                  price: 750,  desc: "Exclusive April cyberpunk title badge." },
    { month: 4, category: "name_color",     tab: "nameColors",     id: "hyper-cyan",      label: "Hyper Cyan",       css: "nc-hyper-cyan",       price: 1100, desc: "High-voltage cyan-to-rose cyber gradient." },
    { month: 4, category: "name_effect",    tab: "nameEffects",    id: "glitch-flicker",  label: "Glitch Flicker",   css: "ne-glitch-flicker",   price: 1700, desc: "Crisp stepped cyber flicker bloom." },
    // 5 - May: Emerald Spirit
    { month: 5, category: "profile_effect", tab: "profileEffects", id: "celestial-aurora",label: "Celestial Aurora", css: "pfx-celestial-aurora",price: 1950, desc: "Emerald, cyan & violet northern lights with twinkling motes." },
    { month: 5, category: "avatar_frame",   tab: "avatarFrames",   id: "jade-dragon",     label: "Jade Spirit",      css: "af-jade-dragon",      price: 1450, desc: "Luminous emerald spirit band with teal aura." },
    { month: 5, category: "banner",         tab: "banners",        id: "spirit-grove",    label: "Spirit Grove",     css: "pbn-spirit-grove",    price: 2550, desc: "Mystic emerald canopy glowing under starlight." },
    { month: 5, category: "title",          tab: "titles",         id: "jade-warden",     label: "Jade Warden",      icon: "🌿",                  price: 700,  desc: "Exclusive May emerald title badge." },
    { month: 5, category: "name_color",     tab: "nameColors",     id: "jade-aurora",     label: "Jade Aurora",      css: "nc-jade-aurora",      price: 1000, desc: "Fresh mint-to-jade gradient nameplate." },
    { month: 5, category: "name_effect",    tab: "nameEffects",    id: "aurora-drift",    label: "Aurora Drift",     css: "ne-aurora-drift",     price: 1550, desc: "Soft emerald spirit shimmer." },
    // 6 - Jun: Solar Zenith
    { month: 6, category: "profile_effect", tab: "profileEffects", id: "solar-flare",     label: "Solar Flare",      css: "pfx-solar-flare",     price: 2050, desc: "Radiant golden corona beams & floating solar sparks." },
    { month: 6, category: "avatar_frame",   tab: "avatarFrames",   id: "solar-corona",    label: "Solar Corona",     css: "af-solar-corona",     price: 1550, desc: "Blazing sunlit gold ring with radiant flare halo." },
    { month: 6, category: "banner",         tab: "banners",        id: "golden-horizon",  label: "Golden Horizon",   css: "pbn-golden-horizon",  price: 2650, desc: "Warm burnt-amber dusk bathed in molten sunbeams." },
    { month: 6, category: "title",          tab: "titles",         id: "sun-emperor",     label: "Sun Emperor",      icon: "☀️",                  price: 800,  desc: "Exclusive June solar royalty title badge." },
    { month: 6, category: "name_color",     tab: "nameColors",     id: "solar-gold",      label: "Solar Gold",       css: "nc-solar-gold",       price: 1150, desc: "Radiant gold-to-amber sunburst gradient." },
    { month: 6, category: "name_effect",    tab: "nameEffects",    id: "sunburst-shine",  label: "Sunburst Shine",   css: "ne-sunburst-shine",   price: 1650, desc: "Warm golden corona glow." },
    // 7 - Jul: Abyssal Tide
    { month: 7, category: "profile_effect", tab: "profileEffects", id: "phantom-mist",    label: "Phantom Mist",     css: "pfx-phantom-mist",    price: 1950, desc: "Ethereal deep-sea bioluminescent mist & drifting wisps." },
    { month: 7, category: "avatar_frame",   tab: "avatarFrames",   id: "abyssal-ring",    label: "Abyssal Tide",     css: "af-abyssal-ring",     price: 1450, desc: "Deep ocean orbital ring with dotted bioluminescent trail." },
    { month: 7, category: "banner",         tab: "banners",        id: "biolum-depths",   label: "Biolum Depths",    css: "pbn-biolum-depths",   price: 2600, desc: "Midnight trench illuminated by cyan sea luminescence." },
    { month: 7, category: "title",          tab: "titles",         id: "abyss-walker",    label: "Abyss Walker",     icon: "🌊",                  price: 700,  desc: "Exclusive July ocean depths title badge." },
    { month: 7, category: "name_color",     tab: "nameColors",     id: "ocean-neon",      label: "Ocean Neon",       css: "nc-ocean-neon",       price: 1050, desc: "Aqua-to-cobalt luminescent gradient." },
    { month: 7, category: "name_effect",    tab: "nameEffects",    id: "tidal-shimmer",   label: "Tidal Shimmer",    css: "ne-tidal-shimmer",    price: 1550, desc: "Smooth aqua depth pulse." },
    // 8 - Aug: Stormbreaker
    { month: 8, category: "profile_effect", tab: "profileEffects", id: "thunderclap",     label: "Thunderclap",      css: "pfx-thunderclap",     price: 2150, desc: "High-voltage violet & electric-blue lightning arcs across your card." },
    { month: 8, category: "avatar_frame",   tab: "avatarFrames",   id: "plasma-arc",      label: "Plasma Arc",       css: "af-plasma-arc",       price: 1600, desc: "Hyper-fast spinning electric plasma halo." },
    { month: 8, category: "banner",         tab: "banners",        id: "thunder-peak",    label: "Thunder Peak",     css: "pbn-thunder-peak",    price: 2750, desc: "Indigo storm clouds charged with electric light." },
    { month: 8, category: "title",          tab: "titles",         id: "storm-herald",    label: "Storm Herald",     icon: "⚡",                  price: 750,  desc: "Exclusive August stormbreaker title badge." },
    { month: 8, category: "name_color",     tab: "nameColors",     id: "volt-violet",     label: "Volt Violet",      css: "nc-volt-violet",      price: 1100, desc: "White-hot electric indigo gradient." },
    { month: 8, category: "name_effect",    tab: "nameEffects",    id: "electric-crackle",label: "Electric Crackle", css: "ne-electric-crackle", price: 1750, desc: "Rapid crackling voltage glow." },
    // 9 - Sep: Astral Twilight
    { month: 9, category: "profile_effect", tab: "profileEffects", id: "starlight-nebula",label: "Starlight Nebula", css: "pfx-starlight-nebula",price: 2100, desc: "Twinkling constellation stars over a cosmic magenta-indigo nebula." },
    { month: 9, category: "avatar_frame",   tab: "avatarFrames",   id: "astral-halo",     label: "Astral Halo",      css: "af-astral-halo",      price: 1550, desc: "Celestial starlight ring with slow-orbiting outer zodiac dash." },
    { month: 9, category: "banner",         tab: "banners",        id: "astral-observatory",label:"Astral Observatory",css:"pbn-astral-observatory",price:2700,desc:"Cosmic observatory under violet starlight." },
    { month: 9, category: "title",          tab: "titles",         id: "star-weaver",     label: "Star Weaver",      icon: "✦",                   price: 750,  desc: "Exclusive September astral title badge." },
    { month: 9, category: "name_color",     tab: "nameColors",     id: "cosmic-indigo",   label: "Cosmic Indigo",    css: "nc-cosmic-indigo",    price: 1100, desc: "Starlight lavender-to-orchid gradient." },
    { month: 9, category: "name_effect",    tab: "nameEffects",    id: "starlight-twinkle",label:"Starlight Twinkle",css:"ne-starlight-twinkle",price:1650, desc: "Soft twinkling celestial glow." },
    // 10 - Oct: Void Dominion
    { month: 10, category: "profile_effect",tab: "profileEffects", id: "void-rift",       label: "Void Rift",        css: "pfx-void-rift",       price: 2200, desc: "Pulsing abyssal purple singularity wisps & dark violet rift energy." },
    { month: 10, category: "avatar_frame",  tab: "avatarFrames",   id: "void-vortex",     label: "Void Vortex",      css: "af-void-vortex",      price: 1650, desc: "Rapidly swirling obsidian-violet singularity frame." },
    { month: 10, category: "banner",        tab: "banners",        id: "void-cathedral",  label: "Void Cathedral",   css: "pbn-void-cathedral",  price: 2800, desc: "Deep obsidian void illuminated by ultraviolet energy." },
    { month: 10, category: "title",         tab: "titles",         id: "void-monarch",    label: "Void Monarch",     icon: "🕳️",                  price: 800,  desc: "Exclusive October Void Dominion prestige title." },
    { month: 10, category: "name_color",    tab: "nameColors",     id: "abyssal-violet",  label: "Abyssal Violet",   css: "nc-abyssal-violet",   price: 1200, desc: "Rich ultraviolet-to-magenta void gradient." },
    { month: 10, category: "name_effect",   tab: "nameEffects",    id: "void-whisper",    label: "Void Whisper",     css: "ne-void-whisper",     price: 1800, desc: "Intense abyssal purple shadow aura." },
    // 11 - Nov: Ember Reign
    { month: 11, category: "profile_effect",tab: "profileEffects", id: "monarch-embers",  label: "Monarch Embers",   css: "pfx-monarch-embers",  price: 2150, desc: "Rising molten gold & crimson sparks with blazing bottom aura." },
    { month: 11, category: "avatar_frame",  tab: "avatarFrames",   id: "molten-crown",    label: "Molten Crown",     css: "af-molten-crown",     price: 1600, desc: "Forged gold & crimson ember ring radiating heat." },
    { month: 11, category: "banner",        tab: "banners",        id: "obsidian-forge",  label: "Obsidian Forge",   css: "pbn-obsidian-forge",  price: 2750, desc: "Charred obsidian skies glowing with volcanic embers." },
    { month: 11, category: "title",         tab: "titles",         id: "ash-sovereign",   label: "Ash Sovereign",    icon: "🔥",                  price: 750,  desc: "Exclusive November ember royalty title badge." },
    { month: 11, category: "name_color",    tab: "nameColors",     id: "molten-ember",    label: "Molten Ember",     css: "nc-molten-ember",     price: 1150, desc: "Blazing gold-to-scarlet ember gradient." },
    { month: 11, category: "name_effect",   tab: "nameEffects",    id: "ember-flicker",   label: "Ember Flicker",    css: "ne-ember-flicker",    price: 1700, desc: "Warm flickering furnace glow." },
    // 12 - Dec: Starlight Solstice
    { month: 12, category: "profile_effect",tab: "profileEffects", id: "prismatic-holo",  label: "Prismatic Solstice",css:"pfx-prismatic-holo", price: 2200, desc: "Iridescent holographic prism sheen & twinkling diamond starlight." },
    { month: 12, category: "avatar_frame",  tab: "avatarFrames",   id: "solstice-prism",  label: "Solstice Prism",   css: "af-solstice-prism",   price: 1600, desc: "Full-spectrum rotating prism ring with icy diamond halo." },
    { month: 12, category: "banner",        tab: "banners",        id: "solstice-aurora", label: "Solstice Aurora",  css: "pbn-solstice-aurora", price: 2800, desc: "Winter solstice aurora blending sapphire, violet, rose & emerald." },
    { month: 12, category: "title",         tab: "titles",         id: "solstice-legend", label: "Solstice Legend",  icon: "❄️",                  price: 800,  desc: "Exclusive December Solstice prestige title." },
    { month: 12, category: "name_color",    tab: "nameColors",     id: "solstice-prism",  label: "Solstice Prism",   css: "nc-solstice-prism",   price: 1200, desc: "Iridescent cyan-violet-rose-gold prismatic text." },
    { month: 12, category: "name_effect",   tab: "nameEffects",    id: "holo-prism",      label: "Holo Prism",       css: "ne-holo-prism",       price: 1800, desc: "Smoothly shifting rainbow holographic aura." }
  ];

  const CAT_LABELS = {
    all: "All Items",
    profile_effect: "🎇 Profile FX",
    avatar_frame: "🖼️ Avatar Frames",
    banner: "🌌 Banners",
    title: "🏷️ Titles",
    name_color: "🎨 Name Colors",
    name_effect: "✨ Name FX"
  };

  const TAB_TO_CAT = {
    titles: "title",
    nameColors: "name_color",
    nameEffects: "name_effect",
    avatarFrames: "avatar_frame",
    profileEffects: "profile_effect",
    banners: "banner"
  };
  const CAT_TO_TAB = {
    title: "titles",
    name_color: "nameColors",
    name_effect: "nameEffects",
    avatar_frame: "avatarFrames",
    profile_effect: "profileEffects",
    banner: "banners"
  };

  let _ownedSet = new Set();
  let _dbPriceOverrides = {};
  let _shopFilter = "all";
  let _previewItem = null;
  let _lockerCat = "title";
  let _lockerFilter = "unlocked";
  let _countdownTimer = null;
  let _lastRenderedMonth = null;

  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])));
  const getCurUtcMonth = () => new Date().getUTCMonth() + 1;
  const ownKey = (cat, id) => `${cat}:${id}`;

  // CRITICAL FIX: Register all Shop exclusives & starter Profile FX directly into
  // COSMETICS_CATALOG immediately so cosmeticLabel(), cosmeticCss(), leaderboard,
  // header & profile cards ALL resolve Solstice Legend & every shop cosmetic!
  function syncCatalogRegistry() {
    if (typeof COSMETICS_CATALOG === "undefined" || !COSMETICS_CATALOG) return;
    if (!Array.isArray(COSMETICS_CATALOG.profileEffects)) {
      COSMETICS_CATALOG.profileEffects = STARTER_PROFILE_EFFECTS.map((x) => ({ ...x }));
    }
    SHOP_ITEMS.forEach((it) => {
      const arr = COSMETICS_CATALOG[it.tab];
      if (!Array.isArray(arr)) return;
      if (!arr.some((x) => x.id === it.id)) {
        arr.push({
          ...it,
          requiredLevel: 9999,
          isShopExclusive: true
        });
      }
    });
  }
  syncCatalogRegistry();

  function findShopItem(catOrTab, id) {
    return SHOP_ITEMS.find((it) => (it.category === catOrTab || it.tab === catOrTab) && it.id === id) || null;
  }

  function findProfileEffectMeta(id) {
    return STARTER_PROFILE_EFFECTS.find((x) => x.id === id) || findShopItem("profile_effect", id) || null;
  }

  window.findCosmeticItem = function (catOrTab, id) {
    const tab = CAT_TO_TAB[catOrTab] || catOrTab;
    if (typeof COSMETICS_CATALOG !== "undefined" && Array.isArray(COSMETICS_CATALOG[tab])) {
      const hit = COSMETICS_CATALOG[tab].find((x) => x.id === id);
      if (hit) return hit;
    }
    return findShopItem(catOrTab, id) || (tab === "profileEffects" ? findProfileEffectMeta(id) : null);
  };

  window.isShopCosmeticOwned = function (category, id) {
    return _ownedSet.has(ownKey(category, id));
  };

  // Respects selectable Devtool Custom Name Color ('custom') vs Level/Shop Name Colors
  window.resolveNameVisuals = function (p) {
    if (!p) return { css: "", style: "" };
    const eq = String(p.equipped_name_color || "default");
    const customCol = String(p.custom_name_color || "").trim();
    if (eq === "custom" && customCol) {
      if (customCol.toLowerCase().startsWith("linear-gradient(")) {
        return {
          css: "",
          style: `background:${customCol};-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;`
        };
      }
      return { css: "", style: `color:${customCol};` };
    }
    const item = window.findCosmeticItem("nameColors", eq);
    return { css: item?.css || "", style: "" };
  };

  // Animated Profile Effect Overlay (Discord-inspired layered aura + sweep + particles)
  window.renderProfileEffectLayer = function (profile, mode = "card") {
    const id = String(profile?.equipped_profile_effect || "none").trim();
    if (!id || id === "none") return "";
    const meta = findProfileEffectMeta(id);
    if (!meta?.css) return "";
    const particles = [
      { x: "12%", y: "72%", sz: "7px",  dx: "16px",  dur: "3.1s", del: "0s" },
      { x: "28%", y: "34%", sz: "5px",  dx: "-12px", dur: "2.7s", del: "0.4s" },
      { x: "48%", y: "66%", sz: "8px",  dx: "22px",  dur: "3.5s", del: "0.9s" },
      { x: "66%", y: "28%", sz: "6px",  dx: "-18px", dur: "2.9s", del: "0.2s" },
      { x: "82%", y: "62%", sz: "9px",  dx: "14px",  dur: "3.3s", del: "1.2s" },
      { x: "91%", y: "38%", sz: "5px",  dx: "-10px", dur: "2.5s", del: "0.6s" }
    ];
    const pHtml = particles.map((p) =>
      `<span class="pfx-p" style="--x:${p.x};--y:${p.y};--sz:${p.sz};--dx:${p.dx};--dur:${p.dur};--del:${p.del};"></span>`
    ).join("");
    return `<div class="pfx-layer ${meta.css} pfx-mode-${mode}" aria-hidden="true"><div class="pfx-aura"></div><div class="pfx-sweep"></div>${pHtml}<div class="pfx-border"></div></div>`;
  };

  window.getProfileEffectLabel = function (id) {
    const m = findProfileEffectMeta(id);
    return m ? m.label : "None";
  };

  window.loadUserOwnedCosmetics = async function () {
    _ownedSet = new Set();
    if (typeof supabaseClient === "undefined" || !supabaseClient || typeof supabaseUser === "undefined" || !supabaseUser) return;
    try {
      const { data, error } = await supabaseClient
        .from("user_cosmetics")
        .select("category,item_id")
        .eq("user_id", supabaseUser.id);
      if (!error && Array.isArray(data)) {
        data.forEach((r) => _ownedSet.add(ownKey(r.category, r.item_id)));
      }
    } catch {}
  };

  async function loadShopDbOverrides() {
    if (typeof supabaseClient === "undefined" || !supabaseClient) return;
    try {
      const { data, error } = await supabaseClient
        .from("shop_catalog")
        .select("category,item_id,month_index,price,is_active");
      if (!error && Array.isArray(data)) {
        const map = {};
        data.forEach((r) => { map[ownKey(r.category, r.item_id)] = r; });
        _dbPriceOverrides = map;
      }
    } catch {}
  }

  // 6-Month Sliding Window -> 6 exclusives per category (36 items live every month!)
  function getActiveMonthlyItems() {
    const m = getCurUtcMonth();
    return SHOP_ITEMS.map((it) => {
      const ov = _dbPriceOverrides[ownKey(it.category, it.id)];
      const mIdx = ov ? Number(ov.month_index) : it.month;
      const active = ov ? Boolean(ov.is_active) : true;
      const age = mIdx === 0 ? 0 : ((m - mIdx + 12) % 12);
      const inWindow = active && (mIdx === 0 || age < 6);
      return inWindow ? {
        ...it,
        month: mIdx,
        monthAge: age,
        price: ov ? (Number(ov.price) || it.price) : it.price
      } : null;
    }).filter(Boolean).sort((a, b) => a.monthAge - b.monthAge);
  }

  function updateCountdownClock() {
    const el = document.getElementById("vshop-countdown-slots");
    if (!el) return;
    const now = new Date();
    const curM = now.getUTCMonth() + 1;
    if (_lastRenderedMonth && _lastRenderedMonth !== curM) {
      renderShopView();
      return;
    }
    const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));
    let diff = Math.max(0, Math.floor((nextReset - now) / 1000));
    const d = Math.floor(diff / 86400); diff %= 86400;
    const h = Math.floor(diff / 3600);  diff %= 3600;
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    const pad = (n) => String(n).padStart(2, "0");
    el.innerHTML = [
      `<span class="vshop-cd-label">Next Drop</span>`,
      `<span class="vshop-cd-unit"><b>${pad(d)}</b><span>Days</span></span>`,
      `<span class="vshop-cd-unit"><b>${pad(h)}</b><span>Hrs</span></span>`,
      `<span class="vshop-cd-unit"><b>${pad(m)}</b><span>Min</span></span>`,
      `<span class="vshop-cd-unit"><b>${pad(s)}</b><span>Sec</span></span>`
    ].join("");
  }

  function buildPreviewProfile(item) {
    const base = (typeof supabaseProfile !== "undefined" && supabaseProfile) ? { ...supabaseProfile } : {
      display_name: "VexinViewer",
      xp: 1200,
      episodes_watched: 24,
      vex_orbs: 0,
      equipped_title: "newcomer",
      equipped_name_color: "default",
      equipped_name_effect: "none",
      equipped_avatar_frame: "none",
      equipped_banner: "sunset-drift",
      equipped_profile_effect: "none"
    };
    if (!item) return base;
    if (item.category === "profile_effect") base.equipped_profile_effect = item.id;
    if (item.category === "avatar_frame") base.equipped_avatar_frame = item.id;
    if (item.category === "banner") base.equipped_banner = item.id;
    if (item.category === "title") base.equipped_title = item.id;
    if (item.category === "name_color") base.equipped_name_color = item.id;
    if (item.category === "name_effect") base.equipped_name_effect = item.id;
    return base;
  }

  function renderVisualPreview(item, baseProfile) {
    const name = esc(baseProfile?.display_name || "VexinViewer");
    const avatarHtml = baseProfile?.avatar_url
      ? `<img src="${esc(baseProfile.avatar_url)}" alt=""/>`
      : esc((baseProfile?.display_name || "V")[0].toUpperCase());

    if (item.category === "profile_effect") {
      if (item.id === "none") {
        return `<div style="font-size:.82rem;color:#94a3b8;font-weight:700;">Clean Card (No Overlay)</div>`;
      }
      return `${window.renderProfileEffectLayer({ equipped_profile_effect: item.id }, "card")}
        <div style="position:relative;z-index:5;display:flex;align-items:center;gap:.65rem;padding:.55rem .85rem;border-radius:12px;background:rgba(10,12,18,0.72);border:1px solid rgba(255,255,255,0.12);">
          <div class="vshop-demo-avatar" style="width:42px;height:42px;font-size:1rem;">${avatarHtml}</div>
          <div><div style="font-weight:800;font-size:.86rem;">${name}</div><div style="font-size:.7rem;color:#94a3b8;">Profile &amp; Hover Showcase</div></div>
        </div>`;
    }
    if (item.category === "avatar_frame") {
      return `<div class="vshop-demo-avatar ${item.css || ""}">${avatarHtml}</div>`;
    }
    if (item.category === "banner") {
      if (item.id === "custom" && baseProfile?.custom_banner_url) {
        return `<div style="position:absolute;inset:0;background:url('${esc(baseProfile.custom_banner_url)}') center/cover no-repeat;"></div>
          <div style="position:relative;z-index:2;padding:.35rem .7rem;border-radius:8px;background:rgba(0,0,0,0.58);font-weight:800;font-size:.8rem;color:#fff;">✨ Custom Upload</div>`;
      }
      return `<div class="${item.css || ""}" style="position:absolute;inset:0;"></div>
        <div style="position:relative;z-index:2;padding:.35rem .7rem;border-radius:8px;background:rgba(0,0,0,0.48);font-weight:800;font-size:.8rem;color:#fff;border:1px solid rgba(255,255,255,0.16);">${esc(item.label)}</div>`;
    }
    if (item.category === "title") {
      if (item.id === "custom" && typeof window.renderTitleBadge === "function") {
        return window.renderTitleBadge({ ...baseProfile, equipped_title: "custom" }, "pc-title-pill");
      }
      return `<span class="pc-title-pill" style="font-size:.94rem;padding:.38rem .85rem;border-color:rgba(168,85,247,0.5);background:rgba(168,85,247,0.16);">${item.icon ? esc(item.icon) + " " : ""}${esc(item.label)}</span>`;
    }
    if (item.category === "name_color") {
      if (item.id === "custom") {
        const nv = window.resolveNameVisuals({ ...baseProfile, equipped_name_color: "custom" });
        return `<div class="${nv.css}" style="${nv.style}font-size:1.35rem;font-weight:900;">${name}</div>`;
      }
      return `<div class="${item.css || ""}" style="font-size:1.35rem;font-weight:900;letter-spacing:-0.01em;">${name}</div>`;
    }
    if (item.category === "name_effect") {
      return `<div class="${item.css || ""}" style="font-size:1.35rem;font-weight:900;letter-spacing:-0.01em;">${name}</div>`;
    }
    return "";
  }

  function isItemEquipped(profile, item) {
    if (!profile || !item) return false;
    const map = {
      profile_effect: profile.equipped_profile_effect || "none",
      avatar_frame: profile.equipped_avatar_frame || "none",
      banner: profile.equipped_banner || "sunset-drift",
      title: profile.equipped_title || "newcomer",
      name_color: profile.equipped_name_color || "default",
      name_effect: profile.equipped_name_effect || "none"
    };
    return map[item.category] === item.id;
  }

  function renderDualPreviewStage(pDraft, headingNote = "") {
    const xp = Number(pDraft.xp) || 0;
    const orbs = Number(pDraft.vex_orbs) || 0;
    const lvl = typeof levelFromXp === "function" ? levelFromXp(xp) : 1;
    const nv = window.resolveNameVisuals(pDraft);
    const ef = window.findCosmeticItem("nameEffects", pDraft.equipped_name_effect)?.css || "";
    const fr = window.findCosmeticItem("avatarFrames", pDraft.equipped_avatar_frame)?.css || "";
    const avatarHtml = pDraft.avatar_url
      ? `<img src="${esc(pDraft.avatar_url)}" alt=""/>`
      : esc((pDraft.display_name || "V")[0].toUpperCase());
    const bannerHtml = typeof renderProfileBannerBg === "function" ? renderProfileBannerBg(pDraft) : "";
    const titleHtml = typeof window.renderTitleBadge === "function" ? window.renderTitleBadge(pDraft, "pc-title-pill") : "";

    return `
      <div class="vshop-stage">
        <div>
          <div class="vshop-stage-title">
            <span>👁️ Live Profile Card ${headingNote}</span>
            <span style="color:var(--accent);">Active Loadout</span>
          </div>
          <div class="profile-card-preview" style="margin:0;">
            ${bannerHtml}
            ${window.renderProfileEffectLayer(pDraft, "card")}
            <div class="profile-card-main" style="position:relative;z-index:5;">
              <div class="profile-identity">
                <div class="profile-avatar-wrap ${fr}">${avatarHtml}</div>
                <div class="profile-name-block">
                  <div class="profile-name-row">
                    <div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${esc(pDraft.display_name || "VexinViewer")}</div>
                    ${titleHtml}
                  </div>
                  <div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • 💎 ${orbs.toLocaleString()} VexOrbs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div class="vshop-stage-title">
            <span>🏆 Leaderboard Hover Showcase</span>
            <span style="color:#94a3b8;">Plays when hovered</span>
          </div>
          <div class="lb-row clickable has-pfx pfx-force-play" style="margin:0;cursor:default;">
            ${window.renderProfileEffectLayer(pDraft, "row")}
            <div class="lb-rank top-1">🥇 #1</div>
            <div class="lb-avatar ${fr}">${avatarHtml}</div>
            <div class="lb-info">
              <div class="lb-name-line">
                <span class="lb-name ${nv.css} ${ef}" style="${nv.style}">${esc(pDraft.display_name || "VexinViewer")}</span>
                ${titleHtml}
              </div>
              <div class="lb-sub">${pDraft.episodes_watched || 0} episodes watched • <span class="lb-pfx-hint">✨ Hover Showcase</span></div>
            </div>
            <div class="lb-xp-col">
              <div class="lb-lvl-badge">Lv ${lvl}</div>
              <div class="lb-xp-val">${xp.toLocaleString()} XP</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     MONTHLY SHOP VIEW (#view-shop) — 6 Items Per Category (36 Live!)
     ======================================================================== */
  window.setVexShopFilter = function (cat) {
    _shopFilter = cat || "all";
    renderShopView();
  };

  window.previewVexShopItem = function (cat, id) {
    _previewItem = findShopItem(cat, id);
    renderShopView();
  };

  window.buyVexShopItem = async function (cat, id) {
    if (typeof supabaseUser === "undefined" || !supabaseUser) {
      if (typeof pushToast === "function") pushToast("<strong>Sign in first</strong> to collect VexOrbs &amp; buy monthly exclusives!");
      if (typeof openAuthModal === "function") openAuthModal();
      return;
    }
    const item = findShopItem(cat, id);
    if (!item) return;
    const orbs = Number(supabaseProfile?.vex_orbs) || 0;
    if (orbs < item.price) {
      return pushToast(`💎 Need <strong>${(item.price - orbs).toLocaleString()} more VexOrbs</strong> — watch episodes (+50 each) to earn more!`, "levelup");
    }
    if (!window.confirm(`Purchase "${item.label}" for ${item.price.toLocaleString()} VexOrbs?\n\nYou keep this exclusive permanently in your Locker.`)) return;

    try {
      const { data, error } = await supabaseClient.rpc("purchase_shop_item", {
        p_category: cat,
        p_item_id: id
      });
      if (error) throw error;
      if (data) supabaseProfile = data;
      _ownedSet.add(ownKey(cat, id));
      if (typeof updateAuthUI === "function") updateAuthUI();
      renderShopView();
      if (typeof pushToast === "function") {
        pushToast(`✨ Unlocked <strong>${esc(item.label)}</strong>! Equip it right here or in your Locker.`);
      }
    } catch (err) {
      if (typeof pushToast === "function") pushToast(`⚠️ Purchase failed: ${esc(err?.message || "Try again")}`, "levelup");
    }
  };

  window.equipVexShopItem = async function (cat, id) {
    if (typeof supabaseClient === "undefined" || !supabaseClient || !supabaseUser) {
      if (typeof openAuthModal === "function") openAuthModal();
      return;
    }
    try {
      const { data, error } = await supabaseClient.rpc("equip_cosmetic", { p_category: cat, p_value: id });
      if (error) throw error;
      if (data) supabaseProfile = data;
      if (typeof updateAuthUI === "function") updateAuthUI();
      if (typeof currentTab !== "undefined" && currentTab === "SHOP") renderShopView();
      if (typeof currentTab !== "undefined" && currentTab === "LOCKER") renderLockerView();
      if (typeof currentTab !== "undefined" && currentTab === "LEADERBOARD" && typeof loadLeaderboard === "function") loadLeaderboard();
      const itemLabel = id === "custom"
        ? (cat === "title" ? (supabaseProfile?.custom_title || "Special Title") : "Special Name Color")
        : (window.findCosmeticItem(cat, id)?.label || id);
      if (typeof pushToast === "function") pushToast(`✅ Equipped <strong>${esc(itemLabel)}</strong>!`);
    } catch (err) {
      if (typeof pushToast === "function") pushToast(`⚠️ ${esc(err?.message || "Could not equip")}`, "levelup");
    }
  };

  window.renderShopView = async function () {
    const box = document.getElementById("shop-container");
    if (!box) return;
    syncCatalogRegistry();
    await Promise.all([loadUserOwnedCosmetics(), loadShopDbOverrides()]);

    const curMonth = getCurUtcMonth();
    _lastRenderedMonth = curMonth;
    const theme = MONTHLY_THEMES[curMonth] || MONTHLY_THEMES[12];
    const monthName = new Date(Date.UTC(2026, curMonth - 1, 1)).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
    const items = getActiveMonthlyItems();
    if (!_previewItem || !items.some((i) => i.id === _previewItem.id && i.category === _previewItem.category)) {
      _previewItem = items[0] || null;
    }

    const filtered = _shopFilter === "all" ? items : items.filter((i) => i.category === _shopFilter);
    const orbs = Number(supabaseProfile?.vex_orbs) || 0;
    const pDraft = buildPreviewProfile(_previewItem);

    const catCount = (k) => k === "all" ? items.length : items.filter((i) => i.category === k).length;

    box.innerHTML = `
      <div class="vshop-wrap" style="--shop-accent:${theme.accent};--shop-accent-soft:${theme.soft};">
        <div class="vshop-hero">
          <div>
            <div class="vshop-kicker">✨ ${esc(monthName)} Rotation • ${items.length} Live Exclusives • +50 VexOrbs / Ep</div>
            <h1>${esc(theme.name)} Shop</h1>
            <p>${esc(theme.blurb)} Featuring 6 exclusives per category—this month's signature drop plus 5 rotating seasonal waves. Everything you buy stays forever in your Locker.</p>
          </div>
          <div class="vshop-hero-right">
            <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;">
              <div class="vexorb-pill" title="Watch episodes (+50 VexOrbs each) to earn more">
                <span class="vexorb-gem"></span>
                <span>${supabaseUser ? `${orbs.toLocaleString()} VexOrbs` : "Sign In to Earn VexOrbs"}</span>
              </div>
              <button type="button" class="secondary" style="font-size:.78rem;padding:.38rem .75rem;" onclick="switchTab('locker')">🎒 Open Locker</button>
            </div>
            <div class="vshop-countdown" id="vshop-countdown-slots"></div>
          </div>
        </div>

        ${renderDualPreviewStage(pDraft, _previewItem ? `— ${esc(_previewItem.label)}` : "")}

        <div class="vshop-toolbar">
          <div class="vshop-filters">
            ${Object.entries(CAT_LABELS).map(([k, lbl]) =>
              `<button type="button" class="pill-btn ${_shopFilter === k ? "active" : ""}" onclick="setVexShopFilter('${k}')">${lbl} (${catCount(k)})</button>`
            ).join("")}
          </div>
          <div style="font-size:.78rem;color:var(--muted);">Lite FX in Settings hides other players' VFX to lower load.</div>
        </div>

        <div class="vshop-grid">
          ${filtered.map((it) => {
            const owned = _ownedSet.has(ownKey(it.category, it.id));
            const equipped = isItemEquipped(supabaseProfile, it);
            const previewing = _previewItem && _previewItem.id === it.id && _previewItem.category === it.category;
            const waveBadge = owned
              ? `<span class="vshop-card-owned-tag">✓ Owned</span>`
              : it.monthAge === 0
                ? `<span class="vshop-card-wave-tag is-new">★ NEW DROP</span>`
                : it.monthAge === 5
                  ? `<span class="vshop-card-wave-tag is-leaving">⏳ Leaving Next Month</span>`
                  : "";
            const themeName = MONTHLY_THEMES[it.month]?.name || "Monthly";
            const actionBtn = equipped
              ? `<button type="button" class="secondary" disabled>✓ Equipped</button>`
              : owned
                ? `<button type="button" onclick="equipVexShopItem('${it.category}','${it.id}')">Equip</button>`
                : `<button type="button" onclick="buyVexShopItem('${it.category}','${it.id}')">Buy</button>`;
            return `
              <article class="vshop-card ${previewing ? "is-previewing" : ""} ${equipped ? "is-equipped-card" : ""}">
                <div class="vshop-card-preview">
                  <span class="vshop-card-cat">${CAT_LABELS[it.category] || it.category}</span>
                  ${waveBadge}
                  ${renderVisualPreview(it, supabaseProfile)}
                </div>
                <div class="vshop-card-body">
                  <div class="vshop-card-name">${it.icon ? esc(it.icon) + " " : ""}${esc(it.label)}</div>
                  <div class="vshop-card-desc">${esc(it.desc)} <span style="opacity:.65;">(${esc(themeName)})</span></div>
                  <div class="vshop-card-footer">
                    <span class="vshop-price"><span class="vexorb-gem"></span> ${it.price.toLocaleString()}</span>
                    <div class="vshop-card-btns">
                      <button type="button" class="secondary" onclick="previewVexShopItem('${it.category}','${it.id}')">${previewing ? "Previewing" : "👁 Try"}</button>
                      ${actionBtn}
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </div>
    `;

    updateCountdownClock();
    clearInterval(_countdownTimer);
    _countdownTimer = setInterval(() => {
      const view = document.getElementById("view-shop");
      if (view && !view.hidden) updateCountdownClock();
    }, 1000);
  };

  /* ========================================================================
     DEDICATED FULL-PAGE LOCKER / INVENTORY (#view-locker)
     Includes Level Unlocks + Monthly Shop Exclusives + Devtool Gifted Choices
     ======================================================================== */
  window.setLockerCategory = function (cat) {
    _lockerCat = cat || "title";
    renderLockerView();
  };

  window.setLockerFilter = function (f) {
    _lockerFilter = f || "unlocked";
    renderLockerView();
  };

  function collectLockerItemsForCategory(cat, profile, lvl) {
    const tab = CAT_TO_TAB[cat];
    const isDev = Boolean(profile?.is_dev);
    const list = [];

    // 1. Devtool Special Gifted choices (selectable in Locker, no longer hiding other titles/colors!)
    if (cat === "title" && String(profile?.custom_title || "").trim()) {
      list.push({
        category: "title",
        id: "custom",
        label: profile.custom_title.trim(),
        desc: "Special Gifted Title granted via Owner Dev Panel. Switch freely anytime.",
        source: "special",
        unlocked: true
      });
    }
    if (cat === "name_color" && String(profile?.custom_name_color || "").trim()) {
      list.push({
        category: "name_color",
        id: "custom",
        label: "Special Gifted Color",
        desc: "Custom solid or gradient name color granted via Owner Dev Panel.",
        source: "special",
        unlocked: true
      });
    }
    if (cat === "banner" && String(profile?.custom_banner_url || "").trim()) {
      list.push({
        category: "banner",
        id: "custom",
        label: "Custom Uploaded Banner",
        desc: "Your personal uploaded banner (Level 50+ or Developer).",
        source: "special",
        unlocked: lvl >= 50 || isDev
      });
    }

    // 2. Base Level-Unlock items
    const baseArr = tab === "profileEffects"
      ? STARTER_PROFILE_EFFECTS
      : ((typeof COSMETICS_CATALOG !== "undefined" && Array.isArray(COSMETICS_CATALOG[tab]))
          ? COSMETICS_CATALOG[tab].filter((x) => !x.isShopExclusive)
          : []);

    baseArr.forEach((it) => {
      const req = Number(it.requiredLevel) || 1;
      list.push({
        ...it,
        category: cat,
        desc: it.desc || (req <= 1 ? "Starter cosmetic unlocked for everyone." : `Unlocked at Level ${req}.`),
        source: "level",
        requiredLevel: req,
        unlocked: lvl >= req || isDev
      });
    });

    // 3. Monthly Shop Exclusives (Owned always shown; Dev or All-view can browse the rest)
    const activeShopIds = new Set(getActiveMonthlyItems().map((x) => ownKey(x.category, x.id)));
    SHOP_ITEMS.filter((it) => it.category === cat).forEach((it) => {
      const owned = _ownedSet.has(ownKey(it.category, it.id));
      const inShopNow = activeShopIds.has(ownKey(it.category, it.id));
      list.push({
        ...it,
        source: "shop",
        owned,
        inShopNow,
        unlocked: owned || isDev
      });
    });

    return list;
  }

  window.renderLockerView = async function () {
    const box = document.getElementById("locker-container");
    if (!box) return;
    syncCatalogRegistry();

    if (typeof supabaseUser === "undefined" || !supabaseUser || !supabaseProfile) {
      box.innerHTML = `
        <div class="vshop-wrap">
          <div class="vshop-hero">
            <div>
              <div class="vshop-kicker">🎒 COSMETIC LOCKER &amp; INVENTORY</div>
              <h1>Sign In to Customize Your Loadout</h1>
              <p>Equip unlocked Level cosmetics, Monthly Shop exclusives, Avatar Frames, Profile Effects, and Special Gifted titles in one clean workspace.</p>
            </div>
            <div class="vshop-hero-right">
              <button type="button" onclick="openAuthModal()">Sign In / Register</button>
            </div>
          </div>
        </div>`;
      return;
    }

    await loadUserOwnedCosmetics();
    const p = supabaseProfile;
    const xp = Number(p.xp) || 0;
    const lvl = typeof levelFromXp === "function" ? levelFromXp(xp) : 1;
    const orbs = Number(p.vex_orbs) || 0;

    const allInCat = collectLockerItemsForCategory(_lockerCat, p, lvl);
    const unlockedCount = allInCat.filter((x) => x.unlocked).length;
    const shown = _lockerFilter === "unlocked"
      ? allInCat.filter((x) => x.unlocked)
      : _lockerFilter === "locked"
        ? allInCat.filter((x) => !x.unlocked)
        : allInCat;

    const cats = [
      ["title", "🏷️ Titles"],
      ["name_color", "🎨 Name Colors"],
      ["name_effect", "✨ Name FX"],
      ["avatar_frame", "🖼️ Avatar Frames"],
      ["profile_effect", "🎇 Profile FX"],
      ["banner", "🌌 Banners"]
    ];

    box.innerHTML = `
      <div class="vshop-wrap" style="--shop-accent:#a855f7;--shop-accent-soft:rgba(168,85,247,0.28);">
        <div class="vshop-hero">
          <div>
            <div class="vshop-kicker">🎒 COSMETIC LOCKER • LEVEL ${lvl} • ${_ownedSet.size} SHOP EXCLUSIVES OWNED</div>
            <h1>Your Inventory &amp; Loadout</h1>
            <p>Mix and match Level rewards, Monthly Shop exclusives, and Special Gifted titles or colors with live Profile &amp; Leaderboard previews.</p>
          </div>
          <div class="vshop-hero-right">
            <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;">
              <div class="vexorb-pill"><span class="vexorb-gem"></span><span>${orbs.toLocaleString()} VexOrbs</span></div>
              <button type="button" onclick="switchTab('shop')">💎 Monthly Shop</button>
              <button type="button" class="secondary" onclick="openProfileModal()">⚙️ Account &amp; Avatar</button>
            </div>
          </div>
        </div>

        ${renderDualPreviewStage(p, "— Live Equipped")}

        <div class="vshop-toolbar">
          <div class="vshop-filters">
            ${cats.map(([k, lbl]) =>
              `<button type="button" class="pill-btn ${_lockerCat === k ? "active" : ""}" onclick="setLockerCategory('${k}')">${lbl}</button>`
            ).join("")}
          </div>
          <div class="vshop-filters">
            <button type="button" class="pill-btn ${_lockerFilter === "unlocked" ? "active" : ""}" onclick="setLockerFilter('unlocked')">✓ Unlocked (${unlockedCount})</button>
            <button type="button" class="pill-btn ${_lockerFilter === "all" ? "active" : ""}" onclick="setLockerFilter('all')">All (${allInCat.length})</button>
            <button type="button" class="pill-btn ${_lockerFilter === "locked" ? "active" : ""}" onclick="setLockerFilter('locked')">🔒 Locked (${allInCat.length - unlockedCount})</button>
          </div>
        </div>

        <div class="vshop-grid">
          ${shown.length ? shown.map((it) => {
            const equipped = isItemEquipped(p, it);
            const badge = it.source === "special"
              ? `<span class="vshop-card-wave-tag is-special">👑 Special Gifted</span>`
              : it.source === "shop"
                ? (it.owned ? `<span class="vshop-card-owned-tag">💎 Owned</span>` : `<span class="vshop-card-wave-tag is-new">💎 Shop</span>`)
                : (it.unlocked ? `<span class="vshop-card-owned-tag">Lv ${it.requiredLevel || 1}</span>` : `<span class="vshop-card-wave-tag is-leaving">🔒 Lv ${it.requiredLevel}</span>`);

            let actionBtn = "";
            if (equipped) {
              actionBtn = `<button type="button" class="secondary" disabled>✓ Equipped</button>`;
            } else if (it.unlocked) {
              actionBtn = `<button type="button" onclick="equipVexShopItem('${it.category}','${it.id}')">Equip</button>`;
            } else if (it.source === "shop" && it.inShopNow) {
              actionBtn = `<button type="button" class="secondary" onclick="switchTab('shop');setVexShopFilter('${it.category}')">In Shop (${it.price.toLocaleString()}) →</button>`;
            } else if (it.source === "shop") {
              actionBtn = `<button type="button" class="secondary" disabled>Vaulted</button>`;
            } else {
              actionBtn = `<button type="button" class="secondary" disabled>🔒 Level ${it.requiredLevel}</button>`;
            }

            return `
              <article class="vshop-card ${equipped ? "is-equipped-card" : ""} ${it.unlocked ? "" : "is-locked-card"}">
                <div class="vshop-card-preview">
                  <span class="vshop-card-cat">${CAT_LABELS[it.category] || it.category}</span>
                  ${badge}
                  ${renderVisualPreview(it, p)}
                </div>
                <div class="vshop-card-body">
                  <div class="vshop-card-name">${it.icon ? esc(it.icon) + " " : ""}${esc(it.label)}</div>
                  <div class="vshop-card-desc">${esc(it.desc || "")}</div>
                  <div class="vshop-card-footer">
                    <span style="font-size:.76rem;color:var(--muted);font-weight:700;">${
                      it.source === "special" ? "Owner Gift" : it.source === "shop" ? "Monthly Exclusive" : `Level ${it.requiredLevel || 1} Reward`
                    }</span>
                    <div class="vshop-card-btns">${actionBtn}</div>
                  </div>
                </div>
              </article>
            `;
          }).join("") : `<div style="grid-column:1/-1;text-align:center;padding:2.5rem;color:var(--muted);">No items match this filter yet. Visit the <strong>Monthly Shop</strong> to unlock exclusives!</div>`}
        </div>
      </div>
    `;
  };

  // Owner Dev Panel: Gift VexOrbs
  window.grantDevOrbsToTarget = async function (quickAmount = null) {
    if (typeof supabaseClient === "undefined" || !supabaseClient || !supabaseProfile?.is_dev) return;
    const target = (typeof _devTargetUser !== "undefined" && _devTargetUser) ? _devTargetUser : supabaseProfile;
    const input = document.getElementById("dev-gift-orbs-input");
    const delta = quickAmount !== null ? quickAmount : parseInt(input?.value, 10);
    if (!Number.isFinite(delta) || delta === 0) return pushToast("Enter a non-zero VexOrbs amount.");
    try {
      const { data, error } = await supabaseClient.rpc("dev_grant_vex_orbs", {
        p_target_user_id: target.id,
        p_orbs_delta: delta
      });
      if (error) throw error;
      if (data && typeof syncUpdatedDevProfileLocal === "function") syncUpdatedDevProfileLocal(data);
      const sign = delta > 0 ? "+" : "";
      pushToast(`💎 <strong>${sign}${delta.toLocaleString()} VexOrbs</strong> sent to <strong>${esc(target.display_name || "User")}</strong> (Total: ${(Number(data?.vex_orbs) || 0).toLocaleString()})!`);
    } catch (e) {
      pushToast(`<strong>VexOrbs gift blocked:</strong> ${esc(e.message)}`);
    }
  };

  // Hook switchTab, getCustomNameVisuals & profile load immediately
  function hookCoreIntegrations() {
    syncCatalogRegistry();

    if (typeof window.getCustomNameVisuals === "function" && !window.getCustomNameVisuals._vshopWrapped) {
      const wrapped = function (p) { return window.resolveNameVisuals(p); };
      wrapped._vshopWrapped = true;
      window.getCustomNameVisuals = wrapped;
    }

    if (typeof window.cosmeticCss === "function" && !window.cosmeticCss._vshopWrapped) {
      const origCss = window.cosmeticCss;
      const wrapped = function (cat, id) {
        return window.findCosmeticItem(cat, id)?.css || origCss(cat, id) || "";
      };
      wrapped._vshopWrapped = true;
      window.cosmeticCss = wrapped;
    }

    if (typeof window.cosmeticLabel === "function" && !window.cosmeticLabel._vshopWrapped) {
      const origLbl = window.cosmeticLabel;
      const wrapped = function (cat, id) {
        return window.findCosmeticItem(cat, id) || origLbl(cat, id) || null;
      };
      wrapped._vshopWrapped = true;
      window.cosmeticLabel = wrapped;
    }

    if (typeof window.switchTab === "function" && !window.switchTab._vshopWrapped) {
      const origSwitch = window.switchTab;
      const wrappedSwitch = function (tab) {
        const key = String(tab || "").toLowerCase();
        const shopView = document.getElementById("view-shop");
        const lockerView = document.getElementById("view-locker");
        if (key === "shop" || key === "locker") {
          document.querySelectorAll(".view-panel").forEach((v) => { v.hidden = true; });
          ["hero-banner", "content-layout", "schedule-section", "leaderboard-section", "announce-strip"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
          });
          if (typeof currentTab !== "undefined") currentTab = key.toUpperCase();
          if (key === "shop" && shopView) shopView.hidden = false;
          if (key === "locker" && lockerView) lockerView.hidden = false;
          document.querySelectorAll(".rail-item[data-tab]").forEach((b) => {
            b.classList.toggle("active", b.dataset.tab === key);
          });
          if (typeof window.syncLiquidNavPill === "function") window.syncLiquidNavPill();
          if (key === "shop") renderShopView();
          else renderLockerView();
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        if (shopView) shopView.hidden = true;
        if (lockerView) lockerView.hidden = true;
        return origSwitch.apply(this, arguments);
      };
      wrappedSwitch._vshopWrapped = true;
      window.switchTab = wrappedSwitch;
    }

    if (typeof window.loadOrCreateSupabaseProfile === "function" && !window.loadOrCreateSupabaseProfile._vshopWrapped) {
      const origLoad = window.loadOrCreateSupabaseProfile;
      const wrappedLoad = async function () {
        const res = await origLoad.apply(this, arguments);
        await loadUserOwnedCosmetics();
        if (typeof currentTab !== "undefined" && currentTab === "LOCKER") renderLockerView();
        if (typeof currentTab !== "undefined" && currentTab === "SHOP") renderShopView();
        return res;
      };
      wrappedLoad._vshopWrapped = true;
      window.loadOrCreateSupabaseProfile = wrappedLoad;
    }
  }

  hookCoreIntegrations();
  document.addEventListener("DOMContentLoaded", hookCoreIntegrations);
})();
