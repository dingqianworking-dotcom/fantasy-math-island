/* ============================================================================
 * 🐣 奇幻數學冒險島 v9.0 — 幼兒中班多題型隨機引擎 (v9-k2.js)
 * 依幼兒園教保活動課程大綱（數概念・量與比較・分類・型式規律・對應合成）
 * 每個單元皆採 Shuffle-Bag 輪抽＋防重複簽名＋多元動手互動題型
 * ============================================================================ */
(function initV9K2Stages() {
  if (window.__v9K2Loaded || !window.V9) return;
  window.__v9K2Loaded = true;
  const { shuffle, randInt, pickOne, buildK2WindowOptions, drawSubtype, generateUnique, renderTypeBadgeHTML } = window.V9;

  // =========================================================================
  // 1. 🫧 戳泡泡數數 (k2_bubble): 3 種變化題型
  //    classic_count (全部戳破唱數) | pop_exact (只戳剛好N顆!) | color_bubble (顏色分類戳數)
  // =========================================================================
  window.initK2BubbleCount = function initK2BubbleCount_v9() {
    const subType = drawSubtype("k2_bubble", ["classic_count", "pop_exact", "color_bubble"], {
      warmupTypes: ["classic_count"],
      challengeTypes: ["pop_exact", "color_bubble"]
    });
    const buddies = [
      { sp: "duck", name: "小黃鴨" },
      { sp: "star", name: "小星星" },
      { sp: "slime", name: "彩虹軟糖" },
      { sp: "donut", name: "甜甜圈" },
      { sp: "dragon", name: "波波龍" }
    ];

    if (subType === "classic_count") {
      const q = generateUnique("k2_bubble", () => {
        const count = randInt(2, 6);
        const b = pickOne(buddies);
        return {
          subType,
          v9TypeTag: "classic_count",
          v9Interactive: true,
          ans: count,
          sp: b.sp,
          itemName: b.name,
          poppedOrder: Array(count).fill(0),
          poppedCount: 0,
          opts: buildK2WindowOptions(count, 1, 6, 3)
        };
      }, d => `c:${d.ans}:${d.sp}`);
      currentQuestion = q;
      window.renderK2BubbleStage();
      speakText(`哇！有好多彩色大泡泡！用小手指把每一顆${q.itemName}泡泡戳破數一數，總共有幾顆？`, "k2_bubble_intro");
      return;
    }

    if (subType === "pop_exact") {
      const q = generateUnique("k2_bubble", () => {
        const target = randInt(2, 5);
        const total = target + randInt(2, 3); // 場上比目標多 2~3 顆，訓練收手數數！
        const b = pickOne(buddies);
        return {
          subType,
          v9TypeTag: "pop_exact",
          v9Interactive: true,
          v9Challenge: true,
          ans: target,
          total,
          sp: b.sp,
          itemName: b.name,
          poppedOrder: Array(total).fill(0),
          poppedCount: 0
        };
      }, d => `pe:${d.ans}:${d.total}:${d.sp}`);
      currentQuestion = q;
      window.renderK2BubbleStage();
      speakText(`超級控制挑戰！草地上有好多泡泡，請只戳破「剛好 ${q.ans} 顆」${q.itemName}泡泡，不要多戳喔！戳好按綠色完成鍵！`, "__tts__");
      return;
    }

    // color_bubble: 兩種顏色泡泡，只戳目標顏色並選出數量
    const q = generateUnique("k2_bubble", () => {
      const targetColor = pickOne([
        { id: "pink", name: "粉紅色", bg: "radial-gradient(circle at 30% 28%, #fff, #f472b6 58%, #be185d 100%)", border: "#fbcfe8" },
        { id: "blue", name: "藍色", bg: "radial-gradient(circle at 30% 28%, #fff, #38bdf8 58%, #0284c7 100%)", border: "#bae6fd" },
        { id: "gold", name: "黃色", bg: "radial-gradient(circle at 30% 28%, #fff, #facc15 58%, #ca8a04 100%)", border: "#fef08a" }
      ]);
      const otherColors = [
        { id: "pink", name: "粉紅色", bg: "radial-gradient(circle at 30% 28%, #fff, #f472b6 58%, #be185d 100%)", border: "#fbcfe8" },
        { id: "blue", name: "藍色", bg: "radial-gradient(circle at 30% 28%, #fff, #38bdf8 58%, #0284c7 100%)", border: "#bae6fd" },
        { id: "gold", name: "黃色", bg: "radial-gradient(circle at 30% 28%, #fff, #facc15 58%, #ca8a04 100%)", border: "#fef08a" }
      ].filter(c => c.id !== targetColor.id);
      const otherColor = pickOne(otherColors);
      const ans = randInt(2, 5);
      const distractors = randInt(2, 3);
      const items = shuffle([
        ...Array.from({ length: ans }, () => ({ color: targetColor, isTarget: true, popped: 0 })),
        ...Array.from({ length: distractors }, () => ({ color: otherColor, isTarget: false, popped: 0 }))
      ]);
      const b = pickOne(buddies);
      return {
        subType,
        v9TypeTag: "color_bubble",
        v9Interactive: true,
        ans,
        targetColor,
        sp: b.sp,
        itemName: b.name,
        items,
        poppedCount: 0,
        opts: buildK2WindowOptions(ans, 1, 6, 3)
      };
    }, d => `cb:${d.targetColor.id}:${d.ans}:${d.sp}`);
    currentQuestion = q;
    window.renderK2BubbleStage();
    speakText(`顏色泡泡分類數！請只戳破「${q.targetColor.name}」的泡泡，數一數總共有幾顆${q.targetColor.name}泡泡？`, "__tts__");
  };

  const _origRenderK2BubbleV8 = window.renderK2BubbleStage;
  window.renderK2BubbleStage = function renderK2BubbleStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "classic_count") {
      _origRenderK2BubbleV8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🫧 經典戳泡泡唱數", { interactive: true }));
      }
      return;
    }

    if (q.subType === "pop_exact") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🎯 精準數量：戳剛好幾顆", { interactive: true, challenge: true })}
          <div class="equation-banner-3d">
            <span>🫧 請只戳破剛好 <b style="color:#fde047; font-size:2rem;">${q.ans}</b> 顆【${q.itemName}】泡泡！（點已戳泡泡可復原）</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; padding:8px 4px; min-height:104px;">
            ${q.poppedOrder.map((ord, idx) => {
              const popped = ord > 0;
              return `
                <div onclick="toggleK2ExactBubble(${idx}, this)" class="k2-bubble-orb ${popped ? 'popped' : ''}"
                     style="cursor:pointer; width:82px; height:82px; border-radius:50%; position:relative; display:flex; align-items:center; justify-content:center; user-select:none; transition:transform 0.18s; ${popped
                       ? 'background:rgba(250,204,21,0.28); border:3.5px solid #fde047; transform:scale(1.06);'
                       : 'background:radial-gradient(circle at 30% 28%, rgba(255,255,255,0.78), rgba(56,189,248,0.42) 58%, rgba(244,114,182,0.48) 100%); border:3.5px solid rgba(255,255,255,0.95); box-shadow:inset 0 0 12px rgba(255,255,255,0.6), 0 5px 12px rgba(0,0,0,0.3);'}">
                  ${sprite3D(q.sp, 50, popped ? "toy-3d-bounce" : "")}
                  ${popped
                    ? `<span class="no-zy" style="position:absolute; top:-8px; right:-6px; width:30px; height:30px; border-radius:50%; background:#fde047; color:#0f172a; border:2.5px solid #0f172a; font-weight:900; font-size:1rem; display:flex; align-items:center; justify-content:center;">${ord}</span>`
                    : `<span class="no-zy" style="position:absolute; bottom:-3px; right:-2px; font-size:1.05rem;">🫧</span>`
                  }
                </div>
              `;
            }).join("")}
          </div>
          <div style="text-align:center; font-size:15px; font-weight:900; color:#bae6fd;">
            目前已戳破 <b style="color:#fde047; font-size:1.25rem;">${q.poppedCount}</b> 顆（目標：${q.ans} 顆）
          </div>
          <div style="display:flex; justify-content:center; gap:12px; margin-top:4px;">
            <button onclick="submitK2ExactBubble(this)" class="arcade-btn green" style="font-size:1.25rem; padding:10px 30px; border-radius:999px;">✅ 戳好了！</button>
            <button onclick="resetK2ExactBubble()" class="no-zy" style="padding:10px 18px; border-radius:999px; border:3px solid #fff; background:#475569; color:#fff; font-weight:900; font-size:1rem; cursor:pointer;">🔄 重戳</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // color_bubble
    const allTargetPopped = q.poppedCount >= q.ans;
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🎨 顏色分類戳泡泡", { interactive: true })}
        <div class="equation-banner-3d">
          <span>🫧 只戳【<b style="color:#fde047;">${q.targetColor.name}</b>】泡泡！共有幾顆？</span>
        </div>
        <div style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; padding:8px 4px; min-height:104px;">
          ${q.items.map((it, idx) => {
            const popped = it.popped > 0;
            return `
              <div onclick="tapK2ColorBubble(${idx}, this)" class="k2-bubble-orb ${popped ? 'popped' : ''}"
                   style="cursor:pointer; width:82px; height:82px; border-radius:50%; position:relative; display:flex; align-items:center; justify-content:center; user-select:none; ${popped
                     ? 'background:rgba(250,204,21,0.28); border:3.5px solid #fde047;'
                     : `background:${it.color.bg}; border:3.5px solid ${it.color.border}; box-shadow:0 5px 12px rgba(0,0,0,0.35);`}">
                ${sprite3D(q.sp, 48, popped ? "toy-3d-bounce" : "")}
                ${popped ? `<span class="no-zy" style="position:absolute; top:-8px; right:-6px; width:30px; height:30px; border-radius:50%; background:#fde047; color:#0f172a; border:2.5px solid #0f172a; font-weight:900; display:flex; align-items:center; justify-content:center;">${it.popped}</span>` : ""}
              </div>
            `;
          }).join("")}
        </div>
        <div style="text-align:center; font-size:14.5px; font-weight:900; color:${allTargetPopped ? '#fde047' : '#bae6fd'};">
          ${allTargetPopped ? `✨ 全部${q.targetColor.name}泡泡都找到囉！請點下面的數字！` : `👆 把所有「${q.targetColor.name}」泡泡點破數一數（已找到 ${q.poppedCount}/${q.ans}）`}
        </div>
        <div class="${allTargetPopped ? 'k2-dock-unlocked' : 'k2-dock-locked'}">
          ${renderK2SimpleDotChoices(q.opts, "verifyK2BubbleAns")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.toggleK2ExactBubble = function toggleK2ExactBubble(idx, el) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (!q || q.subType !== "pop_exact") return;
    if (q.poppedOrder[idx] > 0) {
      q.poppedOrder[idx] = 0;
      let n = 0;
      for (let i = 0; i < q.poppedOrder.length; i++) {
        if (q.poppedOrder[i] > 0) q.poppedOrder[i] = ++n;
      }
      q.poppedCount = n;
      sfxClick();
    } else {
      q.poppedCount += 1;
      q.poppedOrder[idx] = q.poppedCount;
      playTone(523.25 + (q.poppedCount - 1) * 75, "sine", 0.14, 0.24, 980);
      if (NEURAL_CLIPS["n" + q.poppedCount]) playNeuralClip("n" + q.poppedCount);
      if (el) {
        const r = el.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "star", 14);
      }
    }
    window.renderK2BubbleStage();
  };

  window.resetK2ExactBubble = function resetK2ExactBubble() {
    if (roundLocked || !currentQuestion) return;
    sfxClick();
    currentQuestion.poppedOrder = Array(currentQuestion.total).fill(0);
    currentQuestion.poppedCount = 0;
    window.renderK2BubbleStage();
  };

  window.submitK2ExactBubble = function submitK2ExactBubble(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.poppedCount === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`精準戳破剛好 ${q.ans} 顆！`, "小手指控制超厲害！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (q.poppedCount > q.ans) {
        speakText(`哎呀！你戳破了 ${q.poppedCount} 顆，多戳了喔！點一下已戳破的泡泡可以變回原本的泡泡，只要剛好 ${q.ans} 顆！`, "__tts__");
      } else {
        speakText(`你目前戳破了 ${q.poppedCount} 顆，還不夠喔！再多戳幾顆湊到剛好 ${q.ans} 顆！`, "__tts__");
      }
    }
  };

  window.tapK2ColorBubble = function tapK2ColorBubble(idx, el) {
    if (roundLocked) return;
    const q = currentQuestion;
    const it = q && q.items ? q.items[idx] : null;
    if (!it || it.popped > 0) return;
    if (it.isTarget) {
      q.poppedCount += 1;
      it.popped = q.poppedCount;
      playTone(523 + q.poppedCount * 75, "sine", 0.15, 0.25, 1046);
      if (NEURAL_CLIPS["n" + q.poppedCount]) playNeuralClip("n" + q.poppedCount);
      if (el) {
        const r = el.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "star", 16);
      }
      window.renderK2BubbleStage();
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (el) el.classList.add("wrong-shake");
      speakText(`這顆不是${q.targetColor.name}的喔！我們只要戳${q.targetColor.name}的泡泡！`, "__tts__");
    }
  };

  // =========================================================================
  // 2. 🦖 恐龍比大小 (k2_bigsmall): 4 種變化題型
  //    size_pick (最大/最小) | tall_short (積木塔最高/最矮) | order_size (從小到大排隊) | twin_size (找一樣大)
  // =========================================================================
  window.initK2BigSmall = function initK2BigSmall_v9() {
    const subType = drawSubtype("k2_bigsmall", ["size_pick", "tall_short", "order_size", "twin_size"], {
      warmupTypes: ["size_pick", "tall_short"],
      challengeTypes: ["order_size", "twin_size"]
    });
    const cast = [
      { sp: "dragon", name: "波波龍" },
      { sp: "duck", name: "小黃鴨" },
      { sp: "shiba", name: "小柴犬" },
      { sp: "cake", name: "草莓蛋糕" },
      { sp: "owl", name: "貓頭鷹" },
      { sp: "robot", name: "機器人" }
    ];

    if (subType === "size_pick") {
      const q = generateUnique("k2_bigsmall", () => {
        const askBiggest = Math.random() > 0.5;
        const pick = pickOne(cast);
        const items = shuffle([
          { tier: "small", px: 40 },
          { tier: "mid", px: 68 },
          { tier: "big", px: 102 }
        ]);
        return { subType, v9TypeTag: "size_pick", askBiggest, sp: pick.sp, itemName: pick.name, items, targetTier: askBiggest ? "big" : "small" };
      }, d => `sp:${d.askBiggest}:${d.sp}`);
      currentQuestion = q;
      window.renderK2BigSmallStage();
      speakText(
        q.askBiggest ? `睜大眼睛比一比，哪一隻${q.itemName}長得最大隻呢？請點最大的！` : `睜大眼睛比一比，哪一隻${q.itemName}長得最小隻呢？請點最小的！`,
        q.askBiggest ? "k2_big_ask" : "k2_small_ask"
      );
      return;
    }

    if (subType === "tall_short") {
      const q = generateUnique("k2_bigsmall", () => {
        const askTallest = Math.random() > 0.5;
        const heights = shuffle([2, 4, 6]);
        const colors = shuffle([
          { name: "紅積木塔", bg: "linear-gradient(180deg,#fb7185,#e11d48)" },
          { name: "藍積木塔", bg: "linear-gradient(180deg,#38bdf8,#0284c7)" },
          { name: "綠積木塔", bg: "linear-gradient(180deg,#4ade80,#16a34a)" }
        ]);
        const towers = heights.map((h, i) => ({ h, name: colors[i].name, bg: colors[i].bg }));
        const targetH = askTallest ? 6 : 2;
        return { subType, v9TypeTag: "tall_short", askTallest, towers, targetH };
      }, d => `ts:${d.askTallest}:${d.towers.map(t => t.h).join(",")}`);
      currentQuestion = q;
      window.renderK2BigSmallStage();
      speakText(`積木疊高高！看一看三座積木塔，請點「最${q.askTallest ? '高' : '矮'}」的那一座！`, "__tts__");
      return;
    }

    if (subType === "order_size") {
      const q = generateUnique("k2_bigsmall", () => {
        const pick = pickOne(cast);
        const asc = Math.random() > 0.4;
        const items = shuffle([
          { rank: 1, px: 42 },
          { rank: 2, px: 68 },
          { rank: 3, px: 98 }
        ]);
        return { subType, v9TypeTag: "order_size", v9Interactive: true, v9Challenge: true, sp: pick.sp, itemName: pick.name, asc, items, pickedRanks: [] };
      }, d => `os:${d.asc}:${d.sp}`);
      currentQuestion = q;
      window.renderK2BigSmallStage();
      speakText(
        q.asc ? `排排隊挑戰！請把${q.itemName}從「最小 ➔ 中等 ➔ 最大」依序點一點排好隊！` : `排排隊挑戰！請把${q.itemName}從「最大 ➔ 中等 ➔ 最小」依序點一點排好隊！`,
        "__tts__"
      );
      return;
    }

    // twin_size: 找出兩隻大小一樣的！
    const q = generateUnique("k2_bigsmall", () => {
      const pick = pickOne(cast);
      const twinPx = Math.random() > 0.5 ? 54 : 88;
      const oddPx = twinPx === 54 ? 98 : 42;
      const items = shuffle([
        { id: 0, px: twinPx, isTwin: true },
        { id: 1, px: twinPx, isTwin: true },
        { id: 2, px: oddPx, isTwin: false }
      ]);
      return { subType, v9TypeTag: "twin_size", v9Interactive: true, sp: pick.sp, itemName: pick.name, items, pickedIds: [] };
    }, d => `tw:${d.sp}:${d.items[0].px}`);
    currentQuestion = q;
    window.renderK2BigSmallStage();
    speakText(`雙胞胎找一找！下面三隻${q.itemName}裡，有兩隻長得「一樣大」喔！請把那兩隻一樣大的點出來！`, "__tts__");
  };

  window.renderK2BigSmallStage = function renderK2BigSmallStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "tall_short") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧱 高矮積木比一比")}
          <div class="equation-banner-3d">
            <span>🧱 比高矮：請點選【最${q.askTallest ? '高 ⬆️' : '矮 ⬇️'}】的積木塔！</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:flex-end; gap:18px; flex-wrap:wrap; padding:12px 6px;">
            ${q.towers.map(t => `
              <button onclick="pickK2TowerHeight(${t.h}, this)" style="cursor:pointer; min-width:104px; padding:10px 12px; border-radius:22px; border:3.5px solid #fff; background:rgba(15,23,42,0.86); display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:4px; box-shadow:0 6px 0 #020617;">
                <div class="no-zy" style="display:flex; flex-direction:column-reverse; gap:3px; min-height:132px; justify-content:flex-start; align-items:center;">
                  ${Array.from({ length: t.h }).map(() => `<div style="width:52px; height:18px; border-radius:6px; background:${t.bg}; border:2px solid #fff;"></div>`).join("")}
                </div>
                <span style="font-size:14px; font-weight:900; color:#fde047; margin-top:4px;">${t.name}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "order_size") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📶 大小排排隊", { interactive: true, challenge: true })}
          <div class="equation-banner-3d">
            <span>🦖 請依序點選：從【${q.asc ? '最小 ➔ 最大' : '最大 ➔ 最小'}】排好隊！</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:flex-end; gap:14px; flex-wrap:wrap; padding:12px 6px;">
            ${q.items.map(it => {
              const orderPos = q.pickedRanks.indexOf(it.rank);
              const isPicked = orderPos >= 0;
              return `
                <button onclick="tapK2OrderSize(${it.rank}, this)" class="v9-order-card ${isPicked ? 'picked' : ''}" style="min-width:112px; min-height:126px; justify-content:flex-end;">
                  ${isPicked ? `<span class="v9-order-badge no-zy">${orderPos + 1}</span>` : ""}
                  <div style="display:flex; align-items:flex-end; justify-content:center; min-height:102px;">
                    ${sprite3D(q.sp, it.px, "toy-3d-bounce")}
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "twin_size") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("👯 找一樣大雙胞胎", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🔍 請點出【2 隻一樣大】的${q.itemName}！（已選 ${q.pickedIds.length}/2）</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:flex-end; gap:14px; flex-wrap:wrap; padding:12px 6px;">
            ${q.items.map(it => {
              const picked = q.pickedIds.includes(it.id);
              return `
                <button onclick="tapK2TwinSize(${it.id}, this)" class="v9-order-card ${picked ? 'picked' : ''}" style="min-width:112px; min-height:126px; justify-content:flex-end;">
                  ${picked ? `<span class="v9-order-badge no-zy">✓</span>` : ""}
                  <div style="display:flex; align-items:flex-end; justify-content:center; min-height:102px;">
                    ${sprite3D(q.sp, it.px, "toy-3d-bounce")}
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // default size_pick
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🦖 大小眼力王")}
        <div class="equation-banner-3d">
          <span>${q.askBiggest ? `🐘 比一比：請點選【最大】的${q.itemName}！` : `🐜 比一比：請點選【最小】的${q.itemName}！`}</span>
        </div>
        <div style="display:flex; justify-content:center; align-items:flex-end; gap:14px; flex-wrap:wrap; padding:10px 6px;">
          ${q.items.map(it => `
            <button onclick="pickK2BigSmall('${it.tier}', this)" class="k2-size-pedestal size-${it.tier}"
                    style="cursor:pointer; min-width:112px; min-height:124px; padding:10px 14px; border-radius:24px; border:3.5px solid #38bdf8; background:linear-gradient(180deg,rgba(30,41,59,0.85),rgba(15,23,42,0.95)); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:4px; box-shadow:0 6px 0 #0f172a;">
              <div style="display:flex; align-items:flex-end; justify-content:center; min-height:104px;">
                ${sprite3D(q.sp, it.px, "toy-3d-bounce")}
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.pickK2TowerHeight = function pickK2TowerHeight(h, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (h === q.targetH) {
      addStarReward(2, btnEl);
      showVictoryBanner(`找到最${q.askTallest ? '高' : '矮'}的積木塔！`, "高矮比較一百分！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.5"; }
      speakText(`再比比看積木的高度喔！我們要找最${q.askTallest ? '高' : '矮'}的那一座！`, "__tts__");
    }
  };

  window.tapK2OrderSize = function tapK2OrderSize(rank, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.pickedRanks.includes(rank)) return;
    const expectedNext = q.asc ? (q.pickedRanks.length + 1) : (3 - q.pickedRanks.length);
    if (rank === expectedNext) {
      sfxPop();
      q.pickedRanks.push(rank);
      window.renderK2BigSmallStage();
      if (q.pickedRanks.length === 3) {
        addStarReward(2, btnEl);
        showVictoryBanner("大小排隊大成功！", q.asc ? "從小到大排得超整齊！" : "從大到小排得超整齊！");
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText(`順序不對喔！下一個要點剩下裡面最${q.asc ? '小' : '大'}的那一隻！`, "__tts__");
    }
  };

  window.tapK2TwinSize = function tapK2TwinSize(id, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const item = q.items.find(x => x.id === id);
    if (!item || q.pickedIds.includes(id)) return;
    if (item.isTwin) {
      sfxPop();
      q.pickedIds.push(id);
      window.renderK2BigSmallStage();
      if (q.pickedIds.length === 2) {
        addStarReward(2, btnEl);
        showVictoryBanner("找到一樣大雙胞胎！", "好敏銳的觀察力！");
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.5"; }
      speakText(`這隻跟別人大小不一樣喔！再找找哪兩隻一樣大！`, "__tts__");
    }
  };

  // =========================================================================
  // 3. 🧺 收玩具分類籃 (k2_sortbasket): 3 種變化題型
  //    single_basket | odd_one_out (找不同類!) | dual_basket (食物 vs 動物 雙籃分類!)
  // =========================================================================
  const _origInitK2Sort = window.initK2SortBasket;
  const _origRenderK2Sort = window.renderK2SortBasketStage;

  window.initK2SortBasket = function initK2SortBasket_v9() {
    const subType = drawSubtype("k2_sortbasket", ["single_basket", "odd_one_out", "dual_basket"], {
      warmupTypes: ["single_basket"],
      challengeTypes: ["odd_one_out", "dual_basket"]
    });

    if (subType === "single_basket") {
      _origInitK2Sort();
      if (currentQuestion) {
        currentQuestion.subType = "single_basket";
        currentQuestion.v9TypeTag = "single_basket";
        currentQuestion.v9Interactive = true;
      }
      return;
    }

    const foods = [{ sp: "cake", name: "草莓蛋糕" }, { sp: "donut", name: "甜甜圈" }];
    const animals = [
      { sp: "dragon", name: "波波龍" },
      { sp: "duck", name: "小黃鴨" },
      { sp: "shiba", name: "小柴犬" },
      { sp: "owl", name: "貓頭鷹" }
    ];

    if (subType === "odd_one_out") {
      const q = generateUnique("k2_sortbasket", () => {
        const majorityIsAnimal = Math.random() > 0.35;
        let group, odd, reason;
        if (majorityIsAnimal) {
          group = shuffle(animals).slice(0, 3);
          odd = pickOne(foods);
          reason = `${odd.name}是可以吃的點心，其他三個都是小動物！`;
        } else {
          const sameFood = pickOne(foods);
          group = [sameFood, sameFood, sameFood];
          odd = pickOne(animals);
          reason = `${odd.name}是小動物，其他三個都是${sameFood.name}！`;
        }
        const cards = shuffle([
          ...group.map(g => ({ ...g, isOdd: false })),
          { ...odd, isOdd: true }
        ]);
        return { subType, v9TypeTag: "odd_one_out", v9Challenge: true, cards, reason, oddName: odd.name };
      }, d => `odd:${d.oddName}:${d.cards.map(c => c.sp).join(",")}`);
      currentQuestion = q;
      window.renderK2SortBasketStage();
      speakText("找不同類大偵探！下面四張卡片裡面，有一個跟大家不是同一類喔！快點出那個不一樣的！", "k2_odd_intro");
      return;
    }

    // dual_basket: 3 件「互不重複」物品逐一分進「🍰 點心籃」或「🐶 動物籃」
    const q = generateUnique("k2_sortbasket", () => {
      const shFoods = shuffle(foods);
      const shAnimals = shuffle(animals);
      const twoFoods = Math.random() > 0.5;
      const queue = shuffle(
        twoFoods
          ? [
              { ...shFoods[0], cat: "food" },
              { ...shFoods[1], cat: "food" },
              { ...shAnimals[0], cat: "animal" }
            ]
          : [
              { ...shFoods[0], cat: "food" },
              { ...shAnimals[0], cat: "animal" },
              { ...shAnimals[1], cat: "animal" }
            ]
      );
      return { subType, v9TypeTag: "dual_basket", v9Interactive: true, v9Challenge: true, queue, idx: 0, foodCount: 0, animalCount: 0 };
    }, d => `db:${d.queue.map(x => x.sp).join(",")}`);
    currentQuestion = q;
    window.renderK2SortBasketStage();
    speakText(`雙籃分類大作戰！把中間的${q.queue[0].name}放進正確的籃子：點心放左邊，小動物放右邊！`, "__tts__");
  };

  window.renderK2SortBasketStage = function renderK2SortBasketStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "single_basket") {
      _origRenderK2Sort();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🧺 同類玩具收納", { interactive: true }));
      }
      return;
    }

    if (q.subType === "odd_one_out") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🕵️ 找不同類偵探", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🔍 哪一個跟大家【不一樣類】？快把它找出來！</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:12px; margin:10px 0;">
            ${q.cards.map((c, idx) => `
              <button onclick="pickK2OddOneOut(${idx}, this)" class="num-3d-card" style="min-height:118px; padding:10px;">
                ${sprite3D(c.sp, 66, "toy-3d-bounce")}
                <span style="font-size:15px; font-weight:900; color:#fef08a; margin-top:4px;">${c.name}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // dual_basket
    const cur = q.queue[q.idx];
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🧺 雙籃分類挑戰", { interactive: true, challenge: true })}
        <div class="equation-banner-3d" style="justify-content:space-between;">
          <span>🧺 把【${cur ? cur.name : ""}】放進正確的籃子！</span>
          <span class="no-zy" style="background:#fde047; color:#0f172a; padding:2px 10px; border-radius:99px;">第 ${Math.min(q.idx + 1, q.queue.length)}/${q.queue.length} 個</span>
        </div>
        <div style="display:flex; justify-content:center; margin:6px 0;">
          <div id="k2DualItemHero" style="background:rgba(250,204,21,0.22); border:4px solid #fde047; border-radius:26px; padding:10px 24px; text-align:center;">
            ${cur ? sprite3D(cur.sp, 78, "toy-3d-bounce") : ""}
            <div style="font-size:16px; font-weight:900; color:#fef08a;">${cur ? cur.name : ""}</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:6px;">
          <button id="k2DualBasketFood" onclick="sortK2DualBasket('food', this)" style="cursor:pointer; background:linear-gradient(180deg,#ec4899,#9d174d); border:4px solid #fbcfe8; border-radius:24px; padding:14px 10px; color:#fff; font-weight:900; font-size:1.1rem; box-shadow:0 6px 0 #500724;">
            <div class="no-zy" style="font-size:2rem;">🍰 🧺</div>
            <div>點心食物籃 (${q.foodCount})</div>
          </button>
          <button id="k2DualBasketAnimal" onclick="sortK2DualBasket('animal', this)" style="cursor:pointer; background:linear-gradient(180deg,#0284c7,#1e3a8a); border:4px solid #bae6fd; border-radius:24px; padding:14px 10px; color:#fff; font-weight:900; font-size:1.1rem; box-shadow:0 6px 0 #0f172a;">
            <div class="no-zy" style="font-size:2rem;">🐶 🧺</div>
            <div>可愛動物籃 (${q.animalCount})</div>
          </button>
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.pickK2OddOneOut = function pickK2OddOneOut(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const c = q.cards[idx];
    if (c && c.isOdd) {
      addStarReward(2, btnEl);
      showVictoryBanner(`抓到了！是 ${c.name}！`, q.reason);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("再仔細看看大家是點心還是小動物喔！找出唯一不同類的那個！", "k2_odd_hint");
    }
  };

  window.sortK2DualBasket = function sortK2DualBasket(cat, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const cur = q.queue[q.idx];
    if (!cur) return;
    if (cur.cat === cat) {
      sfxPop();
      if (cat === "food") q.foodCount += 1;
      else q.animalCount += 1;
      q.idx += 1;
      if (q.idx >= q.queue.length) {
        addStarReward(2, btnEl);
        showVictoryBanner("雙籃分類全對！", "點心和動物都回對家囉！");
      } else {
        window.renderK2SortBasketStage();
        speakText(`太棒了！接下來把${q.queue[q.idx].name}放進哪一個籃子呢？`, "__tts__");
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText(`想想看，${cur.name}是可以吃的點心，還是會跑會跳的小動物呢？`, "__tts__");
    }
  };

  // =========================================================================
  // 4. 🎨 規律火車 (k2_pattern): 4 種變化題型（含「中間缺格推理」！）
  // =========================================================================
  window.initK2Pattern = function initK2Pattern_v9() {
    const subType = drawSubtype("k2_pattern", ["abab", "aabb", "abc", "middle_gap"], {
      warmupTypes: ["abab"],
      challengeTypes: ["abc", "middle_gap"]
    });
    const pool = ["dragon", "duck", "cake", "donut", "star", "slime"];
    const q = generateUnique("k2_pattern", () => {
      const sh = shuffle(pool);
      const A = sh[0], B = sh[1], C = sh[2];
      let seq, ans, gapIdx;
      if (subType === "abab") {
        seq = [A, B, A, B, null];
        gapIdx = 4;
        ans = A;
      } else if (subType === "aabb") {
        seq = [A, A, B, B, A, null];
        gapIdx = 5;
        ans = A;
      } else if (subType === "abc") {
        seq = [A, B, C, A, B, null];
        gapIdx = 5;
        ans = C;
      } else {
        // 中間缺一格！A B ? B A B 或 A B C A ? C
        if (Math.random() > 0.45) {
          seq = [A, B, null, B, A, B];
          gapIdx = 2;
          ans = A;
        } else {
          seq = [A, B, C, A, null, C];
          gapIdx = 4;
          ans = B;
        }
      }
      return {
        subType,
        v9TypeTag: subType,
        v9Challenge: subType === "middle_gap" || subType === "abc",
        seq,
        gapIdx,
        ans,
        choices: shuffle([A, B, C]),
        solved: false
      };
    }, d => `${d.subType}:${d.ans}:${d.seq[0]}`);
    currentQuestion = q;
    window.renderK2PatternStage();
    if (subType === "middle_gap") {
      speakText("規律偵探挑戰！火車中間有一節車廂不見了，看前面和後面的順序，問號車廂應該放誰呢？", "__tts__");
    } else {
      speakText("規律小火車嘟嘟嘟！仔細看車廂上的寶物是怎麼排隊的，問號車廂應該放誰呢？", "k2_pattern_intro");
    }
  };

  window.renderK2PatternStage = function renderK2PatternStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;
    const borderPalette = { dragon: "#4ade80", duck: "#fde047", cake: "#f472b6", donut: "#fb923c", star: "#38bdf8", slime: "#c084fc" };
    const badgeName = q.subType === "middle_gap" ? "🕵️ 中間缺格規律推理" : (q.subType === "abc" ? "🌈 三拍 ABC 規律" : (q.subType === "aabb" ? "🎵 雙拍 AABB 規律" : "🚂 ABAB 規律接龍"));
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML(badgeName, { challenge: q.v9Challenge })}
        <div class="equation-banner-3d">
          <span>🚂 ${q.subType === "middle_gap" ? "中間問號車廂應該放誰？" : "規律接龍：下一個是誰？"}</span>
        </div>
        <div style="display:flex; align-items:center; justify-content:center; gap:5px; flex-wrap:wrap; background:rgba(15,23,42,0.72); border:3px solid #38bdf8; border-radius:22px; padding:10px 8px; margin:4px 0;">
          ${q.seq.map((k, idx) => {
            const isGap = idx === q.gapIdx;
            return `
              <div style="display:flex; align-items:center; gap:4px;">
                ${isGap ? `
                  <div id="patternTargetCar" style="background:rgba(250,204,21,0.25); border:4px dashed #fde047; border-radius:18px; padding:5px 7px; min-width:64px; min-height:68px; display:flex; align-items:center; justify-content:center;">
                    ${q.solved ? sprite3D(q.ans, 52, "toy-3d-bounce") : '<span class="no-zy" style="font-size:30px; font-weight:900; color:#fde047;">？</span>'}
                  </div>
                ` : `
                  <div class="pattern-seq-car" onclick="playPatternItemTone('${k}')" style="cursor:pointer; background:linear-gradient(180deg,#1e3a8a,#0f172a); border:3.5px solid ${borderPalette[k] || '#7dd3fc'}; border-radius:18px; padding:5px 7px; min-width:60px; min-height:66px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 0 #0c4a6e;">
                    ${sprite3D(k, 48, "toy-3d-float")}
                  </div>
                `}
                ${idx < q.seq.length - 1 ? '<span class="no-zy" style="font-size:15px; color:#fde047; font-weight:900;">➔</span>' : ''}
              </div>
            `;
          }).join("")}
        </div>
        <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap; margin-top:4px;">
          ${q.choices.map(k => `
            <button onclick="pickK2Pattern('${k}', this)" class="num-3d-card" style="min-width:92px; min-height:88px; padding:8px; border-color:${borderPalette[k] || '#1E293B'};">
              ${sprite3D(k, 60, "toy-3d-bounce")}
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  // =========================================================================
  // 5. 🎈 氣球比一比 (k2_balloon): 3 種變化題型 (兩邊比 / 三隊比 / 一樣多辨別!)
  // =========================================================================
  window.initK2Balloon = function initK2Balloon_v9() {
    const subType = drawSubtype("k2_balloon", ["two_compare", "three_compare", "equal_check"], {
      warmupTypes: ["two_compare"],
      challengeTypes: ["three_compare", "equal_check"]
    });

    if (subType === "two_compare") {
      const q = generateUnique("k2_balloon", () => {
        const leftCnt = randInt(2, 6);
        let rightCnt = randInt(1, 6);
        while (rightCnt === leftCnt) rightCnt = randInt(1, 6);
        const askMore = Math.random() > 0.45;
        const correctSide = askMore ? (leftCnt > rightCnt ? "left" : "right") : (leftCnt < rightCnt ? "left" : "right");
        return { subType, v9TypeTag: "two_compare", leftCnt, rightCnt, askMore, correctSide };
      }, d => `2:${d.leftCnt}:${d.rightCnt}:${d.askMore}`);
      currentQuestion = q;
      window.renderK2BalloonStage();
      speakText(
        q.askMore ? "氣球派對比一比！數數看哪一邊比較「多」？請點比較多的那一邊！" : "氣球派對比一比！這次要找哪一邊比較「少」喔！請點比較少的那一邊！",
        q.askMore ? "k2_balloon_more" : "k2_balloon_less"
      );
      return;
    }

    if (subType === "three_compare") {
      const q = generateUnique("k2_balloon", () => {
        const cnts = shuffle([2, 3, 4, 5, 6]).slice(0, 3);
        const askMore = Math.random() > 0.45;
        const target = askMore ? Math.max(...cnts) : Math.min(...cnts);
        const teams = [
          { id: "red", name: "🍓 紅隊", sp: "slime", cnt: cnts[0], border: "#fb7185", bg: "rgba(244,63,94,0.28)" },
          { id: "blue", name: "💎 藍隊", sp: "duck", cnt: cnts[1], border: "#38bdf8", bg: "rgba(56,189,248,0.28)" },
          { id: "green", name: "🍀 綠隊", sp: "star", cnt: cnts[2], border: "#4ade80", bg: "rgba(74,222,128,0.28)" }
        ];
        return { subType, v9TypeTag: "three_compare", v9Challenge: true, teams, askMore, target };
      }, d => `3:${d.teams.map(t => t.cnt).join(",")}:${d.askMore}`);
      currentQuestion = q;
      window.renderK2BalloonStage();
      speakText(`三隊大PK！數數看紅隊、藍隊、綠隊，哪一隊的寶貝最「${q.askMore ? '多' : '少'}」？`, "__tts__");
      return;
    }

    // equal_check: 紅隊多 / 一樣多 / 藍隊多
    const q = generateUnique("k2_balloon", () => {
      const isEqual = Math.random() < 0.48;
      const leftCnt = randInt(2, 5);
      let rightCnt = isEqual ? leftCnt : randInt(2, 5);
      if (!isEqual) while (rightCnt === leftCnt) rightCnt = randInt(1, 5);
      const ans = leftCnt === rightCnt ? "equal" : (leftCnt > rightCnt ? "left" : "right");
      return { subType, v9TypeTag: "equal_check", v9Challenge: true, leftCnt, rightCnt, ans };
    }, d => `eq:${d.leftCnt}:${d.rightCnt}`);
    currentQuestion = q;
    window.renderK2BalloonStage();
    speakText("公平裁判挑戰！看看紅隊和藍隊的數量，是紅隊多、藍隊多、還是兩邊「一樣多」呢？", "__tts__");
  };

  window.renderK2BalloonStage = function renderK2BalloonStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "three_compare") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🏆 三隊比多少", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🎈 請點數量 <b style="color:#fde047; font-size:1.75rem;">最${q.askMore ? '多 ⬆️' : '少 ⬇️'}</b> 的那一隊！</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin:8px 0;">
            ${q.teams.map(t => `
              <button onclick="pickK2BalloonThree(${t.cnt}, this)" style="cursor:pointer; background:linear-gradient(180deg, ${t.bg}, rgba(15,23,42,0.85)); border:3.5px solid ${t.border}; border-radius:22px; padding:10px 6px; min-height:150px; display:flex; flex-direction:column; align-items:center; justify-content:space-between; color:#fff;">
                <div style="font-size:16px; font-weight:900;">${t.name}</div>
                <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                  ${Array.from({ length: t.cnt }).map(() => sprite3D(t.sp, 42, "toy-3d-bounce")).join("")}
                </div>
                <span class="no-zy" style="font-size:18px;">👆</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "equal_check") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⚖️ 多少還是一樣多", { challenge: true })}
          <div class="equation-banner-3d">
            <span>⚖️ 紅隊和藍隊比一比：誰多還是一樣多？</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:6px 0;">
            <div style="background:rgba(244,63,94,0.22); border:3.5px solid #fb7185; border-radius:22px; padding:10px; text-align:center;">
              <div style="font-size:16px; font-weight:900; color:#fecdd3; margin-bottom:4px;">🍓 紅隊</div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
                ${Array.from({ length: q.leftCnt }).map(() => sprite3D("slime", 48, "toy-3d-bounce")).join("")}
              </div>
            </div>
            <div style="background:rgba(56,189,248,0.22); border:3.5px solid #38bdf8; border-radius:22px; padding:10px; text-align:center;">
              <div style="font-size:16px; font-weight:900; color:#bae6fd; margin-bottom:4px;">💎 藍隊</div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
                ${Array.from({ length: q.rightCnt }).map(() => sprite3D("duck", 48, "toy-3d-float")).join("")}
              </div>
            </div>
          </div>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <button onclick="pickK2BalloonEqual('left', this)" class="v9-tf-btn" style="background:linear-gradient(180deg,#f43f5e,#be123c); min-width:118px; font-size:1.05rem;">🍓 紅隊多</button>
            <button onclick="pickK2BalloonEqual('equal', this)" class="v9-tf-btn" style="background:linear-gradient(180deg,#eab308,#ca8a04); color:#0f172a; min-width:118px; font-size:1.05rem;">⚖️ 一樣多</button>
            <button onclick="pickK2BalloonEqual('right', this)" class="v9-tf-btn" style="background:linear-gradient(180deg,#38bdf8,#0284c7); min-width:118px; font-size:1.05rem;">💎 藍隊多</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // classic two_compare
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🎈 兩隊數量比大小")}
        <div class="equation-banner-3d">
          <span>🎈 請點數量比較</span>
          <span style="background:${q.askMore ? '#ef4444' : '#3b82f6'}; padding:2px 14px; border-radius:999px; border:2px solid #fff; color:#fde047; font-size:1.75rem;">
            ${q.askMore ? "多 ⬆️" : "少 ⬇️"}
          </span>
          <span>的那一邊！</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:14px; margin:8px 0;">
          <div onclick="pickK2BalloonSide('left', this)" style="cursor:pointer; background:linear-gradient(180deg, rgba(244,63,94,0.28), rgba(15,23,42,0.78)); border:4px solid #fb7185; border-radius:26px; padding:14px; min-height:170px; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
            <div style="font-size:19px; font-weight:900; color:#fecdd3;">🍓 紅隊</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${Array.from({ length: q.leftCnt }).map(() => sprite3D("slime", 56, "toy-3d-bounce")).join("")}
            </div>
            <div class="no-zy" style="background:#e11d48; color:#fff; font-weight:900; padding:3px 16px; border-radius:999px; border:2px solid #fff; font-size:18px;">👆</div>
          </div>
          <div onclick="pickK2BalloonSide('right', this)" style="cursor:pointer; background:linear-gradient(180deg, rgba(56,189,248,0.28), rgba(15,23,42,0.78)); border:4px solid #38bdf8; border-radius:26px; padding:14px; min-height:170px; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
            <div style="font-size:19px; font-weight:900; color:#bae6fd;">💎 藍隊</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${Array.from({ length: q.rightCnt }).map(() => sprite3D("duck", 56, "toy-3d-float")).join("")}
            </div>
            <div class="no-zy" style="background:#0284c7; color:#fff; font-weight:900; padding:3px 16px; border-radius:999px; border:2px solid #fff; font-size:18px;">👆</div>
          </div>
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.pickK2BalloonThree = function pickK2BalloonThree(cnt, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (cnt === q.target) {
      sfxMonsterBoing();
      addStarReward(2, btnEl);
      showVictoryBanner(`找到最${q.askMore ? '多' : '少'}的一隊 (${cnt} 個)！`, "三隊比較輕鬆過關！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.5"; }
      speakText(`這隊有 ${cnt} 個喔！再數數其他兩隊，找出最${q.askMore ? '多' : '少'}的！`, "__tts__");
    }
  };

  window.pickK2BalloonEqual = function pickK2BalloonEqual(choice, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (choice === q.ans) {
      sfxMonsterBoing();
      addStarReward(2, btnEl);
      const desc = q.ans === "equal" ? `兩隊都是 ${q.leftCnt} 個，一樣多！` : `紅隊 ${q.leftCnt} 個、藍隊 ${q.rightCnt} 個！`;
      showVictoryBanner("公平裁判答對了！", desc);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.5"; }
      speakText("一隻一隻慢慢數紅隊和藍隊各有幾個，再比比看喔！", "__tts__");
    }
  };

  // =========================================================================
  // 6. 🚂 閃電火車 (k2_train): 動態目標 4~7 + 洗牌車廂 + 動手裝星星題型！
  // =========================================================================
  window.initK2Train = function initK2Train_v9() {
    const subType = drawSubtype("k2_train", ["pick_car", "load_stars"], {
      warmupTypes: ["pick_car"],
      challengeTypes: ["load_stars"]
    });
    const q = generateUnique("k2_train", () => {
      const targetSum = pickOne([4, 5, 6]);
      const leftVal = randInt(1, targetSum - 1);
      const rightCorrect = targetSum - leftVal;
      const choices = shuffle(Array.from(new Set([rightCorrect, 1, 2, 3, 4, 5].filter(x => x <= targetSum))).slice(0, 4));
      if (!choices.includes(rightCorrect)) { choices[0] = rightCorrect; }
      return { subType, v9TypeTag: subType, v9Interactive: subType === "load_stars", targetSum, leftVal, rightCorrect, choices: shuffle(choices), loaded: 0 };
    }, d => `${d.subType}:${d.targetSum}:${d.leftVal}`);
    currentQuestion = q;
    window.renderK2TrainStage();
    if (subType === "load_stars") {
      speakText(`閃電火車裝貨囉！火車需要剛好 ${q.targetSum} 顆星星才能出發，已經有 ${q.leftVal} 顆，請點星星按鈕把它裝滿再發車！`, "__tts__");
    } else {
      speakText(`閃電火車需要湊滿 ${q.targetSum} 顆能量星才能發車！左邊車廂已經有 ${q.leftVal} 顆，請選正確的車廂連起來！`, "k2_train_intro");
    }
  };

  window.renderK2TrainStage = function renderK2TrainStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "load_stars") {
      const totalNow = q.leftVal + q.loaded;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⭐ 動手裝星星湊數", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🚂 目標 ${q.targetSum} 顆星：已有 ${q.leftVal} 顆 ＋ 新裝 <b style="color:#fde047;">${q.loaded}</b> 顆</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; background:linear-gradient(180deg,#1e3a8a,#0f172a); border:4px solid #38bdf8; border-radius:24px; padding:12px 16px; margin:6px auto; max-width:560px;">
            ${sprite3D("shiba", 68, "toy-3d-bounce")}
            <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
              ${Array.from({ length: Math.max(q.targetSum, totalNow) }).map((_, i) => {
                if (i < q.leftVal) return `<div class="slot-3d-box filled-old" style="width:54px;height:58px;">${sprite3D("star", 38, "")}</div>`;
                if (i < totalNow) return `<div class="slot-3d-box filled-new" style="width:54px;height:58px; border-color:#fde047;">${sprite3D("star", 42, "toy-3d-bounce")}</div>`;
                return `<div class="slot-3d-box empty-slot" style="width:54px;height:58px;">${sprite3D("star", 36, "silhouette-sprite")}</div>`;
              }).join("")}
            </div>
          </div>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:8px;">
            <button onclick="adjustK2TrainStars(1)" class="no-zy" style="cursor:pointer; padding:10px 22px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(180deg,#38bdf8,#0284c7); color:#fff; font-weight:900; font-size:20px;">⭐ ➕1</button>
            <button onclick="adjustK2TrainStars(-1)" class="no-zy" style="cursor:pointer; padding:10px 20px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(180deg,#f43f5e,#be123c); color:#fff; font-weight:900; font-size:20px;">⭐ ➖1</button>
            <button onclick="launchK2LoadedTrain(this)" class="arcade-btn green" style="font-size:20px; padding:10px 26px; border-radius:999px;">🚂 發車！</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    let energySlots = "";
    for (let i = 0; i < q.targetSum; i++) {
      energySlots += i < q.leftVal
        ? `<div class="slot-3d-box filled-old" style="width:56px;height:60px;">${sprite3D("star", 40, "toy-3d-float")}</div>`
        : `<div class="slot-3d-box empty-slot train-empty-slot" style="width:56px;height:60px;">${sprite3D("star", 38, "silhouette-sprite")}</div>`;
    }
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🚂 能量車廂湊數連線")}
        <div class="equation-banner-3d">
          <span>🚂 ${q.leftVal} ＋ <span class="eq-unknown-box">？</span> ＝ ${q.targetSum}</span>
        </div>
        <div id="trainHeadCar" style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap; background:linear-gradient(180deg,#1e3a8a,#0f172a); border:4px solid #38bdf8; border-radius:24px; padding:12px 16px; margin:6px auto; max-width:560px;">
          ${sprite3D("shiba", 70, "toy-3d-bounce")}
          <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">${energySlots}</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
          ${q.choices.map(c => `
            <div onclick="connectK2TrainCar(${c}, this)" style="cursor:pointer; background:rgba(15,23,42,0.88); border:3.5px solid #94a3b8; border-radius:20px; padding:9px 14px; text-align:center; min-width:105px;">
              <div class="no-zy" style="font-size:26px; font-weight:900; color:#fff;">＋${c}</div>
              <div style="display:flex; gap:3px; justify-content:center; flex-wrap:wrap; margin-top:4px;">
                ${Array.from({ length: c }).map(() => sprite3D("star", 28, "toy-3d-float")).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.adjustK2TrainStars = function adjustK2TrainStars(delta) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    q.loaded = Math.max(0, Math.min(q.targetSum + 2 - q.leftVal, q.loaded + delta));
    sfxPop();
    window.renderK2TrainStage();
  };

  window.launchK2LoadedTrain = function launchK2LoadedTrain(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.leftVal + q.loaded === q.targetSum) {
      sfxTrainWhistle();
      addStarReward(2, btnEl);
      showVictoryBanner(`嘟嘟發車！${q.leftVal} ＋ ${q.loaded} ＝ ${q.targetSum}！`, "能量剛剛好！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      const now = q.leftVal + q.loaded;
      speakText(now < q.targetSum ? `現在只有 ${now} 顆星星，還有空位沒裝滿喔！再按加 1 補上去！` : `太多顆滿出來了（現在 ${now} 顆），按減 1 拿掉幾顆！`, "__tts__");
    }
  };

  // =========================================================================
  // 7. 其他中班關卡全面加上「防重複簽名」＋「洗牌選項（防固定中位答案）」
  // =========================================================================
  const _origInitK2Claw = window.initK2Claw;
  window.initK2Claw = function initK2Claw_v9() {
    const q = generateUnique("k2_claw", () => {
      const total = randInt(3, 6);
      const have = randInt(1, total - 1);
      const need = total - have;
      const opts = shuffle(Array.from(new Set([need, 1, 2, 3, 4, 5].filter(x => x <= Math.max(4, total)))).slice(0, 4));
      if (!opts.includes(need)) opts[0] = need;
      return { total, have, need, options: shuffle(opts), v9TypeTag: "claw_fill", v9Interactive: true };
    }, d => `claw:${d.total}:${d.have}`);
    currentQuestion = q;
    renderK2ClawStage();
    speakText(`星光禮盒已經有 ${q.have} 顆星星，還要再夾幾顆才能裝滿 ${q.total} 顆呢？請點扭蛋夾起來試試看！`, "k2_claw_intro");
  };

  function wrapExistingK2Init(fnName, modeId, sigFn, afterInitFn) {
    const orig = window[fnName];
    if (typeof orig !== "function") return;
    window[fnName] = function wrappedK2Init_v9() {
      const prevSuppress = window.__suppressAutoSpeakDuringCurtain;
      window.__suppressAutoSpeakDuringCurtain = true;
      generateUnique(modeId, () => {
        orig();
        if (afterInitFn && currentQuestion) afterInitFn(currentQuestion);
        return currentQuestion;
      }, d => {
        try { return sigFn(d || {}); } catch (e) { return Math.random(); }
      }, 10);
      window.__suppressAutoSpeakDuringCurtain = prevSuppress;
      if (!prevSuppress && typeof speakCurrentStageQuestionNow === "function") {
        speakCurrentStageQuestionNow();
      }
    };
  }

  wrapExistingK2Init("initK2EasterEgg", "k2_easteregg", d => `egg:${d.ans}:${d.sp}`, q => {
    q.opts = buildK2WindowOptions(q.ans, 1, 5, 3);
    q.v9Interactive = true;
    renderK2EasterEggStage();
  });
  wrapExistingK2Init("initK2HideAndFind", "k2_hidefind", d => `hide:${d.ans}:${d.sp}`, q => {
    q.opts = buildK2WindowOptions(q.ans, 1, 5, 3);
    q.v9Interactive = true;
    renderK2HideFindStage();
  });
  wrapExistingK2Init("initK2TwinsMatch", "k2_twins", d => `tw:${d.ans}:${d.sp}`, () => {
    renderK2TwinsStage();
  });
  wrapExistingK2Init("initK2Share", "k2_share", d => `sh:${d.guests}:${d.perGuest}:${d.treatKey}`, q => {
    q.v9Interactive = true;
    window.renderK2ShareStage();
  });
  wrapExistingK2Init("initK2Shadow", "k2_shadow", d => `sha:${d.targetKey}:${d.targetCount}`, () => {
    renderK2ShadowStage();
  });
  wrapExistingK2Init("initK2Slingshot", "k2_slingshot", d => `${d.total}:${d.have}:${d.mKey}`, q => { q.v9Interactive = true; });
  wrapExistingK2Init("initK2Feed", "k2_feed", d => `${d.total}:${d.eat}:${d.treatKey}`, q => { q.v9Interactive = true; });
  wrapExistingK2Init("initK2Seesaw", "k2_seesaw", d => `${d.leftWeight}:${d.rightInit}`, q => { q.v9Interactive = true; });
  wrapExistingK2Init("initK2Maze", "k2_maze", d => `${d.a}:${d.b}`, q => { q.v9Interactive = true; });
  wrapExistingK2Init("initK2Fish", "k2_fish", d => `${d.total}:${d.have}`, q => { q.v9Interactive = true; });
  wrapExistingK2Init("initK2Mole", "k2_mole", d => `${d.targetNum || d.ans}:${d.have || 0}`, q => { q.v9Interactive = true; });
})();
