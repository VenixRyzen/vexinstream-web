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
    { month: 12, category: "name_effect",   tab: "nameEffects",    id: "holo-prism",      label: "Holo Prism",       css: "ne-holo-prism",       price: 1800, desc: "Smoothly shifting rainbow holographic aura." },

    // v1.4.2 Featured Ultra-Detailed Animated VFX Banners (Always Live!)
    { month: 0, category: "banner", tab: "banners", id: "crow-eclipse",        label: "Raven Eclipse",        css: "vbn-crow-eclipse",        price: 3400, animated: true, desc: "Flapping black crows flying across a crimson eclipse moon with drifting dark feathers & gothic mist." },
    { month: 0, category: "banner", tab: "banners", id: "monarch-butterflies", label: "Ethereal Butterflies", css: "vbn-monarch-butterflies", price: 3400, animated: true, desc: "Glowing 3D-flapping butterflies gliding through moonlit forest rays & twinkling golden pollen." },
    { month: 0, category: "banner", tab: "banners", id: "crimson-torii",       label: "Sakura Torii Storm",   css: "vbn-crimson-torii",       price: 3200, animated: true, desc: "Twilight Japanese Torii shrine over reflective water with glowing lanterns & swirling sakura petals." },
    { month: 0, category: "banner", tab: "banners", id: "astral-blackhole",    label: "Singularity Horizon",  css: "vbn-astral-blackhole",    price: 3300, animated: true, desc: "Spinning prismatic black hole accretion disk, twinkling deep-space stars & shooting meteors." },
    { month: 0, category: "banner", tab: "banners", id: "neon-rain",           label: "Neo-Tokyo Rain",       css: "vbn-neon-rain",           price: 3200, animated: true, desc: "Cyberpunk neon skyline with high-speed diagonal cyan & magenta rain streaks." }
  ];

  const SHOP_BUNDLES = [
    // Featured Animated Bundles (Always Active)
    {
      id: "raven-monarch", month: 0, discount: 28,
      name: "Raven Monarch Bundle", tag: "🔥 4-in-1 Animated",
      desc: "Rule the night with flying black crows, abyssal void energy, spinning vortex frame & Void Monarch title.",
      items: [
        { category: "banner", id: "crow-eclipse" },
        { category: "profile_effect", id: "void-rift" },
        { category: "avatar_frame", id: "void-vortex" },
        { category: "title", id: "void-monarch" }
      ]
    },
    {
      id: "butterfly-spirit", month: 0, discount: 28,
      name: "Butterfly Spirit Bundle", tag: "🦋 4-in-1 Animated",
      desc: "Ethereal glowing butterflies paired with northern aurora VFX, celestial halo & prismatic name gradient.",
      items: [
        { category: "banner", id: "monarch-butterflies" },
        { category: "profile_effect", id: "celestial-aurora" },
        { category: "avatar_frame", id: "astral-halo" },
        { category: "name_color", id: "solstice-prism" }
      ]
    },
    {
      id: "torii-shrine", month: 0, discount: 25,
      name: "Sakura Shrine Bundle", tag: "🌸 4-in-1 Animated",
      desc: "Full Japanese twilight aesthetic with animated Torii petals, Sakura Storm VFX, Bloom frame & Petal Blade title.",
      items: [
        { category: "banner", id: "crimson-torii" },
        { category: "profile_effect", id: "sakura-storm" },
        { category: "avatar_frame", id: "sakura-bloom" },
        { category: "title", id: "petal-blade" }
      ]
    },
    {
      id: "cyber-rain", month: 0, discount: 25,
      name: "Neo-Tokyo Overdrive Bundle", tag: "⚡ 4-in-1 Animated",
      desc: "Complete cyberpunk loadout: animated Neon Rain skyline, Cyber Overdrive VFX, HUD frame & Netrunner title.",
      items: [
        { category: "banner", id: "neon-rain" },
        { category: "profile_effect", id: "cyber-overdrive" },
        { category: "avatar_frame", id: "cyber-hud" },
        { category: "title", id: "netrunner" }
      ]
    },
    // Rotating Monthly Bundles (Active in 6-Month Window)
    {
      id: "ember-monarch", month: 11, discount: 28,
      name: "Ember Monarch Bundle", tag: "🔥 4-in-1 Monarch",
      desc: "Blazing Monarch Embers VFX, Molten Crown frame, Obsidian Forge banner & Ash Sovereign title.",
      items: [
        { category: "profile_effect", id: "monarch-embers" },
        { category: "avatar_frame", id: "molten-crown" },
        { category: "banner", id: "obsidian-forge" },
        { category: "title", id: "ash-sovereign" }
      ]
    },
    {
      id: "solstice-legend", month: 12, discount: 28,
      name: "Solstice Legend Bundle", tag: "❄️ 4-in-1 Signature",
      desc: "Holographic Prismatic Solstice VFX, Solstice Prism frame, Aurora sky & Solstice Legend title.",
      items: [
        { category: "profile_effect", id: "prismatic-holo" },
        { category: "avatar_frame", id: "solstice-prism" },
        { category: "banner", id: "solstice-aurora" },
        { category: "title", id: "solstice-legend" }
      ]
    },
    {
      id: "singularity-void", month: 10, discount: 28,
      name: "Singularity Void Bundle", tag: "🕳️ 4-in-1 Animated",
      desc: "Animated Black Hole banner paired with Void Rift VFX, Abyssal Violet name & Void Whisper aura.",
      items: [
        { category: "banner", id: "astral-blackhole" },
        { category: "profile_effect", id: "void-rift" },
        { category: "name_color", id: "abyssal-violet" },
        { category: "name_effect", id: "void-whisper" }
      ]
    },
    {
      id: "stormbreaker-pack", month: 8, discount: 25,
      name: "Stormbreaker Bundle", tag: "⚡ 3-in-1 Pack",
      desc: "High-voltage Thunderclap VFX, Plasma Arc frame & Storm Herald title.",
      items: [
        { category: "profile_effect", id: "thunderclap" },
        { category: "avatar_frame", id: "plasma-arc" },
        { category: "title", id: "storm-herald" }
      ]
    },
    {
      id: "astral-twilight", month: 9, discount: 25,
      name: "Astral Twilight Bundle", tag: "✦ 3-in-1 Pack",
      desc: "Starlight Nebula VFX, Astral Halo frame & Star Weaver title.",
      items: [
        { category: "profile_effect", id: "starlight-nebula" },
        { category: "avatar_frame", id: "astral-halo" },
        { category: "title", id: "star-weaver" }
      ]
    },
    {
      id: "abyssal-tide", month: 7, discount: 25,
      name: "Abyssal Tide Bundle", tag: "🌊 3-in-1 Pack",
      desc: "Phantom Mist VFX, Abyssal Tide frame & Abyss Walker title.",
      items: [
        { category: "profile_effect", id: "phantom-mist" },
        { category: "avatar_frame", id: "abyssal-ring" },
        { category: "title", id: "abyss-walker" }
      ]
    },
    {
      id: "glacial-eclipse", month: 1, discount: 25,
      name: "Glacial Eclipse Bundle", tag: "❄️ 3-in-1 Pack",
      desc: "Frostfall VFX, Frost Shards frame & Frost Sovereign title.",
      items: [
        { category: "profile_effect", id: "frostfall" },
        { category: "avatar_frame", id: "frost-shards" },
        { category: "title", id: "frost-sovereign" }
      ]
    },
    {
      id: "crimson-velvet", month: 2, discount: 25,
      name: "Crimson Velvet Bundle", tag: "🌹 3-in-1 Pack",
      desc: "Blood Moon VFX, Crimson Thorns frame & Crimson Vow title.",
      items: [
        { category: "profile_effect", id: "blood-moon" },
        { category: "avatar_frame", id: "crimson-thorns" },
        { category: "title", id: "crimson-vow" }
      ]
    },
    {
      id: "solar-zenith", month: 6, discount: 25,
      name: "Solar Zenith Bundle", tag: "☀️ 3-in-1 Pack",
      desc: "Solar Flare VFX, Solar Corona frame & Sun Emperor title.",
      items: [
        { category: "profile_effect", id: "solar-flare" },
        { category: "avatar_frame", id: "solar-corona" },
        { category: "title", id: "sun-emperor" }
      ]
    }
  ];

  const CAT_LABELS = {
    all: "All Items",
    bundles: "🎁 Bundles",
    banner: "🌌 Banners",
    profile_effect: "🎇 Profile FX",
    avatar_frame: "🖼️ Avatar Frames",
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

  // Cinematic Anime-Art Animated Banner Renderer (Subtle palettes, layered depth & clean silhouettes)
  window.renderAnimatedBannerScene = function (bannerId) {
    if (bannerId === "crow-eclipse") {
      const crows = [
        { cy: "20%", cs: "28px", cdur: "8.4s",  cdel: "-1.5s", cflap: "0.52s", cop: "0.95", cblur: "0px" },
        { cy: "36%", cs: "21px", cdur: "10.6s", cdel: "-5.2s", cflap: "0.58s", cop: "0.78", cblur: "0.3px" },
        { cy: "28%", cs: "15px", cdur: "13.2s", cdel: "-8.4s", cflap: "0.46s", cop: "0.55", cblur: "0.7px" },
        { cy: "48%", cs: "24px", cdur: "9.1s",  cdel: "-3.6s", cflap: "0.54s", cop: "0.88", cblur: "0px" },
        { cy: "15%", cs: "13px", cdur: "14.5s", cdel: "-10.1s",cflap: "0.42s", cop: "0.45", cblur: "0.8px" }
      ].map((c) => `
        <svg class="vbn-crow" style="--cy:${c.cy};--cs:${c.cs};--cdur:${c.cdur};--cdel:${c.cdel};--cflap:${c.cflap};--cop:${c.cop};--cblur:${c.cblur};" viewBox="0 0 50 32" fill="#09080c">
          <g class="vbn-wing-l"><path d="M24 16 C18 9, 9 7, 2 11 C9 12, 16 14, 22 17 Z"/></g>
          <g class="vbn-wing-r"><path d="M26 16 C32 9, 41 7, 48 11 C41 12, 34 14, 28 17 Z"/></g>
          <path d="M19 17 Q25 15 32 17 L35 16.5 L32 18.5 Q25 20 18 19 L13 20.5 L16 17.5 Z"/>
        </svg>`).join("");
      const feathers = [
        { fx: "22%", fdur: "7.2s", fdel: "-1.1s" },
        { fx: "54%", fdur: "8.4s", fdel: "-4.2s" },
        { fx: "78%", fdur: "6.8s", fdel: "-2.6s" }
      ].map((f) => `<span class="vbn-feather" style="--fx:${f.fx};--fdur:${f.fdur};--fdel:${f.fdel};"></span>`).join("");
      return `
        <div class="vbn-scene vbn-crow-eclipse" aria-hidden="true">
          <div class="vbn-eclipse-moon"></div>
          <div class="vbn-crow-cloud"></div>
          <svg class="vbn-bg-svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">
            <path d="M0 158 Q90 132 180 148 T370 138 T600 152 L600 200 L0 200 Z" fill="rgba(16,11,15,0.72)"/>
            <path d="M0 176 L34 148 L52 164 L82 138 L108 166 L152 146 L194 170 L256 154 L318 174 L392 150 L458 172 L526 144 L564 166 L600 150 L600 200 L0 200 Z" fill="#09070b"/>
            <path d="M0 120 Q42 96 86 88 M44 102 Q64 78 96 72 M56 96 Q74 106 108 102" stroke="#08060a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          </svg>
          ${feathers}
          ${crows}
        </div>`;
    }

    if (bannerId === "monarch-butterflies") {
      const bflies = [
        { bx: "14%", by: "28%", bs: "24px", bdur: "9.4s",  bdel: "-1.4s", bflap: "0.42s", c1: "#6489b5", c2: "#2e466b", v: "#c7dcf2", bop: "0.92" },
        { bx: "42%", by: "54%", bs: "19px", bdur: "11.2s", bdel: "-4.6s", bflap: "0.48s", c1: "#d6c69c", c2: "#8f7a52", v: "#f5ebd2", bop: "0.86" },
        { bx: "66%", by: "26%", bs: "22px", bdur: "8.8s",  bdel: "-2.9s", bflap: "0.40s", c1: "#7f9ec4", c2: "#395278", v: "#dce8f7", bop: "0.90" },
        { bx: "78%", by: "60%", bs: "16px", bdur: "12.4s", bdel: "-6.8s", bflap: "0.52s", c1: "#9bb3cf", c2: "#445c7a", v: "#e2ecf8", bop: "0.72" },
        { bx: "28%", by: "68%", bs: "17px", bdur: "10.5s", bdel: "-8.1s", bflap: "0.45s", c1: "#cbb78e", c2: "#6e5d3e", v: "#efe5cd", bop: "0.78" }
      ].map((b) => `
        <svg class="vbn-bfly" style="--bx:${b.bx};--by:${b.by};--bs:${b.bs};--bdur:${b.bdur};--bdel:${b.bdel};--bflap:${b.bflap};--bop:${b.bop};" viewBox="0 0 48 48">
          <g class="bfly-wl">
            <path d="M23 23 C15 10, 4 11, 6 20 C7 25, 14 26, 22 24 Z" fill="${b.c1}" opacity="0.9"/>
            <path d="M23 24 C16 26, 11 34, 16 38 C20 40, 23 33, 23 26 Z" fill="${b.c2}" opacity="0.88"/>
            <path d="M22 23 L10 17 M22 24 L13 22" stroke="${b.v}" stroke-width="0.7" opacity="0.6"/>
          </g>
          <g class="bfly-wr">
            <path d="M25 23 C33 10, 44 11, 42 20 C41 25, 34 26, 26 24 Z" fill="${b.c1}" opacity="0.9"/>
            <path d="M25 24 C32 26, 37 34, 32 38 C28 40, 25 33, 25 26 Z" fill="${b.c2}" opacity="0.88"/>
            <path d="M26 23 L38 17 M26 24 L35 22" stroke="${b.v}" stroke-width="0.7" opacity="0.6"/>
          </g>
          <rect x="23.3" y="17" width="1.4" height="14" rx="0.7" fill="#0b101d"/>
        </svg>`).join("");
      const fireflies = [
        { px: "18%", py: "70%", psz: "2.5px", pcol: "#e8ddb5", pdur: "4.8s", pdel: "-0.7s" },
        { px: "38%", py: "42%", psz: "3px",   pcol: "#c8dcf0", pdur: "5.6s", pdel: "-2.1s" },
        { px: "58%", py: "74%", psz: "2.5px", pcol: "#e8ddb5", pdur: "4.4s", pdel: "-3.4s" },
        { px: "84%", py: "38%", psz: "3px",   pcol: "#c8dcf0", pdur: "5.9s", pdel: "-1.5s" }
      ].map((p) => `<span class="vbn-pollen" style="--px:${p.px};--py:${p.py};--psz:${p.psz};--pcol:${p.pcol};--pdur:${p.pdur};--pdel:${p.pdel};"></span>`).join("");
      return `
        <div class="vbn-scene vbn-monarch-butterflies" aria-hidden="true">
          <div class="vbn-godrays"></div>
          <svg class="vbn-bg-svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">
            <path d="M0 174 Q160 154 320 168 T600 158 L600 200 L0 200 Z" fill="rgba(7,12,24,0.88)"/>
            <g stroke="rgba(16,24,42,0.9)" stroke-width="1.4" fill="none">
              <path d="M40 200 Q46 168 58 144"/><path d="M72 200 Q66 172 60 152"/>
              <path d="M510 200 Q522 164 542 138"/><path d="M554 200 Q546 170 538 148"/>
            </g>
            <g fill="rgba(142,166,204,0.16)">
              <ellipse cx="490" cy="14" rx="18" ry="26"/><ellipse cx="526" cy="18" rx="14" ry="30"/><ellipse cx="560" cy="12" rx="16" ry="24"/>
            </g>
          </svg>
          ${fireflies}
          ${bflies}
        </div>`;
    }

    if (bannerId === "crimson-torii") {
      const petals = Array.from({ length: 10 }, (_, i) => {
        const far = i % 3 === 0;
        return `<span class="vbn-petal" style="--sx:${(i * 10) + 2}%;--sw:${far ? 5 : 8}px;--sh:${far ? 3 : 5}px;--sop:${far ? 0.5 : 0.85};--sblur:${far ? "0.7px" : "0px"};--sdur:${(far ? 7.8 : 5.4) + (i % 3) * 0.6}s;--sdel:-${(i * 0.72).toFixed(2)}s;"></span>`;
      }).join("");
      return `
        <div class="vbn-scene vbn-crimson-torii" aria-hidden="true">
          <svg class="vbn-bg-svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">
            <circle cx="436" cy="56" r="22" fill="#f5dce4" opacity="0.72"/>
            <path d="M0 144 Q180 130 350 142 T600 136 L600 156 L0 156 Z" fill="#18121f"/>
            <rect x="0" y="154" width="600" height="46" fill="#0f0c16"/>
            <line x1="390" y1="166" x2="482" y2="166" stroke="rgba(232,190,150,0.22)" stroke-width="1"/>
            <line x1="406" y1="176" x2="466" y2="176" stroke="rgba(232,190,150,0.14)" stroke-width="1"/>
            <g fill="#1c0d16">
              <path d="M374 78 Q436 89 498 78 L494 86 Q436 95 378 86 Z"/>
              <rect x="388" y="94" width="96" height="5.5" rx="1"/>
              <rect x="403" y="84" width="8" height="72"/>
              <rect x="461" y="84" width="8" height="72"/>
            </g>
            <circle cx="407" cy="108" r="3" fill="#f5c68c" opacity="0.9"/>
            <circle cx="465" cy="108" r="3" fill="#f5c68c" opacity="0.9"/>
          </svg>
          ${petals}
        </div>`;
    }

    if (bannerId === "astral-blackhole") {
      const stars = Array.from({ length: 28 }, (_, i) => {
        const x = (i * 37 + 19) % 580;
        const y = (i * 53 + 11) % 185;
        const r = i % 5 === 0 ? 1.2 : 0.7;
        const op = (0.35 + (i % 4) * 0.16).toFixed(2);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2e8f0" opacity="${op}"/>`;
      }).join("");
      const meteors = [
        { mx: "10%", my: "22%", mdur: "5.8s", mdel: "-1.1s" },
        { mx: "34%", my: "14%", mdur: "7.4s", mdel: "-4.2s" }
      ].map((m) => `<span class="vbn-meteor" style="--mx:${m.mx};--my:${m.my};--mdur:${m.mdur};--mdel:${m.mdel};"></span>`).join("");
      return `
        <div class="vbn-scene vbn-astral-blackhole" aria-hidden="true">
          <svg class="vbn-bg-svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">${stars}</svg>
          <div class="vbn-bh-halo"></div>
          <div class="vbn-bh-disk"></div>
          <div class="vbn-bh-core"></div>
          ${meteors}
        </div>`;
    }

    if (bannerId === "neon-rain") {
      const drops = Array.from({ length: 18 }, (_, i) =>
        `<span class="vbn-raindrop" style="--rx:${(i * 5.6) + 2}%;--rh:${18 + (i % 3) * 8}px;--rdur:${0.9 + (i % 4) * 0.22}s;--rdel:-${(i * 0.17).toFixed(2)}s;"></span>`
      ).join("");
      return `
        <div class="vbn-scene vbn-neon-rain" aria-hidden="true">
          <svg class="vbn-bg-svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">
            <path d="M0 200 L0 132 L38 132 L38 104 L76 104 L76 140 L118 140 L118 78 L164 78 L164 126 L210 126 L210 92 L262 92 L262 146 L320 146 L320 68 L374 68 L374 118 L428 118 L428 86 L486 86 L486 134 L544 134 L544 102 L600 102 L600 200 Z" fill="#090d16"/>
            <g fill="#e5c896" opacity="0.55">
              <rect x="130" y="92" width="5" height="2"/><rect x="142" y="92" width="5" height="2"/>
              <rect x="130" y="102" width="5" height="2"/><rect x="336" y="84" width="6" height="2"/>
              <rect x="350" y="84" width="6" height="2"/><rect x="444" y="100" width="5" height="2"/>
            </g>
            <g fill="#5ea3ad" opacity="0.5">
              <rect x="224" y="106" width="8" height="2"/><rect x="336" y="98" width="10" height="2"/>
              <rect x="558" y="116" width="8" height="2"/>
            </g>
          </svg>
          ${drops}
        </div>`;
    }
    return "";
  };

  function buildPreviewProfile(previewObj) {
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
    if (!previewObj) return base;
    const applyOne = (it) => {
      if (it.category === "profile_effect") base.equipped_profile_effect = it.id;
      if (it.category === "avatar_frame") base.equipped_avatar_frame = it.id;
      if (it.category === "banner") base.equipped_banner = it.id;
      if (it.category === "title") base.equipped_title = it.id;
      if (it.category === "name_color") base.equipped_name_color = it.id;
      if (it.category === "name_effect") base.equipped_name_effect = it.id;
    };
    if (Array.isArray(previewObj.items)) previewObj.items.forEach(applyOne);
    else applyOne(previewObj);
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
      const animScene = window.renderAnimatedBannerScene(item.id);
      if (animScene) {
        return `${animScene}
          <span class="vbn-badge-anim">✦ Animated VFX</span>
          <div style="position:relative;z-index:5;padding:.35rem .7rem;border-radius:8px;background:rgba(0,0,0,0.52);font-weight:800;font-size:.8rem;color:#fff;border:1px solid rgba(255,255,255,0.2);backdrop-filter:blur(4px);">${esc(item.label)}</div>`;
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

  function getActiveBundles() {
    const m = getCurUtcMonth();
    return SHOP_BUNDLES.filter((b) => b.month === 0 || ((m - b.month + 12) % 12) < 6).map((b) => {
      let fullPrice = 0;
      let unownedTotal = 0;
      let ownedCount = 0;
      const resolved = b.items.map((ref) => {
        const meta = findShopItem(ref.category, ref.id) || { ...ref, label: ref.id, price: 1200 };
        const ov = _dbPriceOverrides[ownKey(ref.category, ref.id)];
        const price = ov ? (Number(ov.price) || meta.price) : meta.price;
        const owned = _ownedSet.has(ownKey(ref.category, ref.id));
        fullPrice += price;
        if (owned) ownedCount += 1;
        else unownedTotal += price;
        return { ...meta, price, owned };
      });
      const finalPrice = unownedTotal > 0 ? Math.max(1, Math.floor((unownedTotal * (100 - b.discount)) / 100)) : 0;
      return { ...b, resolved, fullPrice, unownedTotal, finalPrice, ownedCount, allOwned: ownedCount === b.items.length };
    });
  }

  window.previewVexShopItem = function (cat, id) {
    _previewItem = findShopItem(cat, id);
    renderShopView();
  };

  window.previewVexShopBundle = function (bundleId) {
    const b = getActiveBundles().find((x) => x.id === bundleId);
    if (!b) return;
    _previewItem = { label: b.name, items: b.resolved };
    renderShopView();
    const stage = document.querySelector(".vshop-stage");
    if (stage) stage.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  window.buyVexShopBundle = async function (bundleId) {
    if (typeof supabaseUser === "undefined" || !supabaseUser) {
      if (typeof pushToast === "function") pushToast("<strong>Sign in first</strong> to purchase VexOrbs Bundles!");
      if (typeof openAuthModal === "function") openAuthModal();
      return;
    }
    const b = getActiveBundles().find((x) => x.id === bundleId);
    if (!b || b.allOwned) return;
    const orbs = Number(supabaseProfile?.vex_orbs) || 0;
    if (orbs < b.finalPrice) {
      return pushToast(`💎 Need <strong>${(b.finalPrice - orbs).toLocaleString()} more VexOrbs</strong> for ${esc(b.name)}!`, "levelup");
    }
    const remaining = b.items.length - b.ownedCount;
    if (!window.confirm(`Purchase "${b.name}" (${remaining} item${remaining > 1 ? "s" : ""}) for ${b.finalPrice.toLocaleString()} VexOrbs (${b.discount}% OFF)?`)) return;

    try {
      const { data, error } = await supabaseClient.rpc("purchase_shop_bundle", { p_bundle_id: bundleId });
      if (error) throw error;
      if (data) supabaseProfile = data;
      b.items.forEach((it) => _ownedSet.add(ownKey(it.category, it.id)));
      if (typeof updateAuthUI === "function") updateAuthUI();
      renderShopView();
      if (typeof pushToast === "function") pushToast(`🎁 Unlocked <strong>${esc(b.name)}</strong>! Click "Equip Full Set" to wear it all.`);
    } catch (err) {
      if (typeof pushToast === "function") pushToast(`⚠️ Bundle purchase failed: ${esc(err?.message || "Try again")}`, "levelup");
    }
  };

  window.equipVexShopBundle = async function (bundleId) {
    if (typeof supabaseClient === "undefined" || !supabaseClient || !supabaseUser) return;
    const b = getActiveBundles().find((x) => x.id === bundleId);
    if (!b) return;
    try {
      for (const it of b.items) {
        const { data, error } = await supabaseClient.rpc("equip_cosmetic", { p_category: it.category, p_value: it.id });
        if (!error && data) supabaseProfile = data;
      }
      if (typeof updateAuthUI === "function") updateAuthUI();
      renderShopView();
      if (typeof pushToast === "function") pushToast(`⚡ Equipped entire <strong>${esc(b.name)}</strong>!`);
    } catch (err) {
      if (typeof pushToast === "function") pushToast(`⚠️ ${esc(err?.message || "Could not equip bundle")}`, "levelup");
    }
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
    const isBundlePreview = Boolean(_previewItem && Array.isArray(_previewItem.items));
    if (!_previewItem || (!isBundlePreview && !items.some((i) => i.id === _previewItem.id && i.category === _previewItem.category))) {
      _previewItem = items[0] || null;
    }

    const bundles = getActiveBundles();
    const filtered = _shopFilter === "bundles" ? [] : (_shopFilter === "all" ? items : items.filter((i) => i.category === _shopFilter));
    const showBundlesSection = _shopFilter === "all" || _shopFilter === "bundles";
    const orbs = Number(supabaseProfile?.vex_orbs) || 0;
    const pDraft = buildPreviewProfile(_previewItem);

    const catCount = (k) => k === "all" ? items.length : (k === "bundles" ? bundles.length : items.filter((i) => i.category === k).length);

    const bundlesHtml = showBundlesSection ? `
      <div class="vbundle-section">
        <div class="vbundle-head">
          <h2>🎁 Featured &amp; Monarch Bundles (${bundles.length})</h2>
          <span style="font-size:.78rem;color:var(--muted);">3-in-1 &amp; 4-in-1 sets up to 28% OFF • Already owned items are auto-deducted!</span>
        </div>
        <div class="vbundle-grid">
          ${bundles.map((b) => {
            const bDraft = buildPreviewProfile({ items: b.resolved });
            const fr = window.findCosmeticItem("avatarFrames", bDraft.equipped_avatar_frame)?.css || "";
            const nv = window.resolveNameVisuals(bDraft);
            const titleHtml = typeof window.renderTitleBadge === "function" ? window.renderTitleBadge(bDraft, "pc-title-pill") : "";
            const bannerItem = b.resolved.find((x) => x.category === "banner");
            const bannerAnim = bannerItem ? window.renderAnimatedBannerScene(bannerItem.id) : "";
            const bannerBg = bannerAnim || `<div class="${bannerItem?.css || "pbn-starlight-void"}" style="position:absolute;inset:0;"></div>`;
            const avatarHtml = supabaseProfile?.avatar_url
              ? `<img src="${esc(supabaseProfile.avatar_url)}" alt=""/>`
              : esc((supabaseProfile?.display_name || "V")[0].toUpperCase());
            const buyBtn = b.allOwned
              ? `<button type="button" onclick="equipVexShopBundle('${b.id}')">⚡ Equip Full Set</button>`
              : `<button type="button" onclick="buyVexShopBundle('${b.id}')">Buy Bundle</button>`;
            return `
              <article class="vbundle-card">
                <div class="vbundle-preview">
                  ${bannerBg}
                  ${window.renderProfileEffectLayer(bDraft, "card")}
                  <span class="vbundle-save-badge">SAVE ${b.discount}%</span>
                  <div style="position:relative;z-index:5;display:flex;align-items:center;gap:.75rem;background:rgba(6,8,18,0.58);padding:.48rem .75rem;border-radius:12px;border:1px solid rgba(255,255,255,0.14);backdrop-filter:blur(4px);">
                    <div class="vshop-demo-avatar ${fr}" style="width:44px;height:44px;font-size:1rem;">${avatarHtml}</div>
                    <div>
                      <div class="${nv.css}" style="${nv.style}font-weight:900;font-size:.9rem;">${esc(supabaseProfile?.display_name || "VexinViewer")}</div>
                      <div style="margin-top:.15rem;">${titleHtml}</div>
                    </div>
                  </div>
                </div>
                <div class="vbundle-body">
                  <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:.4rem;">
                      <div class="vshop-card-name" style="margin:0;">${esc(b.name)}</div>
                      <span style="font-size:.7rem;font-weight:800;color:#e879f9;">${esc(b.tag)}</span>
                    </div>
                    <div class="vshop-card-desc" style="margin-top:.25rem;">${esc(b.desc)}</div>
                  </div>
                  <div class="vbundle-items">
                    ${b.resolved.map((it) => `<span class="vbundle-chip ${it.owned ? "is-owned" : ""}">${it.owned ? "✓ " : ""}${it.icon ? esc(it.icon) + " " : ""}${esc(it.label)}</span>`).join("")}
                  </div>
                  <div class="vshop-card-footer" style="margin-top:auto;padding-top:.35rem;">
                    <span class="vshop-price">
                      ${b.allOwned
                        ? `<span style="color:#6ee7b7;font-size:.82rem;">✓ Complete (${b.items.length}/${b.items.length})</span>`
                        : `<span class="vbundle-price-old">${b.unownedTotal.toLocaleString()}</span><span class="vexorb-gem"></span> ${b.finalPrice.toLocaleString()}`}
                    </span>
                    <div class="vshop-card-btns">
                      <button type="button" class="secondary" onclick="previewVexShopBundle('${b.id}')">👁 Try Set</button>
                      ${buyBtn}
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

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

        ${bundlesHtml}

        <div class="vshop-grid" ${_shopFilter === "bundles" ? "style=\"display:none;\"" : ""}>
          ${filtered.map((it) => {
            const owned = _ownedSet.has(ownKey(it.category, it.id));
            const equipped = isItemEquipped(supabaseProfile, it);
            const previewing = _previewItem && _previewItem.id === it.id && _previewItem.category === it.category;
            const waveBadge = owned
              ? `<span class="vshop-card-owned-tag">✓ Owned</span>`
              : it.animated
                ? `<span class="vshop-card-wave-tag is-special">✦ ANIMATED</span>`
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
        const key = String(tab || "").trim().toLowerCase();
        const shopView = document.getElementById("view-shop");
        const lockerView = document.getElementById("view-locker");

        // Update browser URL cleanly (strips ?anime=...&ep=... when moving to any page)
        if (typeof syncCleanUrlForTab === "function") {
          syncCleanUrlForTab(key);
        }

        if (key === "shop" || key === "locker") {
          document.querySelectorAll(".view-panel").forEach((v) => { v.hidden = true; });
          ["hero-banner", "content-layout", "schedule-section", "leaderboard-section", "announce-strip"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
          });
          if (typeof currentTab !== "undefined") currentTab = key.toUpperCase();
          if (key === "shop" && shopView) shopView.hidden = false;
          if (key === "locker" && lockerView) lockerView.hidden = false;

          // Highlight the exact rail item (Shop or Locker directly on the rail)
          document.querySelectorAll(".rail-item[data-tab], #rail-more-btn, .rail-more-btn").forEach((b) => {
            const dt = (b.dataset.tab || "").toLowerCase();
            b.classList.toggle("active", dt === key);
          });
          if (typeof window.syncLiquidNavPill === "function") {
            requestAnimationFrame(() => window.syncLiquidNavPill());
          }
          if (key === "shop") renderShopView();
          else renderLockerView();
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        if (shopView) shopView.hidden = true;
        if (lockerView) lockerView.hidden = true;
        const res = origSwitch.apply(this, arguments);
        if (key.includes("announce") || key === "updates" || key === "news") {
          setTimeout(mountInlineAnnouncementsInTab, 50);
        }
        if (key.includes("guide") || key === "help" || key === "faq") {
          setTimeout(mountShopAndMonthlyGuides, 50);
        }
        if (key === "home" || key === "trending" || key === "discover") {
          setTimeout(enhanceTopTrendingPodium, 120);
        }
        if (typeof window.syncLiquidNavPill === "function") {
          requestAnimationFrame(() => window.syncLiquidNavPill());
        }
        return res;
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

  /* ========================================================================
     v1.4.3 — INLINE ANNOUNCEMENTS (INSIDE EXISTING ANNOUNCEMENTS TAB ONLY)
     NO EXTRA HEADER ICON, NO POP-OUT MODAL
     ======================================================================== */
  const LOCKER_SVG_ICON = `<svg class="vlocker-nav-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/><line x1="14" y1="13" x2="17" y2="13"/></svg>`;

  const ANNOUNCEMENT_RELEASES = [
    {
      id: "v1.4.5",
      version: "v1.4.5",
      isNew: true,
      title: "Clean Page URLs (/shop/, /locker/, /status/) & History Navigation",
      previewType: "locker-upgrade",
      changes: [
        "<strong>Clean Route URLs:</strong> Switching to Home, Shop, Locker, Status, Schedule, or any tab now updates the URL cleanly to <code>/</code>, <code>/shop/</code>, <code>/locker/</code>, <code>/status/</code>, etc.",
        "<strong>Auto-Cleared Anime Params:</strong> Leaving an anime watch page no longer leaves <code>?anime=21&amp;ep=1</code> stuck in the address bar.",
        "<strong>Direct Links &amp; Browser Back/Forward:</strong> Opening a section URL directly or using browser Back/Forward smoothly syncs the active page."
      ],
      actions: [
        { label: "Open Shop (/shop/) →", run: () => { switchTab("shop"); } },
        { label: "Open Locker (/locker/) →", secondary: true, run: () => { switchTab("locker"); } }
      ]
    },
    {
      id: "v1.4.4",
      version: "v1.4.4",
      isNew: false,
      title: "Top Trending Podium, Banner Aspect Fix, Sticky Rail & Shop Guides",
      previewType: "animated-banners",
      changes: [
        "<strong>No More Stretched Banners:</strong> Fixed aspect-ratio cropping across animated and standard profile banners so artwork never stretches or squishes.",
        "<strong>Top Trending #1, #2, #3 Podium:</strong> Upgraded top 3 trending anime on Home with metallic Gold Crown, Platinum Star &amp; Bronze Flame badges, shimmer sweep &amp; subtle glow borders.",
        "<strong>Sticky Sidebar &amp; Zero Gap:</strong> Left sidebar now follows smoothly while scrolling down long pages with no dead gap beside main content.",
        "<strong>Locker Back on Main Rail &amp; Pill Titles:</strong> Moved monochrome Locker back outside More, converted Install into a clean icon, and reshaped boxy titles into rounded pills.",
        "<strong>New Shop &amp; Monthly Guides:</strong> Added guides covering VexOrbs, the 6-month rotating Shop, prorated Bundles &amp; Cosmetic Locker."
      ],
      actions: [
        { label: "View Shop Bundles →", run: () => { switchTab("shop"); setVexShopFilter("bundles"); } },
        { label: "Open Locker →", secondary: true, run: () => { switchTab("locker"); } }
      ]
    },
    {
      id: "v1.4.3",
      version: "v1.4.3",
      isNew: false,
      title: "UI Polish: Inline Updates, Fixed Profile Card & Monochrome Locker",
      previewType: "animated-banners",
      changes: [
        "<strong>Inline Announcements Only:</strong> Removed the extra header Updates icon and crowded pop-out modal—updates now expand cleanly right inside your existing Announcements tab.",
        "<strong>Profile Card Layout Fix:</strong> Fixed animated banners collapsing banner height and pushing profile card info upward.",
        "<strong>More Menu &amp; Slider Fix:</strong> Switched Locker to a monochrome SVG icon matching your nav bar and kept the More dropdown/slider synced when switching tabs."
      ],
      actions: [
        { label: "View Shop Bundles →", run: () => { switchTab("shop"); setVexShopFilter("bundles"); } },
        { label: "Open Locker →", secondary: true, run: () => { switchTab("locker"); } }
      ]
    },
    {
      id: "v1.4.2",
      version: "v1.4.2",
      isNew: false,
      title: "Shop Bundles + Animated Crow & Butterfly Banners",
      previewType: "animated-banners",
      changes: [
        "<strong>5 Animated VFX Banners:</strong> Added <em>Raven Eclipse</em> (flying black crows + crimson moon), <em>Ethereal Butterflies</em>, <em>Sakura Torii Storm</em>, <em>Singularity Horizon</em>, and <em>Neo-Tokyo Rain</em>.",
        "<strong>3-in-1 &amp; 4-in-1 Shop Bundles (Up to 28% OFF):</strong> Added <em>Raven Monarch</em>, <em>Butterfly Spirit</em>, <em>Ember Monarch</em>, and <em>Solstice Legend</em> bundles with automatic prorated pricing and 1-click Equip Full Set."
      ],
      actions: [
        { label: "View Animated Banners →", run: () => { switchTab("shop"); setVexShopFilter("banner"); } }
      ]
    },
    {
      id: "v1.4.1",
      version: "v1.4.1",
      isNew: false,
      title: "Cosmetic Locker, 36 Monthly Exclusives & Dev Title Choice",
      previewType: "locker-upgrade",
      changes: [
        "<strong>Dedicated Cosmetic Locker:</strong> Full wardrobe with live Profile Card &amp; Leaderboard Hover previews and Unlocked/All/Locked filters.",
        "<strong>Devtool Titles &amp; Colors as Selectable Choices:</strong> Switch freely between <em>Special Gifted</em> titles, <em>Solstice Legend</em>, and Level unlocks anytime.",
        "<strong>6 Items Per Category:</strong> Expanded the Monthly Shop to 36 live exclusives across a 6-month rotating window."
      ],
      actions: [
        { label: "Open Locker →", run: () => { switchTab("locker"); } }
      ]
    }
  ];

  window.runAnnouncementAction = function (releaseId, actionIdx) {
    const rel = ANNOUNCEMENT_RELEASES.find((r) => r.id === releaseId);
    const act = rel?.actions?.[actionIdx];
    if (act && typeof act.run === "function") act.run();
  };

  function syncInlineAnnouncementsVisibility() {
    const stack = document.getElementById("vann-inline-stack");
    if (!stack) return;
    const cat = (typeof _currentNewsCat !== "undefined" && _currentNewsCat) ? String(_currentNewsCat).toLowerCase() : "all";
    const show = cat === "all" || cat === "announcement";
    stack.hidden = !show;
    stack.style.display = show ? "" : "none";
  }

  function mountInlineAnnouncementsInTab() {
    // Clean up any leftover v1.4.2 injected header/modal/more buttons if cached
    const oldHdr = document.getElementById("vann-header-trigger");
    if (oldHdr) oldHdr.remove();
    const oldModal = document.getElementById("vann-modal-backdrop");
    if (oldModal) oldModal.remove();
    document.querySelectorAll('[data-vex-ann-item="1"]').forEach((el) => el.remove());

    // Mount inside the existing News & Announcements view, right above the news grid
    const view = document.getElementById("view-news");
    if (!view) return;
    if (!document.getElementById("vann-inline-stack")) {
      const stack = document.createElement("div");
      stack.id = "vann-inline-stack";
      stack.className = "vann-inline-stack";
      stack.innerHTML = ANNOUNCEMENT_RELEASES.map((rel, idx) => {
        const previewHtml = rel.previewType === "animated-banners"
          ? `
            <div class="vann-inline-preview">
              <div style="position:relative;overflow:hidden;border-right:1px solid rgba(255,255,255,0.1);">
                ${window.renderAnimatedBannerScene("crow-eclipse")}
                <span class="vbn-badge-anim">Raven Eclipse</span>
              </div>
              <div style="position:relative;overflow:hidden;">
                ${window.renderAnimatedBannerScene("monarch-butterflies")}
                <span class="vbn-badge-anim">Ethereal Butterflies</span>
              </div>
            </div>`
          : `
            <div class="vann-inline-preview is-single" style="background:linear-gradient(135deg,#121420,#1f1630,#0c101b);display:flex;align-items:center;justify-content:center;gap:.75rem;padding:.75rem;flex-wrap:wrap;">
              <span class="pc-title-pill" style="background:linear-gradient(90deg,rgba(251,191,36,0.22),rgba(236,72,153,0.2));border:1px solid rgba(251,191,36,0.5);color:#fef08a;font-weight:800;">Special Gifted</span>
              <span style="color:#94a3b8;font-weight:900;">⇄</span>
              <span class="pc-title-pill" style="background:rgba(168,85,247,0.2);border:1px solid rgba(192,132,252,0.5);color:#f3e8ff;font-weight:800;">Solstice Legend</span>
            </div>`;

        return `
          <details class="vann-inline-card" ${idx === 0 ? "open" : ""}>
            <summary class="vann-inline-summary">
              <span class="vann-inline-left">
                <span class="vann-ver-tag ${rel.isNew ? "" : "is-prev"}">${esc(rel.version)}</span>
                <strong style="font-size:.92rem;color:#f8fafc;">${esc(rel.title)}</strong>
              </span>
              <span class="vann-inline-chevron">▼</span>
            </summary>
            <div class="vann-inline-body">
              ${previewHtml}
              <ul class="vann-changelog">
                ${rel.changes.map((c) => `<li>${c}</li>`).join("")}
              </ul>
              <div class="vann-inline-actions">
                ${rel.actions.map((a, aIdx) =>
                  `<button type="button" class="${a.secondary ? "secondary" : ""}" onclick="runAnnouncementAction('${rel.id}', ${aIdx})">${esc(a.label)}</button>`
                ).join("")}
              </div>
            </div>
          </details>`;
      }).join("");

      const grid = document.getElementById("news-grid");
      if (grid && grid.parentElement === view) view.insertBefore(stack, grid);
      else view.appendChild(stack);
    }
    syncInlineAnnouncementsVisibility();

    if (typeof window.setNewsCategory === "function" && !window.setNewsCategory._vannInlineWrapped) {
      const origSetNewsCategory = window.setNewsCategory;
      const wrappedSet = function (cat) {
        const res = origSetNewsCategory.apply(this, arguments);
        syncInlineAnnouncementsVisibility();
        return res;
      };
      wrappedSet._vannInlineWrapped = true;
      window.setNewsCategory = wrappedSet;
    }
  }

  /* ========================================================================
     v1.4.4 — REMOVE LOCKER FROM MORE, INSTALL ICON, PODIUM #1-#3 & SHOP GUIDES
     ======================================================================== */
  const INSTALL_SVG_ICON = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

  function cleanupLockerFromMoreMenus() {
    document.querySelectorAll('[data-vex-locker-item="1"]').forEach((el) => el.remove());
  }

  function upgradeInstallButtonToIcon() {
    const candidates = Array.from(document.querySelectorAll(
      "#header-install-btn, #install-btn, #pwa-install-btn, #btn-install, .install-btn, [data-action='install'], button"
    ));
    candidates.forEach((btn) => {
      if (btn.dataset.vInstallIconized === "1") return;
      if (btn.closest(".side-rail, #settings-install-row, #mobile-more-sheet")) return;
      const txt = (btn.textContent || "").trim().toLowerCase();
      const isInstallId = /install/i.test(btn.id || "") || btn.classList.contains("install-btn") || btn.dataset.action === "install";
      if (!isInstallId && txt !== "install" && txt !== "install app") return;
      btn.dataset.vInstallIconized = "1";
      btn.classList.add("v-install-icon-btn");
      btn.setAttribute("title", "Install App");
      btn.setAttribute("aria-label", "Install App");
      btn.innerHTML = INSTALL_SVG_ICON;
    });
  }

  function enhanceTopTrendingPodium() {
    // Only decorate the Home Trending catalog; leave filtered/library tabs alone.
    const current = (typeof currentTab !== "undefined" && currentTab) ? String(currentTab).toUpperCase() : "TRENDING";
    if (current !== "TRENDING") return;

    const container = document.getElementById("anime-grid");
    if (!container) return;

    const cards = Array.from(container.querySelectorAll(":scope > .card")).slice(0, 3);
    if (!cards.length) return;

    const podiumMeta = [
      {
        rank: 1,
        label: "#1",
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z"/></svg>`
      },
      {
        rank: 2,
        label: "#2",
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>`
      },
      {
        rank: 3,
        label: "#3",
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c2.5 3.6 6 6.2 6 10.5A6 6 0 1 1 6 12.5C6 10 7.4 7.7 9 6c0 2 1.2 3.2 2.4 3.5C11 7 11.4 4.5 12 2z"/></svg>`
      }
    ];

    cards.forEach((card, i) => {
      const meta = podiumMeta[i];
      if (!meta || card.dataset.vtrendRank === String(meta.rank)) return;
      card.dataset.vtrendRank = String(meta.rank);
      card.classList.add("vtrend-card-podium");

      // Hide old plain #1 / #2 / #3 rank label if present inside the card
      card.querySelectorAll(".rank-badge, .trending-rank, .card-rank, .rank-num, [class*='rank']").forEach((el) => {
        if (!el.classList.contains("vtrend-podium-badge") && /^#?[123]$/.test((el.textContent || "").trim())) {
          el.classList.add("vtrend-orig-rank-hidden");
        }
      });

      const host = card.querySelector(".card-poster-wrap, .poster-wrap, .card-poster, .thumb, .anime-thumb") || card;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";

      const badge = document.createElement("span");
      badge.className = `vtrend-podium-badge is-rank-${meta.rank}`;
      badge.innerHTML = `${meta.icon}<span>${meta.label}</span>`;
      host.appendChild(badge);
    });
  }

  function mountShopAndMonthlyGuides() {
    const host =
      document.getElementById("guides-container")
      || document.getElementById("guides-list")
      || document.querySelector("#view-guides .guides-grid, #view-guides .view-content, #view-guides, #view-help");
    if (!host || host.querySelector("#vguides-extra-section")) return;

    const section = document.createElement("div");
    section.id = "vguides-extra-section";
    section.className = "vguides-extra-section";
    section.innerHTML = `
      <article class="vguide-card">
        <span class="vguide-card-tag">Monthly Shop</span>
        <div class="vguide-card-head">💎 VexOrbs &amp; 6-Month Rotation</div>
        <ul class="vguide-list">
          <li><strong>Earning VexOrbs:</strong> Watch episodes, level up your profile, and hit watch streaks to stack VexOrbs automatically.</li>
          <li><strong>6-Month Live Window:</strong> The Shop keeps <strong>36 monthly exclusives</strong> live at once (6 per category).</li>
          <li><strong>Drop &amp; Vault Tags:</strong> Look for <strong>★ NEW DROP</strong> for this month's fresh arrivals and <strong>⏳ Leaving Next Month</strong> before an item cycles out until next year.</li>
        </ul>
      </article>
      <article class="vguide-card">
        <span class="vguide-card-tag">Save Up to 28%</span>
        <div class="vguide-card-head">🎁 Bundles &amp; Prorated Pricing</div>
        <ul class="vguide-list">
          <li><strong>3-in-1 &amp; 4-in-1 Sets:</strong> Monarch, Raven, Butterfly, Sakura, and seasonal bundles pair matching Banners, Profile FX, Frames &amp; Titles at <strong>25%–28% OFF</strong>.</li>
          <li><strong>Smart Auto-Discount:</strong> Already own 1 or 2 items in a bundle? Their price is automatically deducted—you only pay for what's left.</li>
          <li><strong>One-Click Equip:</strong> Use <strong>👁 Try Set</strong> to preview the full look on your card, or <strong>⚡ Equip Full Set</strong> once unlocked.</li>
        </ul>
      </article>
      <article class="vguide-card">
        <span class="vguide-card-tag">Cosmetics</span>
        <div class="vguide-card-head">🌌 Animated Banners &amp; Locker</div>
        <ul class="vguide-list">
          <li><strong>Animated VFX Banners:</strong> Featured banners like <em>Raven Eclipse</em> and <em>Ethereal Butterflies</em> stay available year-round with live SVG/CSS animation.</li>
          <li><strong>Cosmetic Locker:</strong> Open Locker from the main sidebar rail to filter <strong>Unlocked / All / Locked</strong> items and preview both Profile Card &amp; Leaderboard Hover cards.</li>
          <li><strong>Lite FX Mode:</strong> Toggle <em>Lite FX</em> in Settings anytime to hide heavy VFX on other players' profiles for smoother performance.</li>
        </ul>
      </article>
      <article class="vguide-card">
        <span class="vguide-card-tag">Profiles</span>
        <div class="vguide-card-head">👑 Special Gifted &amp; Custom Titles</div>
        <ul class="vguide-list">
          <li><strong>Free Switching:</strong> Gifted titles and colors appear right beside your Shop and Level unlocks—switching never removes your gifted rewards.</li>
          <li><strong>Live Everywhere:</strong> Equipped titles, name gradients, frames, and animated banners sync across your Profile, Header, and Leaderboard hover cards.</li>
        </ul>
      </article>
    `;
    host.appendChild(section);
  }

  // Wrap renderProfileBannerBg WITHOUT pulling .profile-banner-bg out of flow
  function hookBannerAndMenus() {
    hookCoreIntegrations();
    if (typeof window.renderProfileBannerBg === "function" && !window.renderProfileBannerBg._vshopAnimWrapped) {
      const origBanner = window.renderProfileBannerBg;
      const wrapped = function (p) {
        const bId = String(p?.equipped_banner || "").trim();
        const animHtml = window.renderAnimatedBannerScene(bId);
        if (animHtml) {
          return `<div class="profile-banner-bg vbn-anim-host">${animHtml}</div>`;
        }
        return origBanner.apply(this, arguments);
      };
      wrapped._vshopAnimWrapped = true;
      window.renderProfileBannerBg = wrapped;
    }
    // Keep the old Home announcement strip hidden; updates live in News & Announcements now.
    const homeAnnouncementStrip = document.getElementById("announce-strip");
    if (homeAnnouncementStrip) homeAnnouncementStrip.style.display = "none";
    cleanupLockerFromMoreMenus();
    upgradeInstallButtonToIcon();
    mountInlineAnnouncementsInTab();
    mountShopAndMonthlyGuides();
    enhanceTopTrendingPodium();
  }

  /* ========================================================================
     v1.4.5 — CLEAN PATH URL ROUTER (/, /shop/, /locker/, /status/, etc.)
     ======================================================================== */
  let _routerReady = false;
  let _isPopSync = false;

  const ROUTE_ALIASES = {
    home: "/",
    discover: "/",
    shop: "/shop/",
    locker: "/locker/",
    status: "/status/",
    schedule: "/schedule/",
    leaderboard: "/leaderboard/",
    announcements: "/announcements/",
    guides: "/guides/",
    watchlist: "/watchlist/",
    bookmarks: "/bookmarks/",
    history: "/history/",
    profile: "/profile/",
    settings: "/settings/"
  };

  function tabKeyToPath(key) {
    const k = String(key || "").trim().toLowerCase();
    if (!k || k === "home") return "/";
    if (ROUTE_ALIASES[k]) return ROUTE_ALIASES[k];
    return "/" + encodeURIComponent(k) + "/";
  }

  function pathnameToTabKey(pathname) {
    const clean = String(pathname || "/").replace(/^\/+|\/+$/g, "");
    if (!clean) return "home";
    const first = decodeURIComponent(clean.split("/")[0] || "").trim().toLowerCase();
    if (!first || first === "index.html") return "home";
    return first;
  }

  function findExactTabArg(tabKey) {
    const k = String(tabKey || "").toLowerCase();
    if (k === "shop" || k === "locker") return k;
    const btn = document.querySelector(`[data-tab="${k}" i], [onclick*="switchTab('${k}'" i], [onclick*='switchTab("${k}"' i]`);
    if (btn) {
      if (btn.dataset.tab) return btn.dataset.tab;
      const m = (btn.getAttribute("onclick") || "").match(/switchTab\(\s*['"]([^'"]+)['"]\s*\)/i);
      if (m && m[1]) return m[1];
    }
    return k;
  }

  function syncCleanUrlForTab(tabKey) {
    if (_isPopSync) return;
    // Don't let automatic initial boot calls overwrite a direct ?anime= or /shop/ URL
    const isHumanClick = Boolean(window.event && window.event.isTrusted);
    if (!_routerReady && !isHumanClick) return;

    const targetPath = tabKeyToPath(tabKey);
    const currentFull = window.location.pathname + window.location.search;
    if (currentFull === targetPath) return;

    try {
      window.history.pushState({ vexTab: tabKey }, "", targetPath);
    } catch {}
  }

  function applyRouteFromUrl(isPop) {
    const params = new URLSearchParams(window.location.search);
    // Keep ?anime=...&ep=... intact if user opened an anime link directly
    if (params.has("anime") || params.has("id")) return;

    const tabKey = pathnameToTabKey(window.location.pathname);
    if (!isPop && tabKey === "home") return;

    const exactArg = findExactTabArg(tabKey);
    _isPopSync = true;
    try {
      if (typeof window.switchTab === "function") {
        window.switchTab(exactArg);
      }
      // Normalize trailing slash (e.g. /shop -> /shop/) without adding extra history entry
      const canonical = tabKeyToPath(tabKey);
      if (!isPop && window.location.pathname !== canonical) {
        window.history.replaceState({ vexTab: tabKey }, "", canonical);
      }
    } finally {
      _isPopSync = false;
    }
  }

  // Expose helper in case any Back/Close player button wants to clear ?anime=... directly
  window.resetVexUrlToTab = function (tabKey) {
    _routerReady = true;
    syncCleanUrlForTab(tabKey || (typeof currentTab !== "undefined" ? currentTab : "home"));
  };

  window.addEventListener("popstate", () => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("anime")) {
      window.location.reload();
      return;
    }
    applyRouteFromUrl(true);
  });

  hookBannerAndMenus();
  document.addEventListener("DOMContentLoaded", () => {
    hookBannerAndMenus();
    setTimeout(() => {
      hookBannerAndMenus();
      applyRouteFromUrl(false);
      _routerReady = true;
    }, 350);
    setTimeout(enhanceTopTrendingPodium, 1400);

    // Re-apply podium #1/#2/#3 once async trending anime cards render,
    // and re-mount the Shop guides after a Guides search re-render.
    let trendTimer = null;
    const obs = new MutationObserver(() => {
      clearTimeout(trendTimer);
      trendTimer = setTimeout(() => {
        enhanceTopTrendingPodium();
        upgradeInstallButtonToIcon();
        mountShopAndMonthlyGuides();
      }, 150);
    });
    if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  });
})();
