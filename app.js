/* =========================================================
   app.js - Core Engine (No modules, global FG)
   ========================================================= */

(() => {
  const FG = (window.FG = window.FG || {});

  // ---------- Keys ----------
  FG.KEYS = {
    SETTINGS: "familyGameSettings_v1",
    PLAYERS: "familyPlayers",
    SCORES: "familyScores",
    TURN: "familyTurn",
    TURNCOUNT: "familyTurnCountInRound_v1",
    ROUND: "familyRoundState",
    SEEN: "familySeenQuestions_v1",
    STATS: "familyGameStats_v1",
    BEST: "familyBestTotal_v1",
    IMPOSTER: "imposterState_v1",
  };
  

  // ---------- Pages ----------
  FG.PAGES = {
    home: "index.html",
    players: "playerees.html", // <-- your filename
    mode: "mode.html",
    game: "game.html",
    result: "result.html",
    settings: "settings.html",
    howto: "howto.html",
    stats: "stats.html",
    offline: "offline.html",
    imposterSetup: "imposter_setup.html",
imposterReveal: "imposter_reveal.html",
imposterQuestions: "imposter_questions.html",
imposterVote: "imposter_vote.html",
imposterGuess: "imposter_guess.html",
imposterResult: "imposter_result.html",
  };
  

  // ---------- Utils ----------
  FG.$ = (s) => document.querySelector(s);

  FG.escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));

  FG.clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  FG.safeJSON = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    } catch (e) {
      return fallback;
    }
  };

  FG.saveJSON = (key, val) => localStorage.setItem(key, JSON.stringify(val));

  FG.uid = () =>
    "p_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);

  FG.nowISODate = () => new Date().toISOString().slice(0, 10);

  // ---------- Settings ----------
  FG.getSettings = () => FG.safeJSON(FG.KEYS.SETTINGS, { sound: true, vibrate: true });
  FG.setSettings = (patch) => {
    const s = FG.getSettings();
    const n = { ...s, ...patch };
    FG.saveJSON(FG.KEYS.SETTINGS, n);
    return n;
  };

  FG.vibrate = (ms = 18) => {
    const s = FG.getSettings();
    if (!s.vibrate) return;
    if (navigator.vibrate) navigator.vibrate(ms);
  };

  // ---------- Toast ----------
  let toastTimer = null;
  FG.toast = (title, text, ms = 2300) => {
    const el = document.getElementById("toast");
    const t1 = document.getElementById("toastTitle");
    const t2 = document.getElementById("toastText");
    const btn = document.getElementById("toastBtn");

    if (!el || !t1 || !t2) {
      // fallback
      console.log("[Toast]", title, text);
      return;
    }

    t1.textContent = title || "رسالة";
    t2.textContent = text || "";
    el.classList.add("show");

    if (btn && !btn.__wired) {
      btn.__wired = true;
      btn.addEventListener("click", () => el.classList.remove("show"));
    }

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  };

  // ---------- Navigation ----------
  FG.go = (pageKeyOrUrl) => {
    FG.vibrate(12);
    const url = FG.PAGES[pageKeyOrUrl] || pageKeyOrUrl;
    window.location.href = url;
  };

  // ---------- Players ----------
  FG.getPlayers = () => FG.safeJSON(FG.KEYS.PLAYERS, []);
  FG.setPlayers = (arr) => FG.saveJSON(FG.KEYS.PLAYERS, Array.isArray(arr) ? arr : []);

  FG.ensurePlayers = () => {
    const players = FG.getPlayers();
    if (!Array.isArray(players) || players.length < 2) {
      FG.toast("لازم لاعبين", "ضيف لاعبين الأول 👨‍👩‍👧‍👦");
      setTimeout(() => FG.go("players"), 500);
      return false;
    }
    return true;
  };

  // ---------- Scores ----------
  FG.getScores = () => FG.safeJSON(FG.KEYS.SCORES, {});
  FG.setScores = (obj) => FG.saveJSON(FG.KEYS.SCORES, obj || {});

  FG.scoreOf = (playerId) => Number(FG.getScores()[playerId] || 0);

  FG.addScore = (playerId, delta) => {
    const scores = FG.getScores();
    scores[playerId] = Number(scores[playerId] || 0) + Number(delta || 0);
    FG.setScores(scores);
    return scores[playerId];
  };

  FG.resetScores = () => {
    const players = FG.getPlayers();
    const scores = {};
    players.forEach((p) => (scores[p.id] = 0));
    FG.setScores(scores);
  };

  // ---------- Round state ----------
  FG.getRound = () =>
    FG.safeJSON(FG.KEYS.ROUND, {
      mode: "laugh",
      roundNo: 1,
      turnsPerPlayer: 3,
      startedAt: null,
    });

  FG.setRound = (patch) => {
    const r = FG.getRound();
    const n = { ...r, ...patch };
    FG.saveJSON(FG.KEYS.ROUND, n);
    return n;
  };

  FG.getTurn = () => parseInt(localStorage.getItem(FG.KEYS.TURN) || "0", 10);
  FG.setTurn = (n) => localStorage.setItem(FG.KEYS.TURN, String(n));

  FG.getTurnCount = () => parseInt(localStorage.getItem(FG.KEYS.TURNCOUNT) || "0", 10);
  FG.setTurnCount = (n) => localStorage.setItem(FG.KEYS.TURNCOUNT, String(n));

  // ---------- Stats ----------
  FG.getStats = () =>
    FG.safeJSON(FG.KEYS.STATS, {
      totalRounds: 0,
      lastPlayedISO: null,
      lastWinnerId: null,
      lastMode: null,
    });

  FG.setStats = (patch) => {
    const s = FG.getStats();
    const n = { ...s, ...patch };
    FG.saveJSON(FG.KEYS.STATS, n);
    return n;
  };

  FG.updateBestTotal = () => {
    const players = FG.getPlayers();
    const scores = FG.getScores();
    const now = players.reduce((sum, p) => sum + Number(scores[p.id] || 0), 0);
    const best = parseInt(localStorage.getItem(FG.KEYS.BEST) || "0", 10);
    const newBest = Math.max(best, now);
    localStorage.setItem(FG.KEYS.BEST, String(newBest));
    return { now, best: newBest };
  };

  // ---------- Colors + Avatars ----------
  FG.GRADIENTS = [
    "linear-gradient(135deg, rgba(124,58,237,.95), rgba(34,211,238,.85))",
    "linear-gradient(135deg, rgba(251,191,36,.95), rgba(251,113,133,.88))",
    "linear-gradient(135deg, rgba(34,197,94,.92), rgba(34,211,238,.80))",
    "linear-gradient(135deg, rgba(59,130,246,.95), rgba(34,211,238,.85))",
    "linear-gradient(135deg, rgba(236,72,153,.92), rgba(251,191,36,.80))",
    "linear-gradient(135deg, rgba(168,85,247,.92), rgba(251,113,133,.82))",
  ];

  FG.AVATARS = ["🙂","😄","😎","🤩","🧠","😂","👑","🐱","🐶","🦁","🐯","🐼","🐸","🦊","🐵","🦄","🐙","🐧","🦋","🌟","⚡","🔥","🍀","🍉","🍕","🎮","🎯","🏆","🎭","🎤"];

  FG.pickAvatar = () => FG.AVATARS[Math.floor(Math.random() * FG.AVATARS.length)];

  FG.pickColorIndex = () => Math.floor(Math.random() * FG.GRADIENTS.length);

  // ---------- Helpers: sort players by score ----------
  FG.sortedPlayers = () => {
    const players = FG.getPlayers();
    const scores = FG.getScores();
    return players
      .map((p) => ({ p, pts: Number(scores[p.id] || 0) }))
      .sort((a, b) => b.pts - a.pts);
  };

  // ---------- Seed defaults if empty ----------
  FG.bootstrap = () => {
    const s = FG.getSettings();
    if (typeof s.sound !== "boolean" || typeof s.vibrate !== "boolean") {
      FG.setSettings({ sound: true, vibrate: true });
    }
    // ensure seen store
    const seen = FG.safeJSON(FG.KEYS.SEEN, { think: [], laugh: [], act: [], family: [] });
    FG.saveJSON(FG.KEYS.SEEN, seen);
  };

  FG.bootstrap();
})();
