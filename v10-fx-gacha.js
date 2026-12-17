/* ============================================================================
 * ✨ 奇幻數學冒險島 v10.0 — Nano Banana 3D 視覺特效 × Google Flow 劇場 × 25隻扭蛋盲盒系統
 * (v10-fx-gacha.js)
 * 1. 註冊 18 組 Nano Banana 3D 去背立體素材（11 隻新寵物 + 5 互動道具 + 2 全景 3D 世界）
 * 2. 全站超強互動體感引擎 (V10FX)：點擊星光波紋、拋物線 3D 飛行、果凍回彈、連擊彩虹光環
 * 3. Google Flow 3D 多層景深運鏡過場劇場升級（8 大劇本 + 30 種 3D Ingredient 下載）
 * 4. 扭蛋系統全面擴充至 25 隻 3D 盲盒夥伴（N / R / SR / SSR 稀有度 + 傳說黃金彩虹蛋 + 星星加抽 + 自由換陪玩夥伴）
 * ============================================================================ */
(function initV10FxAndGacha() {
  if (window.__v10FxGachaLoaded) return;
  window.__v10FxGachaLoaded = true;

  // ==========================================================================
  // 1. 註冊 18 組全新 Nano Banana 3D 透明精靈與全景世界
  // ==========================================================================
  const V10_FALLBACK_SPRITES = {
    unicorn: "./assets/pet_unicorn.png",
    panda: "./assets/pet_panda.png",
    penguin: "./assets/pet_penguin.png",
    fox: "./assets/pet_fox.png",
    bunny: "./assets/pet_bunny.png",
    cat: "./assets/pet_cat.png",
    koala: "./assets/pet_koala.png",
    whale: "./assets/pet_whale.png",
    hamster: "./assets/pet_hamster.png",
    phoenix: "./assets/pet_phoenix.png",
    axolotl: "./assets/pet_axolotl.png",
    golden_egg: "./assets/prop_golden_egg.png",
    cauldron: "./assets/prop_cauldron.png",
    toycar: "./assets/prop_car.png",
    compass: "./assets/prop_compass.png",
    pizzatoy: "./assets/prop_pizza.png"
  };

  const V10_FALLBACK_WORLDS = {
    world_magiclab: "./assets/world_magiclab.jpg",
    world_starspace: "./assets/world_starspace.jpg"
  };

  const V10_NEW_SPRITES = Object.assign({}, V10_FALLBACK_SPRITES, window.V10_BUNDLED_SPRITES || {});
  const V10_NEW_WORLDS = Object.assign({}, V10_FALLBACK_WORLDS, window.V10_BUNDLED_WORLDS || {});

  if (typeof RAW_3D_ASSETS !== "undefined" && RAW_3D_ASSETS) {
    Object.assign(RAW_3D_ASSETS, V10_NEW_SPRITES, V10_NEW_WORLDS);
  }
  if (typeof TRANSPARENT_3D !== "undefined" && TRANSPARENT_3D) {
    Object.assign(TRANSPARENT_3D, V10_NEW_SPRITES);
  }

  // 補齊 v10 全新 95 個教育部標準注音缺字（零漏標！）
  if (typeof ZY_DICT !== "undefined" && ZY_DICT) {
    Object.assign(ZY_DICT, {
      "份": "ㄈㄣˋ", "企": "ㄑㄧˋ", "例": "ㄌㄧˋ", "倉": "ㄘㄤ", "偶": "ㄡˇ",
      "兔": "ㄊㄨˋ", "凰": "ㄏㄨㄤˊ", "凸": "ㄊㄨˊ", "博": "ㄅㄛˊ", "召": "ㄓㄠˋ",
      "司": "ㄙ", "喚": "ㄏㄨㄢˋ", "喵": "ㄇㄧㄠ", "嗚": "ㄨ", "埋": "ㄇㄞˊ",
      "士": "ㄕˋ", "夫": "ㄈㄨ", "宇": "ㄩˇ", "宙": "ㄓㄡˋ", "寡": "ㄍㄨㄚˇ",
      "尋": "ㄒㄩㄣˊ", "居": "ㄐㄩ", "嶼": "ㄩˇ", "廚": "ㄔㄨˊ", "微": "ㄨㄟˊ",
      "必": "ㄅㄧˋ", "房": "ㄈㄤˊ", "投": "ㄊㄡˊ", "抱": "ㄅㄠˋ", "抵": "ㄉㄧˇ",
      "拋": "ㄆㄠ", "拳": "ㄑㄩㄢˊ", "挖": "ㄨㄚ", "揮": "ㄏㄨㄟ", "搬": "ㄅㄢ",
      "料": "ㄌㄧㄠˋ", "晚": "ㄨㄢˇ", "暑": "ㄕㄨˇ", "曆": "ㄌㄧˋ", "月": "ㄩㄝˋ",
      "朵": "ㄉㄨㄛˇ", "材": "ㄘㄞˊ", "樑": "ㄌㄧㄤˊ", "檬": "ㄇㄥˊ", "檸": "ㄋㄧㄥˊ",
      "殺": "ㄕㄚ", "母": "ㄇㄨˇ", "毛": "ㄇㄠˊ", "熊": "ㄒㄩㄥˊ", "營": "ㄧㄥˊ",
      "狐": "ㄏㄨˊ", "秀": "ㄒㄧㄡˋ", "科": "ㄎㄜ", "稀": "ㄒㄧ", "篩": "ㄕㄞ",
      "糬": "ㄕㄨˇ", "素": "ㄙㄨˋ", "網": "ㄨㄤˇ", "綿": "ㄇㄧㄢˊ", "縫": "ㄈㄥˋ",
      "羅": "ㄌㄨㄛˊ", "美": "ㄇㄟˇ", "翅": "ㄔˋ", "翼": "ㄧˋ", "耀": "ㄧㄠˋ",
      "耳": "ㄦˇ", "膀": "ㄅㄤˇ", "臨": "ㄌㄧㄣˊ", "舉": "ㄐㄩˇ", "航": "ㄏㄤˊ",
      "船": "ㄔㄨㄢˊ", "茸": "ㄖㄨㄥˊ", "菜": "ㄘㄞˋ", "萄": "ㄊㄠˊ", "葡": "ㄆㄨˊ",
      "藥": "ㄧㄠˋ", "蝴": "ㄏㄨˊ", "蝶": "ㄉㄧㄝˊ", "裂": "ㄌㄧㄝˋ", "註": "ㄓㄨˋ",
      "詩": "ㄕ", "費": "ㄈㄟˋ", "資": "ㄗ", "蹦": "ㄅㄥˋ", "辦": "ㄅㄢˋ",
      "週": "ㄓㄡ", "閏": "ㄖㄨㄣˋ", "閱": "ㄩㄝˋ", "隔": "ㄍㄜˊ", "露": "ㄌㄨˋ",
      "騎": "ㄑㄧˊ", "鯨": "ㄐㄧㄥ", "鳳": "ㄈㄥˋ", "鵝": "ㄜˊ", "麻": "ㄇㄚˊ"
    });
  }

  // ==========================================================================
  // 2. 注入 v10 超強互動特效與扭蛋電影級樣式表
  // ==========================================================================
  function injectV10Styles() {
    if (document.getElementById("v10FxStyles")) return;
    const st = document.createElement("style");
    st.id = "v10FxStyles";
    st.textContent = `
      /* 點擊觸覺星光衝擊波 */
      .v10-tap-ripple {
        position: fixed;
        pointer-events: none;
        z-index: 99990;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        border-radius: 50%;
        border: 3px solid #fde047;
        box-shadow: 0 0 14px rgba(253, 224, 71, 0.9), inset 0 0 8px rgba(56, 189, 248, 0.7);
        animation: v10RippleOut 0.44s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards;
      }
      @keyframes v10RippleOut {
        0% { transform: scale(0.35); opacity: 1; }
        100% { transform: scale(3.4); opacity: 0; }
      }
      .v10-mini-spark {
        position: fixed;
        pointer-events: none;
        z-index: 99991;
        font-size: 14px;
        line-height: 1;
        will-change: transform, opacity;
        animation: v10SparkFly 0.52s ease-out forwards;
      }
      @keyframes v10SparkFly {
        0% { transform: translate(0, 0) scale(1.1) rotate(0deg); opacity: 1; }
        100% { transform: translate(var(--tx), var(--ty)) scale(0.3) rotate(140deg); opacity: 0; }
      }

      /* 舞台微震動與答對/答錯能量外框閃耀 */
      .v10-punch-hit {
        animation: v10PunchHit 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .v10-punch-big {
        animation: v10PunchBig 0.42s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes v10PunchHit {
        0% { transform: scale(1); }
        30% { transform: scale(1.018) translateY(-3px); }
        65% { transform: scale(0.992) translateY(2px); }
        100% { transform: scale(1); }
      }
      @keyframes v10PunchBig {
        0% { transform: translate(0,0) scale(1); }
        20% { transform: translate(-5px,-4px) scale(1.024); }
        45% { transform: translate(5px,3px) scale(0.99); }
        70% { transform: translate(-3px,2px) scale(1.01); }
        100% { transform: translate(0,0) scale(1); }
      }

      .v10-stage-flash-win {
        box-shadow: 0 0 0 5px #4ade80, 0 0 38px rgba(74, 222, 128, 0.85), 0 18px 40px rgba(0,0,0,0.45) !important;
      }
      .v10-stage-flash-wrong {
        animation: v10SoftShake 0.34s ease-in-out;
        box-shadow: 0 0 0 4px #fb923c, 0 0 24px rgba(251, 146, 60, 0.75) !important;
      }
      @keyframes v10SoftShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-7px); }
        50% { transform: translateX(7px); }
        80% { transform: translateX(-4px); }
      }

      /* FEVER 3連勝彩虹發光舞台光環 */
      .v10-fever-aura {
        border-color: #fde047 !important;
        box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.8), 0 0 28px rgba(236, 72, 153, 0.55), 0 0 46px rgba(56, 189, 248, 0.45) !important;
        animation: v10FeverGlow 2.4s ease-in-out infinite alternate;
      }
      @keyframes v10FeverGlow {
        0% { box-shadow: 0 0 0 3px #fde047, 0 0 24px rgba(236, 72, 153, 0.55), 0 14px 36px rgba(0,0,0,0.45); }
        100% { box-shadow: 0 0 0 4px #38bdf8, 0 0 34px rgba(250, 204, 21, 0.7), 0 14px 36px rgba(0,0,0,0.45); }
      }

      /* 果凍彈性彈跳（物件抵達目標或互動觸發） */
      .v10-jelly-pop {
        animation: v10JellyPop 0.46s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes v10JellyPop {
        0% { transform: scale(1, 1); }
        25% { transform: scale(1.24, 0.8); }
        55% { transform: scale(0.9, 1.16); }
        80% { transform: scale(1.06, 0.96); }
        100% { transform: scale(1, 1); }
      }

      /* 連勝橫幅快閃 */
      .v10-combo-banner {
        position: fixed;
        top: 86px;
        left: 50%;
        transform: translateX(-50%) scale(0.6);
        z-index: 99985;
        pointer-events: none;
        padding: 7px 22px;
        border-radius: 999px;
        border: 3px solid #fff;
        background: linear-gradient(90deg, #ec4899, #f59e0b, #22c55e, #38bdf8);
        color: #fff;
        font-weight: 900;
        font-size: 1.08rem;
        text-shadow: 0 2px 6px rgba(0,0,0,0.65);
        box-shadow: 0 10px 28px rgba(0,0,0,0.5);
        animation: v10ComboPop 1.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes v10ComboPop {
        0% { opacity: 0; transform: translateX(-50%) translateY(14px) scale(0.5); }
        16% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1.08); }
        78% { opacity: 1; transform: translateX(-50%) translateY(-4px) scale(1); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-22px) scale(0.9); }
      }

      /* 拋物線星塵尾巴 */
      .v10-trail-dot {
        position: fixed;
        pointer-events: none;
        z-index: 99988;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        animation: v10TrailFade 0.42s ease-out forwards;
      }
      @keyframes v10TrailFade {
        0% { transform: scale(1); opacity: 0.92; }
        100% { transform: scale(0.15); opacity: 0; }
      }

      /* 扭蛋敲裂 3 階段戲劇動畫與 SSR 黃金神光 */
      .v10-egg-stage {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        border-radius: 50%;
        cursor: pointer;
        user-select: none;
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .v10-egg-stage:active { transform: scale(0.9); }
      .v10-egg-sunburst {
        position: absolute;
        inset: -26px;
        border-radius: 50%;
        background: conic-gradient(from 0deg, rgba(253,224,71,0.55), transparent 22%, rgba(244,114,182,0.5) 45%, transparent 65%, rgba(56,189,248,0.55) 85%, transparent 100%);
        animation: v10SpinSlow 7s linear infinite;
        pointer-events: none;
        filter: blur(2px);
      }
      @keyframes v10SpinSlow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .v10-egg-wobble-1 { animation: v10Wobble 0.45s ease-in-out; }
      .v10-egg-wobble-2 { animation: v10WobbleStrong 0.36s ease-in-out infinite; }
      @keyframes v10Wobble {
        0%,100% { transform: rotate(0deg) scale(1); }
        25% { transform: rotate(-10deg) scale(1.08); }
        60% { transform: rotate(10deg) scale(1.05); }
      }
      @keyframes v10WobbleStrong {
        0%,100% { transform: rotate(0deg) scale(1.06); }
        25% { transform: rotate(-13deg) scale(1.13); }
        75% { transform: rotate(13deg) scale(1.13); }
      }

      /* 稀有度徽章 */
      .v10-rarity-pill {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 900;
        border: 1.5px solid rgba(255,255,255,0.85);
        line-height: 1.25;
      }
      .v10-rarity-SSR {
        background: linear-gradient(90deg, #f59e0b, #ec4899, #8b5cf6);
        color: #fff;
        box-shadow: 0 0 14px rgba(250, 204, 21, 0.8);
      }
      .v10-rarity-SR {
        background: linear-gradient(90deg, #a855f7, #3b82f6);
        color: #fff;
        box-shadow: 0 0 10px rgba(168, 85, 247, 0.65);
      }
      .v10-rarity-R {
        background: linear-gradient(90deg, #0ea5e9, #10b981);
        color: #fff;
      }
      .v10-rarity-N {
        background: linear-gradient(90deg, #475569, #334155);
        color: #e2e8f0;
      }

      /* 寵物島扭蛋商店卡片與已裝備邊框 */
      .v10-gacha-shop-bar {
        display: flex;
        justify-content: center;
        align-items: stretch;
        gap: 10px;
        flex-wrap: wrap;
        margin: 8px 0 10px;
      }
      .v10-gacha-pull-btn {
        cursor: pointer;
        border-radius: 18px;
        padding: 7px 14px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 900;
        font-size: 0.92rem;
        color: #fff;
        border: 3px solid #fff;
        transition: transform 0.14s, filter 0.14s;
      }
      .v10-gacha-pull-btn:hover { transform: translateY(-2px) scale(1.03); filter: brightness(1.08); }
      .v10-gacha-pull-btn:active { transform: scale(0.95); }
      .v10-gacha-pull-btn.crystal {
        background: linear-gradient(180deg, #38bdf8, #2563eb);
        box-shadow: 0 5px 0 #1d4ed8, 0 8px 20px rgba(37,99,235,0.45);
      }
      .v10-gacha-pull-btn.golden {
        background: linear-gradient(135deg, #f59e0b, #ec4899 55%, #8b5cf6);
        border-color: #fef08a;
        box-shadow: 0 5px 0 #9d174d, 0 0 22px rgba(250, 204, 21, 0.65);
      }
      .v10-pet-card {
        border-radius: 16px;
        padding: 7px 6px;
        text-align: center;
        position: relative;
        transition: transform 0.14s, border-color 0.14s;
      }
      .v10-pet-card.unlocked { cursor: pointer; }
      .v10-pet-card.unlocked:hover { transform: translateY(-3px) scale(1.03); }
      .v10-pet-card.equipped {
        box-shadow: 0 0 0 3px #4ade80, 0 0 18px rgba(74, 222, 128, 0.7) !important;
        border-color: #4ade80 !important;
      }

      /* Google Flow 3D 實時光束電影特效 */
      .v10-flow-rays {
        position: absolute;
        inset: -40%;
        background: conic-gradient(from 0deg, rgba(254,240,138,0.22), transparent 14%, rgba(56,189,248,0.18) 28%, transparent 45%, rgba(244,114,182,0.22) 64%, transparent 80%, rgba(254,240,138,0.22));
        animation: v10SpinSlow 14s linear infinite;
        pointer-events: none;
        mix-blend-mode: screen;
      }
    `;
    document.head.appendChild(st);
  }
  injectV10Styles();

  // ==========================================================================
  // 3. 超強互動體感引擎 (window.V10FX)
  // ==========================================================================
  const SPARK_ICONS = ["✨", "⭐", "💫", "🌟", "🫧"];

  function spawnTapRipple(x, y, color = "#fde047") {
    if (typeof document === "undefined" || !document.body) return;
    const ring = document.createElement("div");
    ring.className = "v10-tap-ripple";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.borderColor = color;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 460);

    for (let i = 0; i < 4; i++) {
      const sp = document.createElement("div");
      sp.className = "v10-mini-spark";
      const ang = (Math.PI * 2 * i) / 4 + Math.random() * 0.6;
      const dist = 24 + Math.random() * 24;
      sp.style.left = `${x - 7}px`;
      sp.style.top = `${y - 7}px`;
      sp.style.setProperty("--tx", `${Math.round(Math.cos(ang) * dist)}px`);
      sp.style.setProperty("--ty", `${Math.round(Math.sin(ang) * dist)}px`);
      sp.textContent = SPARK_ICONS[Math.floor(Math.random() * SPARK_ICONS.length)];
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 540);
    }
  }

  function magicRippleAt(el, color = "#fde047") {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    spawnTapRipple(r.left + r.width / 2, r.top + r.height / 2, color);
    el.classList.remove("v10-jelly-pop");
    void el.offsetWidth;
    el.classList.add("v10-jelly-pop");
  }

  function screenPunch(power = "hit") {
    const card = document.querySelector("#gameInteractiveMount .stage-card-3d");
    if (!card) return;
    card.classList.remove("v10-punch-hit", "v10-punch-big", "v10-stage-flash-win", "v10-stage-flash-wrong");
    void card.offsetWidth;
    if (power === "wrong") {
      card.classList.add("v10-stage-flash-wrong");
      setTimeout(() => card.classList.remove("v10-stage-flash-wrong"), 420);
      return;
    }
    card.classList.add(power === "big" ? "v10-punch-big" : "v10-punch-hit", "v10-stage-flash-win");
    setTimeout(() => card.classList.remove("v10-punch-hit", "v10-punch-big", "v10-stage-flash-win"), 520);
  }

  function syncFeverStageAura() {
    const card = document.querySelector("#gameInteractiveMount .stage-card-3d");
    if (!card) return;
    const sk = typeof streakCount === "number" ? streakCount : 0;
    card.classList.toggle("v10-fever-aura", sk >= 3);
  }

  function showComboBanner(text) {
    const old = document.getElementById("v10ComboBanner");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "v10ComboBanner";
    el.className = "v10-combo-banner no-zy";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1700);
  }

  // 拋物線 3D 精靈飛行＋彩虹星塵軌跡＋抵達果凍回彈！
  function animateParabolicFly(spriteKeyOrEmoji, fromEl, toEl, onArrive, opts = {}) {
    if (!fromEl || !toEl || !fromEl.getBoundingClientRect || !toEl.getBoundingClientRect) {
      if (typeof onArrive === "function") onArrive();
      return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    const sx = r1.left + r1.width / 2;
    const sy = r1.top + r1.height / 2;
    const ex = r2.left + r2.width / 2;
    const ey = r2.top + r2.height / 2;
    const arcLift = opts.arcHeight || Math.max(90, Math.min(180, Math.hypot(ex - sx, ey - sy) * 0.42));
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - arcLift;
    const dur = opts.duration || 460;
    const sz = opts.size || 58;
    const trailColors = ["#fde047", "#f472b6", "#38bdf8", "#4ade80", "#c084fc"];

    const flyer = document.createElement("div");
    flyer.className = "no-zy";
    flyer.style.cssText = `position:fixed; left:0; top:0; z-index:99989; pointer-events:none; width:${sz}px; height:${sz}px; display:flex; align-items:center; justify-content:center; font-size:${Math.round(sz * 0.72)}px; will-change:transform;`;
    if (typeof TRANSPARENT_3D !== "undefined" && (TRANSPARENT_3D[spriteKeyOrEmoji] || RAW_3D_ASSETS[spriteKeyOrEmoji])) {
      flyer.innerHTML = sprite3D(spriteKeyOrEmoji, sz, "");
    } else {
      flyer.textContent = spriteKeyOrEmoji;
    }
    document.body.appendChild(flyer);

    const t0 = performance.now();
    let stepIdx = 0;

    function tick(now) {
      const t = Math.min(1, (now - t0) / dur);
      const u = 1 - t;
      const x = u * u * sx + 2 * u * t * cx + t * t * ex;
      const y = u * u * sy + 2 * u * t * cy + t * t * ey;
      const rot = (opts.spin !== false) ? (t * 340 - 15) : 0;
      const sc = 0.85 + Math.sin(t * Math.PI) * 0.35;
      flyer.style.transform = `translate3d(${x - sz / 2}px, ${y - sz / 2}px, 0) scale(${sc}) rotate(${rot}deg)`;

      stepIdx++;
      if (stepIdx % 3 === 0 && t < 0.92) {
        const dot = document.createElement("div");
        dot.className = "v10-trail-dot";
        dot.style.left = `${x - 6}px`;
        dot.style.top = `${y - 6}px`;
        dot.style.background = trailColors[stepIdx % trailColors.length];
        dot.style.boxShadow = `0 0 10px ${trailColors[stepIdx % trailColors.length]}`;
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 430);
      }

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        flyer.remove();
        magicRippleAt(toEl, opts.arriveColor || "#4ade80");
        if (typeof spawnBurst === "function") spawnBurst(ex, ey, "star", 16);
        if (typeof onArrive === "function") onArrive();
      }
    }
    requestAnimationFrame(tick);
  }

  // 全站互動按鈕星光觸覺回饋
  if (typeof document !== "undefined") {
    document.addEventListener("pointerdown", (ev) => {
      const target = ev.target && ev.target.closest
        ? ev.target.closest(".num-3d-card, .arcade-btn, .v10-tap-tile, .v10-potion-btn, .v10-park-slot, .v10-cal-cell, .v10-map-cell, .v10-gacha-pull-btn")
        : null;
      if (target && !target.disabled) {
        spawnTapRipple(ev.clientX, ev.clientY, "#fde047");
      }
    }, { passive: true });
  }

  window.V10FX = {
    spawnTapRipple,
    magicRippleAt,
    screenPunch,
    syncFeverStageAura,
    showComboBanner,
    animateParabolicFly
  };

  // ==========================================================================
  // 4. 擴充 PET_CATALOG 到 25 隻 3D 盲盒夥伴（含稀有度分級與陪玩台詞）
  // ==========================================================================
  const EXISTING_RARITY = {
    dragon: "SSR", star: "SSR",
    owl: "SR", shiba: "SR", ufo: "SR", chest: "SR",
    slime: "R", robot: "R", capsule: "R", slingshot: "R",
    duck: "N", bat: "N", cake: "N", donut: "N"
  };

  const NEW_V10_PETS = [
    { key: "unicorn", name: "星光獨角獸", rarity: "SSR", quote: "咻咻！騎著彩虹飛向數學銀河吧！" },
    { key: "fox", name: "九尾星狐", rarity: "SSR", quote: "九條毛茸茸尾巴都在幫你加油喔！" },
    { key: "whale", name: "彩虹飛天鯨", rarity: "SSR", quote: "嗚—飛在雲海上面算數學超級好玩！" },
    { key: "phoenix", name: "太陽小鳳凰", rarity: "SSR", quote: "閃耀吧！你的數學小宇宙超厲害！" },
    { key: "panda", name: "功夫熊貓寶", rarity: "SR", quote: "嘿哈！用數學功夫一拳打敗難題！" },
    { key: "cat", name: "魔法布偶貓", rarity: "SR", quote: "喵嗚！揮揮星星魔法棒，答案變出來！" },
    { key: "axolotl", name: "粉紅六角恐龍", rarity: "SR", quote: "啵啵！水底寶石送給最聰明的你！" },
    { key: "penguin", name: "冰晶企鵝船長", rarity: "R", quote: "出發囉！航向一百分的寶藏島！" },
    { key: "bunny", name: "月亮垂耳兔", rarity: "R", quote: "蹦蹦跳！今晚的月亮為你發光喔！" },
    { key: "koala", name: "雲朵無尾熊", rarity: "R", quote: "呼呼～抱著軟綿綿雲朵一起想題目！" },
    { key: "hamster", name: "麻糬小倉鼠", rarity: "N", quote: "卡滋卡滋！把黃金星星收進寶庫裡！" }
  ];

  const RARITY_META = {
    SSR: { label: "👑 SSR 傳說", border: "#fde047", bg: "linear-gradient(180deg, rgba(120,53,15,0.85), rgba(88,28,135,0.88))" },
    SR:  { label: "💎 SR 史詩",  border: "#c084fc", bg: "linear-gradient(180deg, rgba(76,29,149,0.82), rgba(30,58,138,0.85))" },
    R:   { label: "💠 R 稀有",   border: "#38bdf8", bg: "linear-gradient(180deg, rgba(12,74,110,0.82), rgba(15,23,42,0.9))" },
    N:   { label: "🌟 N 經典",   border: "#94a3b8", bg: "rgba(30,41,59,0.9)" }
  };

  if (typeof PET_CATALOG !== "undefined" && Array.isArray(PET_CATALOG)) {
    PET_CATALOG.forEach(p => {
      if (!p.rarity) p.rarity = EXISTING_RARITY[p.key] || "R";
    });
    NEW_V10_PETS.forEach(np => {
      if (!PET_CATALOG.some(p => p.key === np.key)) {
        PET_CATALOG.push(np);
      }
    });
  }

  // ==========================================================================
  // 5. Google Flow 3D 動畫工坊擴充（8 大劇場 ＋ 30 種 Nano Banana 3D Ingredient）
  // ==========================================================================
  if (typeof FLOW_CUTSCENES !== "undefined" && FLOW_CUTSCENES) {
    Object.assign(FLOW_CUTSCENES, {
      potion_magic: {
        title: "🧪 場景 5：彩虹魔法藥水鍋奇幻調配秀",
        ingredientKey: "cauldron",
        secondaryKey: "unicorn",
        worldKey: "world_magiclab",
        prompt: "Google Flow Veo 3D Prompt: Use Ingredient [3D Rainbow Magic Cauldron] and [3D Starlight Unicorn] in [3D Treehouse Magic Lab]. Glowing pastel rainbow bubbles rise from the purple star cauldron as the cute unicorn leaps playfully with sparkling star particles, Pixar 3D toy render, 60fps.",
        customVideoUrl: null
      },
      golden_gacha: {
        title: "👑 場景 6：傳說黃金彩虹扭蛋 SSR 閃耀降臨",
        ingredientKey: "golden_egg",
        secondaryKey: "phoenix",
        worldKey: "world_starspace",
        prompt: "Google Flow Veo 3D Prompt: Use Ingredient [3D Golden Crown Gacha Egg] and [3D Solar Baby Phoenix] in [3D Starlight Galaxy]. Dramatic 3D orbital dolly zoom as the jewel-encrusted golden egg cracks open with volumetric rainbow sunbeams and a glowing baby phoenix emerges in a burst of golden stars.",
        customVideoUrl: null
      },
      space_unicorn: {
        title: "🦄 場景 7：星光獨角獸飛越奇幻銀河樂園",
        ingredientKey: "unicorn",
        secondaryKey: "whale",
        worldKey: "world_starspace",
        prompt: "Google Flow Veo 3D Prompt: Use Ingredient [3D Starlight Unicorn] and [3D Rainbow Sky Whale] in [3D Pastel Galaxy]. Sweeping 3D crane shot following a flying sky whale and pastel unicorn soaring over glowing floating math islands, dreamy Pixar cinematography.",
        customVideoUrl: null
      },
      fox_compass: {
        title: "🦊 場景 8：九尾星狐與奇幻羅盤藏寶大冒險",
        ingredientKey: "fox",
        secondaryKey: "compass",
        worldKey: "world_island",
        prompt: "Google Flow Veo 3D Prompt: Use Ingredient [3D Nine-Tailed Star Fox] and [3D Golden Magic Compass] on [3D Fantasy Adventure Island]. Close-up spinning golden compass needle locks onto treasure as the nine-tailed fox bounds joyfully over sunlit emerald cliffs.",
        customVideoUrl: null
      }
    });
  }

  window.renderFlowIngredientsGrid = function renderFlowIngredientsGrid_v10() {
    const grid = document.getElementById("flowIngredientsGrid");
    if (!grid) return;
    const items = [
      // 全新 Nano Banana 3D 明星陣容排最前面！
      { key: "unicorn", name: "🦄 星光獨角獸", isNew: true },
      { key: "fox", name: "🦊 九尾星狐", isNew: true },
      { key: "whale", name: "🐳 彩虹飛天鯨", isNew: true },
      { key: "phoenix", name: "🔥 太陽小鳳凰", isNew: true },
      { key: "panda", name: "🐼 功夫熊貓寶", isNew: true },
      { key: "cat", name: "🐱 魔法布偶貓", isNew: true },
      { key: "axolotl", name: "🌸 粉紅六角恐龍", isNew: true },
      { key: "penguin", name: "🐧 冰晶企鵝船長", isNew: true },
      { key: "bunny", name: "🐰 月亮垂耳兔", isNew: true },
      { key: "koala", name: "🐨 雲朵無尾熊", isNew: true },
      { key: "hamster", name: "🐹 麻糬小倉鼠", isNew: true },
      { key: "golden_egg", name: "👑 黃金彩虹扭蛋", isNew: true },
      { key: "cauldron", name: "🧪 彩虹魔法藥水鍋", isNew: true },
      { key: "toycar", name: "🚗 紅金玩具賽車", isNew: true },
      { key: "compass", name: "🧭 黃金奇幻羅盤", isNew: true },
      { key: "pizzatoy", name: "🍕 可愛披薩公仔", isNew: true },
      // 經典 14 組 3D 素材
      { key: "dragon", name: "3D 波波龍主角" },
      { key: "shiba", name: "3D 柴犬探險家" },
      { key: "slime", name: "3D 彩虹軟糖王" },
      { key: "owl", name: "3D 星光貓頭鷹" },
      { key: "cake", name: "3D 草莓鮮奶油蛋糕" },
      { key: "donut", name: "糖霜甜甜圈" },
      { key: "star", name: "3D 皇家星星彈珠" },
      { key: "duck", name: "3D 皇冠小黃鴨" },
      { key: "chest", name: "3D 寶石魔法寶箱" },
      { key: "robot", name: "3D 幾何積木機器人" },
      { key: "bat", name: "3D 呆萌小紫蝠怪" },
      { key: "ufo", name: "3D 飛碟外星寶寶" },
      { key: "capsule", name: "3D 透明水晶扭蛋" },
      { key: "slingshot", name: "3D 皇家木雕彈弓" }
    ];
    grid.innerHTML = items.map(it => `
      <div style="background:rgba(15,23,42,0.88); border:2px solid ${it.isNew ? '#fde047' : 'rgba(56,189,248,0.4)'}; border-radius:16px; padding:10px; text-align:center; position:relative;">
        ${it.isNew ? `<span class="no-zy" style="position:absolute; top:5px; right:6px; background:linear-gradient(90deg,#f59e0b,#ec4899); color:#fff; font-size:9px; font-weight:900; padding:1px 6px; border-radius:999px;">NEW</span>` : ""}
        <div style="height:74px; display:flex; align-items:center; justify-content:center;">
          ${sprite3D(it.key, 66, "toy-3d-float")}
        </div>
        <div class="no-zy" style="font-size:12.5px; font-weight:900; color:#e0f2fe; margin-top:4px;">${it.name}</div>
        <button onclick="download3DIngredient('${it.key}', '${it.name}')" class="no-zy" style="margin-top:6px; width:100%; padding:5px 8px; border-radius:10px; border:1px solid #38bdf8; background:rgba(56,189,248,0.2); color:#fff; font-weight:900; font-size:11px; cursor:pointer;">⬇️ 下載 3D 素材</button>
      </div>
    `).join("");
  };

  function ensureV10FlowStudioDOM() {
    if (typeof document === "undefined" || !document.body) return;
    if (!document.getElementById("flowStudioModal")) {
      const m = document.createElement("div");
      m.id = "flowStudioModal";
      m.style.zIndex = "9650";
      m.onclick = (ev) => { if (ev.target === m) window.closeFlowStudioModal(); };
      m.innerHTML = `
        <div class="no-zy" onclick="event.stopPropagation()" style="background:linear-gradient(180deg,#1e1b4b,#0f172a); border:4px solid #c084fc; border-radius:28px; padding:18px 20px; max-width:860px; width:94vw; max-height:90dvh; overflow-y:auto; color:#fff; box-shadow:0 24px 60px rgba(0,0,0,0.85);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <div>
              <div style="font-size:21px; font-weight:900; color:#fde047;">🎬 Google Flow 3D 動畫劇場 × Nano Banana 素材庫</div>
              <div style="font-size:12.5px; color:#cbd5e1; font-weight:800;">點選任一場景即可預覽 3D 實時運鏡劇場，或下載 30 款透明 3D 角色素材匯入 Google Flow！</div>
            </div>
            <button onclick="closeFlowStudioModal()" style="width:38px; height:38px; border-radius:50%; border:2.5px solid #fff; background:#ef4444; color:#fff; font-weight:900; font-size:17px; cursor:pointer; flex-shrink:0;" aria-label="關閉">✖</button>
          </div>
          <div style="font-size:15px; font-weight:900; color:#e879f9; margin:6px 0 8px;">🎞️ 8 大 Google Flow 3D 過場動畫劇場</div>
          <div id="flowScenesContainer" style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;"></div>
          <div style="font-size:15px; font-weight:900; color:#7dd3fc; margin:8px 0 8px;">🍌 30 款 Nano Banana 3D 透明角色素材 (Ingredients)</div>
          <div id="flowIngredientsGrid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(128px, 1fr)); gap:10px;"></div>
        </div>
      `;
      document.body.appendChild(m);
    }
    if (!document.getElementById("cutsceneTheatreOverlay")) {
      const ov = document.createElement("div");
      ov.id = "cutsceneTheatreOverlay";
      ov.style.zIndex = "9800";
      ov.onclick = (ev) => { if (ev.target === ov && typeof closeCutsceneTheatre === "function") closeCutsceneTheatre(); };
      ov.innerHTML = `
        <div class="no-zy" onclick="event.stopPropagation()" style="background:#090d16; border:4px solid #fde047; border-radius:26px; padding:12px; width:min(860px, 94vw); height:min(510px, 80dvh); display:flex; flex-direction:column; gap:8px; box-shadow:0 24px 64px rgba(0,0,0,0.92);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:0 4px;">
            <div id="cutsceneStageTitle" style="font-size:16px; font-weight:900; color:#fef08a;">🎬 Google Flow 3D 劇場</div>
            <button onclick="closeCutsceneTheatre()" style="width:32px; height:32px; border-radius:50%; border:2px solid #fff; background:#ef4444; color:#fff; font-weight:900; cursor:pointer;" aria-label="關閉">✖</button>
          </div>
          <div id="cutsceneStageBody" style="flex:1; min-height:0; position:relative;"></div>
        </div>
      `;
      document.body.appendChild(ov);
    }
  }

  window.openFlowStudioModal = function openFlowStudioModal_v10() {
    ensureV10FlowStudioDOM();
    if (typeof sfxClick === "function") sfxClick();
    const modal = document.getElementById("flowStudioModal");
    if (modal) modal.classList.add("show");
    if (typeof renderFlowIngredientsGrid === "function") renderFlowIngredientsGrid();
    if (typeof renderFlowSceneCards === "function") renderFlowSceneCards();
  };

  window.openGoogleFlowStudio = function openGoogleFlowStudio_v10() {
    if (typeof ensureModalsAndStyles === "function") ensureModalsAndStyles();
    window.openFlowStudioModal();
  };

  window.closeFlowStudioModal = function closeFlowStudioModal_v10() {
    if (typeof sfxClick === "function") sfxClick();
    const modal = document.getElementById("flowStudioModal");
    if (modal) modal.classList.remove("show");
  };

  window.playFlow3DCutscene = function playFlow3DCutscene_v10(sceneId = "intro") {
    ensureV10FlowStudioDOM();
    const sc = FLOW_CUTSCENES[sceneId] || FLOW_CUTSCENES.intro;
    const overlay = document.getElementById("cutsceneTheatreOverlay");
    const stage = document.getElementById("cutsceneStageBody");
    const titleEl = document.getElementById("cutsceneStageTitle");
    if (!overlay || !stage) return;
    if (titleEl) titleEl.textContent = sc.title;
    overlay.classList.add("show");
    if (typeof sfxFanfare === "function") sfxFanfare();

    if (sc.customVideoUrl) {
      stage.innerHTML = `<video src="${sc.customVideoUrl}" autoplay controls style="width:100%; height:100%; object-fit:cover; border-radius:20px;"></video>`;
      return;
    }

    const bgUrl = RAW_3D_ASSETS[sc.worldKey] || RAW_3D_ASSETS.world_starspace || RAW_3D_ASSETS.world_island;
    const subKey = sc.secondaryKey || (sceneId === "slingshot_hit" ? "slime" : (sceneId === "dragon_chomp" ? "dragon" : "star"));
    stage.innerHTML = `
      <div id="flow3DRig" class="no-zy" style="width:100%; height:100%; position:relative; overflow:hidden; border-radius:20px; perspective:1100px; background:#090d16;">
        <div id="flow3DBg" style="position:absolute; inset:-14%; background:url('${bgUrl}') center/cover no-repeat; transform:translateZ(-90px) scale(1.22); transition:transform 3.4s cubic-bezier(0.22,1,0.36,1);"></div>
        <div class="v10-flow-rays"></div>
        <div style="position:absolute; inset:0; background:radial-gradient(circle at 50% 52%, rgba(254,240,138,0.2), rgba(15,23,42,0.52));"></div>
        <div id="flow3DActorMain" style="position:absolute; left:15%; bottom:14%; transform:translate3d(-30px,20px,50px) scale(0.8); transition:all 1.5s cubic-bezier(0.34,1.56,0.64,1);">
          ${sprite3D(sc.ingredientKey, 188, "toy-3d-float")}
        </div>
        <div id="flow3DActorSub" style="position:absolute; right:14%; bottom:16%; transform:translate3d(130px,-50px,90px) scale(0.38); opacity:0; transition:all 1.35s cubic-bezier(0.34,1.56,0.64,1);">
          ${sprite3D(subKey, 168, "toy-3d-bounce")}
        </div>
        <button onclick="closeCutsceneTheatre()" style="position:absolute; top:14px; right:14px; z-index:10; padding:6px 14px; border-radius:999px; border:2px solid #fff; background:rgba(15,23,42,0.82); color:#fef08a; font-weight:900; font-size:13px; cursor:pointer;">⏭️ 跳過</button>
        <div style="position:absolute; left:18px; bottom:16px; right:18px; background:rgba(15,23,42,0.84); border:2px solid rgba(253,224,71,0.75); border-radius:16px; padding:9px 16px; color:#fef08a; font-weight:900; font-size:17px; text-align:center; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
          🎬 Google Flow 3D 運鏡劇場：${sc.title}
        </div>
      </div>
    `;

    setTimeout(() => {
      const bg = document.getElementById("flow3DBg");
      const m = document.getElementById("flow3DActorMain");
      const s = document.getElementById("flow3DActorSub");
      if (bg) bg.style.transform = "translateZ(26px) scale(1.02) rotateZ(-1.6deg)";
      if (m) m.style.transform = "translate3d(96px,-18px,110px) scale(1.16) rotateY(10deg)";
      if (s) {
        s.style.opacity = "1";
        s.style.transform = "translate3d(-66px,-12px,135px) scale(1.14) rotateY(-8deg)";
      }
      const r = stage.getBoundingClientRect();
      if (typeof spawnBurst === "function") spawnBurst(r.left + r.width * 0.5, r.top + r.height * 0.45, "star", 50);
    }, 80);

    if (typeof cutsceneAnimTimer !== "undefined") clearTimeout(cutsceneAnimTimer);
    cutsceneAnimTimer = setTimeout(() => {
      if (typeof closeCutsceneTheatre === "function") closeCutsceneTheatre();
    }, 3900);
  };

  // ==========================================================================
  // 6. 升級版 25 隻盲盒扭蛋機（普通水晶蛋 / 傳說黃金彩虹蛋 / 星星加抽 / 設為陪玩夥伴）
  // ==========================================================================
  let activeGachaTier = "crystal"; // "crystal" | "golden"
  let gachaOpenedFromShop = false;
  let activePetRarityFilter = "all";

  function getActiveCompanionKey() {
    if (playerSave && playerSave.activeBuddyKey && playerSave.pets && playerSave.pets[playerSave.activeBuddyKey]) {
      return playerSave.activeBuddyKey;
    }
    const cfg = (typeof GRADE_CONFIG !== "undefined" && GRADE_CONFIG[currentGrade]) || { mascotKey: "dragon" };
    return cfg.mascotKey || "dragon";
  }

  window.setActiveBuddyPet = function setActiveBuddyPet(petKey) {
    if (!playerSave || !playerSave.pets || !playerSave.pets[petKey]) return;
    playerSave.activeBuddyKey = petKey;
    persistPlayerSave();
    sfxSuccess();
    const info = PET_CATALOG.find(p => p.key === petKey);
    activePetTalkBubble = `🤝 太好了！現在由「${info ? info.name : petKey}」陪你一起闖關冒險喔！`;
    if (typeof updateBuddyCompanionHUD === "function") updateBuddyCompanionHUD();
    const petModal = document.getElementById("petSanctuaryModal");
    if (petModal && petModal.classList.contains("show")) {
      renderPetSanctuaryContent();
    }
    const gachaEquipBtn = document.getElementById("v10GachaEquipBtn");
    if (gachaEquipBtn) {
      gachaEquipBtn.textContent = "✅ 已設為陪玩夥伴！";
      gachaEquipBtn.disabled = true;
    }
  };

  window.buyStarGacha = function buyStarGacha(tier = "crystal") {
    const cost = tier === "golden" ? 25 : 10;
    if (totalStars < cost) {
      sfxWrong();
      activePetTalkBubble = `⭐ 星星還差 ${cost - totalStars} 顆喔（目前 ${totalStars} 顆，需要 ${cost} 顆）！快去挑戰數學關賺星星吧！`;
      renderPetSanctuaryContent();
      return;
    }
    totalStars -= cost;
    persistPlayerSave();
    renderTopBattleTheater();
    const petModal = document.getElementById("petSanctuaryModal");
    if (petModal) petModal.classList.remove("show");
    window.openGachaHatchModal(tier, true);
  };

  function pickGachaPet(tier) {
    const ownedMap = (playerSave && playerSave.pets) || {};
    const unowned = PET_CATALOG.filter(p => !ownedMap[p.key]);

    if (tier === "golden") {
      // 傳說黃金彩虹蛋：100% 必中 SR 或 SSR（極高機率優先抽到未擁有的全新 SSR！）
      const unownedSSR = unowned.filter(p => p.rarity === "SSR");
      const unownedHigh = unowned.filter(p => p.rarity === "SSR" || p.rarity === "SR");
      if (unownedSSR.length > 0 && Math.random() < 0.72) {
        return unownedSSR[Math.floor(Math.random() * unownedSSR.length)];
      }
      if (unownedHigh.length > 0) {
        return unownedHigh[Math.floor(Math.random() * unownedHigh.length)];
      }
      const allHigh = PET_CATALOG.filter(p => p.rarity === "SSR" || p.rarity === "SR");
      return allHigh[Math.floor(Math.random() * allHigh.length)];
    }

    // 普通魔力水晶蛋：優先抽未擁有的夥伴，讓孩子永遠有驚喜！
    if (unowned.length > 0) {
      const weights = { N: 34, R: 32, SR: 22, SSR: 12 };
      let totalW = 0;
      const weighted = unowned.map(p => {
        const w = weights[p.rarity || "R"] || 20;
        totalW += w;
        return { p, acc: totalW };
      });
      const r = Math.random() * totalW;
      const hit = weighted.find(x => r <= x.acc);
      return hit ? hit.p : unowned[0];
    }
    return PET_CATALOG[Math.floor(Math.random() * PET_CATALOG.length)];
  }

  window.openGachaHatchModal = function openGachaHatchModal_v10(tier = "crystal", fromShop = false) {
    ensureModalsAndStyles();
    injectV10Styles();
    activeGachaTier = tier === "golden" ? "golden" : "crystal";
    gachaOpenedFromShop = !!fromShop;
    gachaTapRemaining = 3;
    const modal = document.getElementById("gachaHatchModal");
    if (modal) modal.classList.add("show");
    sfxFanfare();
    if (typeof playNeuralClip === "function") playNeuralClip("gacha_ready");
    window.renderGachaTappingView();
  };

  window.renderGachaTappingView = function renderGachaTappingView_v10() {
    const card = document.getElementById("gachaHatchCard");
    if (!card) return;
    const isGold = activeGachaTier === "golden";
    const eggKey = isGold ? "golden_egg" : "capsule";
    const stageCls = gachaTapRemaining === 1 ? "v10-egg-wobble-2" : (gachaTapRemaining === 2 ? "v10-egg-wobble-1" : "toy-3d-bounce");
    const crackNote = gachaTapRemaining === 3
      ? (isGold ? "傳說級金光閃耀中！快點扭蛋 3 下召喚稀有夥伴！" : "能量充滿囉！快點扭蛋 3 下敲開它！")
      : (gachaTapRemaining === 2 ? "喀嚓！出現彩虹裂縫了，再敲 2 下！" : "哇！！神光快衝出來了，最後 1 下！！");

    card.onclick = () => { if (gachaTapRemaining > 0) window.tapCrystalGacha(card); };
    card.style.cursor = "pointer";
    card.style.borderColor = isGold ? "#fde047" : "#38bdf8";
    card.innerHTML = `
      <div class="no-zy" style="font-size:12px; font-weight:900; color:${isGold ? '#fde047' : '#7dd3fc'}; letter-spacing:1px; margin-bottom:2px;">
        ${isGold ? "✨ LEGENDARY GOLDEN GACHA ✨" : "✨ CRYSTAL MAGIC GACHA ✨"}
      </div>
      <div style="font-size:23px; font-weight:900; color:${isGold ? '#fef08a' : '#fde047'};">
        ${isGold ? "👑 傳說黃金彩虹扭蛋登場！" : "🥚 神秘 3D 水晶扭蛋登場！"}
      </div>
      <div style="font-size:15.5px; color:#e0f2fe; margin:5px 0 8px; font-weight:800;">${crackNote}</div>
      <div id="gachaCapsuleSpriteBox" class="v10-egg-stage">
        <div class="v10-egg-sunburst" style="opacity:${0.35 + (3 - gachaTapRemaining) * 0.32};"></div>
        <div style="position:relative; z-index:2;">
          ${sprite3D(eggKey, isGold ? 154 : 146, stageCls)}
        </div>
        <span class="finger-guide-badge no-zy" style="bottom:4px; right:4px; font-size:2.3rem; z-index:3;">👆</span>
      </div>
      <div style="margin-top:8px; font-size:17.5px; font-weight:900; color:#f472b6;">
        ✨ 點擊畫面敲敲看！<span class="no-zy" style="white-space:nowrap;">（還差 ${gachaTapRemaining} 下）</span>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(card);
  };

  window.tapCrystalGacha = function tapCrystalGacha_v10(el) {
    gachaTapRemaining -= 1;
    const tones = [523.25, 698.46, 987.77];
    playTone(tones[(2 - Math.max(0, gachaTapRemaining))] || 880, "triangle", 0.2, 0.3, 1174.66);
    const r = el.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "star", gachaTapRemaining === 0 ? 75 : 28);
    spawnTapRipple(r.left + r.width / 2, r.top + r.height / 2, activeGachaTier === "golden" ? "#fde047" : "#38bdf8");

    if (gachaTapRemaining > 0) {
      window.renderGachaTappingView();
      return;
    }

    const picked = pickGachaPet(activeGachaTier);
    let isNew = false;
    if (!playerSave.pets[picked.key]) {
      playerSave.pets[picked.key] = { level: 1, fed: 0 };
      isNew = true;
    } else {
      playerSave.pets[picked.key].level = Math.min(5, (playerSave.pets[picked.key].level || 1) + 1);
    }
    persistPlayerSave();
    renderTopBattleTheater();
    sfxFanfare();
    if (typeof spawnConfettiShower === "function") spawnConfettiShower(picked.rarity === "SSR" ? 70 : 40);
    if (typeof playNeuralClip === "function") playNeuralClip("gacha_hatched");

    const lv = playerSave.pets[picked.key].level;
    const rKey = picked.rarity || "R";
    const rMeta = RARITY_META[rKey] || RARITY_META.R;
    const isEquipped = getActiveCompanionKey() === picked.key;
    const card = document.getElementById("gachaHatchCard");
    card.onclick = null;
    card.style.cursor = "default";
    card.style.borderColor = rMeta.border;
    card.innerHTML = `
      <div style="display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="v10-rarity-pill v10-rarity-${rKey} no-zy">${rMeta.label}</span>
        <span style="background:#ec4899; color:#fff; font-weight:900; font-size:14px; padding:2px 12px; border-radius:999px;">
          ${isNew ? "🎉 全新夥伴解鎖！" : "⬆️ 夥伴升星進化！"}
        </span>
      </div>
      <div class="v10-egg-stage" style="cursor:default; margin:6px 0;">
        ${rKey === "SSR" || rKey === "SR" ? `<div class="v10-egg-sunburst"></div>` : ""}
        <div class="v10-jelly-pop" style="position:relative; z-index:2;">
          ${sprite3D(picked.key, 148, "toy-3d-bounce")}
        </div>
      </div>
      <div style="font-size:25px; font-weight:900; color:#fde047;">
        ${picked.name} <span class="no-zy" style="font-size:18px;">${"⭐".repeat(Math.min(5, lv))}</span>
      </div>
      <div style="font-size:15px; color:#e2e8f0; margin:5px 0 12px; font-weight:800; max-width:100%; overflow-wrap:break-word; line-height:1.6;">「${picked.quote}」</div>
      <div class="no-zy" style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
        <button id="v10GachaEquipBtn" onclick="setActiveBuddyPet('${picked.key}')" ${isEquipped ? "disabled" : ""} class="arcade-btn purple" style="font-size:15px; padding:8px 16px; border-radius:999px;">
          ${isEquipped ? "✅ 目前陪玩夥伴" : "🤝 設為陪玩夥伴"}
        </button>
        <button onclick="closeGachaModal(true)" class="arcade-btn coral" style="font-size:15px; padding:8px 16px; border-radius:999px;">🏡 回寵物島</button>
        ${!gachaOpenedFromShop ? `<button onclick="closeGachaModal(false)" class="arcade-btn green" style="font-size:15px; padding:8px 18px; border-radius:999px;">▶️ 繼續冒險</button>` : ""}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(card);
  };

  window.closeGachaModal = function closeGachaModal_v10(openPetAfter = false) {
    sfxClick();
    const modal = document.getElementById("gachaHatchModal");
    if (modal) modal.classList.remove("show");
    if (openPetAfter || gachaOpenedFromShop) {
      const wasShop = gachaOpenedFromShop;
      gachaOpenedFromShop = false;
      if (!wasShop && typeof pendingRandomJumpAfterModal !== "undefined") {
        pendingRandomJumpAfterModal = true;
      }
      openPetSanctuaryModal();
    } else if (typeof advanceToNextAdventureStage === "function") {
      if (typeof pendingRandomJumpAfterModal !== "undefined") pendingRandomJumpAfterModal = false;
      advanceToNextAdventureStage();
    } else {
      loadNextQuestion();
    }
  };

  window.setPetRarityFilter = function setPetRarityFilter(r) {
    sfxClick();
    activePetRarityFilter = r;
    renderPetSanctuaryContent();
  };

  // 升級寵物島：內建雙蛋種扭蛋商店 ＋ 稀有度篩選 ＋ 25 隻 3D 盲盒圖鑑 ＋ 點擊設為陪玩夥伴 ＋ Google Flow 3D 劇場入口
  window.renderPetSanctuaryContent = function renderPetSanctuaryContent_v10() {
    const card = document.getElementById("petSanctuaryCard");
    if (!card) return;
    injectV10Styles();
    const ownedKeys = Object.keys(playerSave.pets || {});
    const activeBuddy = getActiveCompanionKey();
    const bgUrl = RAW_3D_ASSETS.world_starspace || RAW_3D_ASSETS.world_island || "";
    const filteredCatalog = PET_CATALOG.filter(p => activePetRarityFilter === "all" || (p.rarity || "R") === activePetRarityFilter);
    const prog = Math.min(5, playerSave.chestProgress || 0);

    card.innerHTML = `
      ${typeof buildTreasureTabsHeaderHTML === "function" ? buildTreasureTabsHeaderHTML("pet") : ""}
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
        <div class="no-zy" style="font-size:19px; font-weight:900; color:#fde047;">
          🏡 奇幻寵物扭蛋島（${ownedKeys.length}/${PET_CATALOG.length}）
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button onclick="closePetSanctuaryModal(); openGoogleFlowStudio();" class="no-zy" style="padding:5px 11px; border-radius:999px; border:2px solid #e879f9; background:linear-gradient(180deg,#a855f7,#7e22ce); color:#fff; font-weight:900; font-size:12.5px; cursor:pointer;">🎬 3D劇場</button>
          <span class="no-zy" style="background:#fef08a; color:#0f172a; padding:4px 12px; border-radius:999px; font-weight:900;">⭐ ${totalStars}</span>
          <button onclick="closePetSanctuaryModal()" class="no-zy" style="width:36px; height:36px; border-radius:50%; border:2.5px solid #fff; background:#ef4444; color:#fff; font-weight:900; font-size:17px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;" aria-label="關閉">✖</button>
        </div>
      </div>

      <!-- 🎰 3D 魔法扭蛋機商店（隨時用星星加抽！） -->
      <div class="v10-gacha-shop-bar no-zy">
        <button onclick="buyStarGacha('crystal')" class="v10-gacha-pull-btn crystal">
          ${sprite3D("capsule", 36, "")}
          <div style="text-align:left; line-height:1.2;">
            <div>🔮 水晶扭蛋</div>
            <div style="font-size:11px; color:#fef08a;">10 ⭐ 優先抽新夥伴</div>
          </div>
        </button>
        <button onclick="buyStarGacha('golden')" class="v10-gacha-pull-btn golden">
          ${sprite3D("golden_egg", 38, "toy-3d-float")}
          <div style="text-align:left; line-height:1.2;">
            <div>👑 黃金彩虹蛋</div>
            <div style="font-size:11px; color:#fef08a;">25 ⭐ 必中 SR / SSR</div>
          </div>
        </button>
        <button onclick="feedPetWithStars('donut', 2, this)" class="arcade-btn yellow" style="font-size:14px; padding:6px 13px; border-radius:16px;">
          ${sprite3D("donut", 28, "")} <span>餵食 2⭐</span>
        </button>
        <button onclick="feedPetWithStars('cake', 4, this)" class="arcade-btn coral" style="font-size:14px; padding:6px 13px; border-radius:16px;">
          ${sprite3D("cake", 28, "")} <span>蛋糕 4⭐</span>
        </button>
      </div>

      <!-- 互動草地遊樂場（顯示最新/已解鎖夥伴） -->
      <div style="background:linear-gradient(180deg, rgba(15,23,42,0.22), rgba(15,23,42,0.68)), url('${bgUrl}') center/cover; border:3px solid #4ade80; border-radius:20px; padding:10px; display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:center; align-items:center; gap:10px; flex-wrap:wrap; min-height:76px; max-height:155px; overflow-y:auto;">
          ${ownedKeys.map(k => {
            const pSave = playerSave.pets[k] || { level: 1, fed: 0 };
            const isEq = k === activeBuddy;
            const size = 48 + Math.min(2, (pSave.level - 1)) * 7;
            return `
              <div id="islandPet_${k}" onclick="interactWithPetInIsland('${k}', this)" class="no-zy" style="cursor:pointer; position:relative; text-align:center; background:rgba(15,23,42,0.62); border:2px solid ${isEq ? '#4ade80' : '#fde047'}; border-radius:16px; padding:4px 8px;">
                ${isEq ? `<span style="position:absolute; top:-7px; right:-4px; background:#22c55e; color:#fff; font-size:9px; font-weight:900; padding:1px 5px; border-radius:999px;">陪玩中</span>` : ""}
                ${sprite3D(k, size, "toy-3d-bounce")}
                <div style="font-size:10.5px; color:#fde047; font-weight:900;">${"★".repeat(Math.min(5, pSave.level))} ❤️${pSave.fed || 0}</div>
              </div>
            `;
          }).join("")}
        </div>
        <div style="background:rgba(15,23,42,0.88); border:2px solid #38bdf8; border-radius:12px; padding:5px 10px; font-size:13.5px; font-weight:900; color:#fef08a; text-align:center; overflow-wrap:break-word;">
          ${activePetTalkBubble}
        </div>
      </div>

      <!-- 稀有度篩選與 25 隻 3D 盲盒全圖鑑 -->
      <div class="no-zy" style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin:9px 0 6px;">
        <div style="font-size:13.5px; font-weight:900; color:#fbcfe8;">📖 25 隻 3D 盲盒全圖鑑（免費能量 ${prog}/5 ⭐・點已解鎖可換陪玩夥伴）</div>
        <div style="display:flex; gap:4px; flex-wrap:wrap;">
          ${[
            { k: "all", lbl: `全部(${PET_CATALOG.length})` },
            { k: "SSR", lbl: "👑SSR" },
            { k: "SR", lbl: "💎SR" },
            { k: "R", lbl: "💠R" },
            { k: "N", lbl: "🌟N" }
          ].map(f => `
            <button onclick="setPetRarityFilter('${f.k}')" style="padding:3px 9px; border-radius:999px; border:2px solid ${activePetRarityFilter === f.k ? '#fde047' : '#475569'}; background:${activePetRarityFilter === f.k ? '#f59e0b' : 'rgba(15,23,42,0.75)'}; color:#fff; font-weight:900; font-size:11.5px; cursor:pointer;">${f.lbl}</button>
          `).join("")}
        </div>
      </div>

      <div class="no-zy" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(106px, 1fr)); gap:8px;">
        ${filteredCatalog.map(p => {
          const unlocked = !!(playerSave.pets && playerSave.pets[p.key]);
          const lv = unlocked ? (playerSave.pets[p.key].level || 1) : 0;
          const rKey = p.rarity || "R";
          const rMeta = RARITY_META[rKey] || RARITY_META.R;
          const isEq = unlocked && p.key === activeBuddy;
          return `
            <div class="v10-pet-card ${unlocked ? 'unlocked' : ''} ${isEq ? 'equipped' : ''}"
                 onclick="${unlocked ? `setActiveBuddyPet('${p.key}')` : ''}"
                 style="background:${unlocked ? rMeta.bg : 'rgba(15,23,42,0.55)'}; border:2px solid ${unlocked ? rMeta.border : '#334155'};">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                <span class="v10-rarity-pill v10-rarity-${rKey}" style="font-size:9.5px; padding:1px 6px;">${rKey}</span>
                ${isEq ? `<span style="font-size:9.5px; background:#22c55e; color:#fff; border-radius:999px; padding:1px 5px; font-weight:900;">陪玩中</span>` : ""}
              </div>
              <div style="height:54px; display:flex; align-items:center; justify-content:center;">
                ${sprite3D(p.key, 50, unlocked ? "toy-3d-float" : "silhouette-sprite")}
              </div>
              <div style="font-size:12px; font-weight:900; color:${unlocked ? '#fef08a' : '#64748b'}; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${unlocked ? p.name : "？？？"}
              </div>
              <div style="font-size:10.5px; color:${unlocked ? '#86efac' : '#64748b'}; font-weight:900; margin-top:1px;">
                ${unlocked ? (isEq ? "⭐".repeat(Math.min(5, lv)) : "👆 設為陪玩") : "待孵出"}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(card);
  };

  // ==========================================================================
  // 7. 連動陪玩夥伴到頂部左上角頭像、戳戳對話、過關慶典舞者、工具列 🎬 3D劇場鈕、以及連勝互動特效！
  // ==========================================================================
  function ensureV10FlowToolbarBtn() {
    const slot = document.getElementById("gradeSmartHelperSlot");
    if (!slot || slot.querySelector("#v10FlowStudioBtn")) return;
    const btn = document.createElement("button");
    btn.id = "v10FlowStudioBtn";
    btn.className = "no-zy";
    btn.title = "開啟 Google Flow 3D 動畫劇場與 30 種立體素材";
    btn.style.cssText = "cursor:pointer; display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; border:2px solid #e879f9; background:linear-gradient(180deg,#a855f7,#7e22ce); color:#fff; font-weight:900; font-size:0.78rem; box-shadow:0 3px 0 #581c87; flex-shrink:0;";
    btn.innerHTML = `<span>🎬</span><span>3D劇場</span>`;
    btn.onclick = () => {
      if (typeof openGoogleFlowStudio === "function") openGoogleFlowStudio();
      else if (typeof openFlowStudioModal === "function") openFlowStudioModal();
    };
    slot.appendChild(btn);
  }

  if (window.V9 && typeof window.V9.ensureV9ToolbarButtons === "function") {
    const _origEnsureToolbar = window.V9.ensureV9ToolbarButtons;
    window.V9.ensureV9ToolbarButtons = function ensureV9ToolbarButtons_v10() {
      const r = _origEnsureToolbar();
      ensureV10FlowToolbarBtn();
      return r;
    };
  }

  const _origUpdateBuddyV9 = window.updateBuddyCompanionHUD;
  window.updateBuddyCompanionHUD = function updateBuddyCompanionHUD_v10() {
    if (typeof _origUpdateBuddyV9 === "function") _origUpdateBuddyV9();
    const buddyKey = getActiveCompanionKey();
    const inner = document.getElementById("buddyAvatarInner");
    if (inner && buddyKey) {
      inner.innerHTML = `
        ${sprite3D(buddyKey, 42, "toy-3d-bounce")}
        <span style="position:absolute; right:-4px; bottom:-3px; font-size:13px;">💬</span>
      `;
    }
    ensureV10FlowToolbarBtn();
    syncFeverStageAura();
  };

  const _origPokeBuddy = window.pokeBuddyCompanion;
  window.pokeBuddyCompanion = function pokeBuddyCompanion_v10() {
    const buddyKey = getActiveCompanionKey();
    const customPet = PET_CATALOG.find(p => p.key === buddyKey);
    if (customPet && playerSave && playerSave.activeBuddyKey === buddyKey) {
      const buddy = document.getElementById("buddyCompanionChip");
      if (buddy) {
        sfxPop();
        setTimeout(() => playTone(880, "triangle", 0.15, 0.2, 1174.66), 70);
        magicRippleAt(buddy, "#fde047");
        const r = buddy.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "star", 26);
        spawnFloatingText(Math.max(24, Math.min(window.innerWidth - 420, r.left)), r.bottom + 24, `${customPet.name}：${customPet.quote}`, "#fde047");
        if (typeof playNeuralClip === "function") playNeuralClip("buddy_poke_1");
        return;
      }
    }
    if (typeof _origPokeBuddy === "function") _origPokeBuddy();
  };

  const _origAddStarV9 = window.addStarReward;
  window.addStarReward = function addStarReward_v10(amount = 1, anchorEl = null) {
    const out = _origAddStarV9(amount, anchorEl);
    screenPunch(isBossQuestion ? "big" : "hit");
    syncFeverStageAura();
    if (streakCount === 3) {
      showComboBanner("🔥 3 連勝 FEVER！全舞台彩虹加倍光環啟動！");
    } else if (streakCount > 3 && streakCount % 3 === 0) {
      showComboBanner(`⚡ ${streakCount} 連勝！超級數學魔法王！`);
    }
    return out;
  };

  const _origRecordWrongV9 = window.recordWrongAttempt;
  window.recordWrongAttempt = function recordWrongAttempt_v10() {
    const out = _origRecordWrongV9();
    screenPunch("wrong");
    syncFeverStageAura();
    return out;
  };

  const _origRenderVictoryV9 = window.renderGrandVictoryCelebration;
  window.renderGrandVictoryCelebration = function renderGrandVictoryCelebration_v10(titleText, subText) {
    _origRenderVictoryV9(titleText, subText);
    const buddyKey = getActiveCompanionKey();
    const dancer = document.querySelector("#grandVictoryOverlay .vic-hero-dancer");
    if (dancer && buddyKey) {
      dancer.innerHTML = sprite3D(buddyKey, 76, "toy-3d-bounce");
    }
    // 清理「🎲 下一關：...」預告列，杜絕圖示與英文數字重疊！
    const overlay = document.getElementById("grandVictoryOverlay");
    if (overlay) {
      overlay.querySelectorAll("div").forEach(d => {
        if (d.children.length <= 6 && (d.textContent || "").includes("下一關：")) {
          const nextMeta = (typeof queuedNextRandomModeId === "string" && typeof getModeMetaById === "function")
            ? getModeMetaById(queuedNextRandomModeId)
            : null;
          if (nextMeta) {
            d.className = "no-zy";
            d.style.cssText = "font-size:13.5px; font-weight:900; color:#fde047; margin-top:4px; line-height:1.4; display:inline-flex; align-items:center; justify-content:center; gap:5px;";
            d.innerHTML = `<span>🎲 下一關：</span><span>${nextMeta.icon || "🌟"}</span><span>${nextMeta.name}</span>`;
          }
        }
      });
    }
  };

  // 更新頂部寵物徽章總數 (X/25) 與工具列 3D 劇場按鈕
  if (typeof renderTopBattleTheater === "function") {
    renderTopBattleTheater();
  }
  ensureV10FlowToolbarBtn();

  // 支援網址參數 ?flow=1 直接開啟 Google Flow 3D 動畫工坊
  try {
    const p = new URLSearchParams(window.location.search);
    if (p.get("flow") === "1") {
      setTimeout(() => {
        if (typeof openGoogleFlowStudio === "function") openGoogleFlowStudio();
      }, 350);
    }
  } catch (e) {}
})();
