/* =========================================================
   players.js - Players Page Logic
   Works with playerees.html
   Expected IDs (recommended):
   - #nameInput
   - #addBtn
   - #randomBtn
   - #playersList
   - #startBtn
   - #toast #toastTitle #toastText #toastBtn (optional)
   ========================================================= */

(() => {
  const FG = window.FG;

  // If your HTML uses different IDs, code still tries best.
  const els = {
    nameInput: document.getElementById("nameInput"),
    addBtn: document.getElementById("addBtn"),
    randomBtn: document.getElementById("randomBtn"),
    list: document.getElementById("playersList"),
    startBtn: document.getElementById("startBtn"),
    backBtn: document.getElementById("backBtn"),
  };

  function normalizeName(n){
    return String(n || "").trim().replace(/\s+/g, " ").slice(0, 18);
  }

  function createPlayer(name){
    return {
      id: FG.uid(),
      name: name,
      avatar: FG.pickAvatar(),
      colorIndex: FG.pickColorIndex(),
      createdAt: Date.now(),
    };
  }

  function render(){
    const players = FG.getPlayers();
    if (!els.list) return;

    if (!players.length) {
      els.list.innerHTML = `<div class="item pop"><div class="itemLeft">
        <div class="avatar" style="background:rgba(255,255,255,.06)">🙂</div>
        <div><div class="name">مفيش لاعبين لسه</div><span class="meta">ضيف 2 لاعبين أو أكتر</span></div>
      </div><span class="scoreTag">✨</span></div>`;
      return;
    }

    els.list.innerHTML = "";
    players.forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "item pop";

      const bg = FG.GRADIENTS[p.colorIndex ?? (idx % FG.GRADIENTS.length)];

      row.innerHTML = `
        <div class="itemLeft">
          <div class="avatar" style="background:${bg};">${FG.escapeHTML(p.avatar || "🙂")}</div>
          <div style="min-width:0">
            <div class="name">${FG.escapeHTML(p.name)}</div>
            <span class="meta">لاعب رقم ${idx+1}</span>
          </div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="pill" data-act="avatar" data-id="${p.id}">🎭</button>
          <button class="pill" data-act="color" data-id="${p.id}">🎨</button>
          <button class="pill" data-act="del" data-id="${p.id}">🗑️</button>
        </div>
      `;
      els.list.appendChild(row);
    });
  }

  function addPlayer(){
    const name = normalizeName(els.nameInput ? els.nameInput.value : "");
    if (!name) {
      FG.toast("اكتب اسم", "اكتب اسم اللاعب الأول ✍️");
      return;
    }

    const players = FG.getPlayers();
    if (players.some(p => p.name === name)) {
      FG.toast("الاسم موجود", "غيّر الاسم شوية 😄");
      return;
    }

    players.push(createPlayer(name));
    FG.setPlayers(players);

    // ensure scores contain entry
    const scores = FG.getScores();
    const last = players[players.length - 1];
    scores[last.id] = Number(scores[last.id] || 0);
    FG.setScores(scores);

    if (els.nameInput) els.nameInput.value = "";
    FG.toast("✅ تمام", "اتضاف لاعب جديد!");
    render();
  }

  function addRandomPlayer(){
    const defaults = ["ماما","بابا","أحمد","سارة","كريم","مريم","نورا","عمر","ليلى","حسن","يوسف","سلمى"];
    const players = FG.getPlayers();
    const base = defaults[Math.floor(Math.random() * defaults.length)];
    let name = base;
    let i = 2;
    while (players.some(p => p.name === name)) {
      name = base + " " + i;
      i++;
    }
    players.push(createPlayer(name));
    FG.setPlayers(players);

    const scores = FG.getScores();
    scores[players[players.length - 1].id] = 0;
    FG.setScores(scores);

    FG.toast("🎲 لاعب عشوائي", `اتضاف: ${name}`);
    render();
  }

  function handleListClick(e){
    const btn = e.target.closest("button");
    if (!btn) return;

    const act = btn.dataset.act;
    const id = btn.dataset.id;
    if (!act || !id) return;

    const players = FG.getPlayers();
    const idx = players.findIndex(p => p.id === id);
    if (idx < 0) return;

    if (act === "del") {
      const ok = confirm(`هتمسح اللاعب: ${players[idx].name}. متأكد؟`);
      if (!ok) return;
      const removed = players.splice(idx, 1)[0];
      FG.setPlayers(players);

      // remove score entry
      const scores = FG.getScores();
      delete scores[removed.id];
      FG.setScores(scores);

      FG.toast("🗑️ تم", "اتمسح اللاعب");
      render();
      return;
    }

    if (act === "avatar") {
      players[idx].avatar = FG.pickAvatar();
      FG.setPlayers(players);
      FG.toast("🎭 أفاتار", "اتغيّر الأفاتار!");
      render();
      return;
    }

    if (act === "color") {
      players[idx].colorIndex = FG.pickColorIndex();
      FG.setPlayers(players);
      FG.toast("🎨 لون", "اتغيّر اللون!");
      render();
      return;
    }
  }

  function startGame(){
    const players = FG.getPlayers();
    if (players.length < 2) {
      FG.toast("لازم 2+", "ضيف لاعبين أكتر عشان اللعب يكون ممتع.");
      return;
    }

    // reset round counters but keep players
    FG.resetScores();
    FG.setTurn(0);
    FG.setTurnCount(0);

    // go select mode
    FG.go("mode");
  }

  // Wire
  if (els.addBtn) els.addBtn.addEventListener("click", addPlayer);
  if (els.randomBtn) els.randomBtn.addEventListener("click", addRandomPlayer);
  if (els.list) els.list.addEventListener("click", handleListClick);
  if (els.startBtn) els.startBtn.addEventListener("click", startGame);

  if (els.nameInput) {
    els.nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addPlayer();
    });
  }

  if (els.backBtn) els.backBtn.addEventListener("click", () => history.length > 1 ? history.back() : FG.go("home"));

  // Initial render
  render();
})();
