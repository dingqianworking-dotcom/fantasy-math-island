/* ============================================================================
 * 🐕 奇幻數學冒險島 v9.0 — 國小一年級多題型隨機引擎 (v9-g1.js)
 * 嚴格依據台灣 108 課綱一年級全單元 (U1~U9 + 保齡球/湊十烤爐/電梯)
 * 每單元 2~6 種靈活變化題型 ＋ 洗牌袋輪抽 ＋ 防重複簽名 ＋ 豐富動手互動！
 * ============================================================================ */
(function initV9G1Stages() {
  if (window.__v9G1Loaded || !window.V9) return;
  window.__v9G1Loaded = true;
  const { shuffle, randInt, pickOne, buildNumberOptions, drawSubtype, generateUnique, renderTypeBadgeHTML } = window.V9;

  // =========================================================================
  // U1: 多退少補與 10 以內的數 (g1_u1) — 3 種題型
  // =========================================================================
  const _origRenderG1U1V8 = window.renderG1U1Stage;
  window.initG1U1 = function initG1U1_v9() {
    const subType = drawSubtype("g1_u1", ["adjust_tenframe", "need_more_story", "judge_count"], {
      warmupTypes: ["adjust_tenframe"],
      challengeTypes: ["need_more_story", "judge_count"]
    });

    if (subType === "adjust_tenframe") {
      const q = generateUnique("g1_u1", () => {
        const target = randInt(4, 10);
        const isTooMany = Math.random() > 0.5;
        const delta = randInt(1, 3);
        const initCount = isTooMany ? Math.min(12, target + delta) : Math.max(1, target - delta);
        return { subType, v9TypeTag: "adjust_tenframe", v9Interactive: true, target, initCount, curCount: initCount, isTooMany };
      }, d => `adj:${d.target}:${d.initCount}`);
      currentQuestion = q;
      window.renderG1U1Stage();
      speakText(`多退少補挑戰！目標需要剛好 ${q.target} 隻皇冠小鴨，先數數看場上有幾隻，多退少補湊好後按確認！`, q.isTooMany ? "g1_u1_more" : "g1_u1_less");
      return;
    }

    if (subType === "need_more_story") {
      const q = generateUnique("g1_u1", () => {
        const guests = randInt(6, 10);
        const have = randInt(2, guests - 1);
        const need = guests - have;
        const opts = buildNumberOptions(need, [need - 1, need + 1, guests, have], 4, { min: 1, max: 10 });
        const treat = Math.random() > 0.5 ? { sp: "cake", name: "草莓蛋糕" } : { sp: "donut", name: "甜甜圈" };
        return { subType, v9TypeTag: "need_more_story", v9Challenge: true, guests, have, ans: need, opts, treat };
      }, d => `need:${d.guests}:${d.have}`);
      currentQuestion = q;
      window.renderG1U1Stage();
      speakText(`點心派對對應挑戰！來了 ${q.guests} 隻小動物，桌上已經有 ${q.have} 個${q.treat.name}，還要再準備幾個才夠一人一個呢？`, "__tts__");
      return;
    }

    // judge_count: 真假數量小裁判
    const q = generateUnique("g1_u1", () => {
      const actual = randInt(5, 10);
      const isRight = Math.random() > 0.5;
      const offset = pickOne([-2, -1, 1, 2]);
      const claimed = isRight ? actual : Math.max(3, Math.min(10, actual + offset));
      const sp = pickOne(["star", "duck", "donut", "cake"]);
      return { subType, v9TypeTag: "judge_count", v9Challenge: true, actual, claimed, isRight: claimed === actual, sp };
    }, d => `jc:${d.actual}:${d.claimed}:${d.sp}`);
    currentQuestion = q;
    window.renderG1U1Stage();
    speakText(`數量小裁判！波波龍數了一下說「這裡一共有 ${q.claimed} 個」，請你幫忙點一點數一數，波波龍說得對不對呢？`, "__tts__");
  };

  window.renderG1U1Stage = function renderG1U1Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "adjust_tenframe") {
      _origRenderG1U1V8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🎯 十格陣列多退少補", { interactive: true }));
      }
      return;
    }

    if (q.subType === "need_more_story") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🍰 一對一對應補數", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🎉 ${q.guests} 隻小動物一人 1 個${q.treat.name}，已有 ${q.have} 個，還差 <span class="eq-unknown-box">？</span> 個</span>
          </div>
          <div style="background:rgba(15,23,42,0.82); border:3px solid #38bdf8; border-radius:22px; padding:10px; max-width:520px; width:100%; margin:4px auto;">
            <div style="display:grid; grid-template-columns:repeat(${q.guests}, minmax(0, 1fr)); gap:4px; margin-bottom:6px;">
              ${Array.from({ length: q.guests }).map(() => `<div style="display:flex; justify-content:center;">${sprite3D("duck", 34, "")}</div>`).join("")}
            </div>
            <div style="display:grid; grid-template-columns:repeat(${q.guests}, minmax(0, 1fr)); gap:4px;">
              ${Array.from({ length: q.guests }).map((_, i) =>
                i < q.have
                  ? `<div style="background:rgba(250,204,21,0.2); border:2px solid #fde047; border-radius:10px; padding:2px; display:flex; justify-content:center;">${sprite3D(q.treat.sp, 32, "")}</div>`
                  : `<div style="background:rgba(255,255,255,0.05); border:2px dashed #f472b6; border-radius:10px; min-height:36px; display:flex; align-items:center; justify-content:center; color:#f472b6; font-weight:900;">？</div>`
              ).join("")}
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U1SubAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // judge_count
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🕵️ 數量小裁判", { challenge: true })}
        <div class="equation-banner-3d">
          <span>🐉 波波龍說：「這裡剛好有 <b style="color:#fde047; font-size:1.85rem;">${q.claimed}</b> 個！」對嗎？</span>
        </div>
        <div style="max-width:440px; margin:6px auto; background:rgba(15,23,42,0.78); border:3px solid #38bdf8; border-radius:22px; padding:12px;">
          <div style="display:grid; grid-template-columns:repeat(5, minmax(48px, 68px)); gap:8px; justify-content:center;">
            ${Array.from({ length: q.actual }).map((_, idx) => `
              <div onclick="tapG1U1DuckCount(${idx}, this)" style="cursor:pointer; position:relative; height:64px; border-radius:16px; border:2.5px solid #7dd3fc; background:rgba(56,189,248,0.18); display:flex; align-items:center; justify-content:center;">
                ${sprite3D(q.sp, 44, "toy-3d-float")}
                <span class="duck-count-stamp no-zy" style="display:none; position:absolute; top:-6px; right:-6px; width:22px; height:22px; border-radius:50%; background:#fde047; color:#0f172a; border:1.5px solid #0f172a; font-size:12px; font-weight:900; align-items:center; justify-content:center;"></span>
              </div>
            `).join("")}
          </div>
          <div style="text-align:center; font-size:13px; color:#bae6fd; font-weight:800; margin-top:6px;">💡 點圖片可以一個一個蓋數字章數數看喔！</div>
        </div>
        <div class="v9-tf-btn-row">
          <button onclick="verifyG1U1Judge(true, this)" class="v9-tf-btn yes">⭕ 對！就是 ${q.claimed} 個</button>
          <button onclick="verifyG1U1Judge(false, this)" class="v9-tf-btn no">❌ 錯！不是 ${q.claimed} 個</button>
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG1U1SubAns = function verifyG1U1SubAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！還差 ${q.ans} 個！`, `${q.have} ＋ ${q.ans} ＝ ${q.guests}，一人一個剛剛好！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("數數看下面還有幾個紅色虛線問號空位喔！", "__tts__");
    }
  };

  window.verifyG1U1Judge = function verifyG1U1Judge(choice, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (choice === q.isRight) {
      addStarReward(2, btnEl);
      showVictoryBanner("火眼金睛小裁判！", `實際點數共有 ${q.actual} 個！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) btnEl.classList.add("wrong-shake");
      speakText("再點圖片一顆一顆蓋章數清楚，看看是不是波波龍說的數字喔！", "__tts__");
    }
  };

  // =========================================================================
  // U2: 比長短 (g1_u2) — 3 種題型 + 徹底修復原本 slice-before-shuffle 臭蟲！
  // =========================================================================
  const _origRenderG1U2V8 = window.renderG1U2Stage;
  window.initG1U2 = function initG1U2_v9() {
    const subType = drawSubtype("g1_u2", ["magnet_align", "unit_blocks", "sort_length"], {
      warmupTypes: ["magnet_align"],
      challengeTypes: ["unit_blocks", "sort_length"]
    });

    if (subType === "magnet_align") {
      const q = generateUnique("g1_u2", () => {
        const askLongest = Math.random() > 0.5;
        // 修復原版 bug：先洗牌再挑 3 個相差明顯的長度！
        const lens = shuffle([3, 5, 7, 9, 4, 6, 8]).slice(0, 3);
        const palettes = shuffle([
          { color: "#f43f5e", icon: "star", name: "紅魔杖" },
          { color: "#38bdf8", icon: "capsule", name: "藍魔杖" },
          { color: "#4ade80", icon: "duck", name: "綠魔杖" },
          { color: "#a855f7", icon: "dragon", name: "紫魔杖" }
        ]).slice(0, 3);
        const bars = palettes.map((p, i) => ({ id: i, len: lens[i], offset: randInt(20, 125), ...p }));
        const targetLen = askLongest ? Math.max(...lens) : Math.min(...lens);
        const targetId = bars.find(b => b.len === targetLen).id;
        return { subType, v9TypeTag: "magnet_align", v9Interactive: true, askLongest, aligned: false, bars, targetId };
      }, d => `ma:${d.askLongest}:${d.bars.map(b => b.len).join(",")}`);
      currentQuestion = q;
      window.renderG1U2Stage();
      speakText(`比長短之前要先對齊起跑線喔！請先點「對齊紅線」，再觀察哪一根魔杖最${q.askLongest ? '長' : '短'}！`, q.askLongest ? "g1_u2_longest" : "g1_u2_shortest");
      return;
    }

    if (subType === "unit_blocks") {
      // 108 課綱小一核心：用個別單位（積木/迴紋針）量長度！
      const q = generateUnique("g1_u2", () => {
        const lenA = randInt(4, 9);
        const obj = pickOne([
          { name: "彩虹鉛筆", color: "linear-gradient(90deg,#f43f5e,#fb923c,#fde047)" },
          { name: "魔法畫筆", color: "linear-gradient(90deg,#38bdf8,#818cf8,#c084fc)" },
          { name: "竹蜻蜓尺", color: "linear-gradient(90deg,#22c55e,#14b8a6,#38bdf8)" }
        ]);
        const opts = buildNumberOptions(lenA, [lenA - 1, lenA + 1, lenA + 2, lenA - 2], 4, { min: 2, max: 11 });
        return { subType, v9TypeTag: "unit_blocks", v9Interactive: true, len: lenA, obj, opts, marked: {} };
      }, d => `ub:${d.len}:${d.obj.name}`);
      currentQuestion = q;
      window.renderG1U2Stage();
      speakText(`個別單位量長度！看看這支${q.obj.name}跟下面幾塊小積木合起來一樣長？可以點積木數數看喔！`, "__tts__");
      return;
    }

    // sort_length: 把 3 根魔杖從最短排到最長 (或最長到最短)
    const q = generateUnique("g1_u2", () => {
      const asc = Math.random() > 0.45;
      const lens = shuffle([3, 6, 9]);
      const palettes = shuffle([
        { color: "#f43f5e", icon: "star", name: "紅魔杖" },
        { color: "#38bdf8", icon: "capsule", name: "藍魔杖" },
        { color: "#4ade80", icon: "duck", name: "綠魔杖" }
      ]);
      const bars = palettes.map((p, i) => ({ id: i, len: lens[i], ...p }));
      return { subType, v9TypeTag: "sort_length", v9Interactive: true, v9Challenge: true, asc, aligned: false, bars, pickedIds: [] };
    }, d => `sl:${d.asc}:${d.bars.map(b => b.len).join(",")}`);
    currentQuestion = q;
    window.renderG1U2Stage();
    speakText(`魔杖排長短挑戰！先按紅線對齊，再依照「從最${q.asc ? '短點到最長' : '長點到最短'}」的順序一根一根點出來！`, "__tts__");
  };

  window.renderG1U2Stage = function renderG1U2Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "magnet_align") {
      _origRenderG1U2V8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🧲 磁鐵對齊比長短", { interactive: true }));
      }
      return;
    }

    if (q.subType === "unit_blocks") {
      const markedCnt = Object.values(q.marked || {}).filter(Boolean).length;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧱 個別單位量長度", { interactive: true })}
          <div class="equation-banner-3d">
            <span>📏 這支【${q.obj.name}】和幾塊積木一樣長？（已點數 ${markedCnt} 塊）</span>
          </div>
          <div style="background:rgba(15,23,42,0.86); border:3px solid #38bdf8; border-radius:22px; padding:14px 12px; margin:6px auto; max-width:560px; width:100%; overflow-x:auto;">
            <div style="display:inline-flex; flex-direction:column; gap:8px; align-items:flex-start; margin:0 auto;">
              <div style="width:${q.len * 46}px; height:36px; background:${q.obj.color}; border:3px solid #fff; border-radius:8px 20px 20px 8px; display:flex; align-items:center; justify-content:center; font-weight:900; color:#0f172a; font-size:15px;">
                ✏️ ${q.obj.name}
              </div>
              <div class="no-zy" style="display:flex; gap:2px;">
                ${Array.from({ length: q.len }).map((_, idx) => {
                  const on = !!(q.marked && q.marked[idx]);
                  return `
                    <div onclick="toggleG1U2BlockMark(${idx})" style="cursor:pointer; width:44px; height:40px; border-radius:8px; border:2.5px solid ${on ? '#fde047' : '#94a3b8'}; background:${on ? 'linear-gradient(180deg,#f59e0b,#d97706)' : 'rgba(56,189,248,0.28)'}; display:flex; align-items:center; justify-content:center; font-weight:900; color:#fff; font-size:15px;">
                      ${on ? '⭐' : '🧱'}
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.len, "verifyG1U2UnitAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // sort_length
    const gridBg = q.aligned
      ? "repeating-linear-gradient(90deg, rgba(125,211,252,0.18) 0px, rgba(125,211,252,0.18) 2px, transparent 2px, transparent 9.5%), rgba(15,23,42,0.88)"
      : "rgba(15,23,42,0.82)";
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("📶 三根魔杖排長短", { interactive: true, challenge: true })}
        <div class="equation-banner-3d">
          <span>📏 先對齊紅線，再從 <b style="color:#fde047;">${q.asc ? '最短 ➔ 最長' : '最長 ➔ 最短'}</b> 依序點選！</span>
        </div>
        <div style="text-align:center; margin-bottom:6px;">
          <button onclick="alignG1U2Bars()" style="padding:8px 22px; border-radius:999px; border:3.5px solid #fde047; background:linear-gradient(180deg,${q.aligned ? '#22c55e,#15803d' : '#ef4444,#b91c1c'}); color:#fff; font-weight:900; font-size:1rem; cursor:pointer;">
            🧲 ${q.aligned ? '✅ 已對齊紅線！開始依序點選' : '點我對齊紅線'}
          </button>
        </div>
        <div style="background:${gridBg}; border:3px solid #64748b; border-radius:22px; padding:12px 14px; position:relative; overflow:hidden;">
          <div style="position:absolute; left:18px; top:8px; bottom:8px; width:6px; background:#ef4444; border-radius:4px;"></div>
          <div style="display:flex; flex-direction:column; gap:10px; padding-left:10px;">
            ${q.bars.map(b => {
              const pctOff = q.aligned ? 0 : (b.id === 0 ? 14 : (b.id === 1 ? 5 : 19));
              const pctW = Math.min(82, 24 + b.len * 6.2);
              const ord = q.pickedIds.indexOf(b.id);
              return `
                <div onclick="tapG1U2SortBar(${b.id}, this)"
                     style="cursor:pointer; box-sizing:border-box; margin-left:${pctOff}%; width:${pctW}%; min-height:50px; background:linear-gradient(90deg,${b.color},#fde047); border:3.5px solid ${ord >= 0 ? '#22c55e' : '#fff'}; border-radius:999px; display:flex; align-items:center; justify-content:space-between; padding:4px 14px; transition:margin-left 0.55s;">
                  <span style="font-weight:900; color:#0f172a; font-size:16px;">${ord >= 0 ? `第${ord + 1}：` : ''}${b.name}</span>
                  ${sprite3D(b.icon, 34, "")}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.toggleG1U2BlockMark = function toggleG1U2BlockMark(idx) {
    if (roundLocked || !currentQuestion) return;
    sfxPop();
    currentQuestion.marked[idx] = !currentQuestion.marked[idx];
    window.renderG1U2Stage();
  };

  window.verifyG1U2UnitAns = function verifyG1U2UnitAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.len) {
      addStarReward(2, btnEl);
      showVictoryBanner(`量對了！剛好 ${q.len} 塊積木長！`, "測量小高手！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("一塊一塊點積木蓋星星記號，再數總共有幾塊喔！", "__tts__");
    }
  };

  window.tapG1U2SortBar = function tapG1U2SortBar(id, el) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (!q.aligned) {
      sfxWrong();
      speakText("還沒對齊紅線會看錯喔！先點上面的「對齊紅線」！", "g1_u2_warn");
      return;
    }
    if (q.pickedIds.includes(id)) return;
    const sorted = q.bars.slice().sort((a, b) => q.asc ? (a.len - b.len) : (b.len - a.len));
    const expected = sorted[q.pickedIds.length];
    if (expected && expected.id === id) {
      sfxPop();
      q.pickedIds.push(id);
      window.renderG1U2Stage();
      if (q.pickedIds.length === 3) {
        addStarReward(2, el);
        showVictoryBanner("長短排序全對！", q.asc ? "從最短排到最長超整齊！" : "從最長排到最短超整齊！");
      }
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (el) el.classList.add("wrong-shake");
      speakText(`順序不對喔！下一個要選剩下裡面最「${q.asc ? '短' : '長'}」的那一根！`, "__tts__");
    }
  };

  // =========================================================================
  // U3: 排隊第幾個與前後順序 (g1_u3) — 3 種題型
  // =========================================================================
  const _origRenderG1U3V8 = window.renderG1U3Stage;
  window.initG1U3 = function initG1U3_v9() {
    const subType = drawSubtype("g1_u3", ["ordinal_pick", "before_after_total", "dual_direction"], {
      warmupTypes: ["ordinal_pick"],
      challengeTypes: ["before_after_total", "dual_direction"]
    });

    if (subType === "ordinal_pick") {
      const q = generateUnique("g1_u3", () => {
        const fromRight = Math.random() > 0.5;
        const n = randInt(2, 5);
        const lineup = shuffle(["dragon", "shiba", "duck", "slime", "owl", "robot"]);
        return { subType, v9TypeTag: "ordinal_pick", fromRight, n, lineup };
      }, d => `op:${d.fromRight}:${d.n}`);
      currentQuestion = q;
      window.renderG1U3Stage();
      speakText(`排隊大遊行！請從「${q.fromRight ? '右邊' : '左邊'}」紅旗數起，點選「第 ${q.n} 個」小動物！`, q.fromRight ? "g1_u3_right" : "g1_u3_left");
      return;
    }

    if (subType === "before_after_total") {
      const q = generateUnique("g1_u3", () => {
        const front = randInt(1, 4);
        const back = randInt(1, 4);
        const total = front + 1 + back;
        const opts = buildNumberOptions(total, [front + back, total + 1, total - 2, front + back + 2], 4, { min: 3, max: 10 });
        return { subType, v9TypeTag: "before_after_total", v9Challenge: true, front, back, ans: total, opts };
      }, d => `bat:${d.front}:${d.back}`);
      currentQuestion = q;
      window.renderG1U3Stage();
      speakText(`排隊燒腦題！小黃鴨前面排了 ${q.front} 隻動物，後面排了 ${q.back} 隻動物，加上小黃鴨自己，全部排隊一共有幾隻動物呢？`, "__tts__");
      return;
    }

    // dual_direction: 從左數第 A 個，從右數是第幾個？
    const q = generateUnique("g1_u3", () => {
      const total = randInt(5, 7);
      const fromLeft = randInt(2, total - 1);
      const fromRight = total - fromLeft + 1;
      const lineup = shuffle(["dragon", "shiba", "slime", "owl", "robot", "bat", "ufo"]).slice(0, total);
      lineup[fromLeft - 1] = "duck"; // 主角小黃鴨
      const opts = buildNumberOptions(fromRight, [fromLeft, fromRight + 1, fromRight - 1, total], 4, { min: 1, max: total });
      return { subType, v9TypeTag: "dual_direction", v9Challenge: true, total, fromLeft, ans: fromRight, lineup, opts };
    }, d => `dd:${d.total}:${d.fromLeft}`);
    currentQuestion = q;
    window.renderG1U3Stage();
    speakText(`雙向數數挑戰！排隊共有 ${q.total} 隻動物，戴皇冠的小黃鴨從左邊數是第 ${q.fromLeft} 個，如果從「右邊」數回來，小黃鴨是第幾個呢？`, "__tts__");
  };

  window.renderG1U3Stage = function renderG1U3Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "ordinal_pick") {
      _origRenderG1U3V8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🚩 排隊方向數第幾個"));
      }
      return;
    }

    if (q.subType === "before_after_total") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🧠 排隊總人數推理", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🐥 小黃鴨前面有 <b style="color:#7dd3fc;">${q.front}</b> 隻、後面有 <b style="color:#f472b6;">${q.back}</b> 隻，全部共有幾隻？</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:center; gap:6px; flex-wrap:wrap; background:rgba(15,23,42,0.82); border:3px solid #38bdf8; border-radius:22px; padding:12px 10px; margin:6px 0;">
            <span style="font-size:13px; font-weight:900; color:#7dd3fc;">🚩前面</span>
            ${Array.from({ length: q.front }).map(() => `<div style="background:rgba(56,189,248,0.2); border:2px solid #38bdf8; border-radius:14px; padding:5px;">${sprite3D("shiba", 44, "")}</div>`).join("")}
            <div style="background:rgba(250,204,21,0.3); border:3.5px solid #fde047; border-radius:16px; padding:5px; text-align:center;">
              ${sprite3D("duck", 52, "toy-3d-bounce")}
              <div style="font-size:11px; font-weight:900; color:#fde047;">👑小黃鴨</div>
            </div>
            ${Array.from({ length: q.back }).map(() => `<div style="background:rgba(244,114,182,0.2); border:2px solid #f472b6; border-radius:14px; padding:5px;">${sprite3D("slime", 44, "")}</div>`).join("")}
            <span style="font-size:13px; font-weight:900; color:#f472b6;">後面</span>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U3SubAns")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // dual_direction
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🔄 左右雙向序數轉換", { challenge: true })}
        <div class="equation-banner-3d">
          <span>⬅️ 從【右邊紅旗】數回來，小黃鴨是第 <span class="eq-unknown-box">？</span> 個？</span>
        </div>
        <div style="display:flex; align-items:center; justify-content:center; gap:6px; flex-wrap:nowrap; overflow-x:auto; padding:10px 4px;">
          ${q.lineup.map((k) => {
            const isHero = k === "duck";
            return `
              <div style="flex:1 1 0; min-width:44px; max-width:82px; background:${isHero ? 'rgba(250,204,21,0.28)' : 'rgba(15,23,42,0.82)'}; border:3px solid ${isHero ? '#fde047' : '#475569'}; border-radius:16px; padding:6px 4px; text-align:center;">
                ${sprite3D(k, isHero ? 50 : 42, isHero ? "toy-3d-bounce" : "")}
              </div>
            `;
          }).join("")}
          <div class="no-zy" style="flex-shrink:0; background:rgba(239,68,68,0.3); border:3px solid #f87171; border-radius:14px; padding:6px; text-align:center;">
            <div style="font-size:24px;">🚩</div>
            <div style="font-size:11px; font-weight:900; color:#fecaca;">⬅️從這數</div>
          </div>
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG1U3SubAns")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG1U3SubAns = function verifyG1U3SubAns(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      const msg = q.subType === "before_after_total"
        ? `前面 ${q.front} ＋ 小黃鴨 1 ＋ 後面 ${q.back} ＝ ${q.ans} 隻！`
        : `從右邊數回來就是第 ${q.ans} 個！`;
      showVictoryBanner("排隊推理高手！", msg);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(
        q.subType === "before_after_total"
          ? "別忘了要把小黃鴨自己也算進去 1 隻喔！再數數看！"
          : "請從最右邊的紅旗開始數第 1、第 2... 數到小黃鴨停下來！",
        "__tts__"
      );
    }
  };

  // =========================================================================
  // U4: 分與合滑梯 (g1_u4) — 4 種題型（含動手分星星 & 雙卡湊數配對！）
  // =========================================================================
  window.initG1U4 = function initG1U4_v9() {
    const subType = drawSubtype("g1_u4", ["bond_split", "bond_combine", "interactive_split", "pair_match"], {
      warmupTypes: ["bond_split", "bond_combine"],
      challengeTypes: ["interactive_split", "pair_match"]
    });

    if (subType === "bond_split" || subType === "bond_combine") {
      const q = generateUnique("g1_u4", () => {
        const total = randInt(6, 10);
        const left = randInt(2, total - 2);
        const right = total - left;
        const hideTop = subType === "bond_combine";
        const ans = hideTop ? total : right;
        const opts = buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, left], 4, { min: 1, max: 12 });
        return { subType, v9TypeTag: subType, total, left, right, hideTop, ans, opts };
      }, d => `${d.subType}:${d.total}:${d.left}`);
      currentQuestion = q;
      window.renderG1U4Stage();
      speakText(
        q.hideTop ? `分與合滑梯！${q.left} 和 ${q.right} 合起來是多少呢？` : `分與合滑梯！${q.total} 分成左邊 ${q.left}，右邊問號箱裡是多少呢？`,
        "g1_u4_intro"
      );
      return;
    }

    if (subType === "interactive_split") {
      const q = generateUnique("g1_u4", () => {
        const total = randInt(6, 10);
        const targetLeft = randInt(2, total - 2);
        const targetRight = total - targetLeft;
        return { subType, v9TypeTag: "interactive_split", v9Interactive: true, total, targetLeft, targetRight, leftNow: 0, rightNow: 0 };
      }, d => `is:${d.total}:${d.targetLeft}`);
      currentQuestion = q;
      window.renderG1U4Stage();
      speakText(`動手分星星！全部有 ${q.total} 顆星，請把其中 ${q.targetLeft} 顆分到左邊藍箱，剩下的分到右邊粉紅箱！`, "__tts__");
      return;
    }

    // pair_match: 從 4 張卡片中點出 2 張合起來等於 target！
    const q = generateUnique("g1_u4", () => {
      const total = randInt(7, 10);
      const a = randInt(2, Math.floor(total / 2));
      const b = total - a;
      const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== a && x !== b));
      let c = pool[0], d = pool[1];
      // 確保只有 (a, b) 這一對能湊成 total
      for (const x of pool) {
        for (const y of pool) {
          if (x !== y && x + y !== total && x + a !== total && x + b !== total && y + a !== total && y + b !== total) {
            c = x; d = y; break;
          }
        }
      }
      const cards = shuffle([a, b, c, d]).map((val, idx) => ({ id: idx, val }));
      return { subType, v9TypeTag: "pair_match", v9Interactive: true, v9Challenge: true, total, cards, pickedIds: [] };
    }, d => `pm:${d.total}:${d.cards.map(c => c.val).sort().join(",")}`);
    currentQuestion = q;
    window.renderG1U4Stage();
    speakText(`湊數好朋友配對！請從下面 4 張卡片裡，點出「兩張合起來剛好等於 ${q.total}」的好朋友！`, "__tts__");
  };

  const _origRenderG1U4 = window.renderG1U4Stage;
  window.renderG1U4Stage = function renderG1U4Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "bond_split" || q.subType === "bond_combine") {
      _origRenderG1U4();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML(q.hideTop ? "🔮 合成魔法滑梯" : "🔮 拆解魔法滑梯"));
      }
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "interactive_split") {
      const remain = q.total - q.leftNow - q.rightNow;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🖐️ 動手分裝星星", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🔮 把 ${q.total} 顆星分兩箱：左箱裝 <b style="color:#7dd3fc;">${q.targetLeft}</b> 顆，剩下放右箱！</span>
          </div>
          <div style="text-align:center; font-size:15px; font-weight:900; color:#fde047;">
            🌟 還沒分的星星（剩 ${remain} 顆）：${"⭐".repeat(Math.max(0, remain))}
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:6px 0;">
            <div style="background:rgba(56,189,248,0.22); border:3px solid #38bdf8; border-radius:20px; padding:10px; text-align:center;">
              <div style="font-weight:900; color:#bae6fd;">🟦 左箱（目標 ${q.targetLeft} 顆）</div>
              <div style="min-height:46px; display:flex; gap:3px; flex-wrap:wrap; justify-content:center; align-items:center; margin:4px 0;">
                ${Array.from({ length: q.leftNow }).map(() => sprite3D("star", 28, "")).join("")}
              </div>
              <div class="no-zy" style="font-size:1.1rem; font-weight:900; color:#fde047; margin-bottom:4px;">目前 ${q.leftNow} 顆</div>
              <button onclick="moveG1U4Star('left')" ${remain <= 0 ? 'disabled' : ''} style="cursor:pointer; padding:6px 14px; border-radius:99px; border:2.5px solid #fff; background:#0284c7; color:#fff; font-weight:900;">放 1 顆進左箱</button>
            </div>
            <div style="background:rgba(244,114,182,0.22); border:3px solid #f472b6; border-radius:20px; padding:10px; text-align:center;">
              <div style="font-weight:900; color:#fbcfe8;">🟪 右箱（剩下的放這）</div>
              <div style="min-height:46px; display:flex; gap:3px; flex-wrap:wrap; justify-content:center; align-items:center; margin:4px 0;">
                ${Array.from({ length: q.rightNow }).map(() => sprite3D("star", 28, "")).join("")}
              </div>
              <div class="no-zy" style="font-size:1.1rem; font-weight:900; color:#fde047; margin-bottom:4px;">目前 ${q.rightNow} 顆</div>
              <button onclick="moveG1U4Star('right')" ${remain <= 0 ? 'disabled' : ''} style="cursor:pointer; padding:6px 14px; border-radius:99px; border:2.5px solid #fff; background:#db2777; color:#fff; font-weight:900;">放 1 顆進右箱</button>
            </div>
          </div>
          <div style="display:flex; justify-content:center; gap:10px; margin-top:4px;">
            <button onclick="submitG1U4Split(this)" class="arcade-btn green" style="font-size:1.15rem; padding:9px 26px; border-radius:999px;">✅ 分好了！</button>
            <button onclick="currentQuestion.leftNow=0; currentQuestion.rightNow=0; renderG1U4Stage();" class="no-zy" style="cursor:pointer; padding:9px 16px; border-radius:999px; border:2.5px solid #fff; background:#475569; color:#fff; font-weight:900;">🔄 重分</button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // pair_match
    const pickedVals = q.pickedIds.map(id => q.cards.find(c => c.id === id).val);
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🃏 雙卡湊數配對", { interactive: true, challenge: true })}
        <div class="equation-banner-3d">
          <span>✨ 請點選【2 張卡片】，合起來剛好等於 <b style="color:#fde047; font-size:1.95rem;">${q.total}</b>！</span>
        </div>
        <div style="text-align:center; font-size:1.3rem; font-weight:900; color:#fef08a; margin:6px 0;">
          已選算式：${pickedVals[0] ?? '？'} ＋ ${pickedVals[1] ?? '？'} ＝ ${q.total}
        </div>
        <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap; margin:8px 0;">
          ${q.cards.map(c => {
            const sel = q.pickedIds.includes(c.id);
            return `
              <button onclick="tapG1U4PairCard(${c.id}, this)" class="v9-pair-card no-zy ${sel ? 'selected' : ''}">
                <span>${c.val}</span>
                <span style="font-size:0.78rem; opacity:0.9;">${"⭐".repeat(Math.min(5, c.val))}${c.val > 5 ? "+" : ""}</span>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.moveG1U4Star = function moveG1U4Star(side) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.leftNow + q.rightNow >= q.total) return;
    sfxPop();
    if (side === "left") q.leftNow += 1;
    else q.rightNow += 1;
    window.renderG1U4Stage();
  };

  window.submitG1U4Split = function submitG1U4Split(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.leftNow + q.rightNow < q.total) {
      sfxWrong();
      speakText(`還有 ${q.total - q.leftNow - q.rightNow} 顆星星還沒放進箱子喔！`, "__tts__");
      return;
    }
    if (q.leftNow === q.targetLeft && q.rightNow === q.targetRight) {
      addStarReward(2, btnEl);
      showVictoryBanner(`${q.total} 可以分成 ${q.targetLeft} 和 ${q.targetRight}！`, "分裝星星大成功！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      speakText(`左箱要剛好放 ${q.targetLeft} 顆喔！按「重分」再試一次！`, "__tts__");
    }
  };

  window.tapG1U4PairCard = function tapG1U4PairCard(id, btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    const rerenderPair = () => {
      if (currentModeId === "g1_pizza") window.renderG1PizzaStage();
      else window.renderG1U4Stage();
    };
    const pos = q.pickedIds.indexOf(id);
    if (pos >= 0) {
      q.pickedIds.splice(pos, 1);
      sfxClick();
      rerenderPair();
      return;
    }
    sfxPop();
    q.pickedIds.push(id);
    rerenderPair();
    if (q.pickedIds.length === 2) {
      const v1 = q.cards.find(c => c.id === q.pickedIds[0]).val;
      const v2 = q.cards.find(c => c.id === q.pickedIds[1]).val;
      if (v1 + v2 === q.total) {
        addStarReward(2, btnEl);
        showVictoryBanner(`配對成功！${v1} ＋ ${v2} ＝ ${q.total}！`, "數字好朋友手牽手！");
      } else {
        recordWrongAttempt();
        sfxWrong();
        speakText(`${v1} 加 ${v2} 等於 ${v1 + v2}，不是 ${q.total} 喔！再換一張試試看！`, "__tts__");
        setTimeout(() => {
          if (currentQuestion === q) {
            q.pickedIds = [];
            rerenderPair();
          }
        }, 700);
      }
    }
  };

  // =========================================================================
  // U5: 形狀小偵探 (g1_u5) — 4 種題型 + 12 題擴充題庫 + SVG 機器人圖形計數！
  // =========================================================================
  const G1_U5_RIDDLES = [
    { qIdx: 0, prompt: "哪一種立體形狀「到處都可以滾動」，怎麼放都站不穩？", ans: "球體", opts: ["球體", "正方體", "長方體", "圓柱體"] },
    { qIdx: 1, prompt: "哪一種立體形狀「立正站好可以疊高高，躺下來卻可以滾動」？", ans: "圓柱體", opts: ["球體", "正方體", "圓柱體", "長方體"] },
    { qIdx: 2, prompt: "哪一種立體形狀「6個面都是四四方方的正方形」，推推看不會滾走？", ans: "正方體", opts: ["球體", "正方體", "圓柱體", "圓形"] },
    { qIdx: 3, prompt: "把「圓柱體」的底部沾滿印泥蓋在紙上，會蓋出什麼平面圖形？", ans: "圓形", opts: ["圓形", "三角形", "正方形", "長方形"] },
    { qIdx: 4, prompt: "有 3 個尖尖的角和 3 條直直的邊，是哪一種平面圖形？", ans: "三角形", opts: ["圓形", "三角形", "正方形", "長方形"] },
    { qIdx: 5, prompt: "把「正方體」積木壓在紙上描邊，會畫出哪一種平面圖形？", ans: "正方形", opts: ["圓形", "三角形", "正方形", "長方形"] },
    { qIdx: 6, prompt: "生活裡的「牙膏盒、鉛筆盒、課本」最接近哪一種立體形狀？", ans: "長方體", opts: ["長方體", "球體", "圓柱體", "三角形"] },
    { qIdx: 7, prompt: "生活裡的「籃球、彈珠、橘子」最接近哪一種立體形狀？", ans: "球體", opts: ["球體", "正方體", "圓柱體", "圓形"] },
    { qIdx: 8, prompt: "生活裡的「罐頭、電池、圓紙捲」最接近哪一種立體形狀？", ans: "圓柱體", opts: ["圓柱體", "正方體", "長方體", "球體"] },
    { qIdx: 9, prompt: "有 4 條直直的邊、4 個方方正正的角，而且「兩長兩短」對邊一樣長？", ans: "長方形", opts: ["長方形", "正方形", "三角形", "圓形"] },
    { qIdx: 10, prompt: "邊緣彎彎圓圓的，完全沒有尖尖的角，是哪一種平面圖形？", ans: "圓形", opts: ["圓形", "三角形", "正方形", "長方形"] },
    { qIdx: 11, prompt: "把「長方體」的長長側面描在紙上，會畫出什麼平面圖形？", ans: "長方形", opts: ["長方形", "圓形", "三角形", "球體"] }
  ];

  window.initG1U5 = function initG1U5_v9() {
    const subType = drawSubtype("g1_u5", ["shape_riddle", "robot_count", "odd_shape"], {
      warmupTypes: ["shape_riddle"],
      challengeTypes: ["robot_count", "odd_shape"]
    });

    if (subType === "shape_riddle") {
      const q = generateUnique("g1_u5", () => {
        const raw = pickOne(G1_U5_RIDDLES);
        return { subType, v9TypeTag: "shape_riddle", ...raw, opts: shuffle(raw.opts) };
      }, d => `r:${d.qIdx}`);
      currentQuestion = q;
      window.renderG1U5Stage();
      speakText(`形狀小偵探挑戰！${q.prompt}`, q.qIdx <= 5 ? ("g1_u5_q" + q.qIdx) : "__tts__");
      return;
    }

    if (subType === "robot_count") {
      // 動態組裝幾何機器人 SVG，問三角形 / 圓形 / 正方形 / 長方形共有幾個！
      const q = generateUnique("g1_u5", () => {
        const triCnt = randInt(2, 4);
        const cirCnt = randInt(2, 5);
        const sqCnt = randInt(2, 4);
        const target = pickOne([
          { key: "tri", name: "三角形", color: "#facc15", ans: triCnt },
          { key: "cir", name: "圓形", color: "#f43f5e", ans: cirCnt },
          { key: "sq", name: "正方形", color: "#38bdf8", ans: sqCnt }
        ]);
        const opts = buildNumberOptions(target.ans, [target.ans - 1, target.ans + 1, target.ans + 2, 1], 4, { min: 1, max: 7 });
        return { subType, v9TypeTag: "robot_count", v9Challenge: true, triCnt, cirCnt, sqCnt, target, ans: target.ans, opts };
      }, d => `rc:${d.target.key}:${d.ans}`);
      currentQuestion = q;
      window.renderG1U5Stage();
      speakText(`機器人圖形計數！仔細觀察這台幾何機器人，數一數牠身上總共有幾個「${q.target.name}」呢？`, "__tts__");
      return;
    }

    // odd_shape: 找出不同類（3個立體＋1個平面，或 3個平面＋1個立體）
    const q = generateUnique("g1_u5", () => {
      const solids = ["球體", "正方體", "長方體", "圓柱體"];
      const flats = ["圓形", "三角形", "正方形", "長方形"];
      const majoritySolid = Math.random() > 0.5;
      const major = shuffle(majoritySolid ? solids : flats).slice(0, 3);
      const odd = pickOne(majoritySolid ? flats : solids);
      const opts = shuffle([...major, odd]);
      const reason = majoritySolid
        ? `${odd}是平平的「平面圖形」，其他三個都是胖胖的「立體形狀」！`
        : `${odd}是立體的「立體形狀」，其他三個都是平平的「平面圖形」！`;
      return { subType, v9TypeTag: "odd_shape", v9Challenge: true, opts, ans: odd, reason, majoritySolid };
    }, d => `odd:${d.ans}:${d.majoritySolid}`);
    currentQuestion = q;
    window.renderG1U5Stage();
    speakText("形狀分類偵探！下面四個圖形裡，有一個跟其他三個不同類（平面或立體不同），快把它找出來！", "__tts__");
  };

  function buildGeometryRobotSVG(triCnt, cirCnt, sqCnt) {
    // 清晰不重疊的幾何機器人：頭部、身體、手臂、裝飾嚴格對應精準數量！
    let shapes = "";
    // 正方形 (sqCnt: 2~4): 頭(1) + 身體(1) + 腳底積木(0~2)
    shapes += `<rect x="112" y="28" width="56" height="56" rx="3" fill="#38bdf8" stroke="#fff" stroke-width="3"/>`; // sq 1
    shapes += `<rect x="102" y="92" width="76" height="76" rx="3" fill="#0ea5e9" stroke="#fff" stroke-width="3"/>`; // sq 2
    if (sqCnt >= 3) shapes += `<rect x="104" y="176" width="28" height="28" rx="3" fill="#38bdf8" stroke="#fff" stroke-width="2.5"/>`;
    if (sqCnt >= 4) shapes += `<rect x="148" y="176" width="28" height="28" rx="3" fill="#38bdf8" stroke="#fff" stroke-width="2.5"/>`;

    // 圓形 (cirCnt: 2~5): 兩隻眼睛(2) + 胸口鈕扣(0~3)
    shapes += `<circle cx="128" cy="52" r="9" fill="#f43f5e" stroke="#fff" stroke-width="2.5"/>`; // cir 1
    shapes += `<circle cx="152" cy="52" r="9" fill="#f43f5e" stroke="#fff" stroke-width="2.5"/>`; // cir 2
    const btnPos = [[140, 114], [122, 142], [158, 142]];
    for (let i = 2; i < cirCnt; i++) {
      const [cx, cy] = btnPos[i - 2];
      shapes += `<circle cx="${cx}" cy="${cy}" r="10" fill="#fb7185" stroke="#fff" stroke-width="2.5"/>`;
    }

    // 三角形 (triCnt: 2~4): 頭頂帽子(1) + 左右肩/手翼(1~3)
    shapes += `<polygon points="140,4 162,26 118,26" fill="#facc15" stroke="#fff" stroke-width="2.5"/>`; // tri 1
    shapes += `<polygon points="62,126 98,104 98,148" fill="#facc15" stroke="#fff" stroke-width="2.5"/>`; // tri 2
    if (triCnt >= 3) shapes += `<polygon points="218,126 182,104 182,148" fill="#facc15" stroke="#fff" stroke-width="2.5"/>`;
    if (triCnt >= 4) shapes += `<polygon points="140,62 150,76 130,76" fill="#fde047" stroke="#fff" stroke-width="2"/>`;

    return `
      <svg width="240" height="175" viewBox="40 0 200 212" style="background:rgba(15,23,42,0.75); border:3px solid #7dd3fc; border-radius:20px; padding:4px;">
        ${shapes}
      </svg>
    `;
  }

  window.renderG1U5Stage = function renderG1U5Stage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "robot_count") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🤖 機器人圖形計數", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🔍 數一數：機器人身上共有幾個 <b style="color:${q.target.color}; font-size:1.7rem;">【${q.target.name}】</b>？</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:14px; flex-wrap:wrap; margin:4px 0;">
            ${buildGeometryRobotSVG(q.triCnt, q.cirCnt, q.sqCnt)}
            <div style="background:rgba(15,23,42,0.8); border:2.5px solid #fde047; border-radius:18px; padding:10px 14px; text-align:center;">
              <div style="font-size:13px; color:#bae6fd; font-weight:900; margin-bottom:4px;">要找的形狀：</div>
              ${renderShapeIllustrationSVG(q.target.name)}
              <div style="font-size:16px; color:#fde047; font-weight:900; margin-top:2px;">${q.target.name}</div>
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U5RobotCount")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "odd_shape") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🕵️ 平面 vs 立體找不同類", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🔍 找出跟其他三個【不同類】的形狀！（看是平面還是立體）</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:12px; margin:10px 0;">
            ${q.opts.map(op => `
              <button onclick="verifyG1U5OddShape('${op}', this)" class="num-3d-card" style="min-height:112px; padding:10px; background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#7dd3fc;">
                ${renderShapeIllustrationSVG(op)}
                <span style="font-size:20px; font-weight:900; color:#fef08a; margin-top:4px;">${op}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // shape_riddle
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🤖 形狀特徵小偵探")}
        <div class="equation-banner-3d" style="font-size:1.18rem; line-height:1.45;">
          <span>🤖 ${q.prompt}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:12px; margin:10px 0;">
          ${q.opts.map(op => `
            <button onclick="verifyG1U5Shape('${op}', this)" class="num-3d-card" style="min-height:112px; padding:10px; background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#7dd3fc;">
              ${renderShapeIllustrationSVG(op)}
              <span style="font-size:20px; font-weight:900; color:#fef08a; margin-top:4px;">${op}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG1U5RobotCount = function verifyG1U5RobotCount(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`數對了！共有 ${q.ans} 個${q.target.name}！`, "幾何觀察小天才！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`再從頭到腳仔細數一次機器人身上的「${q.target.name}」喔！`, "__tts__");
    }
  };

  window.verifyG1U5OddShape = function verifyG1U5OddShape(op, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (op === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`找出來了！是 ${op}！`, q.reason);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("想想看哪些是平平的圖形、哪些是胖胖的立體積木喔！", "__tts__");
    }
  };

  // =========================================================================
  // U6: 30以內的數 (g1_u6_num) — 擴充至 6 種變化題型！
  // =========================================================================
  const CN_NUMS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  function numToChinese30(n) {
    if (n === 10) return "十";
    if (n === 20) return "二十";
    if (n === 30) return "三十";
    const t = Math.floor(n / 10), o = n % 10;
    if (t === 0) return CN_NUMS[o];
    if (t === 1) return "十" + CN_NUMS[o];
    return CN_NUMS[t] + "十" + CN_NUMS[o];
  }

  const _origRenderG1U6 = window.renderG1U6NumStage;
  window.initG1U6Num = function initG1U6Num_v9() {
    const subType = drawSubtype("g1_u6_num", ["bundle", "seq", "order", "compare_op", "read_write", "frog_line"], {
      warmupTypes: ["bundle", "seq"],
      challengeTypes: ["order", "compare_op", "frog_line"]
    });

    if (subType === "bundle") {
      const q = generateUnique("g1_u6_num", () => {
        const tens = randInt(1, 2);
        const ones = randInt(1, 9);
        const ans = tens * 10 + ones;
        const opts = buildNumberOptions(ans, [ones * 10 + tens, ans + 1, ans - 1, ans + 10], 4, { min: 10, max: 30 });
        return { subType, v9TypeTag: "bundle", tens, ones, ans, opts };
      }, d => `b:${d.ans}`);
      currentQuestion = q;
      window.renderG1U6NumStage();
      speakText("30以內的數！一盒有 10 顆星星，先數有幾盒，再加上旁邊零散的幾顆，合起來是多少？", "g1_u6_count");
      return;
    }

    if (subType === "seq") {
      const q = generateUnique("g1_u6_num", () => {
        const isBackward = Math.random() > 0.45;
        const step = pickOne([1, 1, 2, 5]);
        const start = isBackward
          ? randInt(Math.max(18, step * 4 + 2), 30)
          : randInt(10, Math.min(24, 30 - step * 4));
        const seq = [0, 1, 2, 3, 4].map(i => isBackward ? start - i * step : start + i * step);
        const hideIdx = pickOne([1, 2, 3]);
        const ans = seq[hideIdx];
        const opts = buildNumberOptions(ans, [ans + 1, ans - 1, ans + step, ans - step], 4, { min: 1, max: 30 });
        return { subType, v9TypeTag: "seq", isBackward, step, seq, hideIdx, ans, opts };
      }, d => `sq:${d.seq[0]}:${d.step}:${d.hideIdx}`);
      currentQuestion = q;
      window.renderG1U6NumStage();
      speakText("數列接龍！觀察數字是越來越大還是越來越小，每次差多少？問號車廂是多少呢？", "g1_u6_seq");
      return;
    }

    if (subType === "order") {
      const q = generateUnique("g1_u6_num", () => {
        const fromRight = Math.random() > 0.5;
        const isRange = Math.random() > 0.5;
        const totalItems = 12;
        const targetN = isRange ? randInt(3, 6) : randInt(4, 10);
        return { subType, v9TypeTag: "order", v9Interactive: true, v9Challenge: true, fromRight, isRange, totalItems, targetN, selectedIndices: [] };
      }, d => `ord:${d.fromRight}:${d.isRange}:${d.targetN}`);
      currentQuestion = q;
      window.renderG1U6NumStage();
      speakText(`看清楚喔：從${q.fromRight ? '右邊' : '左邊'}數起，把「${q.isRange ? '前 ' + q.targetN + ' 個' : '第 ' + q.targetN + ' 個'}」點亮！`, "g1_u6_order");
      return;
    }

    if (subType === "compare_op") {
      const q = generateUnique("g1_u6_num", () => {
        const a = randInt(11, 29);
        let b;
        if (Math.random() < 0.22) {
          b = a; // 等於！
        } else if (Math.random() < 0.5 && a % 10 !== Math.floor(a / 10) && (a % 10) * 10 + Math.floor(a / 10) <= 30) {
          b = (a % 10) * 10 + Math.floor(a / 10); // 十位個位對調陷阱！
        } else {
          b = randInt(11, 30);
          while (b === a) b = randInt(11, 30);
        }
        const ans = a > b ? ">" : (a < b ? "<" : "=");
        return { subType, v9TypeTag: "compare_op", v9Challenge: true, a, b, ans };
      }, d => `cmp:${d.a}:${d.b}`);
      currentQuestion = q;
      window.renderG1U6NumStage();
      speakText(`比大小符號挑戰！${q.a} 和 ${q.b} 之間應該填大於、等於、還是小於呢？`, "__tts__");
      return;
    }

    if (subType === "read_write") {
      const q = generateUnique("g1_u6_num", () => {
        const n = randInt(11, 30);
        const cn = numToChinese30(n);
        const swap = (n % 10 !== 0 && (n % 10) * 10 + Math.floor(n / 10) <= 30) ? (n % 10) * 10 + Math.floor(n / 10) : n + 10;
        const opts = buildNumberOptions(n, [swap, n + 1, n - 1, n + 2], 4, { min: 10, max: 30 });
        return { subType, v9TypeTag: "read_write", n, cn, ans: n, opts };
      }, d => `rw:${d.n}`);
      currentQuestion = q;
      window.renderG1U6NumStage();
      speakText(`數字密碼解鎖！請問「${q.cn}」是下面哪一個阿拉伯數字呢？`, "__tts__");
      return;
    }

    // frog_line: 數線跳跳蛙
    const q = generateUnique("g1_u6_num", () => {
      const forward = Math.random() > 0.45;
      const jump = randInt(2, 5);
      const start = forward ? randInt(12, 24) : randInt(18, 29);
      const ans = forward ? start + jump : start - jump;
      const lineStart = Math.max(10, Math.min(start, ans) - 2);
      const lineEnd = Math.min(30, Math.max(start, ans) + 2);
      const opts = buildNumberOptions(ans, [ans - 1, ans + 1, forward ? start - jump : start + jump, ans + 2], 4, { min: 10, max: 30 });
      return { subType, v9TypeTag: "frog_line", v9Challenge: true, forward, start, jump, ans, lineStart, lineEnd, opts };
    }, d => `fl:${d.start}:${d.forward}:${d.jump}`);
    currentQuestion = q;
    window.renderG1U6NumStage();
    speakText(`數線跳跳蛙！青蛙現在站在 ${q.start}，往${q.forward ? '右邊大數字跳' : '左邊小數字跳'} ${q.jump} 格，會跳到哪一個數字？`, "__tts__");
  };

  window.renderG1U6NumStage = function renderG1U6NumStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "bundle" || q.subType === "seq" || q.subType === "order") {
      _origRenderG1U6();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        const tag = q.subType === "bundle" ? "📦 10個一數盒裝點數" : (q.subType === "seq" ? "🚂 跳數數列接龍" : "🚩 序數 vs 基數塗色");
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML(tag, { interactive: q.subType === "order", challenge: q.subType === "order" }));
      }
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "compare_op") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⚖️ 比大小填符號", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🐊 鱷魚嘴巴愛吃大數字！請填入正確符號：</span>
          </div>
          <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:16px; margin:12px 0;">
            <div style="width:110px; height:102px; border-radius:24px; border:4px solid #38bdf8; background:linear-gradient(180deg,#1e3a8a,#0f172a); display:flex; align-items:center; justify-content:center; font-size:46px; font-weight:900; color:#fde047;">${q.a}</div>
            <div style="width:68px; height:68px; border-radius:18px; border:4px dashed #fde047; background:rgba(250,204,21,0.18); display:flex; align-items:center; justify-content:center; font-size:36px; font-weight:900; color:#fff;">？</div>
            <div style="width:110px; height:102px; border-radius:24px; border:4px solid #f472b6; background:linear-gradient(180deg,#831843,#0f172a); display:flex; align-items:center; justify-content:center; font-size:46px; font-weight:900; color:#fde047;">${q.b}</div>
          </div>
          <div class="v9-cmp-btn-row no-zy">
            <button onclick="verifyG1U6CompareOp('>', this)" class="v9-cmp-btn">&gt;<small>大於</small></button>
            <button onclick="verifyG1U6CompareOp('=', this)" class="v9-cmp-btn">＝<small>等於</small></button>
            <button onclick="verifyG1U6CompareOp('<', this)" class="v9-cmp-btn">&lt;<small>小於</small></button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "read_write") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔐 國字讀寫密碼")}
          <div class="equation-banner-3d">
            <span>📜 讀一讀，選出跟國字一樣的數字！</span>
          </div>
          <div style="background:linear-gradient(180deg,#1e1b4b,#0f172a); border:4px solid #fde047; border-radius:26px; padding:18px 28px; text-align:center; margin:10px auto; max-width:340px;">
            <div style="font-size:44px; font-weight:900; color:#fde047; letter-spacing:4px;">${q.cn}</div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // frog_line
    const ticks = [];
    for (let x = q.lineStart; x <= q.lineEnd; x++) ticks.push(x);
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🐸 數線跳跳蛙", { challenge: true })}
        <div class="equation-banner-3d">
          <span>🐸 從 <b style="color:#fde047;">${q.start}</b> 往${q.forward ? `右 ➡️ 跳 ${q.jump} 格` : `左 ⬅️ 跳 ${q.jump} 格`}，會跳到哪裡？</span>
        </div>
        <div class="no-zy" style="display:flex; justify-content:center; align-items:flex-end; gap:4px; flex-wrap:nowrap; overflow-x:auto; background:rgba(15,23,42,0.84); border:3px solid #38bdf8; border-radius:22px; padding:12px 8px; margin:8px 0;">
          ${ticks.map(n => {
            const isStart = n === q.start;
            return `
              <div style="display:flex; flex-direction:column; align-items:center; min-width:38px;">
                <div style="min-height:30px; font-size:24px;">${isStart ? '🐸' : ''}</div>
                <div style="width:100%; height:4px; background:#7dd3fc;"></div>
                <div style="width:3px; height:10px; background:#fde047;"></div>
                <div style="margin-top:3px; padding:2px 6px; border-radius:8px; background:${isStart ? '#fde047' : 'transparent'}; color:${isStart ? '#0f172a' : '#e2e8f0'}; font-weight:900; font-size:15px;">${n}</div>
              </div>
            `;
          }).join("")}
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG1U6CompareOp = function verifyG1U6CompareOp(op, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (op === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！${q.a} ${op} ${q.b}！`, "大小符號超清楚！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`先比十位再比個位喔！開口要朝向比較大的數字，${q.a} 和 ${q.b} 誰比較大呢？`, "__tts__");
    }
  };

  // 升級 verifyG1U6Simple 確保答錯也計次並搖晃按鈕
  window.verifyG1U6Simple = function verifyG1U6Simple_v9(val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (val === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！答案是 ${q.ans}！`, "");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("差一點點喔！再仔細算一次十位和個位，你一定會！", "hint_try_again");
    }
  };

  // =========================================================================
  // U7: 10以內的加法 (g1_u7_add) — 5 種變化題型！
  // =========================================================================
  const _origRenderG1U7 = window.renderG1U7AddStage;
  window.initG1U7Add = function initG1U7Add_v9() {
    const subType = drawSubtype("g1_u7_add", ["equal_match", "story_add", "missing_addend", "expr_compare", "spot_bug"], {
      warmupTypes: ["story_add", "equal_match"],
      challengeTypes: ["missing_addend", "expr_compare", "spot_bug"]
    });

    if (subType === "equal_match") {
      const q = generateUnique("g1_u7_add", () => {
        const targetSum = randInt(6, 10);
        const a1 = randInt(2, targetSum - 2);
        const b1 = targetSum - a1;
        let a2 = a1 + 1;
        if (a2 >= targetSum) a2 = Math.max(1, a1 - 1);
        const b2 = targetSum - a2;
        const choices = shuffle([
          { expr: `${a2} ＋ ${b2}`, sum: targetSum, ok: true },
          { expr: `${a2 + 1} ＋ ${b2}`, sum: a2 + 1 + b2, ok: false },
          { expr: `${Math.max(1, a2 - 1)} ＋ ${Math.max(1, b2 - 1)}`, sum: Math.max(1, a2 - 1) + Math.max(1, b2 - 1), ok: false }
        ]);
        return { subType, v9TypeTag: "equal_match", isEqualMatch: true, a1, b1, targetSum, choices };
      }, d => `em:${d.a1}:${d.b1}`);
      currentQuestion = q;
      window.renderG1U7AddStage();
      speakText(`算式找朋友！上面是 ${q.a1} 加 ${q.b1}，下面哪個算式的答案跟它一樣呢？`, "g1_u7_match");
      return;
    }

    if (subType === "story_add") {
      const stories = [
        (a, b) => `🍰 波波龍原本有 ${a} 個蛋糕，朋友又送牠 ${b} 個甜甜圈，一共有幾個點心？`,
        (a, b) => `🐥 池塘裡原本有 ${a} 隻小黃鴨，又游來了 ${b} 隻，現在池塘裡共有幾隻？`,
        (a, b) => `⭐ 小柴犬早上收集了 ${a} 顆星星，下午又找到 ${b} 顆，一共收集幾顆？`
      ];
      const q = generateUnique("g1_u7_add", () => {
        const a = randInt(2, 7);
        const b = randInt(2, 10 - a);
        const ans = a + b;
        const story = pickOne(stories)(a, b);
        const opts = buildNumberOptions(ans, [ans - 1, ans + 1, ans + 2, Math.abs(a - b)], 4, { min: 1, max: 12 });
        return { subType, v9TypeTag: "story_add", isEqualMatch: false, a, b, ans, story, opts };
      }, d => `sa:${d.a}:${d.b}`);
      currentQuestion = q;
      window.renderG1U7AddStage();
      speakText(q.story, "__tts__");
      return;
    }

    if (subType === "missing_addend") {
      const q = generateUnique("g1_u7_add", () => {
        const total = randInt(6, 10);
        const known = randInt(2, total - 1);
        const ans = total - known;
        const hideFirst = Math.random() > 0.5;
        const opts = buildNumberOptions(ans, [ans - 1, ans + 1, total, known], 4, { min: 1, max: 10 });
        return { subType, v9TypeTag: "missing_addend", v9Challenge: true, total, known, ans, hideFirst, opts };
      }, d => `ma:${d.total}:${d.known}:${d.hideFirst}`);
      currentQuestion = q;
      window.renderG1U7AddStage();
      speakText(
        q.hideFirst ? `神秘問號填空！多少加 ${q.known} 會等於 ${q.total} 呢？` : `神秘問號填空！${q.known} 加多少會等於 ${q.total} 呢？`,
        "__tts__"
      );
      return;
    }

    if (subType === "expr_compare") {
      const q = generateUnique("g1_u7_add", () => {
        const a1 = randInt(2, 6), b1 = randInt(1, 10 - a1);
        const a2 = randInt(2, 6), b2 = randInt(1, 10 - a2);
        const s1 = a1 + b1, s2 = a2 + b2;
        const ans = s1 > s2 ? ">" : (s1 < s2 ? "<" : "=");
        return { subType, v9TypeTag: "expr_compare", v9Challenge: true, a1, b1, a2, b2, s1, s2, ans };
      }, d => `ec:${d.a1}+${d.b1}:${d.a2}+${d.b2}`);
      currentQuestion = q;
      window.renderG1U7AddStage();
      speakText(`算式比大小！先算出左邊 ${q.a1} 加 ${q.b1} 和右邊 ${q.a2} 加 ${q.b2}，再填入大於、等於、或小於！`, "__tts__");
      return;
    }

    // spot_bug: 數學小老師抓出算錯的那條算式！
    const q = generateUnique("g1_u7_add", () => {
      const cards = [];
      const used = new Set();
      while (cards.length < 3) {
        const a = randInt(2, 7), b = randInt(1, 10 - a);
        const k = `${a}+${b}`;
        if (used.has(k)) continue;
        used.add(k);
        cards.push({ expr: `${a} ＋ ${b} ＝ ${a + b}`, isBug: false, realSum: a + b, a, b });
      }
      const ba = randInt(2, 7), bb = randInt(2, 10 - ba);
      const fakeSum = (ba + bb) + pickOne([-1, 1, 2]);
      cards.push({ expr: `${ba} ＋ ${bb} ＝ ${fakeSum}`, isBug: true, realSum: ba + bb, a: ba, b: bb });
      return { subType, v9TypeTag: "spot_bug", v9Challenge: true, cards: shuffle(cards) };
    }, d => `bug:${d.cards.find(c => c.isBug).expr}`);
    currentQuestion = q;
    window.renderG1U7AddStage();
    speakText("數學小老師批改考卷！下面 4 題加法裡面，只有 1 題算錯了，快把算錯的抓出來！", "__tts__");
  };

  window.renderG1U7AddStage = function renderG1U7AddStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "equal_match") {
      _origRenderG1U7();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("🤝 等值算式找朋友"));
      }
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "story_add") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("📖 生活情境加法")}
          <div class="equation-banner-3d" style="font-size:1.15rem; line-height:1.45;">
            <span>${q.story}</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; margin:10px 0;">
            <div style="background:rgba(244,114,182,0.2); border:3px solid #f472b6; border-radius:20px; padding:10px 14px; display:flex; gap:5px; flex-wrap:wrap;">
              ${Array.from({ length: q.a }).map(() => sprite3D("cake", 42, "toy-3d-bounce")).join("")}
            </div>
            <span class="no-zy" style="font-size:32px; font-weight:900; color:#fde047;">＋</span>
            <div style="background:rgba(56,189,248,0.2); border:3px solid #38bdf8; border-radius:20px; padding:10px 14px; display:flex; gap:5px; flex-wrap:wrap;">
              ${Array.from({ length: q.b }).map(() => sprite3D("donut", 42, "toy-3d-float")).join("")}
            </div>
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "missing_addend") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔐 神秘缺口反推", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🔐 動腦想一想，問號裡藏著哪個數字？</span>
          </div>
          <div class="no-zy" style="background:rgba(15,23,42,0.86); border:4px solid #fde047; border-radius:24px; padding:18px 22px; text-align:center; font-size:clamp(2rem, 6vw, 2.8rem); font-weight:900; color:#fff; margin:10px auto; max-width:440px;">
            ${q.hideFirst ? `<span class="eq-unknown-box">？</span> ＋ ${q.known} ＝ <span style="color:#fde047;">${q.total}</span>` : `${q.known} ＋ <span class="eq-unknown-box">？</span> ＝ <span style="color:#fde047;">${q.total}</span>`}
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "expr_compare") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("⚖️ 算式天平比大小", { challenge: true })}
          <div class="equation-banner-3d">
            <span>⚖️ 先算兩邊的答案，再填入 &gt;、＝、&lt;！</span>
          </div>
          <div class="no-zy" style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; margin:12px 0;">
            <div style="padding:16px 22px; border-radius:22px; border:4px solid #38bdf8; background:#0f172a; font-size:2rem; font-weight:900; color:#fde047;">${q.a1} ＋ ${q.b1}</div>
            <div style="width:60px; height:60px; border-radius:16px; border:3.5px dashed #fde047; display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:900;">？</div>
            <div style="padding:16px 22px; border-radius:22px; border:4px solid #f472b6; background:#0f172a; font-size:2rem; font-weight:900; color:#fde047;">${q.a2} ＋ ${q.b2}</div>
          </div>
          <div class="v9-cmp-btn-row no-zy">
            <button onclick="verifyG1U7ExprCmp('>', this)" class="v9-cmp-btn">&gt;<small>大於</small></button>
            <button onclick="verifyG1U7ExprCmp('=', this)" class="v9-cmp-btn">＝<small>等於</small></button>
            <button onclick="verifyG1U7ExprCmp('<', this)" class="v9-cmp-btn">&lt;<small>小於</small></button>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // spot_bug
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🕵️ 小老師批改抓錯", { challenge: true })}
        <div class="equation-banner-3d">
          <span>📝 抓蟲大考驗：下面哪一個算式【算錯了】？把它點出來！</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:12px; margin:10px 0;">
          ${q.cards.map((c, idx) => `
            <button onclick="verifyG1U7SpotBug(${idx}, this)" class="num-3d-card no-zy" style="min-height:84px; font-size:1.6rem; font-weight:900; background:linear-gradient(180deg,#1e3a8a,#0f172a); color:#fef08a; border-color:#7dd3fc;">
              ${c.expr}
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.verifyG1U7ExprCmp = function verifyG1U7ExprCmp(op, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (op === q.ans) {
      addStarReward(2, btnEl);
      showVictoryBanner(`答對了！${q.s1} ${op} ${q.s2}！`, `${q.a1}＋${q.b1}＝${q.s1}，${q.a2}＋${q.b2}＝${q.s2}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`先算左邊 ${q.a1} 加 ${q.b1}，再算右邊 ${q.a2} 加 ${q.b2}，比比看哪邊比較大喔！`, "__tts__");
    }
  };

  window.verifyG1U7SpotBug = function verifyG1U7SpotBug(idx, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    const c = q.cards[idx];
    if (c && c.isBug) {
      addStarReward(2, btnEl);
      showVictoryBanner("抓到錯題小蟲！", `正確答案應該是 ${c.a} ＋ ${c.b} ＝ ${c.realSum}！`);
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`這題 ${c.expr} 是對的喔！再檢查其他張卡片哪一題算錯了！`, "__tts__");
    }
  };

  // =========================================================================
  // U8: 10以內的減法 (g1_u8_sub) — 5 種變化題型！
  // =========================================================================
  const _origRenderG1U8 = window.renderG1U8SubStage;
  window.initG1U8Sub = function initG1U8Sub_v9() {
    const subType = drawSubtype("g1_u8_sub", ["compare_diff", "cross_out", "missing_sub", "equal_sub", "choose_op"], {
      warmupTypes: ["compare_diff", "cross_out"],
      challengeTypes: ["missing_sub", "equal_sub", "choose_op"]
    });

    if (subType === "compare_diff") {
      const q = generateUnique("g1_u8_sub", () => {
        const moreCnt = randInt(6, 10);
        const lessCnt = randInt(2, moreCnt - 2);
        const diff = moreCnt - lessCnt;
        const askMore = Math.random() > 0.45;
        const opts = buildNumberOptions(diff, [diff - 1, diff + 1, moreCnt, lessCnt], 4, { min: 1, max: 10 });
        return { subType, v9TypeTag: "compare_diff", moreCnt, lessCnt, diff, askMore, ans: diff, opts };
      }, d => `cd:${d.moreCnt}:${d.lessCnt}:${d.askMore}`);
      currentQuestion = q;
      window.renderG1U8SubStage();
      speakText(`比多比少減法挑戰！上面有 ${q.moreCnt} 隻小黃鴨，下面有 ${q.lessCnt} 隻軟糖怪，${q.askMore ? '小黃鴨比軟糖怪多幾隻' : '軟糖怪比小黃鴨少幾隻'}？`, "g1_u8_compare");
      return;
    }

    if (subType === "cross_out") {
      // 動手點掉/劃掉吃掉的點心，再選剩幾個！
      const q = generateUnique("g1_u8_sub", () => {
        const total = randInt(6, 10);
        const eat = randInt(2, total - 2);
        const ans = total - eat;
        const sp = Math.random() > 0.5 ? "cake" : "donut";
        const opts = buildNumberOptions(ans, [ans - 1, ans + 1, eat, total], 4, { min: 1, max: 10 });
        return { subType, v9TypeTag: "cross_out", v9Interactive: true, total, eat, ans, sp, crossed: Array(total).fill(false), crossedCount: 0, opts };
      }, d => `co:${d.total}:${d.eat}:${d.sp}`);
      currentQuestion = q;
      window.renderG1U8SubStage();
      speakText(`動手劃掉減法！盤子上有 ${q.total} 個點心，請先點掉吃掉的 ${q.eat} 個，再選出盤子裡還剩下幾個！`, "__tts__");
      return;
    }

    if (subType === "missing_sub") {
      const q = generateUnique("g1_u8_sub", () => {
        const total = randInt(6, 10);
        const sub = randInt(2, total - 1);
        const rem = total - sub;
        const hideTotal = Math.random() > 0.55;
        const ans = hideTotal ? total : sub;
        const opts = buildNumberOptions(ans, [ans - 1, ans + 1, rem, hideTotal ? Math.abs(sub - rem) : total], 4, { min: 1, max: 10 });
        return { subType, v9TypeTag: "missing_sub", v9Challenge: true, total, sub, rem, hideTotal, ans, opts };
      }, d => `ms:${d.total}:${d.sub}:${d.hideTotal}`);
      currentQuestion = q;
      window.renderG1U8SubStage();
      speakText(
        q.hideTotal ? `神秘問號減法！多少減 ${q.sub} 會剩下 ${q.rem} 呢？` : `神秘問號減法！${q.total} 減掉多少會剩下 ${q.rem} 呢？`,
        "__tts__"
      );
      return;
    }

    if (subType === "equal_sub") {
      const q = generateUnique("g1_u8_sub", () => {
        const target = randInt(2, 6);
        const a1 = randInt(target + 2, 10);
        const b1 = a1 - target;
        let a2 = a1 === 10 ? a1 - 1 : a1 + 1;
        if (a2 > 10) a2 = target + 1;
        const b2 = a2 - target;
        const choices = shuffle([
          { expr: `${a2} － ${b2}`, val: target, ok: true },
          { expr: `${a2} － ${Math.max(1, b2 - 1)}`, val: a2 - Math.max(1, b2 - 1), ok: false },
          { expr: `${Math.min(10, a2)} － ${Math.min(a2 - 1, b2 + 1)}`, val: Math.min(10, a2) - Math.min(a2 - 1, b2 + 1), ok: false }
        ]);
        return { subType, v9TypeTag: "equal_sub", v9Challenge: true, a1, b1, target, choices };
      }, d => `es:${d.a1}-${d.b1}`);
      currentQuestion = q;
      window.renderG1U8SubStage();
      speakText(`減法算式找朋友！哪一個算式的答案跟「${q.a1} 減 ${q.b1}」一模一樣呢？`, "__tts__");
      return;
    }

    // choose_op: 讀應用故事決定正確算式 (辨別用加還是用減！)
    const q = generateUnique("g1_u8_sub", () => {
      const a = randInt(6, 10);
      const b = randInt(2, Math.min(a - 1, 5));
      const templates = [
        { story: `🎈 樹上有 ${a} 顆氣球，飛走了 ${b} 顆，樹上還剩下幾顆？`, correct: `${a} － ${b} ＝ ${a - b}`, wrongs: [`${a} ＋ ${b} ＝ ${a + b}`, `${a} － ${b - 1} ＝ ${a - b + 1}`] },
        { story: `🍪 袋子裡有 ${a} 塊餅乾，小柴犬吃掉 ${b} 塊，還剩幾塊餅乾？`, correct: `${a} － ${b} ＝ ${a - b}`, wrongs: [`${a} ＋ ${b} ＝ ${a + b}`, `${b} ＋ ${a - b + 1} ＝ ${a + 1}`] },
        { story: `⭐ 紅箱有 ${a} 顆星，藍箱有 ${b} 顆星，紅箱比藍箱多幾顆？`, correct: `${a} － ${b} ＝ ${a - b}`, wrongs: [`${a} ＋ ${b} ＝ ${a + b}`, `${a} － ${Math.max(1, b - 1)} ＝ ${a - Math.max(1, b - 1)}`] }
      ];
      const t = pickOne(templates);
      const choices = shuffle([{ expr: t.correct, ok: true }, ...t.wrongs.map(w => ({ expr: w, ok: false }))]);
      return { subType, v9TypeTag: "choose_op", v9Challenge: true, story: t.story, correctExpr: t.correct, choices };
    }, d => `co2:${d.correctExpr}`);
    currentQuestion = q;
    window.renderG1U8SubStage();
    speakText(`故事列算式！${q.story} 請選出正確的算式！`, "__tts__");
  };

  window.renderG1U8SubStage = function renderG1U8SubStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (!q.subType || q.subType === "compare_diff") {
      _origRenderG1U8();
      const card = mount.querySelector(".stage-card-3d");
      if (card && !card.querySelector(".v9-type-meta-row")) {
        card.insertAdjacentHTML("afterbegin", renderTypeBadgeHTML("📏 一一對應比多比少"));
      }
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "cross_out") {
      const ready = q.crossedCount === q.eat;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("✂️ 動手劃掉減法", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🍽️ ${q.total} － ${q.eat} ＝ ？ （請點掉 ${q.eat} 個吃掉的點心，已點 ${q.crossedCount}/${q.eat}）</span>
          </div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; background:rgba(15,23,42,0.78); border:3px solid #f472b6; border-radius:22px; padding:12px; margin:6px 0;">
            ${q.crossed.map((isX, idx) => `
              <div onclick="toggleG1U8Cross(${idx})" style="cursor:pointer; position:relative; width:64px; height:64px; border-radius:16px; border:2.5px solid ${isX ? '#ef4444' : '#fde047'}; background:${isX ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.1)'}; display:flex; align-items:center; justify-content:center; opacity:${isX ? 0.45 : 1};">
                ${sprite3D(q.sp, 46, isX ? "" : "toy-3d-bounce")}
                ${isX ? '<span class="no-zy" style="position:absolute; font-size:34px; font-weight:900; color:#ef4444;">✖</span>' : ''}
              </div>
            `).join("")}
          </div>
          <div style="text-align:center; font-size:14.5px; font-weight:900; color:${ready ? '#4ade80' : '#bae6fd'};">
            ${ready ? "✨ 吃掉的都劃掉囉！數數看還剩下幾個，點下方數字！" : `👆 先點掉剛好 ${q.eat} 個點心再作答喔！`}
          </div>
          <div class="${ready ? 'k2-dock-unlocked' : 'k2-dock-locked'}">
            ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "missing_sub") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔐 減法缺口反推", { challenge: true })}
          <div class="equation-banner-3d">
            <span>🔐 想一想，問號裡藏著哪個數字？</span>
          </div>
          <div class="no-zy" style="background:rgba(15,23,42,0.86); border:4px solid #f472b6; border-radius:24px; padding:18px 22px; text-align:center; font-size:clamp(2rem, 6vw, 2.8rem); font-weight:900; color:#fff; margin:10px auto; max-width:440px;">
            ${q.hideTotal ? `<span class="eq-unknown-box">？</span> － ${q.sub} ＝ <span style="color:#fde047;">${q.rem}</span>` : `${q.total} － <span class="eq-unknown-box">？</span> ＝ <span style="color:#fde047;">${q.rem}</span>`}
          </div>
          ${render3DNumberChoices(q.opts, q.ans, "verifyG1U6Simple")}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "equal_sub") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🤝 減法等值配對", { challenge: true })}
          <div class="equation-banner-3d">
            <span>➖ 哪個算式的答案跟 <b style="color:#fde047;">${q.a1} － ${q.b1}</b> 一模一樣？</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:12px; margin:12px 0;">
            ${q.choices.map(c => `
              <button onclick="verifyG1U8Choice(${c.ok}, '${c.expr}', ${c.val}, this)" class="num-3d-card no-zy" style="min-height:92px; font-size:1.75rem; font-weight:900;">
                📜 ${c.expr}
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // choose_op
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("📖 故事選算式", { challenge: true })}
        <div class="equation-banner-3d" style="font-size:1.15rem; line-height:1.45;">
          <span>${q.story}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px; max-width:460px; width:100%; margin:10px auto;">
          ${q.choices.map(c => `
            <button onclick="verifyG1U8StoryOp(${c.ok}, '${c.expr}', this)" class="no-zy" style="cursor:pointer; padding:14px 20px; border-radius:20px; border:3.5px solid #fff; background:linear-gradient(90deg,#1e3a8a,#2563eb); color:#fef08a; font-weight:900; font-size:1.55rem; box-shadow:0 5px 0 #0f172a;">
              ✏️ ${c.expr}
            </button>
          `).join("")}
        </div>
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.toggleG1U8Cross = function toggleG1U8Cross(idx) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.crossed[idx]) {
      q.crossed[idx] = false;
      q.crossedCount -= 1;
      sfxClick();
    } else if (q.crossedCount < q.eat) {
      q.crossed[idx] = true;
      q.crossedCount += 1;
      sfxChomp();
    } else {
      sfxWrong();
      speakText(`只需要吃掉 ${q.eat} 個就夠囉！點已劃掉的可以取消！`, "__tts__");
      return;
    }
    window.renderG1U8SubStage();
  };

  window.verifyG1U8Choice = function verifyG1U8Choice(ok, expr, val, btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (ok) {
      addStarReward(2, btnEl);
      showVictoryBanner(`${q.a1}－${q.b1} ＝ ${expr} ＝ ${q.target}！`, "等值減法配對成功！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`${expr} 算出來是 ${val} 喔！再算算 ${q.a1} 減 ${q.b1} 等於多少！`, "__tts__");
    }
  };

  window.verifyG1U8StoryOp = function verifyG1U8StoryOp(ok, expr, btnEl) {
    if (roundLocked) return;
    if (ok) {
      addStarReward(2, btnEl);
      showVictoryBanner(`算式選對了！${expr}！`, "應用題列式滿分！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText("再讀一次故事喔：飛走、吃掉、或是比多比少，應該要用減法喔！", "__tts__");
    }
  };

  // =========================================================================
  // U9: 幾點鐘時鐘塔 (g1_u9_clock) — 4 種變化題型（含超好玩「動手撥時鐘」！）
  // =========================================================================
  window.initG1U9Clock = function initG1U9Clock_v9() {
    const subType = drawSubtype("g1_u9_clock", ["read_clock", "set_clock", "pick_clock", "before_after_hr"], {
      warmupTypes: ["read_clock"],
      challengeTypes: ["set_clock", "pick_clock", "before_after_hr"]
    });

    if (subType === "read_clock") {
      const q = generateUnique("g1_u9_clock", () => {
        const hr = randInt(1, 12);
        const isHalf = Math.random() > 0.45;
        const min = isHalf ? 30 : 0;
        const correctLabel = isHalf ? `${hr}點半` : `${hr}點鐘`;
        const w1 = isHalf ? `${hr}點鐘` : `${hr}點半`;
        const w2 = isHalf ? `${(hr % 12) + 1}點半` : `${(hr % 12) + 1}點鐘`;
        const w3 = isHalf ? `${hr === 1 ? 12 : hr - 1}點半` : `${hr === 1 ? 12 : hr - 1}點鐘`;
        const opts = shuffle(Array.from(new Set([correctLabel, w1, w2, w3])).slice(0, 4));
        return { subType, v9TypeTag: "read_clock", hr, min, isHalf, askAfterOneHour: false, ans: correctLabel, opts };
      }, d => `rc:${d.hr}:${d.min}`);
      currentQuestion = q;
      window.renderG1U9ClockStage();
      speakText(`時鐘塔考驗！紅色短針指著幾、藍色長針指著 ${q.isHalf ? '6 是半點' : '12 是整點'}，現在是幾點？`, q.isHalf ? "g1_u9_now_half" : "g1_u9_now_hour");
      return;
    }

    if (subType === "set_clock") {
      // 動手撥時鐘到目標整點或半點！
      const q = generateUnique("g1_u9_clock", () => {
        const targetHr = randInt(1, 12);
        const targetMin = Math.random() > 0.45 ? 30 : 0;
        const curHr = ((targetHr + randInt(2, 5) - 1) % 12) + 1;
        const curMin = targetMin === 30 ? 0 : 30;
        const label = targetMin === 30 ? `${targetHr}點半` : `${targetHr}點鐘`;
        return { subType, v9TypeTag: "set_clock", v9Interactive: true, v9Challenge: true, targetHr, targetMin, curHr, curMin, label };
      }, d => `sc:${d.targetHr}:${d.targetMin}`);
      currentQuestion = q;
      window.renderG1U9ClockStage();
      speakText(`動手撥時鐘！請按下面按鈕轉動指針，把時鐘調到「${q.label}」，調好後按確認！`, "__tts__");
      return;
    }

    if (subType === "pick_clock") {
      // 三選一時鐘配對！
      const q = generateUnique("g1_u9_clock", () => {
        const hr = randInt(1, 11);
        const isHalf = Math.random() > 0.45;
        const min = isHalf ? 30 : 0;
        const label = isHalf ? `${hr}點半` : `${hr}點鐘`;
        const clocks = shuffle([
          { hr, min, ok: true },
          { hr, min: isHalf ? 0 : 30, ok: false },
          { hr: (hr % 12) + 1, min, ok: false }
        ]);
        return { subType, v9TypeTag: "pick_clock", hr, min, label, clocks };
      }, d => `pc:${d.hr}:${d.min}`);
      currentQuestion = q;
      window.renderG1U9ClockStage();
      speakText(`時鐘找一找！下面三個時鐘裡面，哪一個現在剛好是「${q.label}」呢？`, "__tts__");
      return;
    }

    // before_after_hr: 1 小時前 / 1 小時後生活作息推理
    const q = generateUnique("g1_u9_clock", () => {
      const hr = randInt(2, 11);
      const isAfter = Math.random() > 0.4;
      const ansHr = isAfter ? (hr === 12 ? 1 : hr + 1) : (hr === 1 ? 12 : hr - 1);
      const ans = `${ansHr}點鐘`;
      const opts = shuffle(Array.from(new Set([
        ans,
        `${hr}點鐘`,
        `${isAfter ? (hr - 1) : (hr + 1)}點鐘`,
        `${ansHr}點半`
      ])).slice(0, 4));
      return { subType, v9TypeTag: "before_after_hr", v9Challenge: true, hr, min: 0, isHalf: false, isAfter, askAfterOneHour: isAfter, ans, opts };
    }, d => `ba:${d.hr}:${d.isAfter}`);
    currentQuestion = q;
    window.renderG1U9ClockStage();
    speakText(
      q.isAfter ? `時間魔法題！現在時鐘上是 ${q.hr} 點鐘，請問「再過 1 小時後」會是幾點鐘？` : `時間倒轉題！現在時鐘上是 ${q.hr} 點鐘，請問「1 小時前」是幾點鐘？`,
      q.isAfter ? "g1_u9_after1hr" : "__tts__"
    );
  };

  window.renderG1U9ClockStage = function renderG1U9ClockStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "set_clock") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🕰️ 動手撥時鐘", { interactive: true, challenge: true })}
          <div class="equation-banner-3d">
            <span>⏰ 請把時鐘撥到：<b style="color:#fde047; font-size:1.85rem;">${q.label}</b>！</span>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:18px; flex-wrap:wrap; margin:6px 0;">
            ${renderAnalogClockSVG(q.curHr, q.curMin, 178)}
            <div style="display:flex; flex-direction:column; gap:8px; align-items:center;">
              <div style="font-size:14px; font-weight:900; color:#bae6fd;">👇 點按鈕轉動時鐘指針：</div>
              <div class="no-zy" style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                <button onclick="stepG1DialClock(-30)" class="v9-clock-ctrl-btn">⏪ 倒轉半小時</button>
                <button onclick="stepG1DialClock(30)" class="v9-clock-ctrl-btn">⏩ 順轉半小時</button>
              </div>
              <div class="no-zy" style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                <button onclick="stepG1DialClock(60)" class="v9-clock-ctrl-btn" style="background:linear-gradient(180deg,#7c3aed,#4c1d95);">🕐 ＋1 小時</button>
              </div>
              <button onclick="submitG1DialClock(this)" class="arcade-btn green" style="font-size:1.2rem; padding:9px 28px; border-radius:999px; margin-top:4px;">✅ 撥好了！</button>
            </div>
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "pick_clock") {
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🔍 三選一時鐘配對")}
          <div class="equation-banner-3d">
            <span>🕘 請點出現在是 <b style="color:#fde047; font-size:1.85rem;">${q.label}</b> 的時鐘！</span>
          </div>
          <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap; margin:8px 0;">
            ${q.clocks.map((cl, idx) => `
              <button onclick="pickG1U9ClockCard(${idx}, this)" class="num-3d-card" style="padding:10px; min-width:142px; background:rgba(15,23,42,0.88); border-color:#7dd3fc;">
                ${renderAnalogClockSVG(cl.hr, cl.min, 128)}
              </button>
            `).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // read_clock & before_after_hr
    const bannerTxt = q.subType === "before_after_hr"
      ? (q.isAfter ? "時鐘現在的時間「再過 1 小時後」是幾點？" : "時鐘現在的時間「1 小時前」是幾點？")
      : "看時鐘認時間：現在是幾點？";
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML(q.subType === "before_after_hr" ? "⏳ 1小時前後推理" : "🕘 讀整點與半點", { challenge: q.subType === "before_after_hr" })}
        <div class="equation-banner-3d"><span>🕘 ${bannerTxt}</span></div>
        <div style="display:flex; justify-content:center; align-items:center; gap:18px; flex-wrap:wrap; margin:6px 0;">
          ${renderAnalogClockSVG(q.hr, q.min, 178)}
          <div style="background:rgba(15,23,42,0.82); border:3px solid #fde047; border-radius:20px; padding:10px 16px; max-width:230px; font-size:15px; font-weight:900; line-height:1.5; color:#e2e8f0;">
            <div>🔴 <span style="color:#fca5a5;">紅短針</span>＝看幾點</div>
            <div>🔵 <span style="color:#93c5fd;">藍長針</span>：指 12 整點、指 6 半點</div>
          </div>
        </div>
        ${render3DNumberChoices(q.opts, q.ans, "verifyG1U9ClockAnswer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.stepG1DialClock = function stepG1DialClock(deltaMin) {
    if (roundLocked || !currentQuestion) return;
    sfxPop();
    const q = currentQuestion;
    let totalMin = (q.curHr % 12) * 60 + q.curMin + deltaMin;
    while (totalMin < 0) totalMin += 720;
    totalMin %= 720;
    const newH = Math.floor(totalMin / 60);
    q.curHr = newH === 0 ? 12 : newH;
    q.curMin = totalMin % 60;
    window.renderG1U9ClockStage();
  };

  window.submitG1DialClock = function submitG1DialClock(btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.curHr === q.targetHr && q.curMin === q.targetMin) {
      addStarReward(2, btnEl);
      showVictoryBanner(`撥對了！剛好是 ${q.label}！`, "你是時鐘小大師！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      const curLabel = q.curMin === 30 ? `${q.curHr}點半` : `${q.curHr}點鐘`;
      speakText(`你目前撥到的是 ${curLabel}，題目要的是「${q.label}」喔！再轉轉看！`, "__tts__");
    }
  };

  window.pickG1U9ClockCard = function pickG1U9ClockCard(idx, btnEl) {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    const cl = q.clocks[idx];
    if (cl && cl.ok) {
      addStarReward(2, btnEl);
      showVictoryBanner(`找到了！就是 ${q.label}！`, "紅短針和藍長針都看準了！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      if (btnEl) { btnEl.classList.add("wrong-shake"); btnEl.style.opacity = "0.45"; }
      speakText(`那個時鐘不是 ${q.label} 喔！再看看紅色短針和藍色長針的位置！`, "hint_clock_g1");
    }
  };

  // =========================================================================
  // 湊十披薩烤爐 (g1_pizza) — 3 種變化題型 + 洗牌選項！
  // =========================================================================
  window.initG1Pizza = function initG1Pizza_v9() {
    const subType = drawSubtype("g1_pizza", ["ten_frame_pick", "tap_to_ten", "pair_to_ten"], {
      warmupTypes: ["ten_frame_pick"],
      challengeTypes: ["tap_to_ten", "pair_to_ten"]
    });

    if (subType === "ten_frame_pick") {
      const q = generateUnique("g1_pizza", () => {
        const have = randInt(1, 8);
        const need = 10 - have;
        const opts = buildNumberOptions(need, [need - 1, need + 1, need - 2, need + 2], 4, { min: 1, max: 9 });
        return { subType, v9TypeTag: "ten_frame_pick", have, need, opts };
      }, d => `tf:${d.have}`);
      currentQuestion = q;
      window.renderG1PizzaStage();
      speakText(`湊十點心烤爐！10 格烤盤裡已經有 ${q.have} 個甜甜圈，還要再放幾個才能湊滿 10 個？`, "g1_pizza_intro");
      return;
    }

    if (subType === "tap_to_ten") {
      const q = generateUnique("g1_pizza", () => {
        const have = randInt(2, 8);
        const need = 10 - have;
        return { subType, v9TypeTag: "tap_to_ten", v9Interactive: true, have, need, added: 0, phase: "place", opts: buildNumberOptions(need, [need - 1, need + 1, have, 10 - need + 2], 4, { min: 1, max: 9 }) };
      }, d => `tt:${d.have}`);
      currentQuestion = q;
      window.renderG1PizzaStage();
      speakText(`動手烤甜甜圈！請點選烤盤裡的空格把甜甜圈擺滿 10 個，再選出剛剛放了幾個！`, "__tts__");
      return;
    }

    // pair_to_ten: 從 5 張牌中點 2 張湊成 10！
    const q = generateUnique("g1_pizza", () => {
      const a = randInt(1, 4);
      const b = 10 - a;
      const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== a && x !== b));
      const pickedOthers = [];
      for (const x of others) {
        if (pickedOthers.length >= 3) break;
        if (pickedOthers.every(y => y + x !== 10) && x + a !== 10 && x + b !== 10) {
          pickedOthers.push(x);
        }
      }
      const cards = shuffle([a, b, ...pickedOthers]).map((val, id) => ({ id, val }));
      return { subType, v9TypeTag: "pair_to_ten", v9Interactive: true, v9Challenge: true, total: 10, cards, pickedIds: [] };
    }, d => `p10:${d.cards.map(c => c.val).sort().join(",")}`);
    currentQuestion = q;
    window.renderG1PizzaStage();
    speakText("湊十好朋友連連看！從下面卡片中點出「兩張合起來等於 10」的好朋友！", "__tts__");
  };

  window.renderG1PizzaStage = function renderG1PizzaStage_v9() {
    const q = currentQuestion;
    const mount = document.getElementById("gameInteractiveMount");
    if (!mount || !q) return;

    if (q.subType === "pair_to_ten") {
      const pVals = q.pickedIds.map(id => q.cards.find(c => c.id === id).val);
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🃏 湊十好朋友配對", { interactive: true, challenge: true })}
          <div class="equation-banner-3d">
            <span>🍕 點出【2 張卡片】合起來剛好是 <b style="color:#fde047; font-size:1.95rem;">10</b>！</span>
          </div>
          <div style="text-align:center; font-size:1.35rem; font-weight:900; color:#fef08a; margin:6px 0;">
            ${pVals[0] ?? '？'} ＋ ${pVals[1] ?? '？'} ＝ 10
          </div>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin:8px 0;">
            ${q.cards.map(c => {
              const sel = q.pickedIds.includes(c.id);
              return `<button onclick="tapG1U4PairCard(${c.id}, this)" class="v9-pair-card no-zy ${sel ? 'selected' : ''}">${c.val}</button>`;
            }).join("")}
          </div>
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    if (q.subType === "tap_to_ten") {
      const filledTotal = q.have + q.added;
      mount.innerHTML = `
        <div class="stage-card-3d">
          ${renderTypeBadgeHTML("🍩 動手擺滿十格烤盤", { interactive: true })}
          <div class="equation-banner-3d">
            <span>🍩 ${q.have} ＋ <span class="eq-unknown-box">${q.phase === 'answer' ? '？' : q.added}</span> ＝ 10</span>
          </div>
          <div style="max-width:520px; margin:8px auto; background:linear-gradient(180deg,#78350f,#451a03); border:4px solid #fde047; border-radius:22px; padding:10px;">
            <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:8px;">
              ${Array.from({ length: 10 }).map((_, i) => {
                if (i < q.have) return `<div style="background:rgba(56,189,248,0.25); border:3px solid #38bdf8; border-radius:14px; padding:5px; display:flex; align-items:center; justify-content:center;">${sprite3D("donut", 42, "")}</div>`;
                if (i < filledTotal) return `<div style="background:rgba(250,204,21,0.3); border:3px solid #fde047; border-radius:14px; padding:5px; display:flex; align-items:center; justify-content:center;">${sprite3D("cake", 42, "toy-3d-bounce")}</div>`;
                return `<div onclick="tapG1PizzaSlot()" style="cursor:pointer; background:rgba(255,255,255,0.08); border:3px dashed #fde047; border-radius:14px; min-height:54px; display:flex; align-items:center; justify-content:center; color:#fde047; font-weight:900;">➕放</div>`;
              }).join("")}
            </div>
          </div>
          ${q.phase === "answer"
            ? `<div style="text-align:center; font-size:15px; font-weight:900; color:#fde047;">烤盤滿 10 格囉！你剛剛放進了幾個草莓蛋糕？</div>${render3DNumberChoices(q.opts, q.need, "verifyG1PizzaAnswer")}`
            : `<div style="text-align:center; font-size:14.5px; font-weight:900; color:#bae6fd;">👆 點選「➕放」空格把烤盤擺滿 10 格！</div>`}
        </div>
      `;
      if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
      return;
    }

    // ten_frame_pick
    mount.innerHTML = `
      <div class="stage-card-3d">
        ${renderTypeBadgeHTML("🍕 十格烤盤湊十")}
        <div class="equation-banner-3d">
          ${sprite3D("donut", 36, "")}
          <span>${q.have} ＋ <span class="eq-unknown-box">？</span> ＝ 10</span>
        </div>
        <div style="max-width:520px; margin:8px auto; background:linear-gradient(180deg,#78350f,#451a03); border:4px solid #fde047; border-radius:22px; padding:12px;">
          <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:8px;">
            ${Array.from({ length: 10 }).map((_, i) => i < q.have
              ? `<div style="background:rgba(56,189,248,0.25); border:3px solid #38bdf8; border-radius:14px; padding:5px; display:flex; align-items:center; justify-content:center;">${sprite3D("donut", 42, "toy-3d-float")}</div>`
              : `<div class="pizza-empty-slot" style="background:rgba(255,255,255,0.06); border:3px dashed #94a3b8; border-radius:14px; min-height:54px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-weight:900;">空位</div>`
            ).join("")}
          </div>
        </div>
        ${render3DNumberChoices(q.opts, q.need, "verifyG1PizzaAnswer")}
      </div>
    `;
    if (typeof annotateZhuyinInElement === "function") annotateZhuyinInElement(mount);
  };

  window.tapG1PizzaSlot = function tapG1PizzaSlot() {
    if (roundLocked || !currentQuestion) return;
    const q = currentQuestion;
    if (q.have + q.added >= 10) return;
    sfxPop();
    q.added += 1;
    if (q.have + q.added >= 10) {
      q.phase = "answer";
      speakText("烤盤剛好湊滿 10 個囉！你剛剛放進了幾個草莓蛋糕？請點下面的數字！", "__tts__");
    }
    window.renderG1PizzaStage();
  };

  // 升級 g1_bowling 與 g1_climb：不劇透答案 + 防重複 + 洗牌選項 + 逆向變化題！
  const _origInitG1Bowling = window.initG1Bowling;
  window.initG1Bowling = function initG1Bowling_v9() {
    const prevSuppress = window.__suppressAutoSpeakDuringCurtain;
    window.__suppressAutoSpeakDuringCurtain = true;
    generateUnique("g1_bowling", () => {
      _origInitG1Bowling();
      if (currentQuestion) {
        currentQuestion.opts = buildNumberOptions(currentQuestion.standing, [currentQuestion.standing - 1, currentQuestion.standing + 1, currentQuestion.knocked, currentQuestion.totalPins], 4, { min: 1, max: 10 });
        currentQuestion.v9Interactive = true;
      }
      return currentQuestion;
    }, d => `bw:${d.totalPins}:${d.knocked}`, 10);
    window.__suppressAutoSpeakDuringCurtain = prevSuppress;
    renderG1BowlingStage();
    if (!prevSuppress && typeof speakCurrentStageQuestionNow === "function") speakCurrentStageQuestionNow();
  };

  window.confirmG1Climb = function confirmG1Climb_v9(btnEl) {
    if (roundLocked) return;
    const q = currentQuestion;
    if (q.curFloor === q.targetFloor) {
      addStarReward(2, btnEl);
      showVictoryBanner(`${q.startFloor} ${q.isUp ? '＋' : '－'} ${q.moveFloors} ＝ ${q.targetFloor} 樓！`, "電梯開門找到寶箱囉！");
    } else {
      recordWrongAttempt();
      sfxWrong();
      // 絕不直接報出正確樓層答案！溫柔引導自己再算一次
      speakText(`現在停在 ${q.curFloor} 樓喔！再從 ${q.startFloor} 樓往${q.isUp ? '上數' : '下數'} ${q.moveFloors} 層樓，慢慢移動電梯試試看！`, "__tts__");
    }
  };
})();
