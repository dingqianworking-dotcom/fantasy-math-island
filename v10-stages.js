/* ============================================================================
 * 🌈 奇幻數學冒險島 v10.0 — 6 大全新高互動 Nano Banana 3D 課綱關卡 (v10-stages.js)
 * 🐣 中班 K2：
 *   1. k2_potion   🧪 彩虹魔法藥水鍋（倒藥水合成 / 形狀餅乾機 / 對稱蝴蝶翅膀）
 *   2. k2_parking  🚗 玩具停車場（上下左右方位停車 / 數字鄰居車位 / 車庫大小配對）
 * 🐕 小一 G1：
 *   3. g1_balance       ⚖️ 魔法天平實驗室（動手放寶石平衡 / 神秘箱反推 / 等值算式配對）
 *   4. g1_treasure_map  🗺️ 藏寶圖大冒險（4×4方位尋寶 / 20以內湊十魔法橋 / 動物直條圖）
 * 🦉 小二 G2：
 *   5. g2_calendar  📅 奇幻月曆時光機（月曆點選第N個星期X / ±7天推算 / 大小月密碼 / 頭尾天數）
 *   6. g2_fraction  🍕 分數平分廚房（互動披薩塗色 / 單位分數比大小 / 平分小裁判 / 餅乾平分裝袋）
 * ============================================================================ */
(function initV10Stages() {
  if (window.__v10StagesLoaded) return;
  window.__v10StagesLoaded = true;

  const V9 = window.V9;
  if (!V9) return;
  const { shuffle, randInt, pickOne, buildNumberOptions, buildK2WindowOptions, drawSubtype, generateUnique, renderTypeBadgeHTML } = V9;

  // ==========================================================================
  // 1. 註冊 6 大新關卡到 GRADE_CONFIG、世界背景、3D 圖示與題型總數
  // ==========================================================================
  const NEW_MODES_BY_GRADE = {
    k2: [
      { id: "k2_potion", icon: "🧪", name: "彩虹魔法藥水鍋", badge: "✨新互動", scope: "new" },
      { id: "k2_parking", icon: "🚗", name: "玩具停車場", badge: "✨新互動", scope: "new" }
    ],
    g1: [
      { id: "g1_balance", icon: "⚖️", name: "魔法天平實驗室", badge: "✨新關卡", scope: "final" },
      { id: "g1_treasure_map", icon: "🗺️", name: "藏寶圖大冒險", badge: "✨新關卡", scope: "midterm" }
    ],
    g2: [
      { id: "g2_calendar", icon: "📅", name: "奇幻月曆時光機", badge: "✨新關卡", scope: "final" },
      { id: "g2_fraction", icon: "🍕", name: "分數平分廚房", badge: "✨新關卡", scope: "final" }
    ]
  };

  if (typeof GRADE_CONFIG !== "undefined" && GRADE_CONFIG) {
    Object.entries(NEW_MODES_BY_GRADE).forEach(([gKey, list]) => {
      const modes = GRADE_CONFIG[gKey] && GRADE_CONFIG[gKey].modes;
      if (!Array.isArray(modes)) return;
      // 插入到最前面或街機之前，讓孩子一打開選關或頂部按鈕就馬上看到全新互動關卡！
      list.slice().reverse().forEach(m => {
        if (!modes.some(x => x.id === m.id)) {
          modes.unshift(m);
        }
      });
    });
  }

  if (typeof MODE_WORLD_SCENE_MAP !== "undefined" && MODE_WORLD_SCENE_MAP) {
    Object.assign(MODE_WORLD_SCENE_MAP, {
      k2_potion: "world_magiclab",
      k2_parking: "world_carnival",
      g1_balance: "world_magiclab",
      g1_treasure_map: "world_island",
      g2_calendar: "world_starspace",
      g2_fraction: "world_kitchen"
    });
  }

  if (typeof MODE_3D_ICON_MAP !== "undefined" && MODE_3D_ICON_MAP) {
    Object.assign(MODE_3D_ICON_MAP, {
      k2_potion: "cauldron",
      k2_parking: "toycar",
      g1_balance: "star",
      g1_treasure_map: "compass",
      g2_calendar: "owl",
      g2_fraction: "pizzatoy"
    });
  }

  Object.assign(V9.UNIT_TYPE_COUNTS, {
    k2_potion: 3,
    k2_parking: 3,
    g1_balance: 3,
    g1_treasure_map: 3,
    g2_calendar: 4,
    g2_fraction: 4
  });

  // ==========================================================================
  // 2. 注入 v10 新關卡專屬高質感互動樣式（完美適配 1280×712 ＋ 注音開啟）
  // ==========================================================================
  function injectV10StageStyles() {
    if (document.getElementById("v10StageStyles")) return;
    const st = document.createElement("style");
    st.id = "v10StageStyles";
    st.textContent = `
      .v10-stage-title {
        font-size: clamp(1.06rem, 2.2vw, 1.32rem);
        font-weight: 900;
        color: #fef08a;
        text-align: center;
        margin-bottom: 6px;
        line-height: 1.45;
      }
      .v10-potion-btn {
        cursor: pointer;
        border: 3px solid #fff;
        border-radius: 20px;
        padding: 8px 14px;
        color: #fff;
        font-weight: 900;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        min-width: 112px;
        transition: transform 0.14s, opacity 0.2s, filter 0.14s;
        box-shadow: 0 6px 0 rgba(15,23,42,0.55), 0 10px 20px rgba(0,0,0,0.35);
      }
      .v10-potion-btn:hover:not(:disabled) { transform: translateY(-3px) scale(1.04); filter: brightness(1.08); }
      .v10-potion-btn:active:not(:disabled) { transform: scale(0.95); }
      .v10-potion-btn:disabled { opacity: 0.45; cursor: default; transform: scale(0.94); }

      .v10-park-slot {
        cursor: pointer;
        border-radius: 16px;
        border: 3px dashed #94a3b8;
        background: rgba(15, 23, 42, 0.72);
        min-height: 76px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        color: #e2e8f0;
        font-weight: 900;
        transition: transform 0.14s, border-color 0.14s, background 0.14s;
      }
      .v10-park-slot:hover { transform: scale(1.04); border-color: #fde047; background: rgba(30, 58, 138, 0.65); }
      .v10-park-slot.correct { border: 3px solid #4ade80; background: rgba(20, 83, 45, 0.75); }
      .v10-park-slot.wrong { border: 3px solid #f87171; background: rgba(127, 29, 29, 0.65); }

      /* 物理天平樑 */
      .v10-beam-wrap {
        position: relative;
        width: min(560px, 94vw);
        height: 158px;
        margin: 4px auto 6px;
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      .v10-beam-bar {
        position: absolute;
        top: 66px;
        left: 50%;
        width: 82%;
        height: 12px;
        margin-left: -41%;
        border-radius: 999px;
        background: linear-gradient(90deg, #f59e0b, #fde047, #f59e0b);
        border: 2.5px solid #fff;
        box-shadow: 0 5px 14px rgba(0,0,0,0.45);
        transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .v10-beam-pan {
        position: absolute;
        top: -54px;
        width: 146px;
        min-height: 54px;
        border-radius: 14px 14px 24px 24px;
        border: 3px solid #fef08a;
        background: rgba(15, 23, 42, 0.88);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 5px 7px;
        box-shadow: 0 8px 18px rgba(0,0,0,0.45);
      }
      .v10-beam-pan.left { left: -12px; }
      .v10-beam-pan.right { right: -12px; }
      .v10-beam-pivot {
        width: 0; height: 0;
        border-left: 26px solid transparent;
        border-right: 26px solid transparent;
        border-bottom: 84px solid #38bdf8;
        filter: drop-shadow(0 4px 10px rgba(0,0,0,0.45));
      }

      /* 4x4 藏寶地圖格網 */
      .v10-map-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(56px, 72px));
        gap: 6px;
        justify-content: center;
        margin: 6px auto;
      }
      .v10-map-cell {
        cursor: pointer;
        height: 58px;
        border-radius: 14px;
        border: 2.5px solid rgba(148, 163, 184, 0.55);
        background: linear-gradient(180deg, rgba(16, 185, 129, 0.25), rgba(15, 23, 42, 0.8));
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        transition: transform 0.13s, border-color 0.13s, background 0.13s;
      }
      .v10-map-cell:hover { transform: scale(1.06); border-color: #fde047; background: rgba(56, 189, 248, 0.35); }
      .v10-map-cell.start { border-color: #38bdf8; background: rgba(14, 116, 144, 0.55); }
      .v10-map-cell.hit { border-color: #4ade80; background: rgba(22, 163, 74, 0.65); }

      /* 互動月曆格 */
      .v10-cal-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(38px, 50px));
        gap: 4px;
        justify-content: center;
        background: rgba(15, 23, 42, 0.84);
        border: 3px solid #38bdf8;
        border-radius: 18px;
        padding: 8px 10px;
        margin: 4px auto;
        width: fit-content;
      }
      .v10-cal-hd {
        text-align: center;
        font-size: 12px;
        font-weight: 900;
        padding: 2px 0;
        border-radius: 6px;
        color: #bae6fd;
      }
      .v10-cal-hd.sun { color: #fca5a5; }
      .v10-cal-hd.sat { color: #86efac; }
      .v10-cal-cell {
        cursor: pointer;
        height: 36px;
        border-radius: 10px;
        border: 2px solid rgba(148, 163, 184, 0.35);
        background: rgba(30, 41, 59, 0.88);
        color: #f8fafc;
        font-weight: 900;
        font-size: 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1;
        transition: transform 0.12s, background 0.12s, border-color 0.12s;
      }
      .v10-cal-cell:hover:not(.empty) { transform: scale(1.08); border-color: #fde047; background: rgba(56, 189, 248, 0.45); }
      .v10-cal-cell.empty { cursor: default; background: transparent; border-color: transparent; }
      .v10-cal-cell.mark { border-color: #fde047; background: linear-gradient(180deg, rgba(245,158,11,0.55), rgba(180,83,9,0.7)); color: #fef08a; }
      .v10-cal-cell.range { border-color: #f472b6; background: rgba(190, 24, 93, 0.55); color: #fff; }
      .v10-cal-cell.win { border-color: #4ade80; background: #16a34a; color: #fff; }

      /* 披薩與分數互動卡片 */
      .v10-tap-tile {
        cursor: pointer;
        border-radius: 18px;
        border: 3px solid #38bdf8;
        background: rgba(15, 23, 42, 0.84);
        padding: 9px 14px;
        color: #fff;
        font-weight: 900;
        transition: transform 0.14s, border-color 0.14s, background 0.14s;
      }
      .v10-tap-tile:hover { transform: translateY(-2px) scale(1.04); border-color: #fde047; }
      .v10-tap-tile:active { transform: scale(0.95); }
    `;
    document.head.appendChild(st);
  }
  injectV10StageStyles();

  // 小幫手：安全渲染並自動補上注音與連擊光環
  function mountStageHTML(html) {
    const mount = document.getElementById("gameInteractiveMount") || document.getElementById("gameArena");
    if (!mount) return null;
    mount.innerHTML = html;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
    if (window.V10FX) window.V10FX.syncFeverStageAura();
    return mount;
  }

  // ==========================================================================
  // 🐣 關卡 1：k2_potion — 🧪 彩虹魔法藥水鍋（3 種高互動題型）
  // ==========================================================================
  window.initK2Potion = function initK2Potion() {
    const sub = drawSubtype("k2_potion", ["pour_mix", "shape_oven", "butterfly_sym"]);

    if (sub === "pour_mix") {
      const q = generateUnique("k2_potion", () => {
        const a = randInt(1, 4);
        const b = randInt(1, Math.min(4, 7 - a));
        const ans = a + b;
        const flavors = shuffle([
          { name: "草莓紅藥水", icon: "🍓", bg: "linear-gradient(180deg,#f43f5e,#be123c)", glow: "#fb7185" },
          { name: "藍莓藍藥水", icon: "🫐", bg: "linear-gradient(180deg,#38bdf8,#1d4ed8)", glow: "#38bdf8" },
          { name: "檸檬黃藥水", icon: "🍋", bg: "linear-gradient(180deg,#d97706,#92400e)", glow: "#fde047" },
          { name: "葡萄紫藥水", icon: "🍇", bg: "linear-gradient(180deg,#c084fc,#7e22ce)", glow: "#c084fc" }
        ]);
        return {
          subType: "pour_mix",
          v9TypeTag: "倒藥水合成",
          v9Interactive: true,
          a, b, ans,
          f1: flavors[0], f2: flavors[1],
          poured1: false, poured2: false,
          options: buildK2WindowOptions(ans, 2, 8, 3)
        };
      }, c => `pour:${c.a}+${c.b}`);
      currentQuestion = q;
      renderK2PotionPour();
      speakText(`魔法藥水鍋開張囉！先點兩個藥水瓶，把 ${q.a} 滴和 ${q.b} 滴倒進魔法鍋，再算算一共變出幾滴彩虹藥水！`, "__tts__");
      return;
    }

    if (sub === "shape_oven") {
      const SHAPES = [
        { id: "circle", name: "圓形", color: "#38bdf8", svg: `<circle cx="24" cy="24" r="18" fill="#38bdf8" stroke="#fff" stroke-width="3"/>` },
        { id: "tri", name: "三角形", color: "#fb7185", svg: `<polygon points="24,5 43,40 5,40" fill="#fb7185" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` },
        { id: "sq", name: "正方形", color: "#facc15", svg: `<rect x="7" y="7" width="34" height="34" rx="5" fill="#facc15" stroke="#fff" stroke-width="3"/>` },
        { id: "star", name: "星形", color: "#c084fc", svg: `<polygon points="24,4 29,17 43,17 32,26 36,40 24,32 12,40 16,26 5,17 19,17" fill="#c084fc" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>` }
      ];
      const q = generateUnique("k2_potion", () => {
        const picked = shuffle(SHAPES);
        const target = picked[0];
        const need = randInt(2, 4);
        const cookies = [];
        for (let i = 0; i < need; i++) cookies.push({ id: `t${i}`, shape: target, used: false });
        for (let i = 0; i < 4; i++) cookies.push({ id: `d${i}`, shape: picked[1 + (i % 3)], used: false });
        return {
          subType: "shape_oven",
          v9TypeTag: "形狀餅乾機",
          v9Interactive: true,
          target, need, count: 0,
          cookies: shuffle(cookies)
        };
      }, c => `shape:${c.target.id}:${c.need}`);
      currentQuestion = q;
      renderK2PotionShape();
      speakText(`魔法鍋想吃 ${q.need} 塊${q.target.name}餅乾！請點點看，把全部 ${q.need} 塊${q.target.name}餅乾丟進鍋子裡！`, "__tts__");
      return;
    }

    // butterfly_sym: 對稱魔法蝴蝶翅膀補星
    const q = generateUnique("k2_potion", () => {
      const need = randInt(2, 5);
      return {
        subType: "butterfly_sym",
        v9TypeTag: "對稱蝴蝶翅",
        v9Interactive: true,
        need,
        slots: [false, false, false, false, false, false],
        colors: ["#fde047", "#f472b6", "#38bdf8", "#4ade80", "#c084fc", "#fb923c"]
      };
    }, c => `bf:${c.need}`);
    currentQuestion = q;
    renderK2ButterflySym();
    speakText(`彩虹蝴蝶左邊翅膀有 ${q.need} 顆星星！請點點右邊翅膀，補上剛剛好一樣多的 ${q.need} 顆星星，再按起飛按鈕！`, "__tts__");
  };

  function renderK2PotionPour() {
    const q = currentQuestion;
    const curDrops = (q.poured1 ? q.a : 0) + (q.poured2 ? q.b : 0);
    const bothDone = q.poured1 && q.poured2;
    const potGlow = bothDone
      ? "drop-shadow(0 0 22px #f472b6) drop-shadow(0 0 12px #fde047)"
      : (q.poured1 ? `drop-shadow(0 0 16px ${q.f1.glow})` : (q.poured2 ? `drop-shadow(0 0 16px ${q.f2.glow})` : "drop-shadow(0 8px 16px rgba(0,0,0,0.4))"));

    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🧪 動手倒藥水合成", "interactive")}
        </div>
        <div class="v10-stage-title">把兩瓶魔法藥水倒進大鍋裡，一共有幾滴呢？</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:clamp(12px,3vw,28px); flex-wrap:wrap; margin:6px 0 8px;">
          <button id="v10Bottle1" class="v10-potion-btn" ${q.poured1 ? "disabled" : ""} onclick="pourK2PotionBottle(1, this)" style="background:${q.f1.bg};">
            <span class="no-zy" style="font-size:2rem;">${q.f1.icon}</span>
            <span style="font-size:0.95rem;">${q.f1.name}</span>
            <span class="no-zy" style="background:rgba(15,23,42,0.55); padding:2px 10px; border-radius:999px; font-size:0.95rem; color:#fef08a;">${q.poured1 ? "✅ 已倒入" : `點我倒 ${q.a} 滴`}</span>
          </button>

          <div id="v10CauldronTarget" style="text-align:center; position:relative; padding:4px 10px;">
            <div style="filter:${potGlow}; transition:filter 0.3s;">
              ${sprite3D("cauldron", 122, bothDone ? "toy-3d-bounce" : "toy-3d-float")}
            </div>
            <div class="no-zy" style="background:rgba(15,23,42,0.88); border:2.5px solid #fde047; border-radius:999px; padding:3px 14px; font-weight:900; font-size:1rem; color:#fef08a; margin-top:-6px; display:inline-block;">
              ${bothDone ? `🌈 魔法完成！` : `目前鍋裡：${curDrops} 滴`}
            </div>
            <div class="no-zy" style="margin-top:4px; min-height:22px; font-size:1.1rem; letter-spacing:2px;">
              ${q.poured1 ? q.f1.icon.repeat(q.a) : ""}${q.poured2 ? q.f2.icon.repeat(q.b) : ""}
            </div>
          </div>

          <button id="v10Bottle2" class="v10-potion-btn" ${q.poured2 ? "disabled" : ""} onclick="pourK2PotionBottle(2, this)" style="background:${q.f2.bg};">
            <span class="no-zy" style="font-size:2rem;">${q.f2.icon}</span>
            <span style="font-size:0.95rem;">${q.f2.name}</span>
            <span class="no-zy" style="background:rgba(15,23,42,0.55); padding:2px 10px; border-radius:999px; font-size:0.95rem; color:#fef08a;">${q.poured2 ? "✅ 已倒入" : `點我倒 ${q.b} 滴`}</span>
          </button>
        </div>

        <div class="no-zy" style="text-align:center; font-size:0.95rem; font-weight:900; color:#bae6fd; margin-bottom:4px;">
          ${bothDone ? "✨ 數一數鍋裡總共有幾滴彩虹藥水，選答案吧！" : `🧪 算式提示：${q.a} ＋ ${q.b} ＝ ？`}
        </div>
        ${render3DNumberChoices(q.options, q.ans, "checkK2PotionPourAns")}
      </div>
    `);
  }

  window.pourK2PotionBottle = function pourK2PotionBottle(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (!q || q.subType !== "pour_mix") return;
    if ((idx === 1 && q.poured1) || (idx === 2 && q.poured2)) return;
    if (idx === 1) q.poured1 = true;
    else q.poured2 = true;
    sfxPop();
    playTone(idx === 1 ? 587.33 : 783.99, "sine", 0.22, 0.25, 1046.5);
    const pot = document.getElementById("v10CauldronTarget");
    const icon = idx === 1 ? q.f1.icon : q.f2.icon;
    if (window.V10FX) {
      window.V10FX.animateParabolicFly(icon, btnEl, pot, () => {
        sfxSuccess();
        renderK2PotionPour();
      }, { size: 46, duration: 380, arriveColor: idx === 1 ? q.f1.glow : q.f2.glow });
    } else {
      renderK2PotionPour();
    }
  };

  window.checkK2PotionPourAns = function checkK2PotionPourAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`彩虹藥水完成！<span class="no-zy" style="white-space:nowrap;">${q.a}＋${q.b}＝${q.ans}！</span>`, "你的調配魔法超級準確！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`再數數看喔！${q.a} 滴加上 ${q.b} 滴，合起來是幾滴呢？`, "__tts__");
    }
  };

  function renderK2PotionShape() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🍪 魔法形狀餅乾機", "interactive")}
        </div>
        <div class="v10-stage-title">請找出 <span class="no-zy" style="color:#4ade80; font-size:1.35em;">${q.need}</span> 塊「${q.target.name}」餅乾，點選丟進魔法鍋！</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:18px; margin:4px 0 8px;">
          <div style="display:flex; align-items:center; gap:8px; background:rgba(15,23,42,0.82); border:2.5px solid ${q.target.color}; border-radius:16px; padding:6px 14px;">
            <svg width="42" height="42" viewBox="0 0 48 48">${q.target.svg}</svg>
            <div style="font-weight:900; color:#fef08a; font-size:1rem;">目標：${q.target.name}</div>
          </div>
          <div id="v10ShapePot" style="display:flex; align-items:center; gap:8px;">
            ${sprite3D("cauldron", 92, "toy-3d-float")}
            <div class="no-zy" style="background:#0f172a; border:2.5px solid #fde047; border-radius:14px; padding:6px 14px; font-weight:900; font-size:1.15rem; color:#4ade80;">
              ${q.count} / ${q.need}
            </div>
          </div>
        </div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; max-width:560px; margin:4px auto;">
          ${q.cookies.map((ck, i) => `
            <button onclick="pickK2ShapeCookie(${i}, this)" ${ck.used ? "disabled" : ""} class="v10-tap-tile no-zy"
                    style="width:78px; height:78px; padding:6px; display:flex; align-items:center; justify-content:center; opacity:${ck.used ? 0.2 : 1}; border-color:${ck.shape.color};">
              <svg width="52" height="52" viewBox="0 0 48 48">${ck.shape.svg}</svg>
            </button>
          `).join("")}
        </div>
      </div>
    `);
  }

  window.pickK2ShapeCookie = function pickK2ShapeCookie(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const ck = q.cookies[idx];
    if (!ck || ck.used) return;
    if (ck.shape.id === q.target.id) {
      ck.used = true;
      q.count += 1;
      sfxPop();
      playTone(523.25 + q.count * 110, "triangle", 0.2, 0.28);
      const pot = document.getElementById("v10ShapePot");
      const finish = () => {
        if (q.count >= q.need) {
          roundLocked = true;
          sfxSuccess();
          addStarReward(1, pot || btnEl);
          showVictoryBanner(`找到全部 ${q.need} 塊${q.target.name}餅乾！`, "形狀小達人太厲害了！");
        } else {
          renderK2PotionShape();
        }
      };
      if (window.V10FX && pot) {
        window.V10FX.animateParabolicFly("✨", btnEl, pot, finish, { size: 42, duration: 320, arriveColor: q.target.color });
      } else {
        finish();
      }
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`這塊是${ck.shape.name}喔！我們要找的是「${q.target.name}」餅乾！`, "__tts__");
    }
  };

  function renderK2ButterflySym() {
    const q = currentQuestion;
    const rightCnt = q.slots.filter(Boolean).length;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🦋 對稱魔法蝴蝶", "interactive")}
        </div>
        <div class="v10-stage-title">左邊翅膀有 <span class="no-zy" style="color:#fde047;">${q.need}</span> 顆星星，請幫右邊翅膀點出一樣多的星星！</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:10px; margin:6px 0 10px;">
          <!-- 左翼（範例） -->
          <div style="background:linear-gradient(135deg, rgba(236,72,153,0.45), rgba(168,85,247,0.55)); border:3px solid #f472b6; border-radius:46px 14px 14px 46px; padding:12px; width:172px; min-height:132px; display:grid; grid-template-columns:repeat(3,1fr); gap:6px; place-items:center;">
            ${Array.from({ length: 6 }).map((_, i) => `
              <div class="no-zy" style="width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.55rem; background:${i < q.need ? 'rgba(253,224,71,0.28)' : 'rgba(15,23,42,0.25)'}; border:2px solid ${i < q.need ? '#fde047' : 'rgba(255,255,255,0.2)'};">
                ${i < q.need ? "⭐" : ""}
              </div>
            `).join("")}
          </div>
          <!-- 蝴蝶身體 -->
          <div class="no-zy" style="font-size:2.4rem; display:flex; flex-direction:column; align-items:center;">
            <span>🦋</span>
            <span style="font-size:0.82rem; font-weight:900; color:#fde047; background:#0f172a; padding:2px 8px; border-radius:999px; border:1.5px solid #fde047;">${q.need} ＝ ${rightCnt}</span>
          </div>
          <!-- 右翼（動手點放） -->
          <div style="background:linear-gradient(225deg, rgba(56,189,248,0.45), rgba(168,85,247,0.55)); border:3px solid #38bdf8; border-radius:14px 46px 46px 14px; padding:12px; width:172px; min-height:132px; display:grid; grid-template-columns:repeat(3,1fr); gap:6px; place-items:center;">
            ${q.slots.map((lit, i) => `
              <button onclick="toggleK2ButterflyStar(${i}, this)" class="no-zy" style="cursor:pointer; width:42px; height:42px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.55rem; background:${lit ? 'rgba(253,224,71,0.38)' : 'rgba(15,23,42,0.55)'}; border:2.5px ${lit ? 'solid #fde047' : 'dashed #94a3b8'}; transition:transform 0.12s;">
                ${lit ? "⭐" : "+"}
              </button>
            `).join("")}
          </div>
        </div>
        <div style="text-align:center;">
          <button onclick="checkK2ButterflySym(this)" class="arcade-btn green" style="font-size:1.1rem; padding:9px 28px; border-radius:999px;">✨ 讓蝴蝶飛起來！</button>
        </div>
      </div>
    `);
  }

  window.toggleK2ButterflyStar = function toggleK2ButterflyStar(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    q.slots[idx] = !q.slots[idx];
    sfxPop();
    if (window.V10FX) window.V10FX.magicRippleAt(btnEl, "#fde047");
    renderK2ButterflySym();
  };

  window.checkK2ButterflySym = function checkK2ButterflySym(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const cnt = q.slots.filter(Boolean).length;
    if (cnt === q.need) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`兩邊都是 ${q.need} 顆星星！蝴蝶飛起來囉！`, "對稱魔法超完美！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`右邊目前有 ${cnt} 顆星星，左邊有 ${q.need} 顆喔！再調整成一樣多！`, "__tts__");
    }
  };

  // ==========================================================================
  // 🚗 關卡 2：k2_parking — 玩具停車場（上下左右方位 / 數字鄰居 / 大小配對）
  // ==========================================================================
  window.initK2Parking = function initK2Parking() {
    const sub = drawSubtype("k2_parking", ["dir_park", "neighbor_bay", "size_garage"]);

    if (sub === "dir_park") {
      const DIRS = [
        { key: "up", label: "上面", icon: "⬆️", idx: 1 },
        { key: "down", label: "下面", icon: "⬇️", idx: 7 },
        { key: "left", label: "左邊", icon: "⬅️", idx: 3 },
        { key: "right", label: "右邊", icon: "➡️", idx: 5 }
      ];
      const PETS = [
        { key: "unicorn", name: "星光獨角獸" },
        { key: "panda", name: "功夫熊貓" },
        { key: "bunny", name: "垂耳兔" },
        { key: "fox", name: "九尾星狐" }
      ];
      const q = generateUnique("k2_parking", () => {
        const dir = pickOne(DIRS);
        const pet = pickOne(PETS);
        return { subType: "dir_park", v9TypeTag: "上下左右方位", v9Interactive: true, dir, pet, parkedIdx: -1 };
      }, c => `dir:${c.dir.key}:${c.pet.key}`);
      currentQuestion = q;
      renderK2DirPark();
      speakText(`嘟嘟！請把小賽車停在${q.pet.name}的「${q.dir.label}」車位！`, "__tts__");
      return;
    }

    if (sub === "neighbor_bay") {
      const q = generateUnique("k2_parking", () => {
        const start = randInt(1, 5);
        const bays = [start, start + 1, start + 2, start + 3, start + 4];
        const ref = bays[randInt(1, 3)];
        const isAfter = Math.random() < 0.5;
        const ans = isAfter ? ref + 1 : ref - 1;
        return {
          subType: "neighbor_bay",
          v9TypeTag: "數字鄰居車位",
          v9Interactive: true,
          bays, ref, isAfter, ans,
          parkedNum: null
        };
      }, c => `nb:${c.ref}:${c.isAfter}`);
      currentQuestion = q;
      renderK2NeighborPark();
      speakText(`請把小賽車停在 ${q.ref} 號車位的「${q.isAfter ? "後面一格" : "前面一格"}」！`, "__tts__");
      return;
    }

    // size_garage: 大中小車庫配對
    const q = generateUnique("k2_parking", () => {
      const sizes = [
        { id: "small", name: "小小", carPx: 44, doorW: 100, doorH: 64 },
        { id: "medium", name: "中等", carPx: 72, doorW: 132, doorH: 86 },
        { id: "large", name: "超大", carPx: 102, doorW: 168, doorH: 108 }
      ];
      const target = pickOne(sizes);
      return {
        subType: "size_garage",
        v9TypeTag: "大小車庫配對",
        v9Interactive: true,
        target,
        garages: shuffle(sizes),
        parkedId: null
      };
    }, c => `sz:${c.target.id}`);
    currentQuestion = q;
    renderK2SizeGarage();
    speakText(`這是一台${q.target.name}玩具車，請點選「剛剛好」裝得下它的車庫！`, "__tts__");
  };

  function renderK2DirPark() {
    const q = currentQuestion;
    const validCells = [1, 3, 5, 7];
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🧭 上下左右方位停車", "interactive")}
        </div>
        <div class="v10-stage-title">請點選「${q.pet.name}」的 <span style="color:#4ade80;">${q.dir.icon} ${q.dir.label}</span> 車位，讓小賽車開進去！</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:20px; flex-wrap:wrap; margin-top:4px;">
          <div id="v10CarStart" style="text-align:center; background:rgba(15,23,42,0.72); border:2.5px solid #fde047; border-radius:20px; padding:8px 14px;">
            ${sprite3D("toycar", 88, "toy-3d-float")}
            <div class="no-zy" style="font-size:0.88rem; font-weight:900; color:#fde047;">待停小賽車</div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 98px); gap:8px;">
            ${Array.from({ length: 9 }).map((_, idx) => {
              if (idx === 4) {
                return `<div class="no-zy" style="height:78px; border-radius:16px; border:3px solid #fde047; background:rgba(88,28,135,0.72); display:flex; align-items:center; justify-content:center;">${sprite3D(q.pet.key, 62, "toy-3d-bounce")}</div>`;
              }
              if (!validCells.includes(idx)) {
                return `<div style="height:78px; border-radius:14px; background:rgba(15,23,42,0.22); border:1px solid rgba(148,163,184,0.16); display:flex; align-items:center; justify-content:center; font-size:1.2rem; opacity:0.5;">🌲</div>`;
              }
              const hasCar = q.parkedIdx === idx;
              return `
                <button onclick="pickK2DirBay(${idx}, this)" class="v10-park-slot no-zy ${hasCar ? 'correct' : ''}" style="height:78px;">
                  ${hasCar ? sprite3D("toycar", 60, "toy-3d-bounce") : `<span style="font-size:1.35rem; color:#94a3b8;">🅿️</span>`}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `);
  }

  window.pickK2DirBay = function pickK2DirBay(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const carEl = document.getElementById("v10CarStart");
    if (idx === q.dir.idx) {
      roundLocked = true;
      q.parkedIdx = idx;
      sfxPop();
      const finish = () => {
        renderK2DirPark();
        sfxSuccess();
        addStarReward(1, btnEl);
        showVictoryBanner(`停進「${q.dir.label}」車位囉！🏁`, "方向感小天才一百分！");
      };
      if (window.V10FX && carEl) {
        window.V10FX.animateParabolicFly("toycar", carEl, btnEl, finish, { size: 62, duration: 380, spin: false });
      } else finish();
    } else {
      sfxWrong();
      recordWrongAttempt();
      btnEl.classList.add("wrong");
      setTimeout(() => btnEl.classList.remove("wrong"), 480);
      speakText(`再看一次喔！要停在${q.pet.name}的「${q.dir.label}」車位！`, "__tts__");
    }
  };

  function renderK2NeighborPark() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🔢 數字鄰居車位", "interactive")}
        </div>
        <div class="v10-stage-title">請把小賽車停在 <span class="no-zy" style="color:#fde047;">${q.ref}</span> 號車位的「<span style="color:#4ade80;">${q.isAfter ? "後面一格" : "前面一格"}</span>」！</div>
        <div id="v10NbCarStart" style="text-align:center; margin:4px 0 8px;">
          ${sprite3D("toycar", 84, "toy-3d-float")}
        </div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          ${q.bays.map(num => {
            const isRef = num === q.ref;
            const isParked = q.parkedNum === num;
            return `
              <button onclick="pickK2NeighborBay(${num}, this)" class="v10-park-slot no-zy ${isParked ? 'correct' : ''}"
                      style="width:94px; height:96px; border-color:${isRef ? '#fde047' : '#64748b'}; background:${isRef ? 'rgba(180,83,9,0.52)' : 'rgba(15,23,42,0.78)'};">
                <span style="font-size:1.45rem; color:${isRef ? '#fde047' : '#e2e8f0'};">${num} 號</span>
                ${isRef ? sprite3D("penguin", 44, "") : (isParked ? sprite3D("toycar", 50, "toy-3d-bounce") : `<span style="font-size:1.1rem; color:#94a3b8;">🅿️</span>`)}
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `);
  }

  window.pickK2NeighborBay = function pickK2NeighborBay(num, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (num === q.ans) {
      roundLocked = true;
      q.parkedNum = num;
      const carEl = document.getElementById("v10NbCarStart");
      const finish = () => {
        renderK2NeighborPark();
        sfxSuccess();
        addStarReward(1, btnEl);
        showVictoryBanner(`答對了！停進 ${q.ans} 號車位！`, `${q.ref} 的${q.isAfter ? "後面" : "前面"}一格就是 ${q.ans}！`);
      };
      if (window.V10FX && carEl) {
        window.V10FX.animateParabolicFly("toycar", carEl, btnEl, finish, { size: 58, duration: 360, spin: false });
      } else finish();
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`數一數順序喔！${q.ref} 號的${q.isAfter ? "後面一格（多 1）" : "前面一格（少 1）"}是幾號呢？`, "__tts__");
    }
  };

  function renderK2SizeGarage() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("📏 大中小車庫配對", "interactive")}
        </div>
        <div class="v10-stage-title">哪一個車庫的大小「剛剛好」適合這台<span style="color:#4ade80;">${q.target.name}賽車</span>？</div>
        <div id="v10SizeCarStart" style="height:108px; display:flex; align-items:center; justify-content:center; margin:4px 0;">
          ${sprite3D("toycar", q.target.carPx, "toy-3d-bounce")}
        </div>
        <div style="display:flex; justify-content:center; align-items:flex-end; gap:18px; flex-wrap:wrap; margin-top:4px;">
          ${q.garages.map(g => `
            <button onclick="pickK2SizeGarage('${g.id}', this)" class="v10-park-slot no-zy ${q.parkedId === g.id ? 'correct' : ''}"
                    style="width:${g.doorW}px; height:${g.doorH}px; border-style:solid; border-color:#38bdf8; border-radius:22px 22px 10px 10px; background:linear-gradient(180deg, rgba(56,189,248,0.28), rgba(15,23,42,0.85)); padding:4px 6px;">
              ${q.parkedId === g.id ? sprite3D("toycar", q.target.carPx * 0.72, "toy-3d-bounce") : `<span style="font-size:0.96rem; color:#fef08a; white-space:nowrap;">🏠 ${g.name}車庫</span>`}
            </button>
          `).join("")}
        </div>
      </div>
    `);
  }

  window.pickK2SizeGarage = function pickK2SizeGarage(id, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (id === q.target.id) {
      roundLocked = true;
      q.parkedId = id;
      const carEl = document.getElementById("v10SizeCarStart");
      const finish = () => {
        renderK2SizeGarage();
        sfxSuccess();
        addStarReward(1, btnEl);
        showVictoryBanner(`停進${q.target.name}車庫剛剛好！🚗`, "眼力超精準！");
      };
      if (window.V10FX && carEl) {
        window.V10FX.animateParabolicFly("toycar", carEl, btnEl, finish, { size: 56, duration: 360, spin: false });
      } else finish();
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`比比看大小喔！這台是「${q.target.name}」賽車，找剛剛好一樣大小的車庫！`, "__tts__");
    }
  };

  // ==========================================================================
  // ⚖️ 關卡 3：g1_balance — 魔法天平實驗室（放寶石平衡 / 神秘箱反推 / 等值算式）
  // ==========================================================================
  window.initG1Balance = function initG1Balance() {
    const sub = drawSubtype("g1_balance", ["add_weights", "mystery_box", "equal_pair"]);

    if (sub === "add_weights") {
      const q = generateUnique("g1_balance", () => {
        const a = randInt(2, 6);
        const b = randInt(2, 6);
        const total = a + b;
        const c = randInt(1, total - 1);
        return {
          subType: "add_weights",
          v9TypeTag: "動手放寶石平衡",
          v9Interactive: true,
          a, b, total, c,
          added: 0,
          need: total - c
        };
      }, c => `bal:${c.a}+${c.b}=${c.c}`);
      currentQuestion = q;
      renderG1BalanceWeights();
      speakText(`魔法天平左邊有 ${q.a} 加 ${q.b} 顆寶石，右邊已經有 ${q.c} 顆，請動手加寶石讓兩邊一樣重！`, "__tts__");
      return;
    }

    if (sub === "mystery_box") {
      const q = generateUnique("g1_balance", () => {
        const ans = randInt(2, 9);
        const known = randInt(2, 7);
        const total = ans + known;
        return {
          subType: "mystery_box",
          v9TypeTag: "神秘箱重量推理",
          v9Challenge: true,
          ans, known, total,
          options: buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, total], 4, { min: 1, max: 18 })
        };
      }, c => `box:${c.ans}+${c.known}`);
      currentQuestion = q;
      renderG1MysteryBox();
      speakText(`天平剛剛好水平！左邊有神秘箱加上 ${q.known} 顆寶石，右邊一共有 ${q.total} 顆寶石，猜猜神秘箱裡有幾顆？`, "__tts__");
      return;
    }

    // equal_pair: 算式等值天平
    const q = generateUnique("g1_balance", () => {
      const sum = randInt(7, 15);
      const a = randInt(2, sum - 2);
      const b = sum - a;
      let c = randInt(2, sum - 2);
      if (c === a || c === b) c = Math.max(1, (c + 1) % (sum - 1) || 2);
      const d = sum - c;
      const rightCorrect = `${c} ＋ ${d}`;
      const wrongs = new Set();
      while (wrongs.size < 3) {
        const wSum = sum + pickOne([-2, -1, 1, 2, 3]);
        if (wSum < 4 || wSum === sum) continue;
        const wa = randInt(1, wSum - 1);
        const wb = wSum - wa;
        wrongs.add(`${wa} ＋ ${wb}`);
      }
      const choices = shuffle([
        { text: rightCorrect, val: sum, ok: true },
        ...Array.from(wrongs).map(t => ({ text: t, val: 0, ok: false }))
      ]);
      return {
        subType: "equal_pair",
        v9TypeTag: "等值算式天平",
        v9Challenge: true,
        leftText: `${a} ＋ ${b}`,
        sum,
        choices,
        pickedText: null
      };
    }, c => `eq:${c.leftText}:${c.sum}`);
    currentQuestion = q;
    renderG1EqualPair();
    speakText(`左邊天平放著算式 ${q.leftText.replace("＋", "加")}，下面哪一個算式的答案跟它一樣重，可以讓天平平衡？`, "__tts__");
  };

  function renderG1BalanceWeights() {
    const q = currentQuestion;
    const rightNow = q.c + q.added;
    const diff = rightNow - q.total; // <0 means left heavier (tilt CCW negative deg)
    const tiltDeg = Math.max(-14, Math.min(14, diff * 3.2));
    const isLevel = diff === 0;

    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("⚖️ 動手放寶石讓天平平衡", "interactive")}
        </div>
        <div class="v10-stage-title">左邊有 <span class="no-zy" style="color:#fde047;">${q.a} ＋ ${q.b}</span> 顆，右邊有 <span class="no-zy" style="color:#38bdf8;">${q.c}</span> 顆，還要再放幾顆寶石才平衡？</div>

        <div class="v10-beam-wrap no-zy">
          <div class="v10-beam-bar" style="transform:rotate(${tiltDeg}deg); border-color:${isLevel ? '#4ade80' : '#fff'};">
            <div class="v10-beam-pan left">
              <div style="width:100%; text-align:center; font-size:12px; color:#fde047; font-weight:900;">${q.a} ＋ ${q.b}</div>
              <div style="font-size:14px; line-height:1.1;">${"💎".repeat(q.total)}</div>
            </div>
            <div class="v10-beam-pan right" id="v10RightPan" style="border-color:${isLevel ? '#4ade80' : '#38bdf8'};">
              <div style="width:100%; text-align:center; font-size:12px; color:#7dd3fc; font-weight:900;">${q.c} ＋ ${q.added} ＝ ${rightNow}</div>
              <div style="font-size:14px; line-height:1.1;">${"🔷".repeat(q.c)}${"🌟".repeat(q.added)}</div>
            </div>
          </div>
          <div class="v10-beam-pivot"></div>
          <div style="position:absolute; bottom:4px; background:${isLevel ? '#16a34a' : '#0f172a'}; border:2px solid ${isLevel ? '#4ade80' : '#fde047'}; border-radius:999px; padding:2px 12px; font-size:12.5px; font-weight:900; color:#fff;">
            ${isLevel ? "✨ 平衡啦！按檢驗過關！" : (diff < 0 ? "⬅️ 左邊比較重，右邊再加寶石！" : "➡️ 右邊太重囉，拿掉幾顆！")}
          </div>
        </div>

        <div class="no-zy" style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:4px;">
          <button onclick="adjustG1BalanceGem(1, this)" class="arcade-btn yellow" style="font-size:1rem; padding:8px 18px; border-radius:999px;">➕ 放 1 顆 🌟</button>
          <button onclick="adjustG1BalanceGem(-1, this)" ${q.added <= 0 ? "disabled" : ""} class="arcade-btn coral" style="font-size:1rem; padding:8px 16px; border-radius:999px;">➖ 拿掉 1 顆</button>
          <button onclick="verifyG1BalanceWeights(this)" class="arcade-btn green" style="font-size:1.05rem; padding:8px 24px; border-radius:999px;">⚖️ 檢驗平衡！</button>
        </div>
      </div>
    `);
  }

  window.adjustG1BalanceGem = function adjustG1BalanceGem(delta, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const next = Math.max(0, Math.min(12, q.added + delta));
    if (next === q.added) return;
    q.added = next;
    sfxPop();
    playTone(delta > 0 ? 659.25 : 440, "triangle", 0.14, 0.22);
    const pan = document.getElementById("v10RightPan");
    if (delta > 0 && window.V10FX && pan) {
      window.V10FX.animateParabolicFly("🌟", btnEl, pan, () => renderG1BalanceWeights(), { size: 36, duration: 240 });
    } else {
      renderG1BalanceWeights();
    }
  };

  window.verifyG1BalanceWeights = function verifyG1BalanceWeights(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const rightNow = q.c + q.added;
    if (rightNow === q.total) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`完美平衡！${q.a}＋${q.b} ＝ ${q.c}＋${q.added}！`, "你把天平調得一模一樣重！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`左邊一共有 ${q.total} 顆，右邊現在是 ${rightNow} 顆喔！再${rightNow < q.total ? "多放" : "拿掉"}一點試試看！`, "__tts__");
    }
  };

  function renderG1MysteryBox() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🎁 神秘箱重量反推", "challenge")}
        </div>
        <div class="v10-stage-title">天平剛剛好平衡！想一想，<span style="color:#fde047;">🎁 神秘箱</span> 裡面藏了幾顆寶石？</div>
        <div class="v10-beam-wrap no-zy" style="height:142px;">
          <div class="v10-beam-bar" style="transform:rotate(0deg); border-color:#4ade80;">
            <div class="v10-beam-pan left" style="border-color:#fde047;">
              <span style="font-size:1.5rem;">🎁</span>
              <span style="font-weight:900; color:#fde047;">＋ ${q.known}💎</span>
            </div>
            <div class="v10-beam-pan right" style="border-color:#4ade80;">
              <div style="font-weight:900; color:#86efac; font-size:1.05rem;">共 ${q.total} 顆</div>
              <div style="font-size:12px; line-height:1.1;">${"💎".repeat(q.total)}</div>
            </div>
          </div>
          <div class="v10-beam-pivot"></div>
          <div style="position:absolute; bottom:4px; background:#16a34a; border:2px solid #fff; border-radius:999px; padding:2px 12px; font-size:12.5px; font-weight:900; color:#fff;">⚖️ 兩邊一樣重：？ ＋ ${q.known} ＝ ${q.total}</div>
        </div>
        ${render3DNumberChoices(q.options, q.ans, "checkG1MysteryBoxAns")}
      </div>
    `);
  }

  window.checkG1MysteryBoxAns = function checkG1MysteryBoxAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`破解成功！神秘箱有 ${q.ans} 顆！`, `${q.ans} ＋ ${q.known} ＝ ${q.total}！`);
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`用 ${q.total} 減掉旁邊的 ${q.known} 顆，剩下就是神秘箱裡的寶石數喔！`, "__tts__");
    }
  };

  function renderG1EqualPair() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🧩 等值算式平衡配對", "challenge")}
        </div>
        <div class="v10-stage-title">哪一張算式卡片和左邊 <span class="no-zy" style="color:#fde047;">${q.leftText}</span> 一樣重？</div>
        <div class="v10-beam-wrap no-zy" style="height:132px;">
          <div class="v10-beam-bar" style="transform:rotate(${q.pickedText ? 0 : -8}deg); border-color:${q.pickedText ? '#4ade80' : '#fff'};">
            <div class="v10-beam-pan left">
              <span style="font-size:1.35rem; font-weight:900; color:#fef08a;">${q.leftText}</span>
            </div>
            <div class="v10-beam-pan right" id="v10EqRightPan">
              <span style="font-size:1.35rem; font-weight:900; color:#4ade80;">${q.pickedText || "？"}</span>
            </div>
          </div>
          <div class="v10-beam-pivot"></div>
        </div>
        <div class="no-zy" style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:6px;">
          ${q.choices.map((ch, i) => `
            <button onclick="pickG1EqualPair(${i}, this)" class="v10-tap-tile" style="font-size:1.25rem; min-width:118px; padding:12px 18px;">
              ${ch.text}
            </button>
          `).join("")}
        </div>
      </div>
    `);
  }

  window.pickG1EqualPair = function pickG1EqualPair(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const ch = q.choices[idx];
    if (!ch) return;
    if (ch.ok) {
      roundLocked = true;
      q.pickedText = ch.text;
      const pan = document.getElementById("v10EqRightPan");
      const finish = () => {
        renderG1EqualPair();
        sfxSuccess();
        addStarReward(1, btnEl);
        showVictoryBanner(`等值配對成功！都是 ${q.sum}！`, `${q.leftText} ＝ ${ch.text}！`);
      };
      if (window.V10FX && pan) {
        window.V10FX.animateParabolicFly("star", btnEl, pan, finish, { size: 42, duration: 300 });
      } else finish();
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`先算出左邊 ${q.leftText.replace("＋", "加")} 等於 ${q.sum}，再找哪一張算式也等於 ${q.sum} 喔！`, "__tts__");
    }
  };

  // ==========================================================================
  // 🗺️ 關卡 4：g1_treasure_map — 藏寶圖大冒險（4×4方位尋寶 / 湊十魔法橋 / 動物直條圖）
  // ==========================================================================
  window.initG1TreasureMap = function initG1TreasureMap() {
    const sub = drawSubtype("g1_treasure_map", ["grid_walk", "make_ten_bridge", "bar_chart"]);

    if (sub === "grid_walk") {
      const q = generateUnique("g1_treasure_map", () => {
        const sr = randInt(0, 3);
        const sc = randInt(0, 3);
        const hDir = sc <= 1 ? 1 : -1; // right or left
        const vDir = sr >= 2 ? -1 : 1; // up or down
        const hMax = hDir > 0 ? (3 - sc) : sc;
        const vMax = vDir > 0 ? (3 - sr) : sr;
        const hStep = randInt(1, Math.max(1, hMax));
        const vStep = randInt(1, Math.max(1, vMax));
        const tr = sr + vDir * vStep;
        const tc = sc + hDir * hStep;
        const hero = pickOne(["fox", "shiba", "penguin", "unicorn"]);
        return {
          subType: "grid_walk",
          v9TypeTag: "4×4 方位藏寶圖",
          v9Interactive: true,
          sr, sc, tr, tc,
          hWord: hDir > 0 ? "右" : "左",
          hIcon: hDir > 0 ? "➡️" : "⬅️",
          vWord: vDir < 0 ? "上" : "下",
          vIcon: vDir < 0 ? "⬆️" : "⬇️",
          hStep, vStep, hero,
          found: false
        };
      }, c => `map:${c.sr},${c.sc}->${c.tr},${c.tc}`);
      currentQuestion = q;
      renderG1TreasureGrid();
      speakText(`打開藏寶圖！從探險家出發，先往${q.hWord}走 ${q.hStep} 格，再往${q.vWord}走 ${q.vStep} 格，點出寶藏埋在哪一格！`, "__tts__");
      return;
    }

    if (sub === "make_ten_bridge") {
      const q = generateUnique("g1_treasure_map", () => {
        const a = randInt(6, 9);
        const need = 10 - a;
        const b = randInt(need + 1, 9);
        const ans = a + b;
        return {
          subType: "make_ten_bridge",
          v9TypeTag: "湊十魔法橋",
          v9Interactive: true,
          a, b, need, ans,
          moved: 0,
          options: buildNumberOptions(ans, [ans - 1, ans + 1, ans - 2, ans + 2], 4, { min: 11, max: 19 })
        };
      }, c => `ten:${c.a}+${c.b}`);
      currentQuestion = q;
      renderG1MakeTenBridge();
      speakText(`湊十魔法橋！算算看 ${q.a} 加 ${q.b} 等於多少？可以先把右邊的星星搬 ${q.need} 顆過來湊成 10 喔！`, "__tts__");
      return;
    }

    // bar_chart: 動物投票直條圖
    const q = generateUnique("g1_treasure_map", () => {
      const pool = shuffle([
        { key: "unicorn", name: "獨角獸" },
        { key: "panda", name: "熊貓" },
        { key: "bunny", name: "垂耳兔" },
        { key: "cat", name: "布偶貓" },
        { key: "koala", name: "無尾熊" },
        { key: "whale", name: "飛天鯨" }
      ]).slice(0, 3);
      const vals = shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
      const bars = pool.map((p, i) => ({ ...p, val: vals[i] }));
      const qMode = pickOne(["diff", "sum", "most"]);
      if (qMode === "most") {
        const sorted = bars.slice().sort((x, y) => y.val - x.val);
        return {
          subType: "bar_chart", v9TypeTag: "直條圖統計", qMode, bars,
          prompt: `觀察動物投票直條圖，哪一隻夥伴得到的星星票數「最多」？`,
          ansKey: sorted[0].key, ansName: sorted[0].name
        };
      }
      if (qMode === "diff") {
        const sorted = bars.slice().sort((x, y) => y.val - x.val);
        const hi = sorted[0], lo = sorted[2];
        const ans = hi.val - lo.val;
        return {
          subType: "bar_chart", v9TypeTag: "直條圖比多寡", v9Challenge: true, qMode, bars,
          prompt: `${hi.name}（${hi.val} 票）比 ${lo.name}（${lo.val} 票）多出幾票？`,
          ans, options: buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, hi.val], 4, { min: 1, max: 9 })
        };
      }
      const ans = bars[0].val + bars[1].val;
      return {
        subType: "bar_chart", v9TypeTag: "直條圖合計", qMode: "sum", bars,
        prompt: `${bars[0].name} 和 ${bars[1].name} 兩個人「一共有幾票」？`,
        ans, options: buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, ans - 2], 4, { min: 3, max: 18 })
      };
    }, c => `bar:${c.qMode}:${c.bars.map(b => b.val).join(",")}`);
    currentQuestion = q;
    renderG1BarChart();
    speakText(q.prompt, "__tts__");
  };

  function renderG1TreasureGrid() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🗺️ 4×4 島嶼藏寶圖", "interactive")}
        </div>
        <div class="v10-stage-title">
          從出發格先往 <span class="no-zy" style="color:#38bdf8;">${q.hIcon} ${q.hWord}走 ${q.hStep} 格</span>，再往 <span class="no-zy" style="color:#4ade80;">${q.vIcon} ${q.vWord}走 ${q.vStep} 格</span> 挖寶箱！
        </div>
        <div style="display:flex; justify-content:center; align-items:center; gap:18px; flex-wrap:wrap;">
          <div style="text-align:center;">
            ${sprite3D("compass", 76, "toy-3d-float")}
            <div class="no-zy" style="font-size:12px; font-weight:900; color:#fde047; margin-top:2px;">
              1️⃣ ${q.hIcon}${q.hWord}${q.hStep}格<br>2️⃣ ${q.vIcon}${q.vWord}${q.vStep}格
            </div>
          </div>
          <div class="v10-map-grid no-zy">
            ${Array.from({ length: 16 }).map((_, idx) => {
              const r = Math.floor(idx / 4), c = idx % 4;
              const isStart = r === q.sr && c === q.sc;
              const isFound = q.found && r === q.tr && c === q.tc;
              return `
                <button id="v10MapCell_${r}_${c}" onclick="digG1TreasureCell(${r},${c},this)" class="v10-map-cell ${isStart ? 'start' : ''} ${isFound ? 'hit' : ''}">
                  ${isFound ? sprite3D("chest", 48, "toy-3d-bounce") : (isStart ? sprite3D(q.hero, 48, "toy-3d-bounce") : `<span style="font-size:1.1rem; opacity:0.45;">🌴</span>`)}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `);
  }

  window.digG1TreasureCell = function digG1TreasureCell(r, c, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (r === q.tr && c === q.tc) {
      roundLocked = true;
      q.found = true;
      const startEl = document.getElementById(`v10MapCell_${q.sr}_${q.sc}`);
      const finish = () => {
        renderG1TreasureGrid();
        sfxSuccess();
        addStarReward(1, btnEl);
        showVictoryBanner("挖到黃金大寶箱啦！💎", "藏寶圖方位走得超準確！");
      };
      if (window.V10FX && startEl) {
        window.V10FX.animateParabolicFly(q.hero, startEl, btnEl, finish, { size: 52, duration: 380, spin: false });
      } else finish();
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`差一點點喔！從出發點數一數：往${q.hWord}走 ${q.hStep} 格，再往${q.vWord}走 ${q.vStep} 格！`, "__tts__");
    }
  };

  function renderG1MakeTenBridge() {
    const q = currentQuestion;
    const leftCount = q.a + q.moved;
    const rightRemain = q.b - q.moved;
    const tenFull = leftCount === 10;

    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🌉 20以內湊十魔法橋", "interactive")}
        </div>
        <div class="v10-stage-title">
          <span class="no-zy" style="color:#fde047; font-size:1.25em;">${q.a} ＋ ${q.b} ＝ ？</span>（點右邊星星湊成 10 更好算！）
        </div>
        <div style="display:flex; justify-content:center; align-items:center; gap:14px; flex-wrap:wrap; margin:6px 0 8px;">
          <!-- 十格陣 -->
          <div id="v10TenFrameBox" class="no-zy" style="background:${tenFull ? 'rgba(20,83,45,0.72)' : 'rgba(15,23,42,0.82)'}; border:3px solid ${tenFull ? '#4ade80' : '#fde047'}; border-radius:16px; padding:8px; transition:all 0.25s;">
            <div style="font-size:12px; font-weight:900; color:${tenFull ? '#4ade80' : '#fde047'}; text-align:center; margin-bottom:4px;">
              ${tenFull ? "✨ 湊滿 10 顆啦！" : `十格魔法橋（${leftCount}/10）`}
            </div>
            <div style="display:grid; grid-template-columns:repeat(5, 34px); gap:4px;">
              ${Array.from({ length: 10 }).map((_, i) => `
                <div style="width:34px; height:34px; border-radius:9px; border:2px ${i < leftCount ? 'solid #fde047' : 'dashed #64748b'}; background:${i < q.a ? 'rgba(250,204,21,0.35)' : (i < leftCount ? 'rgba(56,189,248,0.45)' : 'rgba(15,23,42,0.5)')}; display:flex; align-items:center; justify-content:center; font-size:1.15rem;">
                  ${i < q.a ? "⭐" : (i < leftCount ? "🌟" : "")}
                </div>
              `).join("")}
            </div>
          </div>

          <div class="no-zy" style="font-size:1.5rem; font-weight:900; color:#fde047;">＋</div>

          <!-- 右側待搬星星 -->
          <div class="no-zy" style="background:rgba(15,23,42,0.82); border:3px solid #38bdf8; border-radius:16px; padding:8px 12px; min-width:146px; text-align:center;">
            <div style="font-size:12px; font-weight:900; color:#7dd3fc; margin-bottom:4px;">
              ${tenFull ? `剩下 ${rightRemain} 顆（10＋${rightRemain}）` : `點星星搬過來湊 10！（剩 ${rightRemain}）`}
            </div>
            <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap; max-width:152px; min-height:42px; align-items:center;">
              ${Array.from({ length: rightRemain }).map((_, i) => `
                <button onclick="moveG1MakeTenStar(this)" ${tenFull ? "disabled" : ""} style="cursor:${tenFull ? 'default' : 'pointer'}; width:34px; height:34px; border-radius:9px; border:2px solid #38bdf8; background:rgba(56,189,248,0.3); font-size:1.15rem;">🌟</button>
              `).join("")}
            </div>
          </div>
        </div>
        ${render3DNumberChoices(q.options, q.ans, "checkG1MakeTenAns")}
      </div>
    `);
  }

  window.moveG1MakeTenStar = function moveG1MakeTenStar(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.a + q.moved >= 10 || q.moved >= q.b) return;
    q.moved += 1;
    sfxPop();
    const box = document.getElementById("v10TenFrameBox");
    if (window.V10FX && box) {
      window.V10FX.animateParabolicFly("🌟", btnEl, box, () => {
        if (q.a + q.moved === 10) playTone(880, "triangle", 0.25, 0.28, 1174.66);
        renderG1MakeTenBridge();
      }, { size: 34, duration: 240, arriveColor: "#4ade80" });
    } else renderG1MakeTenBridge();
  };

  window.checkG1MakeTenAns = function checkG1MakeTenAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`湊十秒殺！${q.a}＋${q.b}＝${q.ans}！`, `先湊成 10 再加 ${q.b - q.need} 就是 ${q.ans}！`);
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`想想湊十法喔！${q.a} 需要 ${q.need} 湊成 10，10 再加上剩下的 ${q.b - q.need} 是多少呢？`, "__tts__");
    }
  };

  function renderG1BarChart() {
    const q = currentQuestion;
    const colors = ["#f472b6", "#38bdf8", "#facc15"];
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("📊 動物樂園投票直條圖", q.v9Challenge ? "challenge" : "core")}
        </div>
        <div class="v10-stage-title">${q.prompt}</div>
        <div class="no-zy" style="display:flex; justify-content:center; align-items:flex-end; gap:26px; background:rgba(15,23,42,0.8); border:2.5px solid #38bdf8; border-radius:18px; padding:12px 24px 8px; width:fit-content; margin:4px auto 8px;">
          ${q.bars.map((b, i) => `
            <div style="display:flex; flex-direction:column; align-items:center; gap:3px;">
              <div style="font-size:13px; font-weight:900; color:${colors[i]};">${b.val} 票</div>
              <div style="display:flex; flex-direction:column-reverse; gap:2px; height:128px; justify-content:flex-start;">
                ${Array.from({ length: b.val }).map(() => `<div style="width:46px; height:13px; border-radius:4px; background:${colors[i]}; border:1.5px solid #fff;"></div>`).join("")}
              </div>
              <div style="margin-top:2px;">${sprite3D(b.key, 44, "")}</div>
              <div style="font-size:12.5px; font-weight:900; color:#fef08a;">${b.name}</div>
            </div>
          `).join("")}
        </div>
        ${q.qMode === "most" ? `
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
            ${q.bars.map(b => `
              <button onclick="checkG1BarMostAns('${b.key}', this)" class="v10-tap-tile" style="display:inline-flex; align-items:center; gap:8px; font-size:1.05rem;">
                ${sprite3D(b.key, 38, "")}<span>${b.name}</span>
              </button>
            `).join("")}
          </div>
        ` : render3DNumberChoices(q.options, q.ans, "checkG1BarNumAns")}
      </div>
    `);
  }

  window.checkG1BarMostAns = function checkG1BarMostAns(key, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (key === q.ansKey) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`${q.ansName}最高票！🏆`, "讀圖表超清楚！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText("看誰的彩色柱子疊得最高，票數就最多喔！", "__tts__");
    }
  };

  window.checkG1BarNumAns = function checkG1BarNumAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`算對囉！答案是 ${q.ans} 票！`, "資料統計小高手！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(q.qMode === "diff" ? "比多寡用大數減小數，再算算看喔！" : "把兩隻動物的票數加起來，再數一次喔！", "__tts__");
    }
  };

  // ==========================================================================
  // 📅 關卡 5：g2_calendar — 奇幻月曆時光機（點選第N個星期X / ±7天 / 大小月 / 頭尾天數）
  // ==========================================================================
  const WK_NAMES = ["日", "一", "二", "三", "四", "五", "六"];
  const MONTH_DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function buildCalGridHTML(month, startDow, daysInMonth, opts = {}) {
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push(`<div class="v10-cal-cell empty"></div>`);
    for (let d = 1; d <= daysInMonth; d++) {
      const isMark = opts.markDay === d;
      const isRange = opts.rangeStart && opts.rangeEnd && d >= opts.rangeStart && d <= opts.rangeEnd;
      const isWin = opts.winDay === d;
      const clickable = !!opts.onClickFn;
      cells.push(`
        <button ${clickable ? `onclick="${opts.onClickFn}(${d}, this)"` : "disabled"}
                class="v10-cal-cell ${isMark ? 'mark' : ''} ${isRange ? 'range' : ''} ${isWin ? 'win' : ''}"
                style="${!clickable ? 'cursor:default;' : ''}">
          <span>${d}</span>
          ${isMark && opts.markIcon ? `<span style="font-size:10px;">${opts.markIcon}</span>` : ""}
        </button>
      `);
    }
    return `
      <div class="v10-cal-grid no-zy">
        <div style="grid-column:1 / -1; text-align:center; font-size:14px; font-weight:900; color:#fde047; margin-bottom:2px;">📅 ${month} 月份奇幻月曆</div>
        ${WK_NAMES.map((w, i) => `<div class="v10-cal-hd ${i === 0 ? 'sun' : (i === 6 ? 'sat' : '')}">${w}</div>`).join("")}
        ${cells.join("")}
      </div>
    `;
  }

  window.initG2Calendar = function initG2Calendar() {
    const sub = drawSubtype("g2_calendar", ["find_nth_weekday", "week_shift", "month_facts", "event_duration"]);

    if (sub === "find_nth_weekday") {
      const q = generateUnique("g2_calendar", () => {
        const month = pickOne([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const days = MONTH_DAYS[month];
        const startDow = randInt(0, 6);
        const targetDow = randInt(0, 6);
        const matchingDays = [];
        for (let d = 1; d <= days; d++) {
          if ((startDow + d - 1) % 7 === targetDow) matchingDays.push(d);
        }
        const nth = randInt(1, Math.min(4, matchingDays.length));
        const ans = matchingDays[nth - 1];
        return {
          subType: "find_nth_weekday",
          v9TypeTag: "互動月曆定位",
          v9Interactive: true,
          month, days, startDow, targetDow, nth, ans, winDay: null
        };
      }, c => `cal1:${c.month}:${c.startDow}:${c.targetDow}:${c.nth}`);
      currentQuestion = q;
      renderG2CalendarInteractive();
      speakText(`請在 ${q.month} 月月曆上，直接點出「第 ${q.nth} 個星期${WK_NAMES[q.targetDow]}」是幾號！`, "__tts__");
      return;
    }

    if (sub === "week_shift") {
      const q = generateUnique("g2_calendar", () => {
        const month = pickOne([3, 5, 7, 8, 10, 12]);
        const days = MONTH_DAYS[month];
        const startDow = randInt(0, 6);
        const forward = Math.random() < 0.65;
        const weeks = pickOne([1, 2]);
        const delta = (forward ? 1 : -1) * weeks * 7;
        const baseDay = forward ? randInt(2, days - weeks * 7) : randInt(weeks * 7 + 1, days - 1);
        const ans = baseDay + delta;
        const ev = pickOne([
          { name: "校外教學", icon: "🚌" },
          { name: "園遊會", icon: "🎪" },
          { name: "星光露營", icon: "⛺" }
        ]);
        return {
          subType: "week_shift",
          v9TypeTag: "一星期推算",
          v9Interactive: true,
          v9Challenge: weeks === 2,
          month, days, startDow, baseDay, forward, weeks, ans, ev, winDay: null
        };
      }, c => `cal2:${c.baseDay}:${c.forward}:${c.weeks}`);
      currentQuestion = q;
      renderG2CalendarInteractive();
      speakText(`${q.ev.name}在 ${q.month} 月 ${q.baseDay} 號，請問「${q.forward ? `再過 ${q.weeks} 個星期` : `${q.weeks} 個星期前`}」是幾號？請直接在月曆上點出來！`, "__tts__");
      return;
    }

    if (sub === "event_duration") {
      const q = generateUnique("g2_calendar", () => {
        const month = pickOne([4, 5, 6, 9, 10, 11]);
        const days = MONTH_DAYS[month];
        const startDow = randInt(0, 6);
        const dur = randInt(3, 7);
        const rStart = randInt(3, days - dur - 2);
        const rEnd = rStart + dur - 1;
        const ev = pickOne(["音樂節", "科學展覽", "閱讀週", "運動會"]);
        return {
          subType: "event_duration",
          v9TypeTag: "活動頭尾天數",
          v9Challenge: true,
          month, days, startDow, rStart, rEnd, ans: dur, ev,
          options: buildNumberOptions(dur, [dur - 1, dur + 1, dur + 2], 4, { min: 2, max: 10 })
        };
      }, c => `cal4:${c.rStart}-${c.rEnd}`);
      currentQuestion = q;
      renderG2CalendarDuration();
      speakText(`${q.ev}從 ${q.month} 月 ${q.rStart} 號到 ${q.rEnd} 號，頭尾都算，總共舉辦幾天呢？`, "__tts__");
      return;
    }

    // month_facts: 大小月 / 一年幾個月 / 星期天數知識密碼
    const BANK = [
      { p: "一年總共有幾個月？", ans: "12 個月", opts: ["12 個月", "10 個月", "7 個月", "14 個月"], hint: "從 1 月數到 12 月，一年有 12 個月喔！" },
      { p: "大月（1、3、5、7、8、10、12月）一個月有幾天？", ans: "31 天", opts: ["31 天", "30 天", "28 天", "29 天"], hint: "拳頭凸起來的大月都是 31 天喔！" },
      { p: "小月（4、6、9、11月）一個月有幾天？", ans: "30 天", opts: ["30 天", "31 天", "28 天", "29 天"], hint: "小月（4、6、9、11月）都是 30 天！" },
      { p: "平年的 2 月有幾天？", ans: "28 天", opts: ["28 天", "30 天", "31 天", "27 天"], hint: "平年 2 月只有 28 天，閏年才是 29 天喔！" },
      { p: "1 個星期有 7 天，那 3 個星期一共有幾天？", ans: "21 天", opts: ["21 天", "14 天", "24 天", "28 天"], hint: "7 乘以 3 等於 21 天！" },
      { p: "1 個星期有 7 天，那 4 個星期一共有幾天？", ans: "28 天", opts: ["28 天", "24 天", "30 天", "21 天"], hint: "7 乘以 4 等於 28 天！" },
      { p: "哪兩個相鄰的月份「全部都是大月（31天）」？", ans: "7 月和 8 月", opts: ["7 月和 8 月", "6 月和 7 月", "4 月和 5 月", "2 月和 3 月"], hint: "暑假的 7 月和 8 月連續兩個月都是 31 天大月！" },
      { p: "6 月 30 日（小月最後一天）的隔天是幾月幾日？", ans: "7 月 1 日", opts: ["7 月 1 日", "6 月 31 日", "7 月 2 日", "8 月 1 日"], hint: "6 月是小月只有 30 天，隔天就換 7 月 1 日囉！" }
    ];
    const q = generateUnique("g2_calendar", () => {
      const item = pickOne(BANK);
      return { subType: "month_facts", v9TypeTag: "年月知識密碼", ...item, choices: shuffle(item.opts) };
    }, c => `fact:${c.p}`);
    currentQuestion = q;
    renderG2CalendarFacts();
    speakText(q.p, "__tts__");
  };

  function renderG2CalendarInteractive() {
    const q = currentQuestion;
    const isNth = q.subType === "find_nth_weekday";
    const title = isNth
      ? `請點出 ${q.month} 月的「<span style="color:#4ade80;">第 ${q.nth} 個星期${WK_NAMES[q.targetDow]}</span>」是幾號？`
      : `${q.ev.icon} ${q.ev.name}在 <span class="no-zy" style="color:#fde047;">${q.baseDay} 號</span>，請點出「<span style="color:#4ade80;">${q.forward ? `再過 ${q.weeks} 星期` : `${q.weeks} 星期前`}</span>」是幾號！`;

    mountStageHTML(`
      <div class="stage-card-3d" style="padding:8px 14px;">
        <div style="display:flex; justify-content:center; margin-bottom:2px;">
          ${renderTypeBadgeHTML(isNth ? "📅 月曆點點樂" : "⏱️ 一星期日期推算", q.v9Challenge ? "challenge" : "interactive")}
        </div>
        <div class="v10-stage-title" style="margin-bottom:4px;">${title}</div>
        ${buildCalGridHTML(q.month, q.startDow, q.days, {
          markDay: isNth ? null : q.baseDay,
          markIcon: isNth ? null : q.ev.icon,
          winDay: q.winDay,
          onClickFn: "pickG2CalDay"
        })}
      </div>
    `);
  }

  window.pickG2CalDay = function pickG2CalDay(day, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (day === q.ans) {
      roundLocked = true;
      q.winDay = day;
      renderG2CalendarInteractive();
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`找對囉！就是 ${q.month} 月 ${day} 號！📅`, "月曆時光機大師！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      const clickedDow = WK_NAMES[(q.startDow + day - 1) % 7];
      const msg = q.subType === "find_nth_weekday"
        ? `你點到的 ${day} 號是星期${clickedDow}喔！請找「星期${WK_NAMES[q.targetDow]}」那一排，由上往下數第 ${q.nth} 個！`
        : `一星期是 7 天，所以正下方（或正上方）就是加 7 或減 7 天喔！再算算看！`;
      speakText(msg, "__tts__");
    }
  };

  function renderG2CalendarDuration() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:8px 14px;">
        <div style="display:flex; justify-content:center; margin-bottom:2px;">
          ${renderTypeBadgeHTML("🗓️ 活動頭尾天數計算", "challenge")}
        </div>
        <div class="v10-stage-title" style="margin-bottom:4px;">
          ${q.ev}從 <span class="no-zy" style="color:#f472b6;">${q.rStart} 號到 ${q.rEnd} 號</span>（頭尾都算），一共舉辦幾天？
        </div>
        <div style="display:flex; justify-content:center; align-items:center; gap:16px; flex-wrap:wrap;">
          ${buildCalGridHTML(q.month, q.startDow, q.days, { rangeStart: q.rStart, rangeEnd: q.rEnd })}
          <div style="max-width:260px;">
            ${render3DNumberChoices(q.options, q.ans, "checkG2CalDurAns")}
          </div>
        </div>
      </div>
    `);
  }

  window.checkG2CalDurAns = function checkG2CalDurAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`算對了！總共 ${q.ans} 天！`, `從 ${q.rStart} 數到 ${q.rEnd}，頭尾都算要記得加 1 喔！`);
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`數數看粉紅色格子有幾格喔！從 ${q.rStart} 號算到 ${q.rEnd} 號，頭尾都算！`, "__tts__");
    }
  };

  function renderG2CalendarFacts() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("📖 年月日知識密碼", "core")}
        </div>
        <div style="text-align:center; margin:2px 0;">${sprite3D("owl", 82, "toy-3d-float")}</div>
        <div class="v10-stage-title">${q.p}</div>
        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:10px;">
          ${q.choices.map((ch, i) => `
            <button onclick="checkG2CalFactAns(${i}, this)" class="v10-tap-tile" style="font-size:1.15rem; min-width:130px; padding:12px 18px;">
              ${ch}
            </button>
          `).join("")}
        </div>
      </div>
    `);
  }

  window.checkG2CalFactAns = function checkG2CalFactAns(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const ch = q.choices[idx];
    if (ch === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`答對了！就是「${q.ans}」！🌟`, "時間曆法小博士！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(q.hint, "__tts__");
    }
  };

  // ==========================================================================
  // 🍕 關卡 6：g2_fraction — 分數平分廚房（互動披薩塗色 / 單位分數比大小 / 平分裁判 / 平分裝袋）
  // ==========================================================================
  function renderInteractivePizzaSVG(den, activeSet, interactive, size = 186) {
    const cx = 100, cy = 100, r = 84;
    const wedges = [];
    for (let i = 0; i < den; i++) {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const largeArc = (a1 - a0) > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
      const lit = activeSet.has(i);
      const midA = (a0 + a1) / 2;
      const px = cx + r * 0.56 * Math.cos(midA);
      const py = cy + r * 0.56 * Math.sin(midA);
      wedges.push(`
        <g ${interactive ? `onclick="toggleG2PizzaSlice(${i}, this)" style="cursor:pointer;"` : ""}>
          <path d="${d}" fill="${lit ? '#facc15' : '#334155'}" stroke="#fff" stroke-width="3" />
          ${lit ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="#ef4444" stroke="#fef08a" stroke-width="2"/>` : ""}
        </g>
      `);
    }
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 200 200" style="filter:drop-shadow(0 8px 18px rgba(0,0,0,0.45));">
        <circle cx="100" cy="100" r="93" fill="#d97706" stroke="#fef08a" stroke-width="3.5"/>
        ${wedges.join("")}
      </svg>
    `;
  }

  window.initG2Fraction = function initG2Fraction() {
    const sub = drawSubtype("g2_fraction", ["slice_paint", "compare_unit", "equal_parts_judge", "fair_share_bags"]);

    if (sub === "slice_paint") {
      const q = generateUnique("g2_fraction", () => {
        const den = pickOne([2, 3, 4, 6, 8]);
        const num = pickOne(den >= 4 ? [1, 1, 2] : [1]);
        return {
          subType: "slice_paint",
          v9TypeTag: "互動披薩分數製作",
          v9Interactive: true,
          den, num,
          selected: []
        };
      }, c => `pz:${c.num}/${c.den}`);
      currentQuestion = q;
      renderG2PizzaPaint();
      speakText(`披薩廚房接單囉！請點擊披薩片，塗上「${q.den} 分之 ${q.num}」個美味起司披薩，再按上菜按鈕！`, "__tts__");
      return;
    }

    if (sub === "compare_unit") {
      const q = generateUnique("g2_fraction", () => {
        const dens = shuffle([2, 3, 4, 6, 8]).slice(0, 2);
        const askBigger = Math.random() < 0.7;
        const leftBigger = dens[0] < dens[1];
        const ansSide = askBigger ? (leftBigger ? "left" : "right") : (leftBigger ? "right" : "left");
        return {
          subType: "compare_unit",
          v9TypeTag: "單位分數比大小",
          v9Challenge: true,
          d1: dens[0], d2: dens[1],
          askBigger, ansSide
        };
      }, c => `cmp:${c.d1}:${c.d2}:${c.askBigger}`);
      currentQuestion = q;
      renderG2CompareUnit();
      speakText(`同樣大的兩個披薩，左邊是 ${q.d1} 分之 1，右邊是 ${q.d2} 分之 1，哪一邊「${q.askBigger ? "比較大" : "比較小"}」？`, "__tts__");
      return;
    }

    if (sub === "equal_parts_judge") {
      const q = generateUnique("g2_fraction", () => {
        const den = pickOne([2, 3, 4]);
        const cards = shuffle([
          { id: "fair", ok: true, mode: "fair", den },
          { id: "bad1", ok: false, mode: "skew1", den },
          { id: "bad2", ok: false, mode: "skew2", den }
        ]);
        return {
          subType: "equal_parts_judge",
          v9TypeTag: "平分小裁判",
          den, cards
        };
      }, c => `eqj:${c.den}`);
      currentQuestion = q;
      renderG2EqualJudge();
      speakText(`哪一張長條蛋糕圖有「真正平分」成 ${q.den} 等分，每一塊大小完全一樣？`, "__tts__");
      return;
    }

    // fair_share_bags: 餅乾平分裝袋（除法與分數前導）
    const q = generateUnique("g2_fraction", () => {
      const pairs = [
        [6, 2], [8, 2], [10, 2], [12, 2],
        [6, 3], [9, 3], [12, 3],
        [8, 4], [12, 4]
      ];
      const [total, bags] = pickOne(pairs);
      const ans = total / bags;
      const treat = pickOne(["🍪", "🍩", "🍓", "🧁"]);
      return {
        subType: "fair_share_bags",
        v9TypeTag: "平分裝袋大挑戰",
        v9Interactive: true,
        total, bags, ans, treat,
        packed: false,
        options: buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, bags], 4, { min: 1, max: 10 })
      };
    }, c => `bag:${c.total}/${c.bags}`);
    currentQuestion = q;
    renderG2FairBags();
    speakText(`一共有 ${q.total} 個點心，要平分裝進 ${q.bags} 個袋子裡，每個袋子分到幾個？點袋子可以幫忙平分裝袋喔！`, "__tts__");
  };

  function renderG2PizzaPaint() {
    const q = currentQuestion;
    const set = new Set(q.selected);
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🍕 互動披薩分數製作", "interactive")}
        </div>
        <div class="v10-stage-title">請點擊披薩片放上起司，做出「<span class="no-zy" style="color:#fde047;">${q.den} 分之 ${q.num}（${q.num}/${q.den}）</span>」個披薩！</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:20px; flex-wrap:wrap; margin:4px 0;">
          <div style="text-align:center;">
            ${sprite3D("pizzatoy", 92, "toy-3d-bounce")}
            <div class="no-zy" style="background:#0f172a; border:2.5px solid #fde047; border-radius:14px; padding:4px 12px; font-weight:900; color:#fde047; margin-top:4px;">
              目前：${set.size} / ${q.den}
            </div>
          </div>
          <div>${renderInteractivePizzaSVG(q.den, set, true, 184)}</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button onclick="serveG2Pizza(this)" class="arcade-btn green" style="font-size:1.1rem; padding:10px 24px; border-radius:999px;">🍽️ 美味上菜！</button>
            <button onclick="clearG2Pizza()" class="arcade-btn yellow no-zy" style="font-size:0.9rem; padding:6px 16px; border-radius:999px;">🔄 重塗</button>
          </div>
        </div>
      </div>
    `);
  }

  window.toggleG2PizzaSlice = function toggleG2PizzaSlice(idx, el) {
    if (roundLocked) return;
    const q = currentQuestion;
    const pos = q.selected.indexOf(idx);
    if (pos >= 0) q.selected.splice(pos, 1);
    else q.selected.push(idx);
    sfxPop();
    playTone(523.25 + q.selected.length * 70, "triangle", 0.14, 0.22);
    renderG2PizzaPaint();
  };

  window.clearG2Pizza = function clearG2Pizza() {
    if (roundLocked) return;
    currentQuestion.selected = [];
    sfxClick();
    renderG2PizzaPaint();
  };

  window.serveG2Pizza = function serveG2Pizza(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const cnt = q.selected.length;
    if (cnt === q.num) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`香噴噴的 ${q.num}/${q.den} 個披薩上菜囉！🍕`, `平分成 ${q.den} 份取 ${q.num} 份，超標準！`);
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`披薩平分成 ${q.den} 片，你目前選了 ${cnt} 片喔！${q.den} 分之 ${q.num} 需要點亮剛剛好 ${q.num} 片！`, "__tts__");
    }
  };

  function renderG2CompareUnit() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("⚖️ 單位分數視覺比大小", "challenge")}
        </div>
        <div class="v10-stage-title">
          同樣大的兩個披薩，哪一邊「<span style="color:#4ade80;">${q.askBigger ? "比較大塊" : "比較小塊"}</span>」？
        </div>
        <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:26px; flex-wrap:wrap; margin:4px 0 8px;">
          <button onclick="checkG2CompareUnit('left', this)" class="v10-tap-tile" style="display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 16px;">
            ${renderInteractivePizzaSVG(q.d1, new Set([0]), false, 134)}
            <span style="font-size:1.2rem; color:#fde047;">🍕 左邊：1 / ${q.d1}</span>
          </button>
          <div style="font-size:1.6rem; font-weight:900; color:#bae6fd;">VS</div>
          <button onclick="checkG2CompareUnit('right', this)" class="v10-tap-tile" style="display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 16px;">
            ${renderInteractivePizzaSVG(q.d2, new Set([0]), false, 134)}
            <span style="font-size:1.2rem; color:#fde047;">🍕 右邊：1 / ${q.d2}</span>
          </button>
        </div>
      </div>
    `);
  }

  window.checkG2CompareUnit = function checkG2CompareUnit(side, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (side === q.ansSide) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      const winD = side === "left" ? q.d1 : q.d2;
      showVictoryBanner(`答對了！1/${winD} ${q.askBigger ? "比較大" : "比較小"}！🍕`, "切得越少份，每一份就越大塊喔！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText("仔細看黃色披薩片的大小喔！分母越大代表切得越多份，每一片反而越小塊！", "__tts__");
    }
  };

  function buildCakeBarSVG(den, mode) {
    const w = 156, h = 56;
    let cuts = [];
    if (mode === "fair") {
      for (let i = 1; i < den; i++) cuts.push((w * i) / den);
    } else if (mode === "skew1") {
      if (den === 2) cuts = [w * 0.28];
      else if (den === 3) cuts = [w * 0.18, w * 0.45];
      else cuts = [w * 0.14, w * 0.34, w * 0.62];
    } else {
      if (den === 2) cuts = [w * 0.72];
      else if (den === 3) cuts = [w * 0.55, w * 0.82];
      else cuts = [w * 0.35, w * 0.68, w * 0.86];
    }
    const pts = [0, ...cuts, w];
    const palette = ["#f472b6", "#facc15", "#38bdf8", "#4ade80"];
    return `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        ${pts.slice(0, -1).map((x0, i) => `
          <rect x="${x0}" y="4" width="${pts[i + 1] - x0}" height="${h - 8}" fill="${palette[i % palette.length]}" stroke="#fff" stroke-width="3" rx="3"/>
        `).join("")}
      </svg>
    `;
  }

  function renderG2EqualJudge() {
    const q = currentQuestion;
    const labels = ["A 蛋糕", "B 蛋糕", "C 蛋糕"];
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:12px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:4px;">
          ${renderTypeBadgeHTML("🧐 平分小裁判", "core")}
        </div>
        <div class="v10-stage-title">哪一條蛋糕有「<span style="color:#4ade80;">真正平分</span>」成 <span class="no-zy" style="color:#fde047;">${q.den}</span> 等分，每一塊都一樣大？</div>
        <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap; margin-top:10px;">
          ${q.cards.map((c, i) => `
            <button onclick="checkG2EqualJudge(${i}, this)" class="v10-tap-tile no-zy" style="display:flex; flex-direction:column; align-items:center; gap:8px; padding:14px 16px;">
              ${buildCakeBarSVG(c.den, c.mode)}
              <span style="font-size:1.05rem; color:#fde047;">🍰 ${labels[i]}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `);
  }

  window.checkG2EqualJudge = function checkG2EqualJudge(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.cards[idx] && q.cards[idx].ok) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`好眼力！這條真的平分成 ${q.den} 等分！🍰`, "每一份一樣大才叫平分喔！");
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText("這條蛋糕切得有大塊也有小塊，沒有平分喔！找每一塊寬度完全一樣的那一條！", "__tts__");
    }
  };

  function renderG2FairBags() {
    const q = currentQuestion;
    mountStageHTML(`
      <div class="stage-card-3d" style="padding:10px 16px;">
        <div style="display:flex; justify-content:center; margin-bottom:3px;">
          ${renderTypeBadgeHTML("🎁 餅乾平分裝袋", "interactive")}
        </div>
        <div class="v10-stage-title">
          把 <span class="no-zy" style="color:#fde047;">${q.total}</span> 個點心平分裝進 <span class="no-zy" style="color:#38bdf8;">${q.bags}</span> 個袋子，每袋有幾個？
        </div>

        <div class="no-zy" style="display:flex; flex-direction:column; align-items:center; gap:8px; margin:4px 0 6px;">
          <div id="v10TreatTray" style="background:rgba(15,23,42,0.78); border:2px solid #fde047; border-radius:14px; padding:6px 14px; font-size:1.35rem; min-height:38px; display:flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:center;">
            ${q.packed ? `<span style="font-size:0.95rem; color:#4ade80; font-weight:900;">✨ 已經平分裝好囉！數一數每個袋子裡有幾個！</span>` : q.treat.repeat(q.total)}
            ${!q.packed ? `<button onclick="packG2FairBagsAnim(this)" class="arcade-btn yellow" style="font-size:0.88rem; padding:4px 12px; border-radius:999px; margin-left:6px;">✨ 幫我平分裝袋！</button>` : ""}
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
            ${Array.from({ length: q.bags }).map((_, bi) => `
              <div id="v10FairBag_${bi}" style="background:rgba(30,58,138,0.65); border:2.5px solid #38bdf8; border-radius:16px; padding:7px 12px; min-width:102px; text-align:center;">
                <div style="font-size:12px; font-weight:900; color:#bae6fd;">🛍️ 第 ${bi + 1} 袋</div>
                <div style="font-size:1.3rem; min-height:28px; margin-top:2px;">${q.packed ? q.treat.repeat(q.ans) : "？"}</div>
              </div>
            `).join("")}
          </div>
        </div>

        ${render3DNumberChoices(q.options, q.ans, "checkG2FairBagsAns")}
      </div>
    `);
  }

  window.packG2FairBagsAnim = function packG2FairBagsAnim(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.packed) return;
    q.packed = true;
    sfxPop();
    const tray = document.getElementById("v10TreatTray") || btnEl;
    const firstBag = document.getElementById("v10FairBag_0");
    if (window.V10FX && firstBag) {
      for (let b = 0; b < q.bags; b++) {
        const bagEl = document.getElementById(`v10FairBag_${b}`);
        setTimeout(() => {
          window.V10FX.animateParabolicFly(q.treat, tray, bagEl, b === q.bags - 1 ? () => {
            sfxSuccess();
            renderG2FairBags();
          } : null, { size: 36, duration: 300 });
        }, b * 95);
      }
    } else {
      renderG2FairBags();
    }
  };

  window.checkG2FairBagsAns = function checkG2FairBagsAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      roundLocked = true;
      sfxSuccess();
      addStarReward(1, btnEl);
      showVictoryBanner(`平分成功！每袋剛剛好 ${q.ans} 個！🎁`, `${q.ans} × ${q.bags} ＝ ${q.total}！`);
    } else {
      sfxWrong();
      recordWrongAttempt();
      speakText(`可以按「幫我平分裝袋」看看每個袋子有幾個點心喔！`, "__tts__");
    }
  };

  // ==========================================================================
  // 3. 掛鉤 loadNextQuestion 路由器，無縫接入 6 大全新關卡！
  // ==========================================================================
  const V10_MODE_DISPATCH = {
    k2_potion: () => window.initK2Potion(),
    k2_parking: () => window.initK2Parking(),
    g1_balance: () => window.initG1Balance(),
    g1_treasure_map: () => window.initG1TreasureMap(),
    g2_calendar: () => window.initG2Calendar(),
    g2_fraction: () => window.initG2Fraction()
  };

  const _origLoadNextV9 = window.loadNextQuestion;
  window.loadNextQuestion = function loadNextQuestion_v10() {
    if (typeof currentModeId === "string" && V10_MODE_DISPATCH[currentModeId]) {
      injectV10StageStyles();
      if (typeof clearSpotlightCount === "function") clearSpotlightCount();
      if (typeof clearAllArcadeTimers === "function") clearAllArcadeTimers();
      roundLocked = false;
      wrongAttemptsThisRound = 0;
      if (typeof lastWrongTimestamp !== "undefined") {
        lastWrongTimestamp = 0;
        antiMashLockUntil = 0;
      }
      if (typeof document !== "undefined" && document.body) {
        document.body.classList.remove("antimash-locked");
      }
      if (typeof updateBossBannerForRound === "function") updateBossBannerForRound();
      if (typeof updateTauntMonsterHUD === "function") updateTauntMonsterHUD();
      if (typeof updateBuddyCompanionHUD === "function") updateBuddyCompanionHUD();
      if (V9 && typeof V9.clearV9HintBanner === "function") V9.clearV9HintBanner();
      const out = V10_MODE_DISPATCH[currentModeId]();
      if (V9 && typeof V9.ensureV9ToolbarButtons === "function") V9.ensureV9ToolbarButtons();
      return out;
    }
    const res = _origLoadNextV9();
    if (window.V10FX) window.V10FX.syncFeverStageAura();
    return res;
  };

  // 若已渲染導覽列，立即同步更新顯示新關卡！
  if (typeof renderModeSubnav === "function") renderModeSubnav();
  if (typeof renderTopBattleTheater === "function") renderTopBattleTheater();
})();
