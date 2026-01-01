/* =========================================================
   game.js - Gameplay Loop
   This file is resilient: if some IDs are missing, it still runs.
   Recommended IDs in game.html:
   - #playerAvatar, #playerName, #turnLabel
   - #challengeText, #challengePillPts, #challengePillTime
   - #progressBar (span inside .progress)
   - #btnSuccess, #btnFail, #btnSkip, #btnNext, #btnScoreboard, #btnEnd
   - #scoreboardList (optional)
   ========================================================= */

(() => {
  const FG = window.FG;
  if (!FG.ensurePlayers()) return;

  const players = FG.getPlayers();
  const round = FG.getRound();

  // ---------- Bind elements ----------
  const el = {
    playerAvatar: document.getElementById("playerAvatar"),
    playerName: document.getElementById("playerName"),
    turnLabel: document.getElementById("turnLabel"),

    challengeText: document.getElementById("challengeText"),
    pillPts: document.getElementById("challengePillPts"),
    pillTime: document.getElementById("challengePillTime"),

    progressFill: document.querySelector(".progress > span") || document.getElementById("progressBar"),

    btnSuccess: document.getElementById("btnSuccess"),
    btnFail: document.getElementById("btnFail"),
    btnSkip: document.getElementById("btnSkip"),
    btnNext: document.getElementById("btnNext"),
    btnScoreboard: document.getElementById("btnScoreboard"),
    btnEnd: document.getElementById("btnEnd"),

    scoreboardList: document.getElementById("scoreboardList"),
  };

  // If game.html doesn't have a proper UI, inject a minimal one
  function ensureMinimalUI(){
    const hasCore = el.challengeText && el.btnSuccess && el.btnFail;
    if (hasCore) return;

    document.body.innerHTML = `
      <main class="app" dir="rtl" lang="ar">
        <section class="shell">
          <header class="topbar">
            <div class="brand">
              <div class="mark">🎮</div>
              <div class="brandText">
                <b>تحدّي العيلة</b>
                <small id="turnLabel">—</small>
              </div>
            </div>
            <button class="iconBtn" id="btnEnd">🏁</button>
          </header>

          <section class="card">
            <div class="item">
              <div class="itemLeft">
                <div class="avatar" id="playerAvatar" style="background:rgba(255,255,255,.06)">🙂</div>
                <div style="min-width:0">
                  <div class="name" id="playerName">لاعب</div>
                  <span class="meta">دوره دلوقتي</span>
                </div>
              </div>
              <span class="pill" id="challengePillPts">⭐ 0</span>
            </div>

            <div class="challenge">
              <div class="challengeTitle">
                <b>التحدّي</b>
                <span class="pill" id="challengePillTime">⏱️ —</span>
              </div>
              <div class="challengeText" id="challengeText">—</div>
              <div class="challengeMeta">
                <span class="pill">وضع: <span id="modePill">${round.mode}</span></span>
              </div>
            </div>

            <div class="progress"><span id="progressBar"></span></div>

            <div class="rowActions">
              <button class="btnGhost" id="btnSkip">⏭️ تخطي</button>
              <button class="btnGhost" id="btnFail">❌ فشل</button>
            </div>

            <button class="btnPrimary" id="btnSuccess">✅ نجح (خد نقاط)</button>
            <button class="btnGhost" id="btnNext">➡️ سؤال جديد</button>

            <div class="toast" id="toast">
              <div><b id="toastTitle">رسالة</b><span id="toastText">تفاصيل</span></div>
              <button id="toastBtn">تمام</button>
            </div>
          </section>
        </section>
      </main>
    `;

    // rebind
    el.playerAvatar = document.getElementById("playerAvatar");
    el.playerName = document.getElementById("playerName");
    el.turnLabel = document.getElementById("turnLabel");
    el.challengeText = document.getElementById("challengeText");
    el.pillPts = document.getElementById("challengePillPts");
    el.pillTime = document.getElementById("challengePillTime");
    el.progressFill = document.getElementById("progressBar");
    el.btnSuccess = document.getElementById("btnSuccess");
    el.btnFail = document.getElementById("btnFail");
    el.btnSkip = document.getElementById("btnSkip");
    el.btnNext = document.getElementById("btnNext");
    el.btnEnd = document.getElementById("btnEnd");
  }

  ensureMinimalUI();

  // ---------- Round maths ----------
  const turnsPerPlayer = Number(round.turnsPerPlayer || 3);
  const totalTurns = players.length * turnsPerPlayer;

  function currentTurnIndex(){
    return FG.getTurn(); // 0..totalTurns-1
  }

  function currentPlayer(){
    const t = currentTurnIndex();
    const idx = t % players.length;
    return players[idx];
  }

  function progressPct(){
    const t = currentTurnIndex();
    return FG.clamp(Math.round(((t) / totalTurns) * 100), 0, 100);
  }

  // ---------- Timer (optional) ----------
  let timerId = null;
  let timerLeft = 0;

  function stopTimer(){
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function startTimer(seconds){
    stopTimer();
    timerLeft = Number(seconds || 0);
    if (!timerLeft || timerLeft <= 0) {
      if (el.pillTime) el.pillTime.textContent = "⏱️ —";
      return;
    }
    if (el.pillTime) el.pillTime.textContent = `⏱️ ${timerLeft}s`;

    timerId = setInterval(() => {
      timerLeft--;
      if (el.pillTime) el.pillTime.textContent = `⏱️ ${Math.max(0,timerLeft)}s`;
      if (timerLeft <= 0) {
        stopTimer();
        FG.toast("⏰ وقتك خلص", "اختار نجح/فشل أو خد سؤال جديد");
        FG.vibrate(35);
      }
    }, 1000);
  }

  // ---------- Challenge ----------
  let currentQ = null;

  function renderPlayerUI(){
    const p = currentPlayer();
    const idx = currentTurnIndex();
    const roundNo = round.roundNo || 1;

    if (el.playerName) el.playerName.textContent = p.name;
    if (el.playerAvatar) {
      el.playerAvatar.textContent = p.avatar || "🙂";
      el.playerAvatar.style.background = FG.GRADIENTS[p.colorIndex ?? (idx % FG.GRADIENTS.length)];
    }

    if (el.turnLabel) {
      el.turnLabel.textContent = `الجولة ${roundNo} — دور رقم ${idx+1} من ${totalTurns}`;
    }

    if (el.progressFill) {
      const pct = FG.clamp(Math.round(((idx) / totalTurns) * 100), 0, 100);
      el.progressFill.style.width = pct + "%";
    }
  }

  function renderChallenge(q){
    currentQ = q;
    if (el.challengeText) el.challengeText.textContent = q.text;

    if (el.pillPts) el.pillPts.textContent = `⭐ ${q.pts || 0}`;
    startTimer(q.time || 0);
  }

  function nextChallenge(){
    const mode = round.mode || "laugh";
    const q = FG.pickQuestion(mode);
    renderChallenge(q);
    FG.toast("🎲 تحدي جديد", "يلا نبدأ!");
  }

  // ---------- Scoreboard (optional) ----------
  function renderScoreboard(){
    if (!el.scoreboardList) return;

    const sorted = FG.sortedPlayers();
    el.scoreboardList.innerHTML = "";

    sorted.forEach((row, i) => {
      const div = document.createElement("div");
      div.className = "item pop";
      div.innerHTML = `
        <div class="itemLeft">
          <div class="avatar" style="background:${FG.GRADIENTS[row.p.colorIndex ?? (i%FG.GRADIENTS.length)]}">${FG.escapeHTML(row.p.avatar||"🙂")}</div>
          <div style="min-width:0">
            <div class="name">${i===0?"🥇":(i===1?"🥈":(i===2?"🥉":"⭐"))} ${FG.escapeHTML(row.p.name)}</div>
            <span class="meta">ترتيب ${i+1}</span>
          </div>
        </div>
        <div class="scoreTag">⭐ ${row.pts}</div>
      `;
      el.scoreboardList.appendChild(div);
    });
  }

  // ---------- Turn advancement ----------
  function advanceTurn(){
    stopTimer();

    let t = FG.getTurn();
    t++;
    FG.setTurn(t);

    // if round ended
    if (t >= totalTurns) {
      endRound();
      return;
    }

    renderPlayerUI();
    nextChallenge();
    renderScoreboard();
  }

  function award(points){
    const p = currentPlayer();
    FG.addScore(p.id, points);
    FG.toast("⭐ نقاط", `${p.name} خد ${points} نقطة!`);
    FG.vibrate(18);
    renderScoreboard();
    advanceTurn();
  }

  function fail(){
    FG.toast("❌ تمام", "ولا يهمك… الجولة الجاية!");
    FG.vibrate(12);
    advanceTurn();
  }

  function skip(){
    FG.toast("⏭️ تخطي", "خدنا تحدي جديد لنفس اللاعب");
    FG.vibrate(10);
    nextChallenge();
  }

  function endRound(){
    stopTimer();

    // update best + stats
    const sorted = FG.sortedPlayers();
    const winnerId = sorted[0]?.p?.id || null;

    const s = FG.getStats();
    FG.setStats({
      totalRounds: (s.totalRounds || 0) + 1,
      lastPlayedISO: FG.nowISODate(),
      lastWinnerId: winnerId,
      lastMode: round.mode || null,
    });

    FG.updateBestTotal();

    FG.toast("🏁 نهاية الجولة", "هنروح للنتايج…");
    setTimeout(() => FG.go("result"), 350);
  }

  // ---------- Wire buttons ----------
  if (el.btnSuccess) el.btnSuccess.addEventListener("click", () => award(Number(currentQ?.pts || 2)));
  if (el.btnFail) el.btnFail.addEventListener("click", fail);
  if (el.btnSkip) el.btnSkip.addEventListener("click", skip);
  if (el.btnNext) el.btnNext.addEventListener("click", nextChallenge);
  if (el.btnEnd) el.btnEnd.addEventListener("click", () => {
    const ok = confirm("هتنهي الجولة وتروح للنتايج. متأكد؟");
    if (!ok) return;
    endRound();
  });
  if (el.btnScoreboard) el.btnScoreboard.addEventListener("click", renderScoreboard);

  // ---------- Init ----------
  function init(){
    // ensure scores exist for all players
    const scores = FG.getScores();
    players.forEach(p => { if (scores[p.id] == null) scores[p.id] = 0; });
    FG.setScores(scores);

    // default start
    const t = FG.getTurn();
    if (t < 0 || t > totalTurns) FG.setTurn(0);

    renderPlayerUI();
    nextChallenge();
    renderScoreboard();
    FG.toast("🎉 يلا نلعب", `ابدأ يا ${currentPlayer().name} 😄`);
  }

  init();
})();
