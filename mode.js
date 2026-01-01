/* =========================================================
   mode.js - Mode Selection
   Expected HTML: buttons/cards with data-mode
   Example: <div class="modeCard" data-mode="think">...</div>
   ========================================================= */

(() => {
  const FG = window.FG;

  if (!FG.ensurePlayers()) return;

  const container = document.getElementById("modes") || document.body;

  function chooseMode(mode){
    // bump round number
    const prev = FG.getRound();
    const roundNo = Number(prev.roundNo || 0) + 1;

    // You can change turnsPerPlayer here
    const turnsPerPlayer = prev.turnsPerPlayer || 3;

    FG.setRound({
      mode,
      roundNo,
      turnsPerPlayer,
      startedAt: Date.now(),
    });

    FG.setTurn(0);
    FG.setTurnCount(0);

    FG.toast("🎯 تم", "يلا نبدأ الجولة!");
    setTimeout(() => FG.go("game"), 250);
  }

  container.addEventListener("click", (e) => {
    const card = e.target.closest("[data-mode]");
    if (!card) return;
    const mode = card.dataset.mode;
    if (!mode) return;
    chooseMode(mode);
  });

  // optional back/home
  const back = document.getElementById("backBtn");
  if (back) back.addEventListener("click", () => history.length > 1 ? history.back() : FG.go("home"));
})();
