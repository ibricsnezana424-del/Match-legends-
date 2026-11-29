onst SUPABASE_URL = "[https://ixowuvpfowwtsjipmjsy.supabase.co](https://ixowuvpfowwtsjipmjsy.supabase.co)";
const SUPABASE_ANON_KEY = "sb_publishable_W3Jt4pPJNV3RM-7a7JF_tQ_nZX742OX";
const els = {
  who: document.getElementById("who"),
  wins: document.getElementById("wins"),
  status: document.getElementById("status"),
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  authMsg: document.getElementById("auth-msg"),
  btnSignup: document.getElementById("btn-signup"),
  btnLogin: document.getElementById("btn-login"),
  btnLogout: document.getElementById("btn-logout"),
  board: document.getElementById("board"),
  movesEl: document.getElementById("moves"),
  timeEl: document.getElementById("time"),
  btnRestart: document.getElementById("btn-restart"),
  gameMsg: document.getElementById("game-msg"),
  friendsList: document.getElementById("friends-list"),
  friendMsg: document.getElementById("friend-msg"),
  friendEmail: document.getElementById("friend-email"),
  btnAddFriend: document.getElementById("btn-add-friend"),
  chatUser: document.getElementById("chat-user"),
  chatMessages: document.getElementById("chat-messages"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  callStatus: document.getElementById("call-status"),
  localVideo: document.getElementById("localVideo"),
  remoteVideo: document.getElementById("remoteVideo"),
  btnStartCall: document.getElementById("btn-start-call"),
  btnEndCall: document.getElementById("btn-end-call")
};

const WINS_KEY = "match_legends_wins_v1";
const EMOJIS = ["👑", "⚡", "🔥", "💎", "🎯", "🚀", "🍀", "🎵"];
const hasConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const sb = (hasConfig && window.supabase && typeof window.supabase.createClient === "function")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

let currentUser = null;
let cards = [];
let flipped = [];
let matchedCount = 0;
let moves = 0;
let seconds = 0;
let timerId = null;
let lockBoard = false;

function getLocalWins() {
  return Number(localStorage.getItem(WINS_KEY) || 0);
}

function setLocalWins(val) {
  localStorage.setItem(WINS_KEY, String(val));
  if (els.wins) els.wins.textContent = String(val);
}

function setStatus(text) {
  if (els.status) els.status.textContent = text;
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab").forEach((sec) => {
    sec.classList.toggle("active", sec.id === tabName);
  });
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    seconds += 1;
    if (els.timeEl) els.timeEl.textContent = formatTime(seconds);
  }, 1000);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initGame() {
  stopTimer();
  seconds = 0;
  moves = 0;
  matchedCount = 0;
  flipped = [];
  lockBoard = false;
  if (els.movesEl) els.movesEl.textContent = "0";
  if (els.timeEl) els.timeEl.textContent = "00:00";
  if (els.gameMsg) els.gameMsg.textContent = "Pronađi sve parove.";
  if (!els.board) return;

  cards = shuffle([...EMOJIS, ...EMOJIS]).map((symbol, idx) => ({
    id: idx,
    symbol,
    revealed: false,
    matched: false
  }));

  renderBoard();
}

function renderBoard() {
  if (!els.board) return;
  els.board.innerHTML = "";
  cards.forEach((card) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card";
    if (card.revealed || card.matched) btn.classList.add("open");
    if (card.matched) btn.classList.add("matched");
    btn.textContent = (card.revealed || card.matched) ? card.symbol : "★";
    btn.addEventListener("click", () => handleCardClick(card.id));
    els.board.appendChild(btn);
  });
}

function handleCardClick(id) {
  if (lockBoard) return;
  const card = cards[id];
  if (!card || card.revealed || card.matched) return;

  if (!timerId && moves === 0 && matchedCount === 0) {
    startTimer();
  }

  card.revealed = true;
  flipped.push(card);
  renderBoard();

  if (flipped.length < 2) return;

  moves += 1;
  if (els.movesEl) els.movesEl.textContent = String(moves);

  const [first, second] = flipped;
  flipped = [];

  if (first.symbol === second.symbol) {
    first.matched = true;
    second.matched = true;
    matchedCount += 2;
    renderBoard();

    if (matchedCount === cards.length) {
      stopTimer();
      const nextWins = getLocalWins() + 1;
      setLocalWins(nextWins);
      if (els.gameMsg) {
        els.gameMsg.textContent = `Bravo! Pobeda za ${moves} poteza (${formatTime(seconds)}).`;
      }
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      first.revealed = false;
      second.revealed = false;
      lockBoard = false;
      renderBoard();
    }, 650);
  }
}

function updateAuthUI() {
  if (els.who) {
    els.who.textContent = currentUser
      ? `Prijavljena: ${currentUser.email}`
      : "Nisi prijavljena.";
  }
  if (els.btnLogout) {
    els.btnLogout.style.display = currentUser ? "inline-block" : "none";
  }
  if (sb) {
    setStatus(currentUser ? "Povezano" : "Spreman");
  } else {
    setStatus("Offline");
  }
}

async function handleSignup() {
  if (!sb) {
    if (els.authMsg) els.authMsg.textContent = "Proveri SUPABASE_URL i SUPABASE_ANON_KEY u app.js.";
    return;
  }
  const email = (els.email?.value || "").trim();
  const password = els.password?.value || "";
  if (!email || password.length < 6) {
    if (els.authMsg) els.authMsg.textContent = "Unesi ispravan email i lozinku (najmanje 6 znakova).";
    return;
  }
  if (els.authMsg) els.authMsg.textContent = "Kreiram nalog...";
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) {
    if (els.authMsg) els.authMsg.textContent = error.message;
    return;
  }
  currentUser = data?.user || null;
  updateAuthUI();
  if (els.authMsg) {
    els.authMsg.textContent = data?.session
      ? "Nalog je napravljen i prijavljena si."
      : "Nalog je napravljen. Proveri email ako je uključen potvrđivač.";
  }
}

async function handleLogin() {
  if (!sb) {
    if (els.authMsg) els.authMsg.textContent = "Proveri SUPABASE_URL i SUPABASE_ANON_KEY u app.js.";
    return;
  }
  const email = (els.email?.value || "").trim();
  const password = els.password?.value || "";
  if (!email || !password) {
    if (els.authMsg) els.authMsg.textContent = "Unesi email i lozinku.";
    return;
  }
  if (els.authMsg) els.authMsg.textContent = "Prijavljujem...";
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    if (els.authMsg) els.authMsg.textContent = error.message;
    return;
  }
  currentUser = data?.user || null;
  updateAuthUI();
  if (els.authMsg) els.authMsg.textContent = "Uspešno prijavljena.";
}

async function handleLogout() {
  if (sb) await sb.auth.signOut();
  currentUser = null;
  updateAuthUI();
  if (els.authMsg) els.authMsg.textContent = "Odjavljena si.";
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
if (els.btnRestart) els.btnRestart.addEventListener("click", initGame);
if (els.btnSignup) els.btnSignup.addEventListener("click", handleSignup);
if (els.btnLogin) els.btnLogin.addEventListener("click", handleLogin);
if (els.btnLogout) els.btnLogout.addEventListener("click", handleLogout);

setLocalWins(getLocalWins());
initGame();
updateAuthUI();

if (sb) {
  sb.auth.getSession().then(({ data }) => {
    currentUser = data?.session?.user || null;
