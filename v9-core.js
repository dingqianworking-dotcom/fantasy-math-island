/* ============================================================================
 * 🌟 奇幻數學冒險島 v9.0 — 核心引擎 (v9-core.js)
 * 1. 全單元真隨機洗牌袋 (Shuffle-Bag) ＋ 近期題目防重複引擎 (Anti-Repeat)
 * 2. 自適應階梯難度 (暖身 ⭐ ➔ 靈活變身 ⭐⭐ ➔ 燒腦挑戰 👑)
 * 3. 每日/當次互動小冒險任務板 (Mini-Quests) ＋ 題型解鎖成就追蹤
 * 4. 精準題目語音路由器（新題型自動切換清晰中文朗讀，絕不誤播舊音檔）
 * 5. 進入年級隨機開場 ＋ 過關「同單元新題型 / 隨機跳關」雙自主按鈕 ＋ 一鍵換新題
 * ============================================================================ */
(function initV9CoreEngine() {
  if (window.__v9CoreLoaded) return;
  window.__v9CoreLoaded = true;

  // ==========================================================================
  // 1. 通用無偏洗牌與防重複題庫袋 (Fisher-Yates + Shuffle Bag + Anti-Repeat)
  // ==========================================================================
  function shuffle(arr) {
    const a = Array.isArray(arr) ? arr.slice() : [];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pickOne(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // 數字選項產生器（預設洗牌防背位置，keepSorted 僅在幼兒數線需要時用）
  function buildNumberOptions(ans, distractors, count = 4, { min = 0, max = 999, keepSorted = false } = {}) {
    const set = new Set([ans]);
    const pool = shuffle(distractors || []);
    for (const d of pool) {
      if (set.size >= count) break;
      if (typeof d === "number" && !Number.isNaN(d) && d >= min && d <= max && d !== ans) {
        set.add(d);
      }
    }
    // 補齊安全備援誘答
    const deltas = shuffle([1, -1, 2, -2, 3, -3, 10, -10, 4, -4, 5, -5]);
    for (const delta of deltas) {
      if (set.size >= count) break;
      const cand = ans + delta;
      if (cand >= min && cand <= max && !set.has(cand)) set.add(cand);
    }
    let idx = min;
    while (set.size < count && idx <= max) {
      if (!set.has(idx)) set.add(idx);
      idx++;
    }
    const out = Array.from(set).slice(0, count);
    return keepSorted ? out.sort((a, b) => a - b) : shuffle(out);
  }

  // 中班專屬 3 選 1 數線窗（維持由小到大好讀，但答案左/中/右機率均等！）
  function buildK2WindowOptions(ans, minVal = 1, maxVal = 6, count = 3) {
    const validStarts = [];
    for (let s = minVal; s <= maxVal - count + 1; s++) {
      if (ans >= s && ans <= s + count - 1) validStarts.push(s);
    }
    if (validStarts.length > 0) {
      const start = pickOne(validStarts);
      return Array.from({ length: count }, (_, i) => start + i);
    }
    return buildNumberOptions(ans, [ans - 1, ans + 1, ans - 2, ans + 2], count, { min: minVal, max: maxVal, keepSorted: true });
  }

  // 持久化記憶（跨重整也不會每次進去都從同一題開始！）
  const DECK_STORAGE_KEY = "fantasy_math_island_v9_deck_v1";
  let deckMemory = {
    subtypeBags: {},     // modeId -> remaining shuffled subtype keys
    lastSubtype: {},     // modeId -> last played subtype
    recentSigs: {},      // modeId -> array of recent question signatures
    lastOpeningMode: {}, // gradeKey -> last opening modeId
    unitStats: {},       // modeId -> { streak, attempts, wins }
    typesSeen: {}        // modeId -> array of subtype keys seen
  };

  function loadDeckMemory() {
    try {
      const raw = localStorage.getItem(DECK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          deckMemory = Object.assign(deckMemory, parsed);
        }
      }
    } catch (e) {}
  }

  function saveDeckMemory() {
    try {
      localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(deckMemory));
    } catch (e) {}
  }
  loadDeckMemory();

  // 從某單元的題型池抽出下一個題型（保證整套題型輪過一輪才重洗，且跨洗牌絕不連出同題型！）
  function drawSubtype(modeId, subtypes, opts = {}) {
    if (!subtypes || subtypes.length === 0) return "default";
    if (subtypes.length === 1) return subtypes[0];

    const key = opts.bagKey ? `${modeId}::${opts.bagKey}` : modeId;
    let bag = Array.isArray(deckMemory.subtypeBags[key])
      ? deckMemory.subtypeBags[key].filter(t => subtypes.includes(t))
      : [];

    if (bag.length === 0) {
      bag = shuffle(subtypes);
      const last = deckMemory.lastSubtype[key];
      // 若重洗後第一題剛好跟上一題重複，把它換到後面！
      if (last && bag.length > 1 && bag[0] === last) {
        const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
        const tmp = bag[0];
        bag[0] = bag[swapIdx];
        bag[swapIdx] = tmp;
      }
    }

    // 自適應挑戰偏好：若玩家連對 >= 2 且題袋裡有標記 challengeTypes，有機會提前抽到進階變化題
    let pickedIdx = 0;
    if (opts.challengeTypes && opts.challengeTypes.length > 0) {
      const tier = getAdaptiveTier(modeId);
      if (tier >= 2 && Math.random() < 0.65) {
        const idx = bag.findIndex(t => opts.challengeTypes.includes(t));
        if (idx >= 0) pickedIdx = idx;
      } else if (tier === 0 && opts.warmupTypes && opts.warmupTypes.length > 0 && Math.random() < 0.7) {
        const idx = bag.findIndex(t => opts.warmupTypes.includes(t));
        if (idx >= 0) pickedIdx = idx;
      }
    }

    const picked = bag.splice(pickedIdx, 1)[0];
    deckMemory.subtypeBags[key] = bag;
    deckMemory.lastSubtype[key] = picked;
    if (!deckMemory.typesSeen[modeId]) deckMemory.typesSeen[modeId] = [];
    if (!deckMemory.typesSeen[modeId].includes(picked)) {
      deckMemory.typesSeen[modeId].push(picked);
    }
    saveDeckMemory();
    return picked;
  }

  // 防重複產生器：最多重抽 maxTries 次，確保新題簽名不在近期清單內
  function generateUnique(modeId, generatorFn, signatureFn, maxTries = 14) {
    const recent = deckMemory.recentSigs[modeId] || [];
    let best = null;
    let bestSig = "";
    for (let i = 0; i < maxTries; i++) {
      const candidate = generatorFn();
      const sig = String(signatureFn(candidate));
      best = candidate;
      bestSig = sig;
      if (!recent.includes(sig)) break;
    }
    const updated = recent.filter(s => s !== bestSig);
    updated.push(bestSig);
    while (updated.length > 10) updated.shift();
    deckMemory.recentSigs[modeId] = updated;
    saveDeckMemory();
    return best;
  }

  // 自適應難度階梯：0=基礎暖身, 1=靈活變化, 2=燒腦挑戰
  function getAdaptiveTier(modeId) {
    const st = deckMemory.unitStats[modeId] || { streak: 0, wins: 0 };
    const globalStreak = typeof streakCount === "number" ? streakCount : 0;
    if (st.streak >= 3 || (st.wins >= 3 && globalStreak >= 2)) return 2;
    if (st.streak >= 1 || st.wins >= 1 || globalStreak >= 1) return 1;
    return 0;
  }

  function recordUnitResult(modeId, isWin, isCleanFirstTry) {
    if (!modeId) return;
    if (!deckMemory.unitStats[modeId]) deckMemory.unitStats[modeId] = { streak: 0, wins: 0 };
    const st = deckMemory.unitStats[modeId];
    if (isWin) {
      st.wins += 1;
      st.streak = isCleanFirstTry ? (st.streak + 1) : Math.max(1, st.streak);
    } else {
      st.streak = 0;
    }
    saveDeckMemory();
  }

  function getUnitTypeProgress(modeId, totalTypes) {
    const seen = (deckMemory.typesSeen[modeId] || []).length;
    return { seen: Math.min(seen, totalTypes || seen), total: totalTypes || seen };
  }

  // 記錄各單元總題型數（與實際 drawSubtype 嚴格對齊，供冒險地圖顯示收集進度！）
  const UNIT_TYPE_COUNTS = {
    k2_bubble: 3, k2_bigsmall: 4, k2_sortbasket: 3,
    k2_pattern: 4, k2_balloon: 3, k2_train: 2,
    g1_u1: 3, g1_u2: 3, g1_u3: 3, g1_u4: 4, g1_u5: 3, g1_pizza: 3,
    g1_u6_num: 6, g1_u7_add: 5, g1_u8_sub: 5, g1_u9_clock: 4,
    g2_u1: 5, g2_u2: 3, g2_rocket: 3, g2_shop: 3, g2_u3: 4, g2_u4: 4, g2_minecart: 3, g2_u5: 4,
    g2_u6_twostep: 4, g2_u7_mult: 6, g2_u8_clock: 4, g2_u9_mult: 6, g2_u10_weight: 4
  };

  // ==========================================================================
  // 2. 🎯 互動小冒險任務系統 (Mini-Quests) — 給孩子即時微目標與成就獎勵！
  // ==========================================================================
  const QUEST_STORAGE_KEY = "fantasy_math_island_v9_quests_v1";
  const QUEST_TEMPLATES = [
    { id: "variety_3", icon: "🎲", title: "體驗 3 種不同題型", target: 3, reward: 5, track: "variety" },
    { id: "clean_2", icon: "⚡", title: "一次答對 2 題", target: 2, reward: 5, track: "clean" },
    { id: "interactive_2", icon: "🖐️", title: "完成 2 題動手操作題", target: 2, reward: 5, track: "interactive" },
    { id: "challenge_1", icon: "🔥", title: "攻破 1 題進階挑戰題", target: 1, reward: 6, track: "challenge" },
    { id: "streak_3", icon: "🌟", title: "達成連對 3 題 FEVER", target: 3, reward: 6, track: "streak" },
    { id: "solve_4", icon: "🏆", title: "累積答對 4 題數學關", target: 4, reward: 5, track: "solve" }
  ];

  let questState = {
    activeIdx: 0,
    progress: 0,
    completedCount: 0,
    varietySet: []
  };

  function loadQuestState() {
    try {
      const raw = localStorage.getItem(QUEST_STORAGE_KEY);
      if (raw) questState = Object.assign(questState, JSON.parse(raw));
    } catch (e) {}
  }
  function saveQuestState() {
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(questState));
    } catch (e) {}
  }
  loadQuestState();

  function getActiveQuest() {
    return QUEST_TEMPLATES[questState.activeIdx % QUEST_TEMPLATES.length];
  }

  function showQuestCompleteToast(quest) {
    const old = document.getElementById("v9QuestToast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "v9QuestToast";
    el.className = "v9-quest-toast no-zy";
    el.innerHTML = `
      <span style="font-size:1.5rem;">${quest.icon}</span>
      <div>
        <div style="font-size:0.86rem; color:#fde047; font-weight:900;">🎉 任務達成！+${quest.reward} ⭐</div>
        <div style="font-size:0.78rem; color:#fff; font-weight:800;">${quest.title}</div>
      </div>
    `;
    document.body.appendChild(el);
    setTimeout(() => {
      el.classList.add("fade-out");
      setTimeout(() => { if (el.parentNode) el.remove(); }, 350);
    }, 2600);
  }

  function advanceQuestOnWin(meta) {
    const q = getActiveQuest();
    let hit = false;
    if (q.track === "solve") {
      questState.progress += 1;
      hit = true;
    } else if (q.track === "clean" && meta.isClean) {
      questState.progress += 1;
      hit = true;
    } else if (q.track === "interactive" && meta.isInteractive) {
      questState.progress += 1;
      hit = true;
    } else if (q.track === "challenge" && meta.isChallenge) {
      questState.progress += 1;
      hit = true;
    } else if (q.track === "streak") {
      questState.progress = Math.max(questState.progress, typeof streakCount === "number" ? streakCount : 0);
      hit = true;
    } else if (q.track === "variety") {
      const tag = `${currentModeId}:${meta.typeTag || "base"}`;
      if (!questState.varietySet.includes(tag)) {
        questState.varietySet.push(tag);
        questState.progress = questState.varietySet.length;
        hit = true;
      }
    }

    if (hit && questState.progress >= q.target) {
      totalStars += q.reward;
      questState.completedCount += 1;
      questState.activeIdx = (questState.activeIdx + 1) % QUEST_TEMPLATES.length;
      questState.progress = 0;
      questState.varietySet = [];
      persistPlayerSave();
      showQuestCompleteToast(q);
      if (typeof renderTopBattleTheater === "function") renderTopBattleTheater();
    }
    saveQuestState();
    renderV9QuestPill();
  }

  function renderV9QuestPill() {
    const btn = document.getElementById("v9QuestHudBtn");
    if (!btn) return;
    const q = getActiveQuest();
    const prog = Math.min(q.target, questState.progress);
    btn.innerHTML = `<span>${q.icon}</span><span class="v9-q-label">${q.title}</span><span class="v9-q-cnt">${prog}/${q.target}</span>`;
    btn.title = `目前冒險任務：${q.title}（完成送 +${q.reward}⭐！已完成 ${questState.completedCount} 個任務）`;
  }

  // ==========================================================================
  // 3. 題型徽章渲染器 & 共用互動元件樣式注入
  // ==========================================================================
  function renderTypeBadgeHTML(label, { tier = 1, interactive = false, challenge = false } = {}) {
    const tierPill = challenge || tier >= 2
      ? `<span class="v9-tier-pill hard">🔥 進階挑戰 +1⭐</span>`
      : (interactive
          ? `<span class="v9-tier-pill interactive">🖐️ 動手互動</span>`
          : `<span class="v9-tier-pill warm">✨ 靈活出題</span>`);
    return `
      <div class="v9-type-meta-row no-zy">
        <span class="v9-type-tag">${label}</span>
        ${tierPill}
      </div>
    `;
  }

  function injectV9Styles() {
    if (document.getElementById("v9EngineStyles")) return;
    const st = document.createElement("style");
    st.id = "v9EngineStyles";
    st.textContent = `
      .v9-type-meta-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 2px;
      }
      .v9-type-tag {
        background: rgba(15, 23, 42, 0.85);
        border: 2px solid #7dd3fc;
        color: #e0f2fe;
        font-size: 0.78rem;
        font-weight: 900;
        padding: 2px 10px;
        border-radius: 999px;
        letter-spacing: 0.3px;
      }
      .v9-tier-pill {
        font-size: 0.76rem;
        font-weight: 900;
        padding: 2px 10px;
        border-radius: 999px;
        border: 2px solid #fff;
        color: #fff;
      }
      .v9-tier-pill.warm { background: linear-gradient(90deg, #0284c7, #2563eb); }
      .v9-tier-pill.interactive { background: linear-gradient(90deg, #16a34a, #0d9488); }
      .v9-tier-pill.hard {
        background: linear-gradient(90deg, #ea580c, #db2777);
        border-color: #fde047;
        box-shadow: 0 0 10px rgba(251, 146, 60, 0.55);
      }

      /* 頂部「換一題」＋「小任務」按鈕 */
      .v9-reroll-btn {
        cursor: pointer;
        padding: 4px 11px;
        border-radius: 999px;
        border: 2.5px solid #fde047;
        background: linear-gradient(180deg, #7c3aed, #4c1d95);
        color: #fff;
        font-weight: 900;
        font-size: 0.82rem;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        box-shadow: 0 3px 0 #1e1b4b;
        transition: transform 0.12s;
        white-space: nowrap;
      }
      .v9-reroll-btn:active { transform: translateY(2px); }

      .v9-quest-pill-btn {
        cursor: pointer;
        padding: 4px 10px;
        border-radius: 999px;
        border: 2px solid #fde047;
        background: rgba(15, 23, 42, 0.86);
        color: #fef08a;
        font-weight: 900;
        font-size: 0.76rem;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        max-width: 245px;
        overflow: hidden;
        white-space: nowrap;
      }
      .v9-quest-pill-btn .v9-q-label {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v9-quest-pill-btn .v9-q-cnt {
        background: #f59e0b;
        color: #0f172a;
        padding: 0 6px;
        border-radius: 999px;
        font-size: 0.74rem;
        flex-shrink: 0;
      }
      @media (max-width: 600px) {
        .v9-quest-pill-btn .v9-q-label { max-width: 98px; }
      }

      /* 任務完成彈跳通知（置於底部中央，絕不遮擋頂部「聽題目」工具列！） */
      .v9-quest-toast {
        position: fixed;
        bottom: 16px;
        top: auto;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9890;
        background: linear-gradient(135deg, #1e1b4b, #6d28d9);
        border: 3.5px solid #fde047;
        border-radius: 22px;
        padding: 9px 18px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.65), 0 0 22px rgba(250, 204, 21, 0.55);
        animation: grandCardPopIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        transition: opacity 0.32s, transform 0.32s;
      }
      .v9-quest-toast.fade-out {
        opacity: 0;
        transform: translateX(-50%) translateY(16px);
      }

      /* 💬 答錯時的醒目暖心提示氣泡（靜音裝置也能一眼看懂原因！） */
      .v9-kid-hint-banner {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: linear-gradient(90deg, rgba(180, 83, 9, 0.94), rgba(154, 52, 18, 0.94));
        border: 3px solid #fde047;
        border-radius: 18px;
        padding: 7px 14px;
        margin-top: 6px;
        color: #fef9c3;
        font-size: 0.95rem;
        font-weight: 900;
        line-height: 1.45;
        text-align: left;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
        animation: grandCardPopIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      /* 🔤 注音高對比度修復（深色卡片上清晰可讀）＋ 標點黏合不斷行 */
      .tw-zy-rt, .tw-zy-rt i, .tw-zy-tone, .tw-zy-light {
        color: currentColor !important;
        opacity: 0.9;
      }
      .v9-zy-keep {
        white-space: nowrap;
        display: inline-block;
      }

      /* 🛠️ 頂部工具列單排精簡佈局 ＋ 高對比紫色按鈕 */
      #v8CenterToolCluster {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-wrap: wrap !important;
        gap: 5px !important;
      }
      #gradeSmartHelperSlot {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        flex-wrap: wrap !important;
      }
      .v8-helper-pill-btn {
        padding: 4px 10px !important;
        font-size: 0.8rem !important;
      }
      .v8-helper-pill-btn.purple {
        background: linear-gradient(180deg, #9333ea, #6b21a8) !important;
        border-color: #fde047 !important;
        color: #fef9c3 !important;
      }

      /* 🏆 過關慶典緊湊零捲軸佈局（1280×712 完美一頁呈現，按鈕絕不被飄字遮住！） */
      #fxCanvas {
        z-index: 9580 !important;
      }
      .grand-victory-modal {
        z-index: 9650 !important;
      }
      .grand-victory-card {
        padding: 10px 18px 12px !important;
        gap: 3px !important;
        max-height: 94dvh !important;
        overflow-y: auto !important;
        scrollbar-width: none !important;
      }
      .grand-victory-card::-webkit-scrollbar { display: none; }
      .grand-victory-card .vic-three-stars-row {
        transform: scale(0.76);
        margin: -12px 0 -14px !important;
      }
      .grand-victory-card .vic-hero-dancer img {
        width: 56px !important;
        height: 56px !important;
      }
      .grand-victory-card .vic-stamp-box {
        padding: 4px 10px !important;
        margin: 1px 0 !important;
      }
      .grand-victory-card .vic-main-title {
        font-size: clamp(1.15rem, 3.2vw, 1.45rem) !important;
        line-height: 1.3 !important;
      }
      .grand-victory-card .vic-sub-title {
        font-size: 0.88rem !important;
        line-height: 1.35 !important;
      }

      /* 🏰 小二直式定位板與位值積木緊湊化（712px 螢幕高度一頁全覽不裁切、零捲軸！） */
      .vm-workspace-row {
        gap: 10px !important;
        margin: 0 !important;
      }
      .vert-math-board {
        padding: 4px 8px !important;
        row-gap: 1px !important;
      }
      .vert-math-board .vm-header-cell {
        font-size: 0.78rem !important;
        padding: 1px 4px !important;
      }
      .vert-math-board .vm-carry-cell {
        min-height: 18px !important;
        font-size: 0.76rem !important;
      }
      .vert-math-board .vm-digit-cell {
        font-size: 1.38rem !important;
        min-height: 26px !important;
        line-height: 1.1 !important;
      }
      .vert-math-board .vm-input-box {
        width: 36px !important;
        height: 36px !important;
        font-size: 1.3rem !important;
      }
      .vm-side-panel {
        gap: 4px !important;
      }
      .vm-key-btn {
        min-width: 36px !important;
        height: 32px !important;
        font-size: 1rem !important;
      }
      .pv-rod-ten {
        height: 26px !important;
        width: 9px !important;
      }
      .pv-cube-one {
        width: 9px !important;
        height: 9px !important;
      }
      #gameInteractiveMount .stage-card-3d > div[style*="margin-top:6px"][style*="max-width:540px"] {
        margin-top: 2px !important;
        padding: 5px 10px !important;
      }
      #gameInteractiveMount .stage-card-3d > div[style*="margin-top:6px"][style*="max-width:540px"] div[style*="min-height:56px"] {
        min-height: 28px !important;
      }
      #gameInteractiveMount .stage-card-3d > div[style*="margin-top:6px"][style*="max-width:540px"] div[style*="min-height:34px"] {
        min-height: 24px !important;
      }

      /* 🛒 收銀台已放數量單行不折行 */
      #g2ShopAuditReadout {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
      }

      /* 共用互動元件：比大小符號鈕 / 判斷對錯卡 / 排序卡 / 矩陣點選格 */
      .v9-cmp-btn-row {
        display: flex;
        justify-content: center;
        gap: 16px;
        flex-wrap: wrap;
        margin: 10px 0 4px;
      }
      .v9-cmp-btn {
        cursor: pointer;
        width: 84px;
        height: 80px;
        border-radius: 24px;
        border: 4px solid #fff;
        background: linear-gradient(180deg, #facc15, #eab308);
        color: #0f172a;
        font-size: 2.3rem;
        font-weight: 900;
        box-shadow: 0 7px 0 #854d0e;
        transition: transform 0.14s;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .v9-cmp-btn:hover { transform: translateY(-3px) scale(1.06); }
      .v9-cmp-btn:active { transform: translateY(3px); }
      .v9-cmp-btn small { font-size: 0.72rem; margin-top: -6px; color: #451a03; }

      .v9-tf-btn-row {
        display: flex;
        justify-content: center;
        gap: 16px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .v9-tf-btn {
        cursor: pointer;
        min-width: 145px;
        padding: 12px 20px;
        border-radius: 22px;
        border: 4px solid #fff;
        font-size: 1.25rem;
        font-weight: 900;
        color: #fff;
        box-shadow: 0 6px 0 #0f172a;
        transition: transform 0.14s;
      }
      .v9-tf-btn.yes { background: linear-gradient(180deg, #22c55e, #15803d); }
      .v9-tf-btn.no  { background: linear-gradient(180deg, #ef4444, #b91c1c); }
      .v9-tf-btn:hover { transform: translateY(-2px) scale(1.04); }

      .v9-order-card {
        cursor: pointer;
        min-width: 102px;
        min-height: 92px;
        padding: 10px 14px;
        border-radius: 22px;
        border: 3.5px solid #38bdf8;
        background: linear-gradient(180deg, #1e293b, #0f172a);
        color: #fff;
        font-weight: 900;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        position: relative;
        box-shadow: 0 5px 0 #020617;
        transition: transform 0.15s, border-color 0.15s;
      }
      .v9-order-card.picked {
        border-color: #fde047;
        background: linear-gradient(180deg, #1d4ed8, #1e1b4b);
        transform: translateY(-4px);
      }
      .v9-order-badge {
        position: absolute;
        top: -10px;
        right: -8px;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: #fde047;
        color: #0f172a;
        border: 2.5px solid #0f172a;
        font-size: 1rem;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .v9-pair-card {
        cursor: pointer;
        min-width: 82px;
        min-height: 82px;
        padding: 8px 12px;
        border-radius: 20px;
        border: 3.5px solid #fff;
        background: linear-gradient(180deg, #3b82f6, #1d4ed8);
        color: #fff;
        font-size: 1.9rem;
        font-weight: 900;
        box-shadow: 0 6px 0 #0f172a;
        transition: transform 0.15s;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .v9-pair-card.selected {
        background: linear-gradient(180deg, #facc15, #d97706);
        color: #0f172a;
        border-color: #fef08a;
        transform: translateY(-6px) scale(1.08);
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.7), 0 6px 0 #78350f;
      }

      .v9-clock-ctrl-btn {
        cursor: pointer;
        padding: 8px 14px;
        border-radius: 16px;
        border: 3px solid #fff;
        background: linear-gradient(180deg, #2563eb, #1e3a8a);
        color: #fff;
        font-weight: 900;
        font-size: 0.96rem;
        box-shadow: 0 4px 0 #0f172a;
      }
      .v9-clock-ctrl-btn:active { transform: translateY(2px); }

      .v9-vic-dual-btns {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 4px;
      }
      .v9-vic-secondary-btn {
        cursor: pointer;
        padding: 10px 18px;
        border-radius: 999px;
        border: 3.5px solid #fde047;
        background: linear-gradient(180deg, #0284c7, #1d4ed8);
        color: #fff;
        font-size: 1rem;
        font-weight: 900;
        box-shadow: 0 5px 0 #0f172a;
      }
      .v9-vic-secondary-btn:hover { transform: translateY(-2px); }

      .v9-array-cell {
        cursor: pointer;
        width: clamp(32px, 7.6vw, 42px);
        height: clamp(32px, 7.6vw, 42px);
        border-radius: 10px;
        border: 2.5px solid rgba(148, 163, 184, 0.45);
        background: rgba(15, 23, 42, 0.72);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
        transition: all 0.14s;
        user-select: none;
      }
      .v9-array-cell.lit {
        background: linear-gradient(180deg, #facc15, #f59e0b);
        border-color: #fff;
        box-shadow: 0 0 10px rgba(250, 204, 21, 0.55);
      }
    `;
    document.head.appendChild(st);
  }

  // ==========================================================================
  // 3B. 補齊 98 個台灣教育部標準注音缺字 ＋ 標點防孤立換行！
  // ==========================================================================
  if (typeof ZY_DICT !== "undefined" && ZY_DICT) {
    Object.assign(ZY_DICT, {
      "事": "ㄕˋ", "些": "ㄒㄧㄝ", "估": "ㄍㄨ", "停": "ㄊㄧㄥˊ", "六": "ㄌㄧㄡˋ",
      "利": "ㄌㄧˋ", "刷": "ㄕㄨㄚ", "劃": "ㄏㄨㄚˋ", "務": "ㄨˋ", "午": "ㄨˇ",
      "另": "ㄌㄧㄥˋ", "名": "ㄇㄧㄥˊ", "員": "ㄩㄢˊ", "嘴": "ㄗㄨㄟˇ", "固": "ㄍㄨˋ",
      "基": "ㄐㄧ", "塘": "ㄊㄤˊ", "墨": "ㄇㄛˋ", "媽": "ㄇㄚ", "客": "ㄎㄜˋ",
      "室": "ㄕˋ", "宮": "ㄍㄨㄥ", "富": "ㄈㄨˋ", "寬": "ㄎㄨㄢ", "彎": "ㄨㄢ",
      "徵": "ㄓㄥ", "忘": "ㄨㄤˋ", "忙": "ㄇㄤˊ", "批": "ㄆㄧ", "拍": "ㄆㄞ",
      "拼": "ㄆㄧㄣ", "採": "ㄘㄞˇ", "撥": "ㄅㄛ", "擺": "ㄅㄞˇ", "攻": "ㄍㄨㄥ",
      "故": "ㄍㄨˋ", "敏": "ㄇㄧㄣˇ", "斜": "ㄒㄧㄝˊ", "日": "ㄖˋ", "早": "ㄗㄠˇ",
      "暖": "ㄋㄨㄢˇ", "書": "ㄕㄨ", "朝": "ㄔㄠˊ", "桌": "ㄓㄨㄛ", "業": "ㄧㄝˋ",
      "橘": "ㄐㄩˊ", "池": "ㄔˊ", "洗": "ㄒㄧˇ", "燒": "ㄕㄠ", "爭": "ㄓㄥ",
      "爸": "ㄅㄚˋ", "牙": "ㄧㄚˊ", "牽": "ㄑㄧㄢ", "瓢": "ㄆㄧㄠˊ", "異": "ㄧˋ",
      "矩": "ㄐㄩˇ", "矮": "ㄞˇ", "秤": "ㄔㄥˋ", "程": "ㄔㄥˊ", "稱": "ㄔㄥ",
      "筒": "ㄊㄨㄥˇ", "策": "ㄘㄜˋ", "簽": "ㄑㄧㄢ", "約": "ㄩㄝ", "納": "ㄋㄚˋ",
      "編": "ㄅㄧㄢ", "繩": "ㄕㄥˊ", "缺": "ㄑㄩㄝ", "罐": "ㄍㄨㄢˋ", "胖": "ㄆㄤˋ",
      "腿": "ㄊㄨㄟˇ", "膏": "ㄍㄠ", "舊": "ㄐㄧㄡˋ", "蘋": "ㄆㄧㄥˊ", "蛙": "ㄨㄚ",
      "蜓": "ㄊㄧㄥˊ", "蜻": "ㄑㄧㄥ", "裁": "ㄘㄞˊ", "豐": "ㄈㄥ", "貨": "ㄏㄨㄛˋ",
      "賣": "ㄇㄞˋ", "購": "ㄍㄡˋ", "蹤": "ㄗㄨㄥ", "鉛": "ㄑㄧㄢ", "銳": "ㄖㄨㄟˋ",
      "鋪": "ㄆㄨ", "闆": "ㄅㄢˇ", "難": "ㄋㄢˊ", "霸": "ㄅㄚˋ", "青": "ㄑㄧㄥ",
      "鞋": "ㄒㄧㄝˊ", "額": "ㄜˊ", "餅": "ㄅㄧㄥˇ", "鱷": "ㄜˋ", "孵": "ㄈㄨ",
      "沉": "ㄔㄣˊ", "翹": "ㄑㄧㄠˋ", "改": "ㄍㄞˇ"
    });
  }

  // 將結尾標點（！ ？ 。 ， 、 ） 」 ：）與前一個注音字黏合、開頭括號與後一個注音字黏合，杜絕孤立標點換行且絕不讓整句溢出！
  const _origTextToZyV8 = window.textToZhuyinRubyHTML;
  if (typeof _origTextToZyV8 === "function") {
    window.textToZhuyinRubyHTML = function textToZhuyinRubyHTML_v9(str) {
      let html = _origTextToZyV8(str);
      if (html) {
        html = html.replace(/(<span class="tw-zy-w">(?:(?!<span class="tw-zy-w">)[\s\S])*?<\/span><\/span>)([！？。，、：）」】]+)/g, '<span class="v9-zy-keep">$1$2</span>');
        html = html.replace(/([（「【]+)(<span class="tw-zy-w">(?:(?!<span class="tw-zy-w">)[\s\S])*?<\/span><\/span>)/g, '<span class="v9-zy-keep">$1$2</span>');
      }
      return html;
    };
  }

  // ==========================================================================
  // 4. 精準題目語音路由 ＋ 醒目答錯暖心視覺提示氣泡 (靜音平板也看得懂！)
  // ==========================================================================
  let lastWrongSfxTime = 0;
  const _origSfxWrong = window.sfxWrong;
  if (typeof _origSfxWrong === "function") {
    window.sfxWrong = function sfxWrong_v9() {
      lastWrongSfxTime = Date.now();
      return _origSfxWrong();
    };
  }

  function clearV9HintBanner() {
    const old = document.getElementById("v9KidHintBanner");
    if (old) old.remove();
  }

  function showV9KidHintBanner(text) {
    if (!text) return;
    const card = document.querySelector("#gameInteractiveMount .stage-card-3d");
    if (!card) return;
    let el = document.getElementById("v9KidHintBanner");
    if (!el) {
      el = document.createElement("div");
      el.id = "v9KidHintBanner";
      el.className = "v9-kid-hint-banner";
      card.appendChild(el);
    }
    el.innerHTML = `<span class="no-zy" style="font-size:1.35rem; flex-shrink:0;">💡</span><span>${text}</span>`;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(el);
  }

  const _origSpeakTextV8 = window.speakText;
  window.speakText = function speakText_v9(text, neuralKey = null) {
    const isHintContext = !window.__suppressAutoSpeakDuringCurtain && !roundLocked && (
      (Date.now() - lastWrongSfxTime < 650) ||
      (typeof wrongAttemptsThisRound === "number" && wrongAttemptsThisRound > 0 && text && !text.includes("第一步算對了") && !text.includes("個位填對了"))
    );
    if (isHintContext && text) {
      showV9KidHintBanner(text);
    }

    if (neuralKey === "__tts__") {
      if (text) currentVoiceText = text;
      const sub = document.getElementById("voiceSubtitleText") || document.getElementById("guideText");
      if (sub && text) sub.textContent = text;
      currentVoiceNeuralKey = null;
      if (window.__suppressAutoSpeakDuringCurtain) return;
      if (typeof pulseBuddySpeaking === "function") pulseBuddySpeaking();
      if (typeof antiMashLockUntil !== "undefined" && Date.now() < antiMashLockUntil) return;
      if (typeof stopCurrentVoicePlayback === "function") stopCurrentVoicePlayback();
      if (typeof speakFallbackWebSpeech === "function") speakFallbackWebSpeech(text);
      return;
    }
    return _origSpeakTextV8(text, neuralKey);
  };

  const _origReplayVoice = window.replayCurrentVoice;
  window.replayCurrentVoice = function replayCurrentVoice_v9() {
    if (!currentVoiceNeuralKey && currentVoiceText) {
      if (typeof unlockSharedVoiceAudio === "function") unlockSharedVoiceAudio();
      sfxPop();
      if (typeof pulseBuddySpeaking === "function") pulseBuddySpeaking();
      if (typeof stopCurrentVoicePlayback === "function") stopCurrentVoicePlayback();
      if (typeof speakFallbackWebSpeech === "function") speakFallbackWebSpeech(currentVoiceText);
      return;
    }
    return _origReplayVoice();
  };

  // 限制飄浮加分字高度（絕不蓋住頂部工具列或過關慶典視窗！）
  const _origSpawnFloatingText = window.spawnFloatingText;
  if (typeof _origSpawnFloatingText === "function") {
    window.spawnFloatingText = function spawnFloatingText_v9(x, y, text, color) {
      if (document.getElementById("grandVictoryOverlay")) return;
      const safeY = Math.max(108, y || 140);
      return _origSpawnFloatingText(x, safeY, text, color);
    };
  }

  // ==========================================================================
  // 5. 進入年級隨機開場（不再每次點進去都是第 1 關！）
  // ==========================================================================
  function pickRandomOpeningMode(gradeKey) {
    const cfg = GRADE_CONFIG[gradeKey];
    if (!cfg || !cfg.modes || cfg.modes.length === 0) return "k2_bubble";
    const lastOpen = deckMemory.lastOpeningMode[gradeKey];
    let pool = cfg.modes.slice();
    if (gradeKey === "k2") {
      const friendly = pool.filter(m => m.scope === "simple" || m.scope === "new" || m.id === "k2_feed" || m.id === "k2_train");
      if (friendly.length > 1) pool = friendly;
    } else {
      const coreUnits = pool.filter(m => m.scope !== "arcade");
      if (coreUnits.length > 1) pool = coreUnits;
    }
    const filtered = pool.filter(m => m.id !== lastOpen);
    const picked = pickOne(filtered.length > 0 ? filtered : pool);
    deckMemory.lastOpeningMode[gradeKey] = picked.id;
    saveDeckMemory();
    return picked.id;
  }

  const _origSelectGradeV8 = window.selectGrade;
  window.selectGrade = function selectGrade_v9(gradeKey) {
    injectV9Styles();
    const params = new URLSearchParams(window.location.search);
    const explicitMode = params.get("mode");
    if (explicitMode && GRADE_CONFIG[gradeKey] && GRADE_CONFIG[gradeKey].modes.some(m => m.id === explicitMode)) {
      return _origSelectGradeV8(gradeKey);
    }
    const prevSuppress = window.__suppressAutoSpeakDuringCurtain;
    window.__suppressAutoSpeakDuringCurtain = true;
    _origSelectGradeV8(gradeKey);
    const openingId = pickRandomOpeningMode(gradeKey);
    if (openingId && openingId !== currentModeId) {
      selectMode(openingId);
    }
    window.__suppressAutoSpeakDuringCurtain = prevSuppress;
    if (!prevSuppress && typeof speakCurrentStageQuestionNow === "function") {
      speakCurrentStageQuestionNow();
    }
  };

  // ==========================================================================
  // 6. 強化工具列（去重按鈕 ＋ 始終顯示 🗺️ 地圖圖示 ＋ 換新題 ＋ 任務膠囊）
  // ==========================================================================
  const _origUpdateBuddyHUDV8 = window.updateBuddyCompanionHUD;
  window.updateBuddyCompanionHUD = function updateBuddyCompanionHUD_v9() {
    if (typeof _origUpdateBuddyHUDV8 === "function") _origUpdateBuddyHUDV8();
    const medalSpan = document.getElementById("topCurrentStageMedal");
    if (medalSpan) {
      const medal = typeof getUnitBadgeIcon === "function" ? getUnitBadgeIcon(currentModeId) : "";
      medalSpan.textContent = medal ? `${medal} 🗺️` : "🗺️";
    }
  };

  function ensureV9ToolbarButtons() {
    injectV9Styles();
    const slot = document.getElementById("gradeSmartHelperSlot");
    if (!slot) return;

    // 去除 g2_shop 頂部重複的「🔍 點數驗算」（收銀台卡片下方已經有一顆大按鈕！）
    if (currentModeId === "g2_shop") {
      slot.querySelectorAll("button").forEach(b => {
        if ((b.textContent || "").includes("點數驗算")) b.remove();
      });
    }
    // 提升「乘法口訣」紫色按鈕的圖示明亮度（🎵 -> 🎼）
    slot.querySelectorAll("button.purple").forEach(b => {
      if ((b.innerHTML || "").includes("🎵")) {
        b.innerHTML = b.innerHTML.replace("🎵", "🎼");
      }
    });

    if (!slot.querySelector("#v9RerollQuestionBtn")) {
      const rerollBtn = document.createElement("button");
      rerollBtn.id = "v9RerollQuestionBtn";
      rerollBtn.className = "v9-reroll-btn no-zy";
      rerollBtn.innerHTML = `<span>🎲</span><span>換新題</span>`;
      rerollBtn.title = "隨機換一題不同題型或數字！";
      rerollBtn.onclick = () => {
        if (roundLocked) return;
        sfxPop();
        if (typeof stopCurrentVoicePlayback === "function") stopCurrentVoicePlayback();
        loadNextQuestion();
      };
      slot.appendChild(rerollBtn);
    }
    if (!slot.querySelector("#v9QuestHudBtn")) {
      const qBtn = document.createElement("button");
      qBtn.id = "v9QuestHudBtn";
      qBtn.className = "v9-quest-pill-btn no-zy";
      qBtn.onclick = () => {
        sfxClick();
        const q = getActiveQuest();
        showQuestInfoModal(q);
      };
      slot.appendChild(qBtn);
    }
    renderV9QuestPill();
  }

  function showQuestInfoModal(q) {
    const old = document.getElementById("v9QuestModal");
    if (old) old.remove();
    const prog = Math.min(q.target, questState.progress);
    const pct = Math.round((prog / q.target) * 100);
    const modal = document.createElement("div");
    modal.id = "v9QuestModal";
    modal.className = "custom-game-modal show";
    modal.onclick = () => modal.remove();
    modal.innerHTML = `
      <div class="no-zy" onclick="event.stopPropagation()" style="background:linear-gradient(180deg,#1e1b4b,#0f172a); border:4px solid #fde047; border-radius:28px; padding:20px 22px; max-width:420px; width:90vw; color:#fff; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,0.85);">
        <div style="font-size:2.4rem;">${q.icon}</div>
        <div style="font-size:1.35rem; font-weight:900; color:#fde047; margin:4px 0;">🎯 冒險小任務</div>
        <div style="font-size:1.1rem; font-weight:900; color:#e0f2fe; margin-bottom:10px;">${q.title}</div>
        <div style="background:#0f172a; border:2.5px solid #38bdf8; border-radius:999px; height:18px; overflow:hidden; margin:8px 0;">
          <div style="width:${pct}%; height:100%; background:linear-gradient(90deg,#22c55e,#fde047); transition:width 0.3s;"></div>
        </div>
        <div style="font-size:0.95rem; font-weight:900; color:#bbf7d0;">目前進度：${prog} / ${q.target}（完成送 +${q.reward} ⭐）</div>
        <div style="font-size:0.84rem; color:#94a3b8; margin-top:6px;">已達成任務總數：🏆 ${questState.completedCount} 個</div>
        <button onclick="document.getElementById('v9QuestModal').remove(); sfxClick();" class="arcade-btn green" style="margin-top:14px; padding:9px 28px; font-size:1.05rem; border-radius:999px;">💪 繼續冒險！</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const _origLoadNextV8 = window.loadNextQuestion;
  window.loadNextQuestion = function loadNextQuestion_v9() {
    clearV9HintBanner();
    lastWrongSfxTime = 0;
    const res = _origLoadNextV8();
    ensureV9ToolbarButtons();
    return res;
  };

  // ==========================================================================
  // 7. Hook addStarReward & recordWrongAttempt（整合挑戰加分、任務與自適應難度）
  // ==========================================================================
  const _origAddStarReward = window.addStarReward;
  window.addStarReward = function addStarReward_v9(amount = 1, anchorEl = null) {
    clearV9HintBanner();
    const q = typeof currentQuestion !== "undefined" ? currentQuestion : null;
    const isChallenge = !!(q && q.v9Challenge);
    const isInteractive = !!(q && q.v9Interactive);
    const extraChallengeStar = isChallenge ? 1 : 0;
    const isClean = (typeof wrongAttemptsThisRound === "number" ? wrongAttemptsThisRound === 0 : true);

    recordUnitResult(currentModeId, true, isClean);
    const out = _origAddStarReward(amount + extraChallengeStar, anchorEl);
    advanceQuestOnWin({
      isClean,
      isInteractive,
      isChallenge,
      typeTag: (q && (q.v9TypeTag || q.subType)) || "core"
    });
    return out;
  };

  const _origRecordWrong = window.recordWrongAttempt;
  window.recordWrongAttempt = function recordWrongAttempt_v9() {
    lastWrongSfxTime = Date.now();
    recordUnitResult(currentModeId, false, false);
    return _origRecordWrong();
  };

  // ==========================================================================
  // 8. 過關慶典升級：100% 鎖定預告下一關不跳錯 ＋ 雙自主按鈕 ＋ 零遮擋！
  // ==========================================================================
  window.__v9LockedNextModeId = null;

  const _origAdvanceToNextStage = window.advanceToNextAdventureStage;
  window.advanceToNextAdventureStage = function advanceToNextAdventureStage_v9() {
    const locked = window.__v9LockedNextModeId;
    window.__v9LockedNextModeId = null;
    if (randomStageJumpEnabled && locked && locked !== currentModeId) {
      const cfg = GRADE_CONFIG[currentGrade];
      if (cfg && cfg.modes && cfg.modes.some(m => m.id === locked)) {
        queuedNextRandomModeId = locked;
      }
    }
    return _origAdvanceToNextStage();
  };

  window.continueSameUnitNewQuestion = function continueSameUnitNewQuestion() {
    window.__v9LockedNextModeId = null;
    queuedNextRandomModeId = null;
    const existing = document.getElementById("grandVictoryOverlay");
    const extraBanners = document.querySelectorAll(".victory-pop-banner");
    if (victoryAdvanceTimer) { clearTimeout(victoryAdvanceTimer); victoryAdvanceTimer = null; }
    if (typeof unlockSharedVoiceAudio === "function") unlockSharedVoiceAudio();
    if (typeof stopCurrentVoicePlayback === "function") stopCurrentVoicePlayback();
    if (existing) existing.remove();
    extraBanners.forEach(el => el.remove());
    roundLocked = false;
    if (pendingGachaHatch) {
      pendingGachaHatch = false;
      pendingRandomJumpAfterModal = false;
      openGachaHatchModal();
      return;
    }
    sfxPop();
    loadNextQuestion();
  };

  window.jumpRandomStageFromVictory = function jumpRandomStageFromVictory() {
    const prevJump = randomStageJumpEnabled;
    randomStageJumpEnabled = true;
    advanceFromVictoryNow();
    randomStageJumpEnabled = prevJump;
  };

  const _origRenderGrandVictory = window.renderGrandVictoryCelebration;
  window.renderGrandVictoryCelebration = function renderGrandVictoryCelebration_v9(titleText, subText) {
    clearV9HintBanner();
    if (typeof floatingTexts !== "undefined" && Array.isArray(floatingTexts)) {
      floatingTexts.length = 0;
    }
    _origRenderGrandVictory(titleText, subText);
    // 鎖定慶典畫面上預告的下一關 ID，保證點擊「下一關」100% 進入同一關！
    window.__v9LockedNextModeId = (typeof queuedNextRandomModeId === "string" && queuedNextRandomModeId) ? queuedNextRandomModeId : null;

    const overlay = document.getElementById("grandVictoryOverlay");
    const nextBtn = overlay ? overlay.querySelector("#victoryNextStageBtn") : null;
    if (!overlay || !nextBtn || pendingGachaHatch) return;

    const btnRow = nextBtn.parentElement;
    if (btnRow && !btnRow.querySelector("#v9SameUnitBtn")) {
      btnRow.className = "v9-vic-dual-btns";
      const curMeta = typeof getModeMetaById === "function" ? getModeMetaById(currentModeId) : null;
      const totalTypes = UNIT_TYPE_COUNTS[currentModeId] || 0;
      const prog = getUnitTypeProgress(currentModeId, totalTypes);

      if (randomStageJumpEnabled) {
        const stayBtn = document.createElement("button");
        stayBtn.id = "v9SameUnitBtn";
        stayBtn.className = "v9-vic-secondary-btn no-zy";
        stayBtn.innerHTML = `🔁 再玩新題型${totalTypes >= 2 ? ` (${prog.seen}/${totalTypes})` : ""}`;
        stayBtn.onclick = (ev) => {
          ev.stopPropagation();
          window.continueSameUnitNewQuestion();
        };
        btnRow.insertBefore(stayBtn, nextBtn);
      } else {
        const randBtn = document.createElement("button");
        randBtn.id = "v9SameUnitBtn";
        randBtn.className = "v9-vic-secondary-btn no-zy";
        randBtn.style.background = "linear-gradient(180deg, #9333ea, #6b21a8)";
        randBtn.innerHTML = `🎲 隨機換關`;
        randBtn.onclick = (ev) => {
          ev.stopPropagation();
          window.jumpRandomStageFromVictory();
        };
        btnRow.appendChild(randBtn);
      }

      if (curMeta && totalTypes >= 2) {
        const infoDiv = document.createElement("div");
        infoDiv.className = "no-zy";
        infoDiv.style.cssText = "font-size:12px; font-weight:900; color:#bae6fd; margin-top:2px;";
        infoDiv.textContent = `🧩 本單元已解鎖 ${prog.seen}/${totalTypes} 種變化題型`;
        btnRow.parentElement.insertBefore(infoDiv, btnRow);
      }
    }
  };

  // ==========================================================================
  // 9. 冒險地圖強化：修復注音擠壓與單字斷行 ＋ 顯示「🎲 N題型」進度徽章
  // ==========================================================================
  const _origOpenMapV8 = window.openAdventureMapModal;
  window.openAdventureMapModal = function openAdventureMapModal_v9(filterScope = null) {
    _origOpenMapV8(filterScope);
    const card = document.getElementById("adventureMapCard");
    if (!card) return;

    // 清理地圖分類膠囊（全部 / 幼幼入門 / 課綱探險 / 搗蛋街機）的注音擠壓
    card.querySelectorAll("button[onclick*='openAdventureMapModal(']").forEach(btn => {
      btn.classList.add("no-zy");
      btn.querySelectorAll(".zy-annotated").forEach(sp => {
        const plain = Array.from(sp.querySelectorAll(".tw-zy-c")).map(c => c.textContent).join("") || sp.textContent;
        sp.replaceWith(document.createTextNode(plain));
      });
    });

    // 關卡卡標題改用清晰不碎裂排版 ＋ 加上題型解鎖進度徽章
    const buttons = card.querySelectorAll("button[onclick*=\"selectMode('\"]");
    buttons.forEach(btn => {
      const m = /selectMode\('([^']+)'\)/.exec(btn.getAttribute("onclick") || "");
      if (!m) return;
      const modeId = m[1];
      const meta = (GRADE_CONFIG[currentGrade] && GRADE_CONFIG[currentGrade].modes || []).find(x => x.id === modeId);
      if (meta) {
        const titleDiv = btn.querySelector("div[style*='color:#fef08a']");
        if (titleDiv) {
          titleDiv.className = "no-zy";
          titleDiv.textContent = meta.name;
          titleDiv.style.lineHeight = "1.28";
        }
      }
      const total = UNIT_TYPE_COUNTS[modeId];
      if (total && total >= 2 && !btn.querySelector(".v9-map-type-pill")) {
        const prog = getUnitTypeProgress(modeId, total);
        const pill = document.createElement("div");
        pill.className = "v9-map-type-pill no-zy";
        pill.style.cssText = "font-size:11px; font-weight:900; color:#7dd3fc; background:rgba(15,23,42,0.75); border:1px solid #38bdf8; border-radius:999px; padding:1px 7px; margin-top:2px;";
        pill.textContent = `🎲 ${total}題型 (${prog.seen}/${total})`;
        btn.appendChild(pill);
      }
    });
  };

  window.V9 = {
    shuffle,
    randInt,
    pickOne,
    buildNumberOptions,
    buildK2WindowOptions,
    drawSubtype,
    generateUnique,
    getAdaptiveTier,
    renderTypeBadgeHTML,
    ensureV9ToolbarButtons,
    showV9KidHintBanner,
    clearV9HintBanner,
    UNIT_TYPE_COUNTS,
    getDeckMemory: () => deckMemory
  };

  if (document.readyState !== "loading") {
    injectV9Styles();
    ensureV9ToolbarButtons();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      injectV9Styles();
      ensureV9ToolbarButtons();
    });
  }
})();
