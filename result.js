/* =========================================================
   result.js - Results Page Logic (no confetti here to keep simple)
   Expected IDs:
   - #podium (optional)
   - #list (optional)
   - #bestLabel (optional)
   - #playAgainBtn (optional)
   - #changeModeBtn (optional)
   - #playersBtn (optional)
   - #homeBtn (optional)
   ========================================================= */

(() => {
  const FG = window.FG;

  const els = {
    podium: document.getElementById("podium"),
    list: document.getElementById("list"),
    bestLabel: document.getElementById("bestLabel"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    changeModeBtn: document.getElementById("changeModeBtn"),
    playersBtn: document.getElementById("playersBtn"),
    homeBtn: document.getElementById("homeBtn"),
  };

  function render(){
    const sorted = FG.sortedPlayers();

    // best totals
    const { best, now } = FG.updateBestTotal();
    if (els.bestLabel) els.bestLabel.textContent = `أفضل مجموع: ${best}`;

    // list
    if (els.list) {
      els.list.innerHTML = "";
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
        els.list.appendChild(div);
      });
    }

    // podium (optional)
    if (els.podium) {
      els.podium.innerHTML = "";
      const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
      top3.forEach((row, idx) => {
        const card = document.createElement("div");
        card.className = "item pop";
        card.innerHTML = `
          <div class="itemLeft">
            <div class="avatar" style="background:${FG.GRADIENTS[row.p.colorIndex ?? 0]}">${FG.escapeHTML(row.p.avatar||"🙂")}</div>
            <div style="min-width:0">
              <div class="name">${idx===1?"👑 الأول":"⭐" } ${FG.escapeHTML(row.p.name)}</div>
              <span class="meta">${idx===1?"بطل الجولة":"مركز ضمن التوب"}</span>
            </div>
          </div>
          <div class="scoreTag">⭐ ${row.pts}</div>
        `;
        els.podium.appendChild(card);
      });
    }

    if (now >= best) FG.toast("🏆 رقم قياسي!", "دي أحسن نتيجة مجموع لحد دلوقتي!");
  }

  function playAgain(){
    FG.resetScores();
    FG.setTurn(0);
    FG.setTurnCount(0);
    FG.toast("🔁 جاهزين", "هنختار نوع الجولة...");
    setTimeout(() => FG.go("mode"), 250);
  }

  if (els.playAgainBtn) els.playAgainBtn.addEventListener("click", playAgain);
  if (els.changeModeBtn) els.changeModeBtn.addEventListener("click", () => FG.go("mode"));
  if (els.playersBtn) els.playersBtn.addEventListener("click", () => FG.go("players"));
  if (els.homeBtn) els.homeBtn.addEventListener("click", () => FG.go("home"));

  render();
})();
