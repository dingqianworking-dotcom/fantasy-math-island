/* ============================================================================
 * 🦉 奇幻數學冒險島 v9.0 — 國小二年級多題型隨機引擎 ＋ 全年級街機修復 (v9-g2.js)
 * 嚴格依據台灣 108 課綱二年級全單元 (U1~U10 + 收銀台/火箭/驗算車 + 街機)
 * 徹底修復舊版固定選項順序/固定天平方向/硬編碼題池，升級多元靈活互動題型！
 * ============================================================================ */
(function initV9G2Stages() {
  if (window.__v9G2Loaded || !window.V9) return;
  window.__v9G2Loaded = true;
  const { shuffle, randInt, pickOne, buildNumberOptions, drawSubtype, generateUnique, renderTypeBadgeHTML } = window.V9;

  // =========================================================================
  // U1: 200以內的數與位值 (g2_u1) — 5 種變化題型！
  // =========================================================================
  window.initG2U1 = function initG2U1_v9() {
    const subType = drawSubtype("g2_u1", ["regroup", "compare_op", "hundred_cross", "coin_count", "sort_three"], {
      warmupTypes: ["regroup", "coin_count"],
      challengeTypes: ["compare_op", "hundred_cross", "sort_three"]
    });

    if (subType === "regroup") {
      const q = generateUnique("g2_u1", () => {
        const isCrossDecade = Math.random() > 0.4;
        const h = 1;
        const t = isCrossDecade ? randInt(10, 14) : randInt(1, 8);
        const o = isCrossDecade ? randInt(2, 9) : randInt(11, 18);
        const targetVal = h * 100 + t * 10 + o;
        const trap1 = h * 100 + (t % 10) * 10 + (o % 10);
        const opts = buildNumberOptions(targetVal, [trap1, targetVal + 10, targetVal - 10, targetVal + 1], 4, { min: 100, max: 300 });
        return { subType, v9TypeTag: "regroup", h, t, o, targetVal, opts };
      }, d => `rg:${d.h}:${d.t}:${d.o}`);
      currentQuestion = q;
      window.renderG2U1Stage();
      speakText(`位值化聚挑戰！有 ${q.h} 個百、${q.t} 個十、還有 ${q.o} 個一，滿 10 個記得進位喔，合起來是多少？`, "g2_u1_intro");
      return;
    }

    if (subType === "compare_op") {
      const q = generateUnique("g2_u1", () => {
        const a = randInt(105, 198);
        let b;
        if (Math.random() < 0.2) {
          b = a;
        } else if (Math.random() < 0.55) {
          // 十位個位對調陷阱！如 128 vs 182, 107 vs 170
          const t = Math.floor((a % 100) / 10), o = a % 10;
          b = t !== o ? (100 + o * 10 + t) : (a + pickOne([-10, 10]));
        } else {
          b = randInt(105, 200);
          while (b === a) b = randInt(105, 200);
        }
        const ans = a > b ? ">" : (a < b ? "<" : "=");
        return { subType, v9TypeTag: "compare_op", v9Challenge: true, a, b, ans };
      }, d => `cmp:${d.a}:${d.b}`);
      currentQuestion = q;
      window.renderG2U1Stage();
      speakText(`三位數比大小！先比百位、再比十位、最後比個位，${q.a} 和 ${q.b} 之間應該填什麼符號呢？`, "__tts__");
      return;
    }

    if (subType === "hundred_cross") {
      // 百數表十字迷宮：上(-10)、下(+10)、左(-1)、右(+1)
      const q = generateUnique("g2_u1", () => {
        const center = randInt(112, 188);
        const dirs = [
          { pos: "top", val: center - 10, hint: "往上一格減 10" },
          { pos: "bottom", val: center + 10, hint: "往下一格加 10" },
          { pos: "left", val: center - 1, hint: "往左一格減 1" },
          { pos: "right", val: center + 1, hint: "往右一格加 1" },
          { pos: "center", val: center, hint: "看上下左右推算中間" }
        ];
        const hidden = pickOne(dirs);
        const ans = hidden.val;
        const opts = buildNumberOptions(ans, [ans + 1, ans - 1, ans + 10, ans - 10], 4, { min: 100, max: 200 });
        return { subType, v9TypeTag: "hundred_cross", v9Challenge: true, center, hiddenPos: hidden.pos, hint: hidden.hint, targetVal: ans, opts };
      }, d => `hc:${d.center}:${d.hiddenPos}`);
      currentQuestion = q;
      window.renderG2U1Stage();
      speakText("百數表十字迷宮！每一排相差 10、左右相鄰相差 1，問號格子裡應該是哪一個數字呢？", "__tts__");
      return;
    }

    if (subType === "coin_count") {
      const q = generateUnique("g2_u1", () => {
        const c100 = 1;
        const c50 = randInt(0, 1);
        const c10 = randInt(1, 4);
        const c5 = randInt(0, 1);
        const c1 = randInt(1, 4);
        const targetVal = c100 * 100 + c50 * 50 + c10 * 10 + c5 * 5 + c1;
        const coins = [
          ...Array(c100).fill(100),
          ...Array(c50).fill(50),
          ...Array(c10).fill(10),
          ...Array(c5).fill(5),
          ...Array(c1).fill(1)
        ];
        const opts = buildNumberOptions(targetVal, [targetVal + 10, targetVal - 10, targetVal + 5, targetVal - 5], 4, { min: 100, max: 210 });
        return { subType, v9TypeTag: "coin_count", coins, targetVal, opts };
      }, d => `cc:${d.targetVal}`);
      currentQuestion = q;
      window.renderG2U1Stage();
      speakText("錢幣總金額點數！數數看桌上所有的百元鈔、50元、10元、5元和1元，加起來一共有多少元？", "__tts__");
      return;
    }

    // sort_three: 把三個三位數依序排大小
    const q = generateUnique("g2_u1", () => {
      const asc = Math.random() > 0.5;
      const base = randInt(110, 165);
      const nums = shuffle([base, base + randInt(5, 16), base + randInt(18, 32)]);
      return { subType, v9TypeTag: "sort_three", v9Interactive: true, v9Challenge: true, asc, nums, picked: [] };
    }, d => `s3:${d.asc}:${d.nums.slice().sort().join(",")}`);
    currentQuestion = q;
    window.renderG2U1Stage();
    speakText(`三位數排隊挑戰！請從「${q.asc ? '最小點到最大' : '最大點到最小'}」，依序點出這三個數字！`, "__tts__");
  };

  window.renderG2U1Stage = function renderG2U1Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "compare_op") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⚖️ 200以內比大小", { challenge: true })}
          <div class="equation-banner-3d"><span>⚖️ 比較百位、十位、個位：請填入正確符號！</span></div>
          <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:14px; margin:12px 0;">
            <div style="width:124px; height:98px; border-radius:22px; border:4px solid #38bdf8; background:#0f172a; display:flex; align-items:center; justify-content:center; font-size:44px; font-weight:900; color:#fde047;">${q.a}</div>
            <div style="width:64px; height:64px; border-radius:16px; border:4px dashed #fde047; display:flex; align-items:center; justify-content:center; font-size:34px; font-weight:900;">？</div>
            <div style="width:124px; height:98px; border-radius:22px; border:4px solid #f472b6; background:#0f172a; display:flex; align-items:center; justify-content:center; font-size:44px; font-weight:900; color:#fde047;">${q.b}</div>
          </div>
          <div class="v9-cmp-btn-row no-zy">
            <button onclick="verifyG2U1CompareOp('>', this)" class="v9-cmp-btn">&gt;<small>大於</small></button>
            <button onclick="verifyG2U1CompareOp('=', this)" class="v9-cmp-btn">＝<small>等於</small></button>
            <button onclick="verifyG2U1CompareOp('<', this)" class="v9-cmp-btn">&lt;<small>小於</small></button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "hundred_cross") {
      const cell = (pos, val) => {
        const isHide = q.hiddenPos === pos;
        return `<div style="width:78px; height:64px; border-radius:16px; border:3.5px solid ${isHide ? '#fde047' : '#38bdf8'}; background:${isHide ? 'rgba(250,204,21,0.28)' : 'rgba(15,23,42,0.88)'}; display:flex; align-items:center; justify-content:center; font-size:28px; font-weight:900; color:${isHide ? '#fde047' : '#fff'};">${isHide ? '❓' : val}</div>`;
      };
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧩 百數表十字迷宮", { challenge: true })}
          <div class="equation-banner-3d"><span>🔢 百數表推理：找出 ❓ 代表的數字！（上下差10、左右差1）</span></div>
          <div class="no-zy" style="display:grid; grid-template-columns:repeat(3, 78px); gap:8px; justify-content:center; margin:8px auto;">
            <div></div>${cell("top", q.center - 10)}<div></div>
            ${cell("left", q.center - 1)}${cell("center", q.center)}${cell("right", q.center + 1)}
            <div></div>${cell("bottom", q.center + 10)}<div></div>
          </div>
          ${render3DNumberChoices(q.opts, q.targetVal, "verifyG2U1AnyAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "coin_count") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🪙 台幣錢幣點數")}
          <div class="equation-banner-3d"><span>💰 數一數，桌上所有的錢幣合起來共有多少元？</span></div>
          <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; background:rgba(15,23,42,0.84); border:3px solid #fde047; border-radius:22px; padding:14px; margin:8px auto; max-width:520px;">
            ${q.coins.map(val => val === 100
              ? `<div class="tw-money-bill-100"><span style="font-size:9px; color:#fef08a;">中華民國</span><span style="font-size:16px; font-weight:900;">100圓</span></div>`
              : `<div class="tw-money-coin c${val}"><span>${val}</span><span style="font-size:9px;">圓</span></div>`
            ).join("")}
          </div>
          ${render3DNumberChoices(q.opts, q.targetVal, "verifyG2U1AnyAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "sort_three") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📶 三位數排排隊", { interactive: true, challenge: true })}
          <div class="equation-banner-3d"><span>📶 請從【${q.asc ? '最小 ➔ 最大' : '最大 ➔ 最小'}】依序點選三個數字！</span></div>
          <div class="no-zy" style="display:flex; justify-content:center; gap:16px; flex-wrap:wrap; margin:14px 0;">
            ${q.nums.map(n => {
              const ord = q.picked.indexOf(n);
              return `
                <button onclick="tapG2U1SortNum(${n}, this)" class="v9-order-card ${ord >= 0 ? 'picked' : ''}" style="min-width:116px; min-height:102px; font-size:2.2rem;">
                  ${ord >= 0 ? `<span class="v9-order-badge">${ord + 1}</span>` : ""}
                  <span style="color:#fde047;">${n}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // regroup (classic)
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("💰 滿十進位化聚")}
        <div class="equation-banner-3d"><span>💰 位值化聚挑戰：合起來是多少？</span></div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:10px; margin:10px 0;">
          <div style="background:rgba(239,68,68,0.22); border:3px solid #f87171; border-radius:20px; padding:12px; text-align:center;">
            <div style="font-size:18px; font-weight:900; color:#fecaca;">百位 (100)</div>
            <div style="font-size:32px; font-weight:900; color:#fde047;">${q.h} 個百</div>
          </div>
          <div style="background:rgba(250,204,21,0.22); border:3px solid #fde047; border-radius:20px; padding:12px; text-align:center;">
            <div style="font-size:18px; font-weight:900; color:#fef08a;">十位 (10)</div>
            <div style="font-size:32px; font-weight:900; color:#fde047;">${q.t} 個十</div>
            <div style="font-size:13px; color:#e2e8f0; font-weight:800;">${q.t >= 10 ? '💡 滿10個十換1個百！' : ''}</div>
          </div>
          <div style="background:rgba(56,189,248,0.22); border:3px solid #38bdf8; border-radius:20px; padding:12px; text-align:center;">
            <div style="font-size:18px; font-weight:900; color:#bae6fd;">個位 (1)</div>
            <div style="font-size:32px; font-weight:900; color:#fde047;">${q.o} 個一</div>
            <div style="font-size:13px; color:#e2e8f0; font-weight:800;">${q.o >= 10 ? '💡 滿10個一換1個十！' : ''}</div>
          </div>
        </div>
        ${render3DNumberChoices(q.opts, q.targetVal, "verifyG2U1Answer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG2U1CompareOp = function verifyG2U1CompareOp(op, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (op === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`比對正確！${q.a} ${op} ${q.b}！`, "百位十位個位都看準了！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("百位一樣先比十位，十位一樣再比個位！大嘴巴要朝大數字喔！", "__tts__");
    }
  };

  window.verifyG2U1AnyAns = function verifyG2U1AnyAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.targetVal) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！答案是 ${q.targetVal}！`, q.subType === "hundred_cross" ? "百數表規律超厲害！" : "數錢幣完全沒漏算！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(q.subType === "hundred_cross" ? `提示：${q.hint}，再算一次喔！` : "先算百元、再加50元、再10個一數加十元、最後加零錢喔！", "__tts__");
    }
  };

  window.tapG2U1SortNum = function tapG2U1SortNum(n, btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.picked.includes(n)) return;
    const expectedOrder = q.nums.slice().sort((a, b) => q.asc ? a - b : b - a);
    if (n === expectedOrder[q.picked.length]) {
      sfxPop();
      q.picked.push(n);
      window.renderG2U1Stage();
      if (q.picked.length === 3) {
        addStarReward(2, btnEl);
        showVictoryBanner("三位數排序滿分！", expectedOrder.join(q.asc ? " ＜ " : " ＞ "));
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText(`下一個要點剩下裡面最「${q.asc ? '小' : '大'}」的數字喔！`, "__tts__");
    }
  };

  // =========================================================================
  // U2: 直式減法 (g2_u2) & 直式加法 (g2_rocket) — 各 3 種題型！
  //     vertical_board (v8定位板+積木) | spot_mistake (抓蟲小老師!) | missing_digit (直式缺字推理!)
  // =========================================================================
  const _origInitG2U2V8 = window.initG2U2;
  const _origRenderG2U2V8 = window.renderG2U2Stage;
  const _origInitG2RocketV8 = window.initG2Rocket;
  const _origRenderG2RocketV8 = window.renderG2RocketStage;

  function renderV9VerticalSpotOrMissing(q, isSub) {
    const mount = document.getElementById("gameInteractiveMount");
    const op = isSub ? "－" : "＋";
    if (q.subType === "spot_mistake") {
      const tShown = Math.floor(q.shownAns / 10);
      const oShown = q.shownAns % 10;
      mount.innerHTML = `
        <div class="stage-card-3d" style="align-items:center;">
          ${renderTypeBadgeHTML("🕵️ 直式批改小老師", { challenge: true })}
          <div class="equation-banner-3d">
            <span>📝 幫波波龍批改這題直式：他算得【對】還是【錯】？</span>
          </div>
          <div class="vert-math-board no-zy" style="margin:8px auto;">
            <div class="vm-header-cell"></div>
            <div class="vm-header-cell" style="color:#fde047; background:rgba(250,204,21,0.15);">十位</div>
            <div class="vm-header-cell" style="color:#38bdf8; background:rgba(56,189,248,0.15);">個位</div>
            <div class="vm-digit-cell"></div><div class="vm-digit-cell">${q.t1}</div><div class="vm-digit-cell">${q.o1}</div>
            <div class="vm-digit-cell vm-op-line" style="color:#fde047;">${op}</div><div class="vm-digit-cell vm-op-line">${q.t2}</div><div class="vm-digit-cell vm-op-line">${q.o2}</div>
            <div class="vm-ans-cell"></div>
            <div class="vm-ans-cell"><div class="vm-input-box filled">${tShown}</div></div>
            <div class="vm-ans-cell"><div class="vm-input-box filled">${oShown}</div></div>
          </div>
          <div class="v9-tf-btn-row">
            <button onclick="verifyG2VertJudge(true, this)" class="v9-tf-btn yes">⭕ 算對了！</button>
            <button onclick="verifyG2VertJudge(false, this)" class="v9-tf-btn no">❌ 算錯了！(抓到蟲)</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // missing_digit: 直式缺字反推
    const ansT = Math.floor(q.ans / 10), ansO = q.ans % 10;
    mount.innerHTML = `
      <div class="stage-card-3d" style="align-items:center;">
        ${renderTypeBadgeHTML("🔐 直式缺字密碼推理", { challenge: true })}
        <div class="equation-banner-3d">
          <span>🔐 墨水滴到直式了！找出被蓋住的 <b style="color:#fde047;">❓</b> 是數字幾？</span>
        </div>
        <div class="vert-math-board no-zy" style="margin:8px auto;">
          <div class="vm-header-cell"></div>
          <div class="vm-header-cell" style="color:#fde047; background:rgba(250,204,21,0.15);">十位</div>
          <div class="vm-header-cell" style="color:#38bdf8; background:rgba(56,189,248,0.15);">個位</div>
          <div class="vm-digit-cell"></div>
          <div class="vm-digit-cell">${q.hideSlot === 't1' ? '<span class="eq-unknown-box">？</span>' : q.t1}</div>
          <div class="vm-digit-cell">${q.hideSlot === 'o1' ? '<span class="eq-unknown-box">？</span>' : q.o1}</div>
          <div class="vm-digit-cell vm-op-line" style="color:#fde047;">${op}</div>
          <div class="vm-digit-cell vm-op-line">${q.hideSlot === 't2' ? '<span class="eq-unknown-box">？</span>' : q.t2}</div>
          <div class="vm-digit-cell vm-op-line">${q.hideSlot === 'o2' ? '<span class="eq-unknown-box">？</span>' : q.o2}</div>
          <div class="vm-ans-cell"></div>
          <div class="vm-ans-cell"><div class="vm-input-box filled">${ansT}</div></div>
          <div class="vm-ans-cell"><div class="vm-input-box filled">${ansO}</div></div>
        </div>
        ${render3DNumberChoices(q.opts, q.missingVal, "verifyG2VertMissing")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  }

  window.initG2U2 = function initG2U2_v9() {
    const subType = drawSubtype("g2_u2", ["vertical_board", "spot_mistake", "missing_digit"], {
      warmupTypes: ["vertical_board"],
      challengeTypes: ["spot_mistake", "missing_digit"]
    });
    if (subType === "vertical_board") {
      const prev = window.__suppressAutoSpeakDuringCurtain;
      window.__suppressAutoSpeakDuringCurtain = true;
      generateUnique("g2_u2", () => { _origInitG2U2V8(); currentQuestion.subType = "vertical_board"; currentQuestion.v9TypeTag = "vertical_board"; currentQuestion.v9Interactive = true; return currentQuestion; }, d => `vb:${d.topNum}-${d.botNum}`, 10);
      window.__suppressAutoSpeakDuringCurtain = prev;
      window.renderG2U2Stage();
      if (!prev && typeof speakCurrentStageQuestionNow === "function") speakCurrentStageQuestionNow();
      return;
    }

    if (subType === "spot_mistake") {
      const q = generateUnique("g2_u2", () => {
        const t1 = randInt(5, 8), t2 = randInt(1, t1 - 2);
        const o1 = randInt(1, 5), o2 = randInt(o1 + 2, 9);
        const topNum = t1 * 10 + o1, botNum = t2 * 10 + o2;
        const realAns = topNum - botNum;
        const isCorrectShown = Math.random() < 0.4;
        const bugAns = realAns + 10; // 經典錯誤：十位忘記退位扣 1！
        return { subType, v9TypeTag: "spot_mistake", v9Challenge: true, isSub: true, t1, o1, t2, o2, topNum, botNum, realAns, shownAns: isCorrectShown ? realAns : bugAns, isCorrectShown };
      }, d => `sm:${d.topNum}-${d.botNum}:${d.isCorrectShown}`);
      currentQuestion = q;
      window.renderG2U2Stage();
      speakText(`直式批改小老師！波波龍算 ${q.topNum} 減 ${q.botNum} 等於 ${q.shownAns}，檢查他的退位有沒有算對喔！`, "__tts__");
      return;
    }

    // missing_digit
    const q = generateUnique("g2_u2", () => {
      const t1 = randInt(5, 8), t2 = randInt(1, t1 - 2);
      const o1 = randInt(2, 8), o2 = randInt(1, 8);
      const topNum = t1 * 10 + o1, botNum = t2 * 10 + o2;
      const ans = topNum - botNum;
      const hideSlot = pickOne(["o2", "t2", "o1"]);
      const missingVal = hideSlot === "o2" ? o2 : (hideSlot === "t2" ? t2 : o1);
      const opts = buildNumberOptions(missingVal, [missingVal - 1, missingVal + 1, missingVal + 2, (missingVal + 5) % 10], 4, { min: 0, max: 9 });
      return { subType, v9TypeTag: "missing_digit", v9Challenge: true, isSub: true, t1, o1, t2, o2, topNum, botNum, ans, hideSlot, missingVal, opts };
    }, d => `md:${d.topNum}-${d.botNum}:${d.hideSlot}`);
    currentQuestion = q;
    window.renderG2U2Stage();
    speakText("直式密碼推理！有一格數字被墨水蓋住了，從個位和十位推算問號裡應該是數字幾！", "__tts__");
  };

  window.renderG2U2Stage = function renderG2U2Stage_v9() {
    const q = currentQuestion;
    if (!q || !q.subType || q.subType === "vertical_board") {
      _origRenderG2U2V8();
      const mount = document.getElementById("gameInteractiveMount");
      const card = mount ? mount.querySelector(".stage-card-3d") : null;
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🏰 直式定位板減法", { interactive: true }));
      }
      return;
    }
    renderV9VerticalSpotOrMissing(q, true);
  };

  window.initG2Rocket = function initG2Rocket_v9() {
    const subType = drawSubtype("g2_rocket", ["vertical_board", "spot_mistake", "missing_digit"], {
      warmupTypes: ["vertical_board"],
      challengeTypes: ["spot_mistake", "missing_digit"]
    });
    if (subType === "vertical_board") {
      const prev = window.__suppressAutoSpeakDuringCurtain;
      window.__suppressAutoSpeakDuringCurtain = true;
      generateUnique("g2_rocket", () => { _origInitG2RocketV8(); currentQuestion.subType = "vertical_board"; currentQuestion.v9TypeTag = "vertical_board"; currentQuestion.v9Interactive = true; return currentQuestion; }, d => `vb:${d.n1}+${d.n2}`, 10);
      window.__suppressAutoSpeakDuringCurtain = prev;
      window.renderG2RocketStage();
      if (!prev && typeof speakCurrentStageQuestionNow === "function") speakCurrentStageQuestionNow();
      return;
    }

    if (subType === "spot_mistake") {
      const q = generateUnique("g2_rocket", () => {
        const t1 = randInt(2, 5), t2 = randInt(1, 3);
        const o1 = randInt(5, 8), o2 = randInt(11 - o1, 9);
        const n1 = t1 * 10 + o1, n2 = t2 * 10 + o2;
        const realAns = n1 + n2;
        const isCorrectShown = Math.random() < 0.4;
        const bugAns = realAns - 10; // 經典錯誤：十位忘記加進位的 1！
        return { subType, v9TypeTag: "spot_mistake", v9Challenge: true, isSub: false, t1, o1, t2, o2, topNum: n1, botNum: n2, realAns, shownAns: isCorrectShown ? realAns : bugAns, isCorrectShown };
      }, d => `sm:${d.topNum}+${d.botNum}:${d.isCorrectShown}`);
      currentQuestion = q;
      window.renderG2RocketStage();
      speakText(`直式批改小老師！波波龍算 ${q.topNum} 加 ${q.botNum} 等於 ${q.shownAns}，檢查他的進位有沒有忘記加 1 喔！`, "__tts__");
      return;
    }

    const q = generateUnique("g2_rocket", () => {
      const t1 = randInt(2, 5), t2 = randInt(1, 3);
      const o1 = randInt(3, 8), o2 = randInt(2, 8);
      const n1 = t1 * 10 + o1, n2 = t2 * 10 + o2;
      const ans = n1 + n2;
      const hideSlot = pickOne(["o2", "t2", "o1"]);
      const missingVal = hideSlot === "o2" ? o2 : (hideSlot === "t2" ? t2 : o1);
      const opts = buildNumberOptions(missingVal, [missingVal - 1, missingVal + 1, missingVal + 2, (missingVal + 4) % 10], 4, { min: 0, max: 9 });
      return { subType, v9TypeTag: "missing_digit", v9Challenge: true, isSub: false, t1, o1, t2, o2, topNum: n1, botNum: n2, ans, hideSlot, missingVal, opts };
    }, d => `md:${d.topNum}+${d.botNum}:${d.hideSlot}`);
    currentQuestion = q;
    window.renderG2RocketStage();
    speakText("直式加法密碼推理！觀察答案的個位和十位，推算墨水蓋住的問號是數字幾！", "__tts__");
  };

  window.renderG2RocketStage = function renderG2RocketStage_v9() {
    const q = currentQuestion;
    if (!q || !q.subType || q.subType === "vertical_board") {
      _origRenderG2RocketV8();
      const mount = document.getElementById("gameInteractiveMount");
      const card = mount ? mount.querySelector(".stage-card-3d") : null;
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🚀 直式定位板加法", { interactive: true }));
      }
      return;
    }
    renderV9VerticalSpotOrMissing(q, false);
  };

  window.verifyG2VertJudge = function verifyG2VertJudge(choice, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (choice === q.isCorrectShown) {
      addStarReward(2, btnEl);
      const op = q.isSub ? "－" : "＋";
      showVictoryBanner("批改小老師滿分！", `正確算式：${q.topNum} ${op} ${q.botNum} ＝ ${q.realAns}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText(q.isSub ? "檢查看看個位不夠減向十位借 1 後，十位有沒有少 1 喔！" : "檢查看看個位滿 10 進 1 到十位後，十位有沒有多加 1 喔！", "__tts__");
    }
  };

  window.verifyG2VertMissing = function verifyG2VertMissing(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.missingVal) {
      addStarReward(2, btnEl);
      showVictoryBanner(`破解成功！問號是 ${q.missingVal}！`, `${q.topNum} ${q.isSub ? '－' : '＋'} ${q.botNum} ＝ ${q.ans}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("把數字代進問號算算看，注意有沒有進位或借位喔！", "__tts__");
    }
  };

  // =========================================================================
  // 玩具收銀台 (g2_shop) — 3 種題型（單件結帳 / 買兩件合算 / 當老闆找零錢！）
  // =========================================================================
  const _origRenderG2ShopV8 = window.renderG2ShopStage;
  window.initG2Shop = function initG2Shop_v9() {
    const subType = drawSubtype("g2_shop", ["pay_exact", "buy_two", "make_change"], {
      warmupTypes: ["pay_exact"],
      challengeTypes: ["buy_two", "make_change"]
    });

    if (subType === "pay_exact") {
      const q = generateUnique("g2_shop", () => ({
        subType, v9TypeTag: "pay_exact", v9Interactive: true,
        price: randInt(62, 189), paid: 0, coins: [], titleBanner: null
      }), d => `pe:${d.price}`);
      currentQuestion = q;
      window.renderG2ShopStage();
      speakText(`玩具收銀台！這台機器人標價 ${q.price} 元，請放進剛好的錢幣按下結帳！`, "g2_shop_intro");
      return;
    }

    if (subType === "buy_two") {
      const q = generateUnique("g2_shop", () => {
        const p1 = randInt(32, 85), p2 = randInt(28, 78);
        return {
          subType, v9TypeTag: "buy_two", v9Interactive: true, v9Challenge: true,
          p1, p2, price: p1 + p2, paid: 0, coins: []
        };
      }, d => `b2:${d.p1}:${d.p2}`);
      currentQuestion = q;
      window.renderG2ShopStage();
      speakText(`合買大採購！機器人 ${q.p1} 元、草莓蛋糕 ${q.p2} 元，兩樣一起買總共要付多少元？請放進剛好的錢幣結帳！`, "__tts__");
      return;
    }

    // make_change: 當小老闆找零錢！
    const q = generateUnique("g2_shop", () => {
      const bill = Math.random() > 0.4 ? 100 : 200;
      const itemPrice = bill === 100 ? randInt(32, 88) : randInt(115, 178);
      const change = bill - itemPrice;
      return {
        subType, v9TypeTag: "make_change", v9Interactive: true, v9Challenge: true,
        bill, itemPrice, price: change, paid: 0, coins: []
      };
    }, d => `mc:${d.bill}:${d.itemPrice}`);
    currentQuestion = q;
    window.renderG2ShopStage();
    speakText(`小小老闆找零錢！客人買了 ${q.itemPrice} 元的玩具，付給你 ${q.bill} 元，請問應該「找回」多少錢？請把要找的錢放進托盤！`, "__tts__");
  };

  window.renderG2ShopStage = function renderG2ShopStage_v9() {
    const q = currentQuestion;
    _origRenderG2ShopV8();
    const mount = document.getElementById("gameInteractiveMount");
    const card = mount ? mount.querySelector(".stage-card-3d") : null;
    if (!card || !q) return;

    const banner = card.querySelector(".equation-banner-3d");
    if (q.subType === "buy_two") {
      card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🛍️ 買兩樣合算付款", { interactive: true, challenge: true }));
      if (banner) {
        banner.innerHTML = `<span>🛍️ 買機器人 <b style="color:#7dd3fc;">${q.p1}元</b> ＋ 蛋糕 <b style="color:#f472b6;">${q.p2}元</b> ➔ 共付 <b style="color:#fde047;">？元</b></span>`;
      }
      const tag = card.querySelector("[style*='background:#ef4444']");
      if (tag) tag.textContent = `🏷️ ${q.p1}＋${q.p2}元`;
    } else if (q.subType === "make_change") {
      card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("💵 小小老闆找零錢", { interactive: true, challenge: true }));
      if (banner) {
        banner.innerHTML = `<span>💵 商品 <b style="color:#7dd3fc;">${q.itemPrice}元</b>，客人付 <b style="color:#4ade80;">${q.bill}元</b> ➔ 請找回 <b style="color:#fde047;">？元</b></span>`;
      }
      const tag = card.querySelector("[style*='background:#ef4444']");
      if (tag) tag.textContent = `收${q.bill}元 找零!`;
    } else {
      card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🛒 擬真台幣收銀台", { interactive: true }));
    }
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  // =========================================================================
  // U3: 斷尺量長度與單位量感 (g2_u3) — 4 種題型！
  // =========================================================================
  const _origRenderG2U3 = window.renderG2U3Stage;
  const G2_U3_ESTIMATES = [
    { q: "一支全新的「鉛筆」長度大約是多少？", ans: "18 公分", opts: ["18 公分", "18 公尺", "2 公分", "200 公分"] },
    { q: "一塊常見的「橡皮擦」長度大約是多少？", ans: "5 公分", opts: ["5 公分", "5 公尺", "50 公分", "1 公尺"] },
    { q: "教室裡的「門」高度大約是多少？", ans: "2 公尺", opts: ["2 公尺", "2 公分", "20 公分", "20 公尺"] },
    { q: "「1 公尺」合起來剛好等於多少公分？", ans: "100 公分", opts: ["100 公分", "10 公分", "50 公分", "1000 公分"] },
    { q: "一把標準的「國小直尺」長度通常是？", ans: "15 公分", opts: ["15 公分", "15 公尺", "1 公分", "150 公分"] },
    { q: "一本「數學課本」的長邊大約是多少？", ans: "26 公分", opts: ["26 公分", "26 公尺", "3 公分", "2 公尺"] },
    { q: "一根「牙刷」的長度大約是多少？", ans: "17 公分", opts: ["17 公分", "17 公尺", "2 公分", "1 公尺"] }
  ];

  window.initG2U3 = function initG2U3_v9() {
    const subType = drawSubtype("g2_u3", ["measure_len", "find_endtick", "two_wands_calc", "unit_estimate"], {
      warmupTypes: ["measure_len"],
      challengeTypes: ["find_endtick", "two_wands_calc", "unit_estimate"]
    });

    if (subType === "measure_len" || subType === "find_endtick") {
      const q = generateUnique("g2_u3", () => {
        const startCm = randInt(2, 7);
        const lenCm = randInt(4, 9);
        const endCm = startCm + lenCm;
        const askEndTick = subType === "find_endtick";
        const ans = askEndTick ? endCm : lenCm;
        const opts = buildNumberOptions(ans, [endCm, lenCm, ans + 1, ans - 1, startCm], 4, { min: 1, max: 20 });
        return { subType, v9TypeTag: subType, v9Challenge: askEndTick, startCm, lenCm, endCm, askEndTick, ans, opts };
      }, d => `${d.subType}:${d.startCm}:${d.lenCm}`);
      currentQuestion = q;
      window.renderG2U3Stage();
      speakText(
        q.askEndTick ? `斷尺反推！魔杖長 ${q.lenCm} 公分，從刻度 ${q.startCm} 開始，右端指在刻度多少？` : `斷尺量長度！魔杖從刻度 ${q.startCm} 量到刻度 ${q.endCm}，實際長幾公分？`,
        q.askEndTick ? "g2_u3_endtick" : "g2_u3_len"
      );
      return;
    }

    if (subType === "two_wands_calc") {
      const q = generateUnique("g2_u3", () => {
        const a = randInt(6, 15), b = randInt(4, 12);
        const isTotal = Math.random() > 0.5;
        const ans = isTotal ? (a + b) : Math.abs(a - b);
        if (!isTotal && a === b) return { subType, v9TypeTag: "two_wands_calc", v9Challenge: true, a: 12, b: 7, isTotal: false, ans: 5, opts: buildNumberOptions(5, [19, 6, 4, 7], 4, { min: 1, max: 30 }) };
        const opts = buildNumberOptions(ans, [isTotal ? Math.abs(a - b) : a + b, ans + 1, ans - 1, ans + 2], 4, { min: 1, max: 30 });
        return { subType, v9TypeTag: "two_wands_calc", v9Challenge: true, a, b, isTotal, ans, opts };
      }, d => `2w:${d.a}:${d.b}:${d.isTotal}`);
      currentQuestion = q;
      window.renderG2U3Stage();
      speakText(
        q.isTotal ? `兩支魔杖接力！紅魔杖長 ${q.a} 公分、藍魔杖長 ${q.b} 公分，接起來總共長幾公分？` : `兩支魔杖比長短！紅魔杖長 ${q.a} 公分、藍魔杖長 ${q.b} 公分，請問兩支相差幾公分？`,
        "__tts__"
      );
      return;
    }

    const q = generateUnique("g2_u3", () => {
      const item = pickOne(G2_U3_ESTIMATES);
      return { subType, v9TypeTag: "unit_estimate", v9Challenge: true, prompt: item.q, ans: item.ans, opts: shuffle(item.opts) };
    }, d => `ue:${d.prompt}`);
    currentQuestion = q;
    window.renderG2U3Stage();
    speakText(`生活長度估測！${q.prompt}`, "__tts__");
  };

  window.renderG2U3Stage = function renderG2U3Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "measure_len" || q.subType === "find_endtick") {
      _origRenderG2U3();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML(q.askEndTick ? "📏 斷尺刻度反推" : "📏 斷尺精準量長", { challenge: q.askEndTick }));
      }
      return;
    }

    if (q.subType === "two_wands_calc") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🪄 雙魔杖長度加減", { challenge: true })}
          <div class="equation-banner-3d">
            <span>📏 紅魔杖 ${q.a} 公分、藍魔杖 ${q.b} 公分 ➔ ${q.isTotal ? '接起來共長幾公分？' : '兩支相差幾公分？'}</span>
          </div>
          <div style="background:rgba(15,23,42,0.85); border:3px solid #38bdf8; border-radius:20px; padding:14px; max-width:520px; width:100%; margin:8px auto; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="width:${Math.min(82, 22 + q.a * 4)}%; height:34px; border-radius:99px; background:linear-gradient(90deg,#f43f5e,#fb7185); border:2.5px solid #fff; display:flex; align-items:center; justify-content:center; font-weight:900; color:#fff;">❤️ ${q.a} 公分</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="width:${Math.min(82, 22 + q.b * 4)}%; height:34px; border-radius:99px; background:linear-gradient(90deg,#0284c7,#38bdf8); border:2.5px solid #fff; display:flex; align-items:center; justify-content:center; font-weight:900; color:#fff;">💙 ${q.b} 公分</div>
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2U3CustomAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // unit_estimate
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("📐 公分 vs 公尺量感估測", { challenge: true })}
        <div class="equation-banner-3d" style="font-size:1.18rem;">
          <span>📐 ${q.prompt}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px; margin:12px 0;">
          ${q.opts.map(op => `
            <button onclick="verifyG2U3CustomAns('${op}', this)" class="num-3d-card" style="min-height:84px; font-size:1.45rem; font-weight:900;">
              ${op}
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG2U3CustomAns = function verifyG2U3CustomAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！是 ${q.ans}${typeof q.ans === "number" ? " 公分" : ""}！`, "長度量感一百分！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(q.subType === "unit_estimate" ? "想想看 1 公分大約是一根手指寬，1 公尺大約是雙手張開的長度喔！" : `仔細看題目問「${q.isTotal ? '合起來共長' : '相差幾公分'}」，再算一次！`, "__tts__");
    }
  };

  // =========================================================================
  // U4: 加減關係線段圖 (g2_u4) & 寶石驗算車 (g2_minecart) — 各擴充多元題型！
  // =========================================================================
  window.initG2U4 = function initG2U4_v9() {
    const subType = drawSubtype("g2_u4", ["bar_solve", "pick_equation", "compare_bar", "inverse_eq"], {
      warmupTypes: ["bar_solve"],
      challengeTypes: ["pick_equation", "compare_bar", "inverse_eq"]
    });

    if (subType === "bar_solve") {
      const q = generateUnique("g2_u4", () => {
        const partA = randInt(24, 52), partB = randInt(17, 44);
        const whole = partA + partB;
        const askPart = Math.random() > 0.4;
        const ans = askPart ? partB : whole;
        const opts = buildNumberOptions(ans, [whole + partA, Math.abs(partA - partB), ans + 10, ans - 10], 4, { min: 5, max: 180 });
        return { subType, v9TypeTag: "bar_solve", partA, partB, whole, askPart, ans, opts };
      }, d => `bs:${d.partA}:${d.partB}:${d.askPart}`);
      currentQuestion = q;
      window.renderG2U4Stage();
      speakText("線段圖推理！看大括號的全長和兩段部分，想一想問號要用加法還是減法算呢？", "g2_u4_intro");
      return;
    }

    if (subType === "pick_equation") {
      const q = generateUnique("g2_u4", () => {
        const partA = randInt(25, 55), partB = randInt(18, 42), whole = partA + partB;
        const askPart = Math.random() > 0.45;
        const correct = askPart ? `${whole} － ${partA} ＝ ？` : `${partA} ＋ ${partB} ＝ ？`;
        const w1 = askPart ? `${whole} ＋ ${partA} ＝ ？` : `${partA} － ${partB} ＝ ？`;
        const w2 = askPart ? `${partA} － ${whole} ＝ ？` : `${partB} ＋ ${whole} ＝ ？`;
        return { subType, v9TypeTag: "pick_equation", v9Challenge: true, partA, partB, whole, askPart, ans: correct, choices: shuffle([correct, w1, w2]) };
      }, d => `peq:${d.partA}:${d.partB}:${d.askPart}`);
      currentQuestion = q;
      window.renderG2U4Stage();
      speakText("看線段圖列算式！不需要先算答案，先判斷應該用哪一條算式才能求出問號！", "__tts__");
      return;
    }

    if (subType === "compare_bar") {
      const q = generateUnique("g2_u4", () => {
        const base = randInt(28, 62), diff = randInt(12, 26);
        const askMore = Math.random() > 0.5;
        const ans = askMore ? (base + diff) : (base - diff);
        const opts = buildNumberOptions(ans, [askMore ? base - diff : base + diff, ans + 10, ans - 10, diff], 4, { min: 2, max: 140 });
        return { subType, v9TypeTag: "compare_bar", v9Challenge: true, base, diff, askMore, ans, opts };
      }, d => `cb:${d.base}:${d.diff}:${d.askMore}`);
      currentQuestion = q;
      window.renderG2U4Stage();
      speakText(`雙線段比較！紅繩子長 ${q.base} 公分，藍繩子比紅繩子${q.askMore ? '多' : '少'} ${q.diff} 公分，請問藍繩子多長？`, "__tts__");
      return;
    }

    // inverse_eq: 加減互逆空格 (？ + 27 = 64 或 72 - ？ = 38)
    const q = generateUnique("g2_u4", () => {
      const a = randInt(19, 46), b = randInt(18, 42), c = a + b;
      const isAdd = Math.random() > 0.5;
      const ans = a;
      const eqLabel = isAdd ? `❓ ＋ ${b} ＝ ${c}` : `${c} － ❓ ＝ ${b}`;
      const opts = buildNumberOptions(ans, [c + b, ans + 10, ans - 10, Math.abs(b - a) + 5], 4, { min: 5, max: 150 });
      return { subType, v9TypeTag: "inverse_eq", v9Challenge: true, a, b, c, isAdd, eqLabel, ans, opts };
    }, d => `inv:${d.eqLabel}`);
    currentQuestion = q;
    window.renderG2U4Stage();
    speakText("加減互逆密碼！想想看全部和部分之間的關係，問號裡應該填多少呢？", "__tts__");
  };

  window.renderG2U4Stage = function renderG2U4Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "compare_bar") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📊 雙線段比多比少", { challenge: true })}
          <div class="equation-banner-3d">
            <span>📊 紅繩 ${q.base} 公分，藍繩比紅繩【${q.askMore ? `多 ${q.diff}` : `少 ${q.diff}`}】公分，藍繩長幾公分？</span>
          </div>
          <div style="max-width:520px; width:100%; margin:8px auto; background:rgba(15,23,42,0.85); border:3px solid #38bdf8; border-radius:20px; padding:14px; display:flex; flex-direction:column; gap:10px;">
            <div style="width:${q.askMore ? 62 : 88}%; background:linear-gradient(90deg,#f43f5e,#be123c); border:3px solid #fff; border-radius:14px; padding:10px; font-weight:900; color:#fff; font-size:19px;">❤️ 紅繩：${q.base} 公分</div>
            <div style="display:flex; align-items:center; gap:6px;">
              <div style="width:${q.askMore ? 88 : 62}%; background:linear-gradient(90deg,#0284c7,#1d4ed8); border:3px solid #fde047; border-radius:14px; padding:10px; font-weight:900; color:#fde047; font-size:19px;">💙 藍繩：❓ 公分</div>
              <span style="font-size:14px; font-weight:900; color:#bbf7d0;">(${q.askMore ? `多 ${q.diff}` : `少 ${q.diff}`})</span>
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2U4Answer")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "inverse_eq") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔄 加減互逆推理", { challenge: true })}
          <div class="equation-banner-3d"><span>🔄 利用加減互逆，算出 ❓ 是多少！</span></div>
          <div class="no-zy" style="background:rgba(15,23,42,0.88); border:4px solid #fde047; border-radius:24px; padding:18px 24px; text-align:center; font-size:clamp(1.9rem, 5.5vw, 2.7rem); font-weight:900; color:#fef08a; margin:10px auto; max-width:460px;">
            ${q.eqLabel}
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2U4Answer")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // bar_solve & pick_equation
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML(q.subType === "pick_equation" ? "📝 看線段圖選算式" : "🧩 線段圖推理", { challenge: q.subType === "pick_equation" })}
        <div class="equation-banner-3d">
          <span>🧩 ${q.subType === "pick_equation" ? "哪一條算式可以算出 ❓？" : "觀察線段圖：找出 ❓ 代表的數字"}</span>
        </div>
        <div style="max-width:520px; width:100%; margin:10px auto; background:rgba(15,23,42,0.85); border:3px solid #38bdf8; border-radius:22px; padding:14px;">
          <div style="text-align:center; font-size:23px; font-weight:900; color:#fde047; border-bottom:4px dashed #fde047; padding-bottom:6px; margin-bottom:10px;">
            ⬅️ 全部長度：${q.askPart ? q.whole : '❓'} ➡️
          </div>
          <div style="display:flex; gap:8px;">
            <div style="flex:${q.partA}; background:linear-gradient(90deg,#3b82f6,#1d4ed8); border:3px solid #fff; border-radius:14px; padding:12px; text-align:center; font-size:24px; font-weight:900; color:#fff;">${q.partA}</div>
            <div style="flex:${q.partB}; background:linear-gradient(90deg,#ec4899,#be185d); border:3px solid #fde047; border-radius:14px; padding:12px; text-align:center; font-size:24px; font-weight:900; color:#fef08a;">${q.askPart ? '❓' : q.partB}</div>
          </div>
        </div>
        ${q.subType === "pick_equation"
          ? `<div style="display:flex; flex-direction:column; gap:10px; max-width:440px; width:100%; margin:6px auto;">
              ${q.choices.map(eq => `<button onclick="verifyG2U4Answer('${eq}', this)" class="no-zy" style="cursor:pointer; padding:13px 18px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(90deg,#1e3a8a,#2563eb); color:#fde047; font-size:1.5rem; font-weight:900; box-shadow:0 5px 0 #0f172a;">✏️ ${eq}</button>`).join("")}
            </div>`
          : render3DNumberChoices(q.opts, q.ans, "verifyG2U4Answer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  // 寶石驗算車 (g2_minecart): 3 種題型 (減法驗算 / 加法驗算 / 批改小老師)
  window.initG2Minecart = function initG2Minecart_v9() {
    const subType = drawSubtype("g2_minecart", ["check_sub", "check_add", "audit_judge"], {
      warmupTypes: ["check_sub"],
      challengeTypes: ["check_add", "audit_judge"]
    });

    if (subType === "check_sub") {
      const q = generateUnique("g2_minecart", () => {
        const b = randInt(18, 42), c = randInt(22, 46), a = b + c;
        const correctEq = `${c} ＋ ${b} ＝ ${a}`;
        const choices = shuffle([correctEq, `${a} ＋ ${b} ＝ ${a + b}`, `${a} － ${c} ＝ ${c}`]);
        return { subType, v9TypeTag: "check_sub", a, b, c, correctEq, choices };
      }, d => `cs:${d.a}:${d.b}`);
      currentQuestion = q;
      window.renderG2MinecartStage();
      speakText(`寶石驗算車！${q.a} 減 ${q.b} 等於 ${q.c}，要用「加法驗算」檢查，應該選哪一條軌道？`, "g2_minecart_intro");
      return;
    }

    if (subType === "check_add") {
      const q = generateUnique("g2_minecart", () => {
        const a = randInt(24, 52), b = randInt(17, 41), c = a + b;
        const correctEq = `${c} － ${b} ＝ ${a}`;
        const choices = shuffle([correctEq, `${a} － ${b} ＝ ${Math.abs(a - b)}`, `${c} ＋ ${b} ＝ ${c + b}`]);
        return { subType, v9TypeTag: "check_add", v9Challenge: true, a, b, c, correctEq, choices };
      }, d => `ca:${d.a}:${d.b}`);
      currentQuestion = q;
      window.renderG2MinecartStage();
      speakText(`加法反推驗算！${q.a} 加 ${q.b} 等於 ${q.c}，要用「減法驗算」檢查，應該選哪一條軌道？`, "__tts__");
      return;
    }

    // audit_judge
    const q = generateUnique("g2_minecart", () => {
      const b = randInt(18, 39), c = randInt(23, 48), a = b + c;
      const isRight = Math.random() < 0.45;
      const shown = isRight ? c : (c + pickOne([-10, 10]));
      return { subType, v9TypeTag: "audit_judge", v9Challenge: true, a, b, c, shown, isRight };
    }, d => `aj:${d.a}:${d.b}:${d.isRight}`);
    currentQuestion = q;
    window.renderG2MinecartStage();
    speakText(`驗算小老師！波波龍算出「${q.a} 減 ${q.b} 等於 ${q.shown}」，快用加法驗算看看他算對了還是算錯了？`, "__tts__");
  };

  window.renderG2MinecartStage = function renderG2MinecartStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "audit_judge") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🕵️ 驗算批改小老師", { challenge: true })}
          <div class="equation-banner-3d">
            <span>⛏️ 波波龍算：<b style="color:#fde047;">${q.a} － ${q.b} ＝ ${q.shown}</b>（用驗算檢查對不對！）</span>
          </div>
          <div style="text-align:center; font-size:16px; color:#bae6fd; font-weight:900; margin:6px 0;">
            💡 小提示：把 ${q.shown} ＋ ${q.b} 算算看，有沒有等於 ${q.a} 呢？
          </div>
          <div class="v9-tf-btn-row">
            <button onclick="verifyG2MineAudit(true, this)" class="v9-tf-btn yes">⭕ 算對了！</button>
            <button onclick="verifyG2MineAudit(false, this)" class="v9-tf-btn no">❌ 算錯了！</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML(q.subType === "check_add" ? "⛏️ 加法用減法驗算" : "⛏️ 減法用加法驗算", { challenge: q.subType === "check_add" })}
        <div class="equation-banner-3d">
          <span>⛏️ ${q.subType === "check_add" ? `${q.a} ＋ ${q.b} ＝ ${q.c} ➔ 選正確的【減法驗算】` : `${q.a} － ${q.b} ＝ ${q.c} ➔ 選正確的【加法驗算】`}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:11px; max-width:500px; width:100%; margin:12px auto;">
          ${q.choices.map(eq => `
            <button onclick="verifyG2Minecart('${eq}', this)" class="no-zy"
                    style="padding:14px 20px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(90deg,#1e3a8a,#2563eb); color:#fde047; font-weight:900; font-size:23px; cursor:pointer; box-shadow:0 5px 0 #0f172a;">
              🛤️ ${eq}
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG2MineAudit = function verifyG2MineAudit(choice, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (choice === q.isRight) {
      sfxTrainWhistle();
      addStarReward(2, btnEl);
      showVictoryBanner("驗算小老師大成功！", `${q.a} － ${q.b} 正確答案是 ${q.c}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText(`算算看 ${q.shown} 加 ${q.b} 等於 ${q.shown + q.b}，看看跟原本的 ${q.a} 一不一樣喔！`, "__tts__");
    }
  };

  // =========================================================================
  // U5: 面積比大小 (g2_u5) — 動態連通多格形生成器 + 4 種題型（含動手鋪魔毯！）
  // =========================================================================
  function generateConnectedPolyomino(targetArea, rows = 3, cols = 4) {
    const grid = Array(rows * cols).fill(0);
    const startR = randInt(0, rows - 1), startC = randInt(0, cols - 1);
    const cells = [[startR, startC]];
    grid[startR * cols + startC] = 1;
    let safety = 0;
    while (cells.length < targetArea && safety < 200) {
      safety++;
      const [r, c] = pickOne(cells);
      const dirs = shuffle([[-1, 0], [1, 0], [0, -1], [0, 1]]);
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr * cols + nc] === 0) {
          grid[nr * cols + nc] = 1;
          cells.push([nr, nc]);
          break;
        }
      }
    }
    return grid;
  }

  const _origRenderG2U5V8 = window.renderG2U5Stage;
  window.initG2U5 = function initG2U5_v9() {
    const subType = drawSubtype("g2_u5", ["diff_area", "max_three", "paint_carpet", "half_triangle"], {
      warmupTypes: ["diff_area", "paint_carpet"],
      challengeTypes: ["max_three", "half_triangle"]
    });

    if (subType === "diff_area") {
      const q = generateUnique("g2_u5", () => {
        const areaA = randInt(5, 10);
        let areaB = randInt(5, 11);
        while (areaB === areaA) areaB = randInt(4, 11);
        const diff = Math.abs(areaA - areaB);
        const opts = buildNumberOptions(diff, [diff + 1, diff - 1, areaA, areaB], 4, { min: 1, max: 12 });
        return {
          subType, v9TypeTag: "diff_area", v9Interactive: true,
          gridA: generateConnectedPolyomino(areaA, 3, 4),
          gridB: generateConnectedPolyomino(areaB, 3, 4),
          areaA, areaB, diff, ans: diff, opts, markedA: {}, markedB: {}
        };
      }, d => `da:${d.areaA}:${d.areaB}`);
      currentQuestion = q;
      window.renderG2U5Stage();
      speakText("魔毯面積大挑戰！點格子蓋星星數一數，藍魔毯和紅魔毯相差幾格呢？", "g2_u5_intro");
      return;
    }

    if (subType === "max_three") {
      const q = generateUnique("g2_u5", () => {
        const areas = shuffle([5, 6, 7, 8, 9, 10]).slice(0, 3);
        const askLargest = Math.random() > 0.45;
        const targetArea = askLargest ? Math.max(...areas) : Math.min(...areas);
        const carpets = [
          { name: "藍魔毯", color: "#0284c7", border: "#38bdf8", area: areas[0], grid: generateConnectedPolyomino(areas[0], 3, 4) },
          { name: "紅魔毯", color: "#e11d48", border: "#fb7185", area: areas[1], grid: generateConnectedPolyomino(areas[1], 3, 4) },
          { name: "綠魔毯", color: "#16a34a", border: "#4ade80", area: areas[2], grid: generateConnectedPolyomino(areas[2], 3, 4) }
        ];
        return { subType, v9TypeTag: "max_three", v9Challenge: true, askLargest, targetArea, carpets };
      }, d => `m3:${d.carpets.map(c => c.area).join(",")}:${d.askLargest}`);
      currentQuestion = q;
      window.renderG2U5Stage();
      speakText(`三張魔毯比面積！數數看哪一張魔毯的面積「最${q.askLargest ? '大' : '小'}」？`, "__tts__");
      return;
    }

    if (subType === "paint_carpet") {
      const q = generateUnique("g2_u5", () => {
        const targetArea = randInt(5, 11);
        return { subType, v9TypeTag: "paint_carpet", v9Interactive: true, targetArea, tiles: Array(16).fill(false) };
      }, d => `pc:${d.targetArea}`);
      currentQuestion = q;
      window.renderG2U5Stage();
      speakText(`小小魔毯設計師！請在方格墊上點亮「剛好 ${q.targetArea} 格」，設計出面積是 ${q.targetArea} 格的魔毯！`, "__tts__");
      return;
    }

    // half_triangle: 2個三角形半格 = 1整格！
    const q = generateUnique("g2_u5", () => {
      const fullSq = randInt(4, 7);
      const halfPairs = randInt(1, 2); // 2 or 4 個半格
      const ans = fullSq + halfPairs;
      const opts = buildNumberOptions(ans, [fullSq + halfPairs * 2, fullSq, ans + 1, ans - 1], 4, { min: 3, max: 14 });
      return { subType, v9TypeTag: "half_triangle", v9Challenge: true, fullSq, halfCount: halfPairs * 2, ans, opts };
    }, d => `ht:${d.fullSq}:${d.halfCount}`);
    currentQuestion = q;
    window.renderG2U5Stage();
    speakText(`進階面積挑戰！圖形裡有完整方格，還有三角形的「半格」，每 2 個半格合起來等於 1 整格，全部面積是幾格呢？`, "__tts__");
  };

  window.renderG2U5Stage = function renderG2U5Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "diff_area") {
      _origRenderG2U5V8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("💮 動態魔毯比差額", { interactive: true }));
      }
      return;
    }

    if (q.subType === "max_three") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🏆 三毯面積爭霸戰", { challenge: true })}
          <div class="equation-banner-3d">
            <span>💮 數一數格數：點選面積【最${q.askLargest ? '大 ⬆️' : '小 ⬇️'}】的魔毯！</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px; margin:8px 0;">
            ${q.carpets.map((cp, idx) => `
              <button onclick="pickG2U5MaxThree(${idx}, this)" style="cursor:pointer; background:rgba(15,23,42,0.85); border:3.5px solid ${cp.border}; border-radius:20px; padding:10px; color:#fff; display:flex; flex-direction:column; align-items:center; gap:6px;">
                <div style="font-weight:900; font-size:15px;">${cp.name}</div>
                <div class="no-zy" style="display:grid; grid-template-columns:repeat(4, 28px); gap:3px;">
                  ${cp.grid.map(c => c
                    ? `<div style="width:28px; height:28px; background:${cp.color}; border:2px solid #fff; border-radius:5px;"></div>`
                    : `<div style="width:28px; height:28px; background:rgba(255,255,255,0.04); border:1px dashed rgba(255,255,255,0.16); border-radius:5px;"></div>`
                  ).join("")}
                </div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "paint_carpet") {
      const litCount = q.tiles.filter(Boolean).length;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🎨 動手鋪魔毯設計師", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🎨 請點亮剛好 <b style="color:#fde047; font-size:1.9rem;">${q.targetArea}</b> 格方塊！（已鋪 ${litCount} 格）</span>
          </div>
          <div class="no-zy" style="display:grid; grid-template-columns:repeat(4, clamp(46px, 12vw, 56px)); gap:6px; justify-content:center; margin:8px auto; background:rgba(15,23,42,0.84); border:3px solid #38bdf8; border-radius:22px; padding:12px;">
            ${q.tiles.map((on, idx) => `
              <div onclick="toggleG2U5PaintTile(${idx})" style="cursor:pointer; width:clamp(46px, 12vw, 56px); height:clamp(46px, 12vw, 56px); border-radius:10px; border:3px solid ${on ? '#fde047' : '#64748b'}; background:${on ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : 'rgba(255,255,255,0.06)'}; display:flex; align-items:center; justify-content:center; font-size:20px;">
                ${on ? '✨' : ''}
              </div>
            `).join("")}
          </div>
          <div style="display:flex; justify-content:center; gap:10px; margin-top:4px;">
            <button onclick="submitG2U5Paint(this)" class="arcade-btn green" style="font-size:1.15rem; padding:9px 26px; border-radius:999px;">✅ 鋪好了！</button>
            <button onclick="currentQuestion.tiles.fill(false); renderG2U5Stage();" class="no-zy" style="cursor:pointer; padding:9px 16px; border-radius:999px; border:2.5px solid #fff; background:#475569; color:#fff; font-weight:900;">🔄 清空</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // half_triangle
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🔺 半格拼全格挑戰", { challenge: true })}
        <div class="equation-banner-3d">
          <span>🔺 2 個半格 ＝ 1 整格！這張斜邊魔毯總共是幾格？</span>
        </div>
        <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:10px; flex-wrap:wrap; background:rgba(15,23,42,0.86); border:3px solid #fde047; border-radius:22px; padding:14px; margin:8px auto; max-width:500px;">
          ${Array.from({ length: q.fullSq }).map(() => `<div style="width:46px; height:46px; background:#0284c7; border:2.5px solid #fff; border-radius:6px;"></div>`).join("")}
          ${Array.from({ length: q.halfCount }).map(() => `
            <svg width="46" height="46" viewBox="0 0 46 46">
              <rect x="1" y="1" width="44" height="44" fill="rgba(255,255,255,0.06)" stroke="#64748b" stroke-dasharray="4 3"/>
              <polygon points="2,44 2,2 44,44" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/>
            </svg>
          `).join("")}
        </div>
        <div style="text-align:center; font-size:14px; font-weight:900; color:#bae6fd;">
          💡 有 ${q.fullSq} 個藍色整格 ＋ ${q.halfCount} 個橘色三角形半格！
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG2U5HalfAns")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.pickG2U5MaxThree = function pickG2U5MaxThree(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const cp = q.carpets[idx];
    if (cp.area === q.targetArea) {
      addStarReward(2, btnEl);
      showVictoryBanner(`找到面積最${q.askLargest ? '大' : '小'}的${cp.name} (${cp.area}格)！`, "火眼金睛面積王！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`${cp.name}是 ${cp.area} 格喔！再數數另外兩張找出最${q.askLargest ? '大' : '小'}的！`, "__tts__");
    }
  };

  window.toggleG2U5PaintTile = function toggleG2U5PaintTile(idx) {
    if (roundLocked || !currentQuestion) return;
    sfxPop();
    currentQuestion.tiles[idx] = !currentQuestion.tiles[idx];
    window.renderG2U5Stage();
  };

  window.submitG2U5Paint = function submitG2U5Paint(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    const cnt = q.tiles.filter(Boolean).length;
    if (cnt === q.targetArea) {
      addStarReward(2, btnEl);
      showVictoryBanner(`魔毯設計成功！剛好 ${q.targetArea} 格！`, "你是最棒的小設計師！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      speakText(`你目前鋪了 ${cnt} 格，題目需要剛好 ${q.targetArea} 格喔！再點一下調整！`, "__tts__");
    }
  };

  window.verifyG2U5HalfAns = function verifyG2U5HalfAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`全對！${q.fullSq} 整格 ＋ ${q.halfCount / 2} 整格 ＝ ${q.ans} 格！`, "半格拼全格超厲害！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`記得每 2 個橘色半格才拼成 1 整格喔！先把 ${q.halfCount} 個半格湊成整格，再加上 ${q.fullSq} 整格！`, "__tts__");
    }
  };

  // =========================================================================
  // U6: 兩步驟加減 (g2_u6_twostep) — 6 故事模板＋移除算式劇透＋列式推理題型！
  // =========================================================================
  window.initG2U6TwoStep = function initG2U6TwoStep_v9() {
    const subType = drawSubtype("g2_u6_twostep", ["solve_bus", "solve_shop", "solve_compare", "plan_equation"], {
      warmupTypes: ["solve_bus", "solve_shop"],
      challengeTypes: ["solve_compare", "plan_equation"]
    });

    const q = generateUnique("g2_u6_twostep", () => {
      if (subType === "solve_bus") {
        const a = randInt(34, 58), b = randInt(12, 24), c = randInt(9, 22);
        const s1 = a - b, ans = s1 + c;
        return {
          subType, v9TypeTag: "solve_bus",
          story: `🚌 公車上原本有 ${a} 人，到站下去 ${b} 人，又上來 ${c} 人，現在車上有幾人？`,
          step1Prompt: "第一步：先算「下車後」還剩幾人？",
          step1Formula: `${a} － ${b}`,
          step2Prompt: "第二步：再算「又上車後」共有幾人？",
          step2Formula: `${s1} ＋ ${c}`,
          step1Ans: s1, ans, curStep: 1, showHint: false,
          s1Opts: buildNumberOptions(s1, [a + b, s1 + 10, s1 - 2, s1 + 2], 4, { min: 5, max: 120 }),
          s2Opts: buildNumberOptions(ans, [s1 - c, ans + 10, ans - 2, ans + 2], 4, { min: 5, max: 140 })
        };
      }
      if (subType === "solve_shop") {
        const a = randInt(82, 99), b = randInt(23, 38), c = randInt(15, 29);
        const s1 = a - b, ans = s1 - c;
        return {
          subType, v9TypeTag: "solve_shop",
          story: `🛒 柴犬帶了 ${a} 元，買蛋糕花 ${b} 元，買果汁又花 ${c} 元，還剩幾元？`,
          step1Prompt: "第一步：先算買完蛋糕還剩幾元？",
          step1Formula: `${a} － ${b}`,
          step2Prompt: "第二步：再扣掉果汁錢還剩幾元？",
          step2Formula: `${s1} － ${c}`,
          step1Ans: s1, ans, curStep: 1, showHint: false,
          s1Opts: buildNumberOptions(s1, [s1 + 10, s1 - 10, s1 + 2, s1 - 2], 4, { min: 10, max: 120 }),
          s2Opts: buildNumberOptions(ans, [s1 + c, ans + 10, ans - 2, ans + 2], 4, { min: 1, max: 100 })
        };
      }
      if (subType === "solve_compare") {
        const a = randInt(24, 39), diff = randInt(11, 21);
        const s1 = a + diff, ans = a + s1;
        return {
          subType, v9TypeTag: "solve_compare", v9Challenge: true,
          story: `🍔 可樂 ${a} 元，漢堡比可樂貴 ${diff} 元，買「一杯可樂和一個漢堡」共要幾元？`,
          step1Prompt: "第一步：先算出一個漢堡幾元？",
          step1Formula: `${a} ＋ ${diff}`,
          step2Prompt: "第二步：再把可樂和漢堡合起來共幾元？",
          step2Formula: `${a} ＋ ${s1}`,
          step1Ans: s1, ans, curStep: 1, showHint: false,
          s1Opts: buildNumberOptions(s1, [a - diff, s1 + 10, s1 + 2, s1 - 2], 4, { min: 10, max: 100 }),
          s2Opts: buildNumberOptions(ans, [s1, ans + 10, ans - 10, ans + 2], 4, { min: 20, max: 150 })
        };
      }
      // plan_equation: 先判斷兩步驟算式順序！
      const a = randInt(40, 68), b = randInt(14, 26), c = randInt(11, 23);
      const templates = [
        {
          story: `🍎 果園採了 ${a} 顆蘋果，賣掉 ${b} 顆，又採了 ${c} 顆，現在有幾顆？`,
          correct: `先算 ${a} － ${b}，再 ＋ ${c}`,
          wrongs: [`先算 ${a} ＋ ${b}，再 ＋ ${c}`, `先算 ${a} － ${b}，再 － ${c}`]
        },
        {
          story: `📚 圖書館原本有 ${a} 本故事書，星期一借走 ${b} 本，星期二又借走 ${c} 本，還剩幾本？`,
          correct: `先算 ${a} － ${b}，再 － ${c}`,
          wrongs: [`先算 ${a} － ${b}，再 ＋ ${c}`, `先算 ${a} ＋ ${b}，再 － ${c}`]
        },
        {
          story: `🌟 小鴨存錢筒有 ${a} 元，爸爸給牠 ${b} 元，媽媽又給牠 ${c} 元，共有幾元？`,
          correct: `先算 ${a} ＋ ${b}，再 ＋ ${c}`,
          wrongs: [`先算 ${a} ＋ ${b}，再 － ${c}`, `先算 ${a} － ${b}，再 ＋ ${c}`]
        }
      ];
      const t = pickOne(templates);
      return {
        subType, v9TypeTag: "plan_equation", v9Challenge: true,
        story: t.story, correct: t.correct,
        choices: shuffle([t.correct, ...t.wrongs])
      };
    }, d => `${d.subType}:${d.story.slice(0, 22)}:${d.ans || d.correct}`);

    currentQuestion = q;
    window.renderG2U6TwoStepStage();
    speakText(q.subType === "plan_equation" ? `兩步驟策略推理！${q.story} 應該怎麼分兩步驟算呢？` : `兩步驟加減挑戰！${q.story} 先自己想第一步該加還是減喔！`, "g2_u6_twostep");
  };

  window.renderG2U6TwoStepStage = function renderG2U6TwoStepStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "plan_equation") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧠 兩步驟策略列式", { challenge: true })}
          <div class="equation-banner-3d" style="font-size:1.12rem; line-height:1.45; text-align:left;">
            <span>${q.story}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px; max-width:500px; width:100%; margin:10px auto;">
            ${q.choices.map(ch => `
              <button onclick="verifyG2U6Plan('${ch}', this)" style="cursor:pointer; padding:14px 18px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(90deg,#1e3a8a,#2563eb); color:#fde047; font-size:1.25rem; font-weight:900; box-shadow:0 5px 0 #0f172a;">
                🧭 ${ch}
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    const isStep1 = q.curStep === 1;
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🚌 兩步驟自主推理", { challenge: q.v9Challenge })}
        <div class="equation-banner-3d" style="font-size:1.08rem; line-height:1.42; justify-content:space-between;">
          <span style="text-align:left;">${q.story}</span>
          ${!q.showHint ? `<button onclick="currentQuestion.showHint=true; renderG2U6TwoStepStage();" style="padding:4px 11px; border-radius:999px; border:2px solid #fde047; background:#1d4ed8; color:#fff; font-size:0.84rem; font-weight:900; cursor:pointer; flex-shrink:0;">💡 提示算式</button>` : ''}
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin:8px 0;">
          <div style="background:${isStep1 ? 'rgba(250,204,21,0.22)' : 'rgba(34,197,94,0.22)'}; border:3px solid ${isStep1 ? '#fde047' : '#4ade80'}; border-radius:20px; padding:12px; text-align:center;">
            <div style="font-size:15px; font-weight:900; color:#fef08a;">${q.step1Prompt}${q.showHint ? ` (${q.step1Formula})` : ''}</div>
            <div class="no-zy" style="font-size:30px; font-weight:900; color:#fff; margin-top:4px;">＝ <span class="eq-unknown-box">${isStep1 ? "？" : q.step1Ans}</span></div>
          </div>
          <div style="background:${!isStep1 ? 'rgba(250,204,21,0.22)' : 'rgba(15,23,42,0.5)'}; border:3px solid ${!isStep1 ? '#fde047' : '#64748b'}; border-radius:20px; padding:12px; text-align:center; opacity:${isStep1 ? 0.55 : 1};">
            <div style="font-size:15px; font-weight:900; color:#bae6fd;">${isStep1 ? '第二步：先完成第一步解鎖🔒' : `${q.step2Prompt}${q.showHint ? ` (${q.step2Formula})` : ''}`}</div>
            <div class="no-zy" style="font-size:30px; font-weight:900; color:#fff; margin-top:4px;">＝ <span class="eq-unknown-box">？</span></div>
          </div>
        </div>
        ${render3DNumberChoices(isStep1 ? q.s1Opts : q.s2Opts, isStep1 ? q.step1Ans : q.ans, "verifyG2U6Step")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG2U6Plan = function verifyG2U6Plan(ch, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (ch === q.correct) {
      addStarReward(2, btnEl);
      showVictoryBanner("策略列式滿分！", q.correct);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("再讀一次故事喔：賣掉或借走變少用減、又採來或收到變多用加！", "__tts__");
    }
  };

  window.verifyG2U6Step = function verifyG2U6Step_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.curStep === 1) {
      if (val === q.step1Ans) {
        sfxPop();
        q.curStep = 2;
        window.renderG2U6TwoStepStage();
        speakText(`第一步算對了是 ${q.step1Ans}！接著繼續算第二步的最後答案！`, "__tts__");
      } else {
        recordWrongAttempt();
        sfxWrong();
        if (!q.showHint) { q.showHint = true; window.renderG2U6TwoStepStage(); }
        else if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
        speakText(`已幫你打開算式提示！第一步先算 ${q.step1Formula} 喔！`, "__tts__");
      }
    } else {
      if (val === q.ans) {
        addStarReward(2, btnEl);
        showVictoryBanner(`兩步驟全對！答案是 ${q.ans}！`, "思考力滿分！");
      } else {
        recordWrongAttempt();
        sfxWrong();
        if (!q.showHint) { q.showHint = true; window.renderG2U6TwoStepStage(); }
        else if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
        speakText(`第二步要用剛剛算出的 ${q.step1Ans} 繼續算 ${q.step2Formula} 喔！`, "__tts__");
      }
    }
  };

  // =========================================================================
  // U7 (2・5・4・8) & U9 (3・6・9・7) 乘法 — 共用 6 大靈活多題型引擎！
  //   group | diff | missing_factor | build_array (互動點陣!) | mult_compare (<=>) | story_mult
  // =========================================================================
  function initG2MultUnified(modeId, bases) {
    const subType = drawSubtype(modeId, ["group", "diff", "missing_factor", "build_array", "mult_compare", "story_mult"], {
      warmupTypes: ["group", "story_mult"],
      challengeTypes: ["diff", "missing_factor", "build_array", "mult_compare"]
    });

    if (subType === "group") {
      const q = generateUnique(modeId, () => {
        const m = pickOne(bases), n = randInt(3, 8), ans = m * n;
        const opts = buildNumberOptions(ans, [m * (n + 1), m * (n - 1), m + n, ans + 2], 4, { min: 2, max: 90 });
        return { subType, v9TypeTag: "group", m, n, ans, opts };
      }, d => `g:${d.m}x${d.n}`);
      currentQuestion = q;
      renderG2MultUnifiedStage();
      speakText(`連加變乘法！每組有 ${q.m} 顆星，共有 ${q.n} 組，也就是 ${q.m} 乘以 ${q.n} 等於多少？`, modeId === "g2_u7_mult" ? "g2_u7_mult" : "g2_u9_mult");
      return;
    }

    if (subType === "diff") {
      const q = generateUnique(modeId, () => {
        const m = pickOne(bases), n1 = randInt(5, 9), n2 = n1 - randInt(1, 3);
        const diffGroups = n1 - n2, ans = m * diffGroups;
        const opts = buildNumberOptions(ans, [diffGroups, m * n1, m + diffGroups, ans + m], 4, { min: 2, max: 90 });
        return { subType, v9TypeTag: "diff", v9Challenge: true, m, n1, n2, diffGroups, ans, opts, showHint: false };
      }, d => `d:${d.m}:${d.n1}-${d.n2}`);
      currentQuestion = q;
      renderG2MultUnifiedStage();
      speakText(`倍數推理挑戰！${q.m} 乘以 ${q.n1} 比 ${q.m} 乘以 ${q.n2} 多了幾個 ${q.m}？也就是總共多多少？`, modeId === "g2_u7_mult" ? "g2_u7_mult" : "g2_u9_mult");
      return;
    }

    if (subType === "missing_factor") {
      const q = generateUnique(modeId, () => {
        const m = pickOne(bases), n = randInt(3, 9), product = m * n;
        const opts = buildNumberOptions(n, [n + 1, n - 1, n + 2, n - 2], 4, { min: 2, max: 9 });
        return { subType, v9TypeTag: "missing_factor", v9Challenge: true, isMissingFactor: true, m, n, product, ans: n, opts };
      }, d => `mf:${d.m}x?=${d.product}`);
      currentQuestion = q;
      renderG2MultUnifiedStage();
      speakText(`乘法密碼鎖！${q.m} 乘以多少會等於 ${q.product} 呢？`, "g2_u9_mult");
      return;
    }

    if (subType === "build_array") {
      // 互動矩陣排隊：用按鈕點選排數和每排幾個，建立精準乘法陣列！
      const q = generateUnique(modeId, () => {
        const m = pickOne(bases.filter(x => x <= 6).length ? bases.filter(x => x <= 6) : bases);
        const cols = Math.min(6, m);
        const rows = randInt(2, 5);
        return { subType, v9TypeTag: "build_array", v9Interactive: true, v9Challenge: true, m: cols, n: rows, curRows: 1, curCols: 1, product: cols * rows };
      }, d => `ba:${d.m}x${d.n}`);
      currentQuestion = q;
      renderG2MultUnifiedStage();
      speakText(`互動乘法星陣！請用下面按鈕排出「${q.n} 排、每排 ${q.m} 顆星星」，做出 ${q.m} 乘以 ${q.n} 的星星方陣！`, "__tts__");
      return;
    }

    if (subType === "mult_compare") {
      const q = generateUnique(modeId, () => {
        const m1 = pickOne(bases), n1 = randInt(3, 8);
        const m2 = pickOne(bases), n2 = randInt(3, 8);
        const p1 = m1 * n1, p2 = m2 * n2;
        const ans = p1 > p2 ? ">" : (p1 < p2 ? "<" : "=");
        return { subType, v9TypeTag: "mult_compare", v9Challenge: true, m: m1, n: n1, m1, n1, m2, n2, p1, p2, ans };
      }, d => `mc:${d.m1}x${d.n1}:${d.m2}x${d.n2}`);
      currentQuestion = q;
      renderG2MultUnifiedStage();
      speakText(`乘法天平比大小！先算出左邊 ${q.m1} 乘 ${q.n1} 和右邊 ${q.m2} 乘 ${q.n2}，再填入大於、等於、或小於！`, "__tts__");
      return;
    }

    // story_mult: 生活情境應用題
    const storyMap = {
      2: (n) => `👟 一雙球鞋有 2 隻，${n} 雙球鞋一共有幾隻？`,
      3: (n) => `🚲 一台三輪車有 3 個輪子，${n} 台三輪車共有幾個輪子？`,
      4: (n) => `🐸 一隻青蛙有 4 條腿，${n} 隻青蛙一共有幾條腿？`,
      5: (n) => `🖐️ 一隻手有 5 根手指頭，${n} 隻手一共有幾根手指頭？`,
      6: (n) => `🐞 一隻瓢蟲有 6 隻腳，${n} 隻瓢蟲一共有幾隻腳？`,
      7: (n) => `📅 一星期有 7 天，${n} 個星期一共有幾天？`,
      8: (n) => `🐙 一隻章魚有 8 隻觸手，${n} 隻章魚一共有幾隻觸手？`,
      9: (n) => `🍩 一盒甜甜圈有 9 個，買了 ${n} 盒一共有幾個甜甜圈？`
    };
    const q = generateUnique(modeId, () => {
      const m = pickOne(bases), n = randInt(3, 9), ans = m * n;
      const story = (storyMap[m] || (k => `🌟 一盒星星有 ${m} 顆，買了 ${k} 盒共有幾顆？`))(n);
      const opts = buildNumberOptions(ans, [m + n, m * (n + 1), m * (n - 1), ans + 2], 4, { min: 4, max: 90 });
      return { subType, v9TypeTag: "story_mult", m, n, ans, story, opts };
    }, d => `sm:${d.m}x${d.n}`);
    currentQuestion = q;
    renderG2MultUnifiedStage();
    speakText(`生活乘法應用題！${q.story}`, "__tts__");
  }

  function renderG2MultUnifiedStage() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "build_array") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🌟 互動排乘法星陣", { interactive: true, challenge: true })}
          <div class="equation-banner-3d">
            <span>✨ 請排出【每排 ${q.m} 顆、共 ${q.n} 排】的星星方陣（${q.m} × ${q.n}）！</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:16px; flex-wrap:wrap; margin:6px 0;">
            <div class="no-zy" style="background:rgba(15,23,42,0.86); border:3px solid #fde047; border-radius:20px; padding:10px; display:grid; grid-template-columns:repeat(6, clamp(30px, 7vw, 40px)); gap:4px;">
              ${Array.from({ length: 30 }).map((_, idx) => {
                const r = Math.floor(idx / 6), c = idx % 6;
                const lit = r < q.curRows && c < q.curCols;
                return `<div onclick="setG2ArrayDim(${r + 1}, ${c + 1})" class="v9-array-cell ${lit ? 'lit' : ''}">${lit ? '⭐' : ''}</div>`;
              }).join("")}
            </div>
            <div style="background:rgba(15,23,42,0.84); border:3px solid #38bdf8; border-radius:20px; padding:12px 14px; text-align:center; min-width:190px;">
              <div style="font-size:14px; font-weight:900; color:#bae6fd; margin-bottom:6px;">目前星陣（可直接點格子角落！）</div>
              <div class="no-zy" style="font-size:20px; font-weight:900; color:#fde047; margin-bottom:8px;">
                每排 ${q.curCols} 顆 × 共 ${q.curRows} 排 ＝ ${q.curCols * q.curRows} 顆
              </div>
              <div class="no-zy" style="display:flex; gap:6px; justify-content:center; margin-bottom:6px;">
                <button onclick="setG2ArrayDim(currentQuestion.curRows, Math.max(1, currentQuestion.curCols-1))" class="v9-clock-ctrl-btn">每排 －1</button>
                <button onclick="setG2ArrayDim(currentQuestion.curRows, Math.min(6, currentQuestion.curCols+1))" class="v9-clock-ctrl-btn">每排 ＋1</button>
              </div>
              <div class="no-zy" style="display:flex; gap:6px; justify-content:center; margin-bottom:8px;">
                <button onclick="setG2ArrayDim(Math.max(1, currentQuestion.curRows-1), currentQuestion.curCols)" class="v9-clock-ctrl-btn" style="background:#7c3aed;">排數 －1</button>
                <button onclick="setG2ArrayDim(Math.min(5, currentQuestion.curRows+1), currentQuestion.curCols)" class="v9-clock-ctrl-btn" style="background:#7c3aed;">排數 ＋1</button>
              </div>
              <button onclick="submitG2ArrayBuild(this)" class="arcade-btn green" style="font-size:1.1rem; padding:8px 22px; border-radius:999px;">✅ 排好了！</button>
            </div>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "mult_compare") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⚖️ 乘法天平比大小", { challenge: true })}
          <div class="equation-banner-3d"><span>⚖️ 先算出兩邊乘積，再填入 &gt;、＝、&lt;！</span></div>
          <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; margin:12px 0;">
            <div style="padding:16px 22px; border-radius:22px; border:4px solid #38bdf8; background:#0f172a; font-size:2rem; font-weight:900; color:#fde047;">${q.m1} × ${q.n1}</div>
            <div style="width:60px; height:60px; border-radius:16px; border:3.5px dashed #fde047; display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:900;">？</div>
            <div style="padding:16px 22px; border-radius:22px; border:4px solid #f472b6; background:#0f172a; font-size:2rem; font-weight:900; color:#fde047;">${q.m2} × ${q.n2}</div>
          </div>
          <div class="v9-cmp-btn-row no-zy">
            <button onclick="verifyG2MultCompare('>', this)" class="v9-cmp-btn">&gt;<small>大於</small></button>
            <button onclick="verifyG2MultCompare('=', this)" class="v9-cmp-btn">＝<small>等於</small></button>
            <button onclick="verifyG2MultCompare('<', this)" class="v9-cmp-btn">&lt;<small>小於</small></button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "story_mult") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📖 生活情境乘法")}
          <div class="equation-banner-3d" style="font-size:1.15rem; line-height:1.45;">
            <span>${q.story}</span>
          </div>
          <div style="text-align:center; font-size:18px; font-weight:900; color:#bae6fd; margin:8px 0;">
            💡 想一想：是【 ${q.m} 有 ${q.n} 個】，用乘法算算看！
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2MultCommon")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "missing_factor") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔐 未知乘數密碼鎖", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🌟 ${q.m} × <span class="eq-unknown-box">？</span> ＝ ${q.product}</span>
          </div>
          <div style="background:rgba(15,23,42,0.8); border:3.5px solid #c084fc; border-radius:22px; padding:14px; text-align:center; margin:8px auto; max-width:500px; display:flex; align-items:center; justify-content:center; gap:12px;">
            ${sprite3D("dragon", 68, "toy-3d-bounce")}
            <div style="font-size:19px; font-weight:900; color:#fde047; text-align:left;">每組有 ${q.m} 顆星，幾組合起來剛好是 ${q.product} 顆？</div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2MultCommon")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "diff") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧠 倍數差異推理", { challenge: true })}
          <div class="equation-banner-3d" style="justify-content:space-between;">
            <span>🧠 【${q.m} × ${q.n1}】比【${q.m} × ${q.n2}】多多少？</span>
            ${!q.showHint ? `<button onclick="currentQuestion.showHint=true; renderG2MultStageNow();" style="padding:4px 12px; border-radius:999px; border:2px solid #fde047; background:#1d4ed8; color:#fff; font-size:0.86rem; font-weight:900; cursor:pointer;">💡 提示</button>` : ''}
          </div>
          <div style="background:rgba(15,23,42,0.84); border:3px solid #fde047; border-radius:20px; padding:12px 16px; max-width:510px; margin:6px auto; text-align:center; font-size:17px; font-weight:900; line-height:1.5;">
            ${q.showHint
              ? `<div>${q.m} 的 <b style="color:#fde047;">${q.n1} 倍</b> 比 ${q.m} 的 <b style="color:#7dd3fc;">${q.n2} 倍</b> 多了 <span style="color:#4ade80;">${q.diffGroups} 個 ${q.m}</span>！</div>`
              : `<div>📦 甲箱有 <b style="color:#fde047;">${q.n1} 組</b>（每組 ${q.m} 個）｜ 乙箱有 <b style="color:#7dd3fc;">${q.n2} 組</b>（每組 ${q.m} 個）</div>`}
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2MultCommon")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // group
    const addStr = Array.from({ length: q.n }).map(() => q.m).join(" ＋ ");
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("✖️ 連加轉乘法圖示")}
        <div class="equation-banner-3d"><span>✖️ 連加變乘法：${q.m} × ${q.n} ＝ <span class="eq-unknown-box">？</span></span></div>
        <div class="no-zy" style="text-align:center; font-size:17px; font-weight:900; color:#fde047; margin-bottom:4px;">連加：${addStr}</div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin:6px 0;">
          ${Array.from({ length: q.n }).map(() => `
            <div style="background:rgba(56,189,248,0.18); border:2.5px solid #38bdf8; border-radius:16px; padding:6px; display:grid; grid-template-columns:repeat(${Math.min(4, q.m)}, 22px); gap:2px;">
              ${Array.from({ length: q.m }).map(() => sprite3D("star", 20, "")).join("")}
            </div>
          `).join("")}
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG2MultCommon")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  }

  window.renderG2MultStageNow = renderG2MultUnifiedStage;
  window.initG2U7Mult = () => initG2MultUnified("g2_u7_mult", [2, 5, 4, 8]);
  window.renderG2U7MultStage = renderG2MultUnifiedStage;
  window.initG2U9Mult = () => initG2MultUnified("g2_u9_mult", [3, 6, 9, 7]);
  window.renderG2U9MultStage = renderG2MultUnifiedStage;

  window.setG2ArrayDim = function setG2ArrayDim(r, c) {
    if (roundLocked || !currentQuestion) return;
    sfxPop();
    currentQuestion.curRows = r;
    currentQuestion.curCols = c;
    renderG2MultUnifiedStage();
  };

  window.submitG2ArrayBuild = function submitG2ArrayBuild(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.curCols === q.m && q.curRows === q.n) {
      addStarReward(2, btnEl);
      showVictoryBanner(`星陣排對了！${q.m} × ${q.n} ＝ ${q.product}！`, "乘法陣列小達人！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      speakText(`你目前排的是每排 ${q.curCols} 顆、共 ${q.curRows} 排；題目要的是「每排 ${q.m} 顆、共 ${q.n} 排」喔！`, "__tts__");
    }
  };

  window.verifyG2MultCompare = function verifyG2MultCompare(op, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (op === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`比對滿分！${q.p1} ${op} ${q.p2}！`, `${q.m1}×${q.n1}＝${q.p1}，${q.m2}×${q.n2}＝${q.p2}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`再背一次口訣喔！左邊是 ${q.m1} 乘 ${q.n1}，右邊是 ${q.m2} 乘 ${q.n2}！`, "hint_mult");
    }
  };

  // =========================================================================
  // U8: 幾時幾分時鐘 (g2_u8_clock) — 全動態隨機時刻 + 4 種變化題型！
  //   read_exact | dial_exact (動手撥時鐘!) | elapsed_time (經過幾分鐘!) | digital_match
  // =========================================================================
  function fmtTimeStr(h, m) {
    return `${h}時${String(m).padStart(2, "0")}分`;
  }

  window.initG2U8Clock = function initG2U8Clock_v9() {
    const subType = drawSubtype("g2_u8_clock", ["read_exact", "dial_exact", "elapsed_time", "digital_match"], {
      warmupTypes: ["read_exact"],
      challengeTypes: ["dial_exact", "elapsed_time", "digital_match"]
    });

    if (subType === "read_exact") {
      const q = generateUnique("g2_u8_clock", () => {
        const h = randInt(1, 12);
        // 混合高鑑別度的 :45~:59 短針陷阱題、:01~:09 補零題、一般分鐘
        const minMode = randInt(0, 2);
        const m = minMode === 0 ? randInt(46, 59) : (minMode === 1 ? randInt(1, 9) : randInt(10, 45));
        const ans = fmtTimeStr(h, m);
        const t1 = fmtTimeStr((h % 12) + 1, m); // 短針看錯小時！
        const t2 = fmtTimeStr(h, (m + 5) % 60);
        const t3 = fmtTimeStr(h, (m + 55) % 60);
        const opts = shuffle(Array.from(new Set([ans, t1, t2, t3])).slice(0, 4));
        return { subType, v9TypeTag: "read_exact", h, m, ans, opts, showOuter: false };
      }, d => `re:${d.h}:${d.m}`);
      currentQuestion = q;
      window.renderG2U8ClockStage();
      speakText("幾時幾分精準時鐘！先看紅短針走過數字幾，再看藍長針走了幾小格，點時鐘可打開五分鐘刻度喔！", "g2_u8_clock");
      return;
    }

    if (subType === "dial_exact") {
      const q = generateUnique("g2_u8_clock", () => {
        const targetH = randInt(1, 12);
        const targetM = pickOne([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
        const curH = ((targetH + randInt(1, 4) - 1) % 12) + 1;
        const curM = 0;
        return { subType, v9TypeTag: "dial_exact", v9Interactive: true, v9Challenge: true, targetH, targetM, curH, curM, label: fmtTimeStr(targetH, targetM), showOuter: false };
      }, d => `de:${d.targetH}:${d.targetM}`);
      currentQuestion = q;
      window.renderG2U8ClockStage();
      speakText(`動手撥幾時幾分！請按按鈕把時鐘調到「${q.label}」，調好後按確認！`, "__tts__");
      return;
    }

    if (subType === "elapsed_time") {
      const q = generateUnique("g2_u8_clock", () => {
        const h = randInt(1, 11);
        const m = pickOne([10, 15, 20, 25, 30, 35, 40, 45]);
        const addMin = pickOne([10, 15, 20, 25, 30]);
        const totalM = h * 60 + m + addMin;
        const ansH = ((Math.floor(totalM / 60) - 1) % 12) + 1;
        const ansM = totalM % 60;
        const ans = fmtTimeStr(ansH, ansM);
        const t1 = fmtTimeStr(ansH, (ansM + 5) % 60);
        const t2 = fmtTimeStr(h, (m + addMin) % 60 === ansM && h === ansH ? (ansM + 10) % 60 : (m + addMin) % 60);
        const t3 = fmtTimeStr((ansH % 12) + 1, ansM);
        const opts = shuffle(Array.from(new Set([ans, t1, t2, t3, fmtTimeStr(ansH, (ansM + 55) % 60)])).slice(0, 4));
        return { subType, v9TypeTag: "elapsed_time", v9Challenge: true, h, m, addMin, ansH, ansM, ans, opts, showOuter: false };
      }, d => `et:${d.h}:${d.m}+${d.addMin}`);
      currentQuestion = q;
      window.renderG2U8ClockStage();
      speakText(`經過時間挑戰！現在時鐘是 ${fmtTimeStr(q.h, q.m)}，再經過 ${q.addMin} 分鐘後會是幾時幾分？`, "__tts__");
      return;
    }

    // digital_match: 電子鐘配對指針鐘
    const q = generateUnique("g2_u8_clock", () => {
      const h = randInt(1, 11);
      const m = pickOne([5, 15, 20, 25, 35, 40, 50, 55]);
      const digStr = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const clocks = shuffle([
        { h, m, ok: true },
        { h: (h % 12) + 1, m, ok: false },
        { h, m: (m + 15) % 60, ok: false }
      ]);
      return { subType, v9TypeTag: "digital_match", h, m, digStr, label: fmtTimeStr(h, m), clocks };
    }, d => `dm:${d.digStr}`);
    currentQuestion = q;
    window.renderG2U8ClockStage();
    speakText(`電子鐘配對！下面哪一個指針時鐘跟電子鐘顯示的「${q.label}」一模一樣呢？`, "__tts__");
  };

  window.renderG2U8ClockStage = function renderG2U8ClockStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "dial_exact") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🕰️ 動手撥幾時幾分", { interactive: true, challenge: true })}
          <div class="equation-banner-3d" style="justify-content:space-between;">
            <span>⏰ 請把時鐘撥到：<b style="color:#fde047; font-size:1.75rem;">${q.label}</b></span>
            <button onclick="toggleG2ClockOuterHelper()" style="padding:4px 10px; border-radius:999px; border:2px solid #fde047; background:${q.showOuter ? '#16a34a' : '#1d4ed8'}; color:#fff; font-size:0.84rem; font-weight:900; cursor:pointer;">🔍 5分刻度</button>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:16px; flex-wrap:wrap; margin:4px 0;">
            ${renderG2InteractiveClockSVG(q.curH, q.curM, q.showOuter, 180)}
            <div style="display:flex; flex-direction:column; gap:8px; align-items:center;">
              <div class="no-zy" style="display:flex; gap:8px;">
                <button onclick="stepG2DialClock(-60)" class="v9-clock-ctrl-btn">⏪ －1時</button>
                <button onclick="stepG2DialClock(60)" class="v9-clock-ctrl-btn">⏩ ＋1時</button>
              </div>
              <div class="no-zy" style="display:flex; gap:8px;">
                <button onclick="stepG2DialClock(-5)" class="v9-clock-ctrl-btn" style="background:#7c3aed;">⏪ －5分</button>
                <button onclick="stepG2DialClock(5)" class="v9-clock-ctrl-btn" style="background:#7c3aed;">⏩ ＋5分</button>
              </div>
              <button onclick="submitG2DialClock(this)" class="arcade-btn green" style="font-size:1.15rem; padding:9px 26px; border-radius:999px; margin-top:4px;">✅ 撥好了！</button>
            </div>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "digital_match") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📟 電子鐘 ⇄ 指針鐘配對")}
          <div class="equation-banner-3d">
            <span>📟 哪一個時鐘是 <span class="no-zy" style="background:#0f172a; color:#4ade80; padding:2px 12px; border-radius:10px; border:2px solid #4ade80; font-family:monospace; font-size:1.6rem;">${q.digStr}</span>（${q.label}）？</span>
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin:8px 0;">
            ${q.clocks.map((cl, idx) => `
              <button onclick="pickG2U8DigitalClock(${idx}, this)" class="num-3d-card" style="padding:8px; min-width:140px; background:rgba(15,23,42,0.88); border-color:#7dd3fc;">
                ${renderG2InteractiveClockSVG(cl.h, cl.m, true, 128)}
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // read_exact & elapsed_time
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML(q.subType === "elapsed_time" ? "⏳ 經過時間計算" : "⏰ 精準讀幾時幾分", { challenge: q.subType === "elapsed_time" })}
        <div class="equation-banner-3d" style="justify-content:space-between;">
          <span>⏰ ${q.subType === "elapsed_time" ? `現在 ${fmtTimeStr(q.h, q.m)}，再過【${q.addMin} 分鐘】後是幾時幾分？` : "幾時幾分：請選出正確時刻！"}</span>
          <button onclick="toggleG2ClockOuterHelper()" style="padding:4px 11px; border-radius:999px; border:2px solid #fde047; background:${q.showOuter ? '#16a34a' : '#1d4ed8'}; color:#fff; font-size:0.84rem; font-weight:900; cursor:pointer;">🔍 5分刻度</button>
        </div>
        <div style="display:flex; justify-content:center; align-items:center; gap:14px; flex-wrap:wrap; margin:4px 0;">
          ${renderG2InteractiveClockSVG(q.h, q.m, q.showOuter, 178)}
          <div style="background:rgba(15,23,42,0.82); border:3px solid #38bdf8; border-radius:20px; padding:10px 14px; max-width:240px; font-size:14px; font-weight:900; line-height:1.5; color:#e2e8f0;">
            ${q.subType === "elapsed_time"
              ? `<div>⏳ 分鐘滿 60 分要進 1 小時喔！</div><div>💡 可以點「🔍 5分刻度」順時針數大格！</div>`
              : `<div>1️⃣ 紅短針還沒到下一格前，讀前一個數字！</div><div>2️⃣ 藍長針每大格＝5 分，再數小格！</div>`}
          </div>
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG2U8ClockAnswer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.stepG2DialClock = function stepG2DialClock(deltaMin) {
    if (roundLocked || !currentQuestion) return;
    sfxPop();
    const q = currentQuestion;
    let total = (q.curH % 12) * 60 + q.curM + deltaMin;
    while (total < 0) total += 720;
    total %= 720;
    const nh = Math.floor(total / 60);
    q.curH = nh === 0 ? 12 : nh;
    q.curM = total % 60;
    window.renderG2U8ClockStage();
  };

  window.submitG2DialClock = function submitG2DialClock(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.curH === q.targetH && q.curM === q.targetM) {
      addStarReward(2, btnEl);
      showVictoryBanner(`撥得超準！剛好是 ${q.label}！`, "時間小大師就是你！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (!q.showOuter) { q.showOuter = true; window.renderG2U8ClockStage(); }
      speakText(`你目前撥的是 ${fmtTimeStr(q.curH, q.curM)}，題目要的是 ${q.label} 喔！已打開五分刻度幫你調整！`, "__tts__");
    }
  };

  window.pickG2U8DigitalClock = function pickG2U8DigitalClock(idx, btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    const cl = q.clocks[idx];
    if (cl && cl.ok) {
      addStarReward(2, btnEl);
      showVictoryBanner(`配對成功！${q.digStr} ＝ ${q.label}！`, "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`再看仔細紅短針和藍長針指著幾時幾分喔！我們要找 ${q.label}！`, "hint_clock_g2");
    }
  };

  // =========================================================================
  // U10: 容量與重量 (g2_u10_weight) — 修復未洗牌＋固定傾斜！升級 4 種題型！
  // =========================================================================
  window.initG2U10Weight = function initG2U10Weight_v9() {
    const subType = drawSubtype("g2_u10_weight", ["double_scale", "block_weight", "order_weight", "capacity_cups"], {
      warmupTypes: ["capacity_cups", "block_weight"],
      challengeTypes: ["double_scale", "order_weight"]
    });

    const itemsPool = [
      { key: "cake", name: "草莓蛋糕" },
      { key: "dragon", name: "波波龍公仔" },
      { key: "robot", name: "積木機器人" },
      { key: "duck", name: "皇冠小黃鴨" },
      { key: "shiba", name: "柴犬探險家" }
    ];

    if (subType === "double_scale") {
      const q = generateUnique("g2_u10_weight", () => {
        const sh = shuffle(itemsPool);
        const heavy = sh[0], mid = sh[1], light = sh[2];
        const askHeaviest = Math.random() > 0.45;
        // 隨機決定天平 1 和天平 2 誰放左盤、誰放右盤（絕不固定同一方向傾斜！）
        const s1HeavyLeft = Math.random() > 0.5;
        const s2MidLeft = Math.random() > 0.5;
        const ans = askHeaviest ? heavy.name : light.name;
        // 徹底修復原版 bug：將選項洗牌！
        const opts = shuffle([heavy.name, mid.name, light.name]);
        return { subType, v9TypeTag: "double_scale", v9Challenge: true, isWeight: true, heavy, mid, light, askHeaviest, s1HeavyLeft, s2MidLeft, ans, opts };
      }, d => `ds:${d.heavy.key}:${d.light.key}:${d.askHeaviest}:${d.s1HeavyLeft}`);
      currentQuestion = q;
      window.renderG2U10WeightStage();
      speakText(`雙天平重量推理！往下沉的那邊比較重，推理看看這三個寶物裡「誰最${q.askHeaviest ? '重' : '輕'}」？`, q.askHeaviest ? "g2_u10_heaviest" : "g2_u10_lightest");
      return;
    }

    if (subType === "block_weight") {
      const q = generateUnique("g2_u10_weight", () => {
        const sh = shuffle(itemsPool);
        const a = sh[0], b = sh[1];
        const wa = randInt(5, 11);
        let wb = randInt(3, 10);
        while (wb === wa) wb = randInt(3, 10);
        const diff = Math.abs(wa - wb);
        const askSum = Math.random() > 0.55;
        const ans = askSum ? (wa + wb) : diff;
        const opts = buildNumberOptions(ans, [askSum ? diff : wa + wb, ans + 1, ans - 1, wa], 4, { min: 1, max: 22 });
        return { subType, v9TypeTag: "block_weight", isWeight: true, a, b, wa, wb, askSum, ans, opts };
      }, d => `bw:${d.wa}:${d.wb}:${d.askSum}`);
      currentQuestion = q;
      window.renderG2U10WeightStage();
      speakText(
        q.askSum ? `積木稱重！${q.a.name}跟 ${q.wa} 個方塊一樣重，${q.b.name}跟 ${q.wb} 個方塊一樣重，兩個合起來和幾個方塊一樣重？` : `積木稱重！${q.a.name}是 ${q.wa} 個方塊重，${q.b.name}是 ${q.wb} 個方塊重，它們相差幾個方塊重？`,
        "__tts__"
      );
      return;
    }

    if (subType === "order_weight") {
      const q = generateUnique("g2_u10_weight", () => {
        const sh = shuffle(itemsPool);
        const heavy = sh[0], mid = sh[1], light = sh[2];
        const s1HeavyLeft = Math.random() > 0.5;
        const s2MidLeft = Math.random() > 0.5;
        return {
          subType, v9TypeTag: "order_weight", v9Interactive: true, v9Challenge: true, isWeight: true,
          heavy, mid, light, s1HeavyLeft, s2MidLeft,
          cards: shuffle([heavy, mid, light]), pickedKeys: []
        };
      }, d => `ow:${d.heavy.key}:${d.mid.key}:${d.light.key}`);
      currentQuestion = q;
      window.renderG2U10WeightStage();
      speakText("重量排排隊挑戰！觀察兩個天平，依序點選從「最重 ➔ 中等 ➔ 最輕」的三個寶物！", "__tts__");
      return;
    }

    // capacity_cups
    const q = generateUnique("g2_u10_weight", () => {
      const cupsPool = shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const names = shuffle(["紅水壺", "藍水壺", "黃水壺", "綠水壺"]).slice(0, 3);
      const pots = names.map((name, i) => ({ name, cups: cupsPool[i] }));
      const askMost = Math.random() > 0.45;
      const sorted = pots.slice().sort((a, b) => b.cups - a.cups);
      const ans = askMost ? sorted[0].name : sorted[sorted.length - 1].name;
      return { subType, v9TypeTag: "capacity_cups", isWeight: false, pots, askMost, ans, opts: shuffle(pots.map(p => p.name)) };
    }, d => `cap:${d.pots.map(p => p.cups).join(",")}:${d.askMost}`);
    currentQuestion = q;
    window.renderG2U10WeightStage();
    speakText(`容量比一比！把三個水壺倒進一樣大的杯子裡，哪一個水壺裝的水「最${q.askMost ? '多' : '少'}」？`, q.askMost ? "g2_u10_cap_most" : "g2_u10_cap_least");
  };

  function renderOneBalanceScaleHTML(title, border, leftObj, rightObj, leftIsHeavier) {
    const deg = leftIsHeavier ? -8 : 8;
    return `
      <div style="background:rgba(15,23,42,0.82); border:3px solid ${border}; border-radius:20px; padding:10px 14px 8px; display:flex; flex-direction:column; align-items:center; overflow:hidden;">
        <div style="font-size:13.5px; font-weight:900; color:#e0f2fe; border:1.5px solid ${border}; border-radius:999px; padding:1px 10px; margin-bottom:58px;">⚖️ ${title}</div>
        <div style="width:90%; height:10px; background:#fde047; border-radius:99px; position:relative; transform:rotate(${deg}deg);">
          <div class="no-zy" style="position:absolute; left:0px; bottom:9px; text-align:center;">
            ${sprite3D(leftObj.key, 38, "")}
            <div style="font-size:11.5px; font-weight:900; background:#0f172a; padding:1px 6px; border-radius:6px; border:1px solid #475569; white-space:nowrap;">${leftObj.name}</div>
          </div>
          <div class="no-zy" style="position:absolute; right:0px; bottom:9px; text-align:center;">
            ${sprite3D(rightObj.key, 38, "")}
            <div style="font-size:11.5px; font-weight:900; background:#0f172a; padding:1px 6px; border-radius:6px; border:1px solid #475569; white-space:nowrap;">${rightObj.name}</div>
          </div>
        </div>
        <div style="width:0; height:0; border-left:16px solid transparent; border-right:16px solid transparent; border-bottom:24px solid #64748b; margin-top:-2px;"></div>
      </div>
    `;
  }

  window.renderG2U10WeightStage = function renderG2U10WeightStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "double_scale" || q.subType === "order_weight") {
      const s1Left = q.s1HeavyLeft ? q.heavy : q.mid;
      const s1Right = q.s1HeavyLeft ? q.mid : q.heavy;
      const s2Left = q.s2MidLeft ? q.mid : q.light;
      const s2Right = q.s2MidLeft ? q.light : q.mid;

      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML(q.subType === "order_weight" ? "📶 天平三物排重量" : "⚖️ 雙天平遞移推理", { interactive: q.subType === "order_weight", challenge: true })}
          <div class="equation-banner-3d">
            <span>⚖️ ${q.subType === "order_weight" ? "看兩個天平，從【最重 ➔ 最輕】依序點選！" : `觀察兩個天平：請問誰【${q.askHeaviest ? '最重 ⬇️ 往下沉' : '最輕 ⬆️ 往上翹'}】？`}</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px; margin:8px 0;">
            ${renderOneBalanceScaleHTML("天平 1", "#38bdf8", s1Left, s1Right, q.s1HeavyLeft)}
            ${renderOneBalanceScaleHTML("天平 2", "#f472b6", s2Left, s2Right, q.s2MidLeft)}
          </div>
          ${q.subType === "order_weight"
            ? `<div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:4px;">
                ${q.cards.map(it => {
                  const ord = q.pickedKeys.indexOf(it.key);
                  return `
                    <button onclick="tapG2U10OrderWeight('${it.key}', this)" class="v9-order-card ${ord >= 0 ? 'picked' : ''}" style="min-width:118px; min-height:88px;">
                      ${ord >= 0 ? `<span class="v9-order-badge no-zy">${ord + 1}</span>` : ""}
                      ${sprite3D(it.key, 46, "")}
                      <span style="font-size:14px; color:#fef08a;">${it.name}</span>
                    </button>
                  `;
                }).join("")}
              </div>`
            : render3DNumberChoices(q.opts, q.ans, "verifyG2U10WeightAnswer")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "block_weight") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧱 積木稱重比較")}
          <div class="equation-banner-3d">
            <span>⚖️ ${q.askSum ? '兩個寶物合起來跟幾個方塊一樣重？' : '兩個寶物相差幾個方塊重？'}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; margin:8px 0;">
            <div style="background:rgba(15,23,42,0.84); border:3px solid #38bdf8; border-radius:18px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px; font-weight:900; color:#fde047;">${sprite3D(q.a.key, 44, "")} ${q.a.name} ＝</div>
              <div class="no-zy" style="font-size:20px;">${"🟨".repeat(q.wa)} <span style="color:#7dd3fc; font-weight:900;">(${q.wa}個)</span></div>
            </div>
            <div style="background:rgba(15,23,42,0.84); border:3px solid #f472b6; border-radius:18px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px; font-weight:900; color:#fde047;">${sprite3D(q.b.key, 44, "")} ${q.b.name} ＝</div>
              <div class="no-zy" style="font-size:20px;">${"🟨".repeat(q.wb)} <span style="color:#fbcfe8; font-weight:900;">(${q.wb}個)</span></div>
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG2U10BlockAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // capacity_cups
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🫗 水壺容量比大小")}
        <div class="equation-banner-3d">
          <span>🫗 容量比一比：哪個水壺容量【最${q.askMost ? '大 (裝最多)' : '小 (裝最少)'}】？</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; margin:6px 0;">
          ${q.pots.map(p => `
            <div style="background:rgba(15,23,42,0.8); border:3px solid #38bdf8; border-radius:18px; padding:8px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <div style="font-size:18px; font-weight:900; color:#fde047; min-width:105px;">🫖 ${p.name} ➔</div>
              <div class="no-zy" style="display:flex; gap:4px; flex-wrap:wrap; flex:1;">
                ${Array.from({ length: p.cups }).map(() => `<span style="font-size:24px;">🥛</span>`).join("")}
              </div>
            </div>
          `).join("")}
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG2U10WeightAnswer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.tapG2U10OrderWeight = function tapG2U10OrderWeight(key, btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.pickedKeys.includes(key)) return;
    const expected = [q.heavy.key, q.mid.key, q.light.key];
    if (key === expected[q.pickedKeys.length]) {
      sfxPop();
      q.pickedKeys.push(key);
      window.renderG2U10WeightStage();
      if (q.pickedKeys.length === 3) {
        addStarReward(2, btnEl);
        showVictoryBanner("重量排序全對！", `${q.heavy.name} ＞ ${q.mid.name} ＞ ${q.light.name}！`);
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText("看清楚哪一邊沉下去代表比較重喔！依序從最重排到最輕！", "hint_weight");
    }
  };

  window.verifyG2U10BlockAns = function verifyG2U10BlockAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`算對了！是 ${q.ans} 個方塊重！`, "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(q.askSum ? `把 ${q.wa} 和 ${q.wb} 加起來算算看！` : `用比較重的減掉比較輕的，算算相差幾個方塊喔！`, "__tts__");
    }
  };

  // =========================================================================
  // 全年級街機模式修復：修復 PK 永遠答案在中間 + 動態擴充 G2 拆彈/打地鼠題庫！
  // =========================================================================
  const _origGenPK = window.generatePKCurriculumQuestion;
  window.generatePKCurriculumQuestion = function generatePKCurriculumQuestion_v9(grade) {
    const item = _origGenPK(grade);
    if (item && Array.isArray(item.opts)) {
      item.opts = shuffle(item.opts);
    }
    return item;
  };

  const _origGenBombV8 = window.generateBombCurriculumPuzzle;
  window.generateBombCurriculumPuzzle = function generateBombCurriculumPuzzle_v9(grade) {
    if (grade !== "g2") {
      const p = _origGenBombV8(grade);
      if (p && p.wires) p.wires = shuffle(p.wires);
      return p;
    }
    // 動態生成全範圍二年級九九乘法 & 二位數加減拆彈題（不再限於 6 組寫死題！）
    const m = pickOne([2, 3, 4, 5, 6, 7, 8, 9]);
    const n = randInt(3, 9);
    const target = m * n;
    const findFake = Math.random() > 0.52;
    const addOff = randInt(4, 15);
    const subOff = randInt(3, 12);
    const trueExprs = shuffle([
      `${m} × ${n}`,
      `${n} × ${m}`,
      `${target + subOff} － ${subOff}`,
      `${target - addOff} ＋ ${addOff}`
    ]);
    const makeFake = (usedVals) => {
      for (let t = 0; t < 20; t++) {
        const fm = pickOne([2, 3, 4, 5, 6, 7, 8, 9]);
        const fn = randInt(2, 9);
        const fv = fm * fn;
        if (fv !== target && !usedVals.has(fv) && Math.abs(fv - target) <= 14) {
          usedVals.add(fv);
          return { expr: `${fm} × ${fn}`, val: fv };
        }
      }
      const fv = target + pickOne([-3, 3, 4, -4]);
      usedVals.add(fv);
      return { expr: `${fv + 5} － 5`, val: fv };
    };
    const used = new Set([target]);
    if (!findFake) {
      const wires = [
        { expr: trueExprs[0], val: target, isCorrect: true },
        { ...makeFake(used), isCorrect: false },
        { ...makeFake(used), isCorrect: false },
        { ...makeFake(used), isCorrect: false }
      ];
      return { prompt: `✂️ 終極拆彈：快剪斷答案等於【 ${target} 】的電線！`, target, findFake: false, wires: shuffle(wires) };
    } else {
      const f = makeFake(used);
      const wires = [
        { expr: trueExprs[0], val: target, isCorrect: false },
        { expr: trueExprs[1], val: target, isCorrect: false },
        { expr: trueExprs[2], val: target, isCorrect: false },
        { expr: f.expr, val: f.val, isCorrect: true }
      ];
      return { prompt: `🕵️ 抓內鬼！剪斷唯一答案【不是 ${target}】的偽裝電線！`, target, findFake: true, wires: shuffle(wires) };
    }
  };

  const _origBuildWhack = window.buildWhackPoolForGrade;
  window.buildWhackPoolForGrade = function buildWhackPoolForGrade_v9(grade) {
    if (grade !== "g2") return _origBuildWhack(grade);
    const m = pickOne([2, 3, 4, 5, 6, 7, 8, 9]);
    const n = randInt(3, 9);
    const target = m * n;
    const subOff = randInt(4, 12);
    const addOff = randInt(5, 14);
    const good = [`${m} × ${n}`, `${n} × ${m}`, `${target + subOff} － ${subOff}`, `${target - addOff} ＋ ${addOff}`];
    const bad = [];
    const seen = new Set([target]);
    while (bad.length < 3) {
      const bm = pickOne([2, 3, 4, 5, 6, 7, 8, 9]), bn = randInt(2, 9), bv = bm * bn;
      if (seen.has(bv)) continue;
      seen.add(bv);
      bad.push({ label: `${bm} × ${bn}`, reason: `${bm} × ${bn} ＝ ${bv}，不是 ${target} 喔！` });
    }
    return { title: `🔨 敲中答案等於【 ${target} 】的神偷！（小心鐵鍋假牌）`, target, good, bad };
  };

  // =========================================================================
  // 精準錯誤提示與驗證器（配合 v9 新題型，絕不出現 undefined 或寫死左右方向！）
  // =========================================================================
  window.verifyG2U4Answer = function verifyG2U4Answer_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`線段推理成功：${q.ans}！`, "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      if (q.subType === "compare_bar") {
        speakText(`紅繩是 ${q.base} 公分，藍繩比它${q.askMore ? '多' : '少'} ${q.diff} 公分，應該用${q.askMore ? '加法' : '減法'}算算看喔！`, "__tts__");
      } else if (q.subType === "inverse_eq") {
        speakText(`想想看全部是 ${q.c}、其中一段是 ${q.b}，求另一段應該用減法喔！`, "__tts__");
      } else {
        speakText(q.askPart ? `已知全長是 ${q.whole}，求其中一段要用減法：${q.whole} 減 ${q.partA} 喔！` : `求兩段合起來的全長要用加法：${q.partA} 加 ${q.partB} 喔！`, "__tts__");
      }
    }
  };

  const _origConfirmG2ShopV8 = window.confirmG2ShopCheckout;
  window.confirmG2ShopCheckout = function confirmG2ShopCheckout_v9(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (!q || !q.subType || q.subType === "pay_exact") {
      return _origConfirmG2ShopV8(btnEl);
    }
    if (q.paid === q.price) {
      addStarReward(2, btnEl);
      const msg = q.subType === "make_change"
        ? `找零正確！${q.bill} － ${q.itemPrice} ＝ 找回 ${q.price} 元！`
        : `合買結帳成功！${q.p1} ＋ ${q.p2} ＝ ${q.price} 元！`;
      showVictoryBanner(msg, "小小收銀員超專業！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      const hint = q.subType === "make_change"
        ? `你目前放了 ${q.paid} 元在托盤裡喔！先算算看 ${q.bill} 減 ${q.itemPrice} 應該找回多少元！`
        : `你目前放了 ${q.paid} 元在托盤裡喔！先算算看 ${q.p1} 加 ${q.p2} 總共是多少元！`;
      speakText(hint, "__tts__");
      if (typeof window.auditG2ShopTrayNow === "function") window.auditG2ShopTrayNow();
    }
  };

  window.verifyG2MultCommon = function verifyG2MultCommon_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`乘法達人！答案是 ${q.ans}！`, "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      if (q.subType === "diff" && !q.showHint) {
        q.showHint = true;
        renderG2MultUnifiedStage();
      }
      const hintMsg = q.isMissingFactor
        ? `想一想 ${q.m} 的乘法口訣：${q.m} 乘以多少會等於 ${q.product} 呢？`
        : (q.subType === "diff"
            ? `先算多出了 ${q.n1} 減 ${q.n2} 等於 ${q.diffGroups} 組，再算 ${q.m} 乘以 ${q.diffGroups} 喔！`
            : `再背一次 ${q.m} 的乘法口訣：${q.m} 有 ${q.n} 組，慢慢算算看！`);
      speakText(hintMsg, "hint_mult");
    }
  };

  window.verifyG2U8ClockAnswer = function verifyG2U8ClockAnswer_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`精準無誤！是 ${q.ans}！`, q.subType === "elapsed_time" ? `${fmtTimeStr(q.h, q.m)} 再過 ${q.addMin} 分鐘就是 ${q.ans}！` : "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (!q.showOuter) {
        q.showOuter = true;
        window.renderG2U8ClockStage();
      } else if (btnEl) {
        btnEl.classList.add("wrong-shake");
        btnEl.style.opacity = "0.45";
      }
      if (q.subType === "elapsed_time") {
        speakText(`現在是 ${fmtTimeStr(q.h, q.m)}，再往後數 ${q.addMin} 分鐘，滿 60 分要進 1 小時喔！已打開五分刻度幫你數！`, "__tts__");
      } else {
        speakText(`小心短針陷阱喔！紅短針在 ${q.h} 和 ${(q.h % 12) + 1} 之間代表還是 ${q.h} 時！已幫你打開五分鐘刻度圈！`, "hint_clock_g2");
      }
    }
  };

  window.verifyG2U10WeightAnswer = function verifyG2U10WeightAnswer_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(
        q.isWeight ? `推理大成功！最${q.askHeaviest ? '重' : '輕'}的是${q.ans}！` : `答對了！容量最${q.askMost ? '大' : '小'}的是${q.ans}！`,
        q.isWeight ? `${q.heavy.name} ＞ ${q.mid.name} ＞ ${q.light.name}` : ""
      );
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      if (q.isWeight) {
        const s1Side = q.s1HeavyLeft ? "左邊" : "右邊";
        const s2Side = q.s2MidLeft ? "左邊" : "右邊";
        speakText(`看仔細喔：天平 1 ${s1Side}沉下去代表「${q.heavy.name}比${q.mid.name}重」；天平 2 ${s2Side}沉下去代表「${q.mid.name}又比${q.light.name}重」！想一想誰最${q.askHeaviest ? '重' : '輕'}？`, "hint_weight");
      } else {
        speakText(`數數看每個水壺倒出幾杯水喔！要找杯子最「${q.askMost ? '多' : '少'}」的那一壺！`, "hint_capacity");
      }
    }
  };
})();
