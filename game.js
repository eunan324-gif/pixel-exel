// =====================================================
//  PIXEL EXEL - 픽셀 비행기 슈팅 게임
// =====================================================
const W = 480, H = 720;                 // 게임 화면 크기 (세로형)
const $ = (id) => document.getElementById(id);

// ---------- 그림 불러오기 ----------
const IMG = {};
const NAMES = ["plane1", "plane2", "plane3", "plane4", "sp1", "sp2", "sp3", "sp4", "sp5", "sp6", "sp7", "sp8", "mob1", "mob2", "mob3", "mob4", "mob5", "mob6", "mob7", "mob8", "mob9", "mob10", "mob11", "mob12", "mob13", "mob14", "boss1", "boss2", "boss3", "boss4", "boss5", "boss6", "boss7", "boss8", "item1", "item2", "item3", "item4", "item5", "perm1", "perm2", "perm3", "perm4", "perm5"];
// 보스 모션 프레임 (보스id_번호.png)
const ANIM = { boss4: { n: 8, idle: [1, 2, 3, 4, 5, 6, 7, 8], fps: 14 }, boss5: { n: 8, idle: [1, 2, 3, 4], fps: 6 }, boss6: { n: 8, idle: [1, 2, 3, 4], fps: 5 }, boss8: { n: 4, idle: [1, 2, 3, 4], fps: 7 } };
Object.entries(ANIM).forEach(([id, a]) => { for (let i = 1; i <= a.n; i++) NAMES.push(`${id}_${i}`); });
NAMES.forEach((n) => { IMG[n] = new Image(); IMG[n].src = n + ".png"; });
const size = (n) => ({ w: IMG[n].naturalWidth / 2, h: IMG[n].naturalHeight / 2 }); // 그림은 2배 크기로 저장되어 있음

// ---------- 기체 정보 ----------
const SHIPS = [
  { id: "plane4", name: "레드 엑셀",   desc: "균형 잡힌 기본 기체",       speed: 290, delay: 0.12, dmg: 1.2, shot: "twin",   lives: 3, s: [70, 60, 60] },
  { id: "plane1", name: "바이올렛 스피어", desc: "빠르고 날렵한 기체",      speed: 340, delay: 0.10, dmg: 1.0, shot: "needle", lives: 3, s: [90, 55, 45] },
  { id: "plane2", name: "화이트 가디언", desc: "넓게 쏘고 튼튼해요 (목숨 +1)", speed: 250, delay: 0.15, dmg: 0.9, shot: "spread", lives: 4, s: [50, 50, 90] },
  { id: "plane3", name: "나이트 윙",   desc: "느리지만 한 방이 강해요",   speed: 235, delay: 0.21, dmg: 2.3, shot: "heavy",  lives: 3, s: [40, 95, 55] },
  // ----- 상점에서 포인트로 사는 특수 기체 -----
  { id: "sp1", name: "크레센트 블랙홀",   desc: "적을 꿰뚫는 초승달 파동",     speed: 280, delay: 0.20, dmg: 1.5, shot: "crescent", lives: 3, price: 3000, s: [65, 75, 85] },
  { id: "sp2", name: "파워 피닉스",       desc: "불꽃 확산탄 + 한 번 부활",     speed: 300, delay: 0.08, dmg: 0.55, shot: "flame",   lives: 3, price: 2500, revive: true, s: [75, 60, 75] },
  { id: "sp3", name: "마이티 프로스트",   desc: "맞은 적을 느리게 얼려요",     speed: 285, delay: 0.12, dmg: 1.0, shot: "ice",      lives: 3, price: 2500, s: [70, 55, 65] },
  { id: "sp4", name: "스톰레인 썬더볼트", desc: "옆 적에게 튀는 연쇄 번개",     speed: 290, delay: 0.14, dmg: 1.1, shot: "thunder",  lives: 3, price: 3500, s: [72, 70, 80] },
  { id: "sp5", name: "베놈 사소리",       desc: "맞을수록 독이 쌓여요",         speed: 270, delay: 0.12, dmg: 0.8, shot: "venom",    lives: 3, price: 3000, s: [60, 80, 60] },
  { id: "sp6", name: "갤럭시 블로우",     desc: "적을 쫓아가는 유도 미사일",   speed: 280, delay: 0.13, dmg: 0.9, shot: "missile",  lives: 3, price: 4000, s: [65, 70, 95] },
  { id: "sp7", name: "블래스터 오메가",   desc: "모든 걸 뚫는 강력한 레이저",   speed: 260, delay: 0.15, dmg: 1.4, shot: "laser",    lives: 3, price: 5000, s: [55, 95, 50] },
  { id: "sp8", name: "하이퍼 피치",       desc: "벽에 튕기는 반사탄 폭풍",     speed: 320, delay: 0.11, dmg: 0.8, shot: "bounce",   lives: 4, price: 6000, s: [90, 70, 95] },
];
const BASE_SHIPS = 4;

// ---------- 포인트 & 보유 기체 ----------
let points = 0, owned = [];
function loadWallet() {
  points = Number(store.get("points", 0)) || 0;
  owned = store.get("owned", []);
  if (!Array.isArray(owned)) owned = [];
}
const isOwned = (s) => !s.price || owned.includes(s.id);
const fmt = (n) => Number(n).toLocaleString();

// ---------- 설정 (브라우저에 저장) ----------
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("px-" + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("px-" + k, JSON.stringify(v)); } catch {} },
};
const DEFAULT_SETTINGS = { diff: "normal", master: 100, music: true, musicVol: 50, sound: true, volume: 60, shotSound: true, shake: true, flash: true, hitbox: false, itemBarOn: true, autofire: false, touchSens: 12, autoPause: true };
const settings = Object.assign({ ship: 0 }, DEFAULT_SETTINGS, store.get("settings", {}));
const saveSettings = () => store.set("settings", settings);
loadWallet();
if (!SHIPS[settings.ship] || !isOwned(SHIPS[settings.ship])) settings.ship = 0;
const DIFF = {
  easy:   { bulletSpd: 0.75, fire: 0.6, hp: 0.8, extraLives: 2 },
  normal: { bulletSpd: 1.0,  fire: 1.0, hp: 1.0, extraLives: 0 },
  hard:   { bulletSpd: 1.25, fire: 1.4, hp: 1.25, extraLives: -1 },
};
const isTouch = matchMedia("(pointer: coarse)").matches;

// =====================================================
//  효과음 (WebAudio로 직접 만든 소리라 파일이 필요 없어요)
// =====================================================
let actx = null;
function beep(type, freq, dur, vol = 0.2, slide = 0) {
  if (!settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol * settings.volume / 100 * settings.master / 100, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
function noise(dur, vol = 0.3) {
  if (!settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const len = actx.sampleRate * dur, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const s = actx.createBufferSource(), g = actx.createGain();
    g.gain.value = vol * settings.volume / 100 * settings.master / 100; s.buffer = buf; s.connect(g).connect(actx.destination); s.start();
  } catch {}
}
const SFX = {
  shot: () => settings.shotSound && beep("square", 880, 0.05, 0.03, -300),
  hit: () => beep("square", 220, 0.04, 0.05),
  boom: () => noise(0.35, 0.35),
  bigBoom: () => { noise(1.2, 0.5); beep("sawtooth", 120, 1, 0.2, -90); },
  power: () => { beep("square", 660, 0.08, 0.15); setTimeout(() => beep("square", 990, 0.12, 0.15), 80); },
  hurt: () => { noise(0.4, 0.4); beep("sawtooth", 300, 0.4, 0.2, -250); },
  warn: () => { beep("sawtooth", 440, 0.25, 0.2); setTimeout(() => beep("sawtooth", 440, 0.25, 0.2), 350); },
  menu: () => beep("square", 520, 0.06, 0.12),
};

// =====================================================
//  배경음악 (BGM)
// =====================================================
const BGM = { title: "bgm-title.mp3", stage1: "bgm-stage1.mp3", stage2: "bgm-stage2.mp3", stage3: "bgm-stage3.mp3", stage4: "bgm-stage4.mp3", stage5: "bgm-stage5.mp3", stage6: "bgm-stage6.mp3", stage7: "bgm-stage7.mp3", stage8: "bgm-stage8.mp3" };
const bgm = new Audio(); bgm.loop = true; bgm.preload = "auto";
let bgmKey = null, unlocked = false, fadeTimer = null;
const musicVolume = () => settings.musicVol / 100 * 0.8 * settings.master / 100;
function playMusic(key) {
  if (!unlocked) { bgmKey = key; return; }          // 브라우저는 클릭·키 입력 전에는 소리를 못 틀게 막아요
  if (key === bgmKey && !bgm.paused) return;
  clearInterval(fadeTimer);
  const start = () => {
    bgmKey = key; bgm.src = BGM[key]; bgm.currentTime = 0; bgm.volume = musicVolume();
    if (settings.music) bgm.play().catch(() => {});
  };
  if (bgm.paused || !bgm.src) return start();
  // 앞 곡을 살짝 줄이면서 다음 곡으로
  fadeTimer = setInterval(() => {
    bgm.volume = Math.max(0, bgm.volume - 0.08);
    if (bgm.volume <= 0.01) { clearInterval(fadeTimer); start(); }
  }, 40);
}
function stopMusic() { clearInterval(fadeTimer); bgm.pause(); }
function resumeMusic() { if (unlocked && settings.music && bgmKey && bgm.src) { bgm.volume = musicVolume(); bgm.play().catch(() => {}); } }
// 첫 클릭이나 키 입력 때 음악 켜기
const unlock = () => {
  if (unlocked) return; unlocked = true;
  const k = bgmKey || "title"; bgmKey = null; playMusic(k);
};
addEventListener("pointerdown", unlock); addEventListener("keydown", unlock);

// =====================================================
//  화면 전환
// =====================================================
const screens = ["title", "select", "stagesel", "settings", "howto", "dex", "shop", "records", "game"];
function show(id) {
  screens.forEach((s) => ($(s).hidden = s !== id));
  if (id !== "dex") jbStop();
  if (id === "title") { placeCursor(); playMusic("title"); showContinue(); }
}

// ---------- 타이틀 메뉴 ----------
const menuBtns = [...document.querySelectorAll(".hot")];
let menuIdx = 0;
function placeCursor() {
  const b = menuBtns[menuIdx], c = $("cursor");
  const pad = menuIdx === 0 ? 1 : 2.5;   // GAME START는 그림 속 테두리가 있어서 화살표만 살짝 바깥에
  c.style.left = `calc(${b.style.left} - ${pad}%)`;
  c.style.top = b.style.top;
  c.style.width = `calc(${b.style.width} + ${pad * 2}%)`;
  c.style.height = b.style.height;
}
function menuGo(which) {
  SFX.menu();
  if (which === "start") { drawShips(); show("select"); }
  if (which === "settings") openSettings("title");
  if (which === "howto") { openHow(0); }
  if (which === "dex") openDex();
  if (which === "shop") openShop();
  if (which === "records") openRecords();
  if (which === "continue") continueGame();
  if (which === "install") doInstall();
  if (which === "quit") {
    if (confirm("게임을 나가서 홈페이지로 돌아갈까요?")) location.href = "https://eunan324-gif.github.io/";
  }
}
menuBtns.forEach((b, i) => {
  b.addEventListener("mouseenter", () => { menuIdx = i; placeCursor(); });
  b.addEventListener("click", () => menuGo(b.dataset.menu));
});
document.querySelectorAll("[data-mmenu]").forEach((b) => b.addEventListener("click", () => menuGo(b.dataset.mmenu)));
document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => { SFX.menu(); show("title"); }));
window.addEventListener("resize", placeCursor);

// ---------- 도감 ----------
let dexTab = "ship", dexIdx = 0;
const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
function openDex(tab = dexTab) { if (tab !== "music") jbStop(); dexTab = tab; dexIdx = tab === "music" && jbIdx >= 0 ? jbIdx : 0; drawDex(); show("dex"); }
function drawDex() {
  document.querySelectorAll("#dexTabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === dexTab));
  if (dexTab === "music") return drawJukebox();
  if (dexTab === "planet") return drawPlanets();
  if (dexTab === "company") return drawCompany();
  const list = DEX[dexTab];
  $("dexList").innerHTML = list.map((e, i) => `
    <button class="dex-item ${i === dexIdx ? "on" : ""}" data-i="${i}">
      <img src="${e.img}.png" alt=""><span><b>${e.name}</b><small>${e.en}</small></span>
    </button>`).join("");
  const e = list[dexIdx];
  const stat = Object.entries(e.stats).map(([k, v]) => `<span>${k}</span><i style="--v:${v}%"></i>`).join("");
  const isShip = dexTab === "ship" || dexTab === "special";
  $("dexDetail").innerHTML = `
    <div class="dex-top">
      <div class="dex-pic"><img src="${e.img}.png" alt="${e.name}"></div>
      <div>
        <div class="dex-name">${e.name}</div>
        <div class="dex-en">${e.en}</div>
        <div class="dex-tags">${e.tags.map((t) => `<span>${t}</span>`).join("")}${dexTab === "perm" ? `<span class="${permOwned(e.id) ? "" : "danger"}">${permOwned(e.id) ? (settings.equip === e.id ? "✓ 장착 중" : "✓ 보유 중") : "🔒 미보유"}</span>` : ""}${dexTab === "item" ? `<span>보유 ${inv[e.img === "item1" ? "heart" : e.img === "item2" ? "clover" : e.img === "item3" ? "diamond" : e.img === "item4" ? "bomb" : "bat"]}개</span>` : ""}${dexTab === "special" ? `<span class="${owned.includes(e.img) ? "" : "danger"}">${owned.includes(e.img) ? "✓ 보유 중" : "🔒 미보유"}</span>` : ""}${e.danger ? `<span class="danger">위험도 ${stars(e.danger)}</span>` : ""}</div>
        <div class="dex-stats">${stat}</div>
      </div>
    </div>
    ${isShip ? `<div class="dex-sec"><h4>▶ 역할</h4><p>${e.role}</p></div>` : ""}
    <div class="dex-sec"><h4>▶ ${isShip ? "특징" : dexTab === "item" || dexTab === "perm" ? "효과와 사용법" : "특징과 공격"}</h4><ul>${e.feature.map((f) => `<li>${f}</li>`).join("")}</ul></div>
    ${e.planet || e.origin ? `<div class="dex-sec"><h4>▶ ${e.origin ? e.origin.label : "출신 행성"}</h4>
      <div class="planet" style="--orb:${(e.planet || e.origin).orb};--glow:${(e.planet || e.origin).glow}">
        <span class="orb"></span>
        <div><b>${(e.planet || e.origin).name}</b> <span class="dex-en" style="display:inline">${(e.planet || e.origin).en}</span><small>${(e.planet || e.origin).info}</small><p>${(e.planet || e.origin).text}</p></div>
      </div></div>` : ""}`;
}
$("dexTabs").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; SFX.menu(); openDex(b.dataset.tab); });
$("dexList").addEventListener("click", (ev) => { const b = ev.target.closest(".dex-item"); if (!b) return; SFX.menu(); dexIdx = Number(b.dataset.i); drawDex(); if (dexTab === "music") jbPlay(dexIdx); });
$("dexOpen").addEventListener("click", () => { SFX.menu(); openDex(); });

// ---------- 기체 선택 ----------
function showPoints() { document.querySelectorAll(".pts").forEach((e) => (e.textContent = fmt(points))); }
function drawShips() {
  showPoints(); drawEquip();
  $("ships").innerHTML = SHIPS.map((s, i) => `
    <button class="ship ${i === settings.ship ? "on" : ""} ${isOwned(s) ? "" : "locked"}" data-i="${i}">
      ${s.price ? (isOwned(s) ? `<span class="star">⭐</span>` : `<span class="lock">🔒 ${fmt(s.price)}P</span>`) : ""}
      <img src="${s.id}.png" alt="">
      <b>${s.name}</b><small>${s.desc}</small>
      <span class="bars"><span>속도</span><i style="--v:${s.s[0]}%"></i><span>공격</span><i style="--v:${s.s[1]}%"></i><span>범위</span><i style="--v:${s.s[2]}%"></i></span>
    </button>`).join("");
}
$("ships").addEventListener("click", (e) => {
  const b = e.target.closest(".ship"); if (!b) return;
  const s = SHIPS[Number(b.dataset.i)];
  if (!isOwned(s)) { SFX.menu(); openShop(s.id); return; }      // 잠긴 기체는 상점으로
  settings.ship = Number(b.dataset.i); saveSettings(); SFX.menu(); drawShips();
});
$("selShop").addEventListener("click", () => { SFX.menu(); openShop(); });

// ---------- 상점 ----------
let shopFrom = "title";
function openShop(focusId) {
  if (!$("select").hidden) shopFrom = "select"; else shopFrom = "title";
  drawShop(focusId); show("shop");
}
function drawShop(focusId) {
  showPoints();
  $("shopGrid").innerHTML = SHIPS.filter((s) => s.price).map((s) => {
    const own = isOwned(s), lack = s.price - points;
    return `<div class="card ${own ? "owned" : ""} ${s.id === focusId ? "focus" : ""}">
      <img src="${s.id}.png" alt=""><b>${s.name}</b><small>${s.desc}</small>
      <span class="price">${own ? "보유 중" : fmt(s.price) + " P"}</span>
      <button data-buy="${s.id}" ${own || lack > 0 ? "disabled" : ""}>${own ? "✓ 보유 중" : lack > 0 ? `${fmt(lack)}P 부족` : "구매하기"}</button>
    </div>`;
  }).join("");
  drawItemShop(); drawPermShop(focusId);
  if (focusId) setTimeout(() => document.querySelector(".card.focus")?.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
}
$("shopGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-buy]"); if (!b || b.disabled) return;
  const s = SHIPS.find((x) => x.id === b.dataset.buy);
  if (!s || isOwned(s) || points < s.price) return;
  if (!confirm(`${s.name}을(를) ${fmt(s.price)}P에 살까요?`)) return;
  points -= s.price; owned.push(s.id);
  store.set("points", points); store.set("owned", owned);
  settings.ship = SHIPS.indexOf(s); saveSettings();
  SFX.power(); drawShop(s.id);
  $("shopMsg").textContent = `🎉 ${s.name}을(를) 얻었어요! 기체 선택에서 바로 쓸 수 있어요.`;
});
$("shopBack").addEventListener("click", () => { SFX.menu(); $("shopMsg").textContent = ""; if (shopFrom === "select") { drawShips(); show("select"); } else show("title"); });
$("shopToSelect").addEventListener("click", () => { SFX.menu(); $("shopMsg").textContent = ""; drawShips(); show("select"); });
$("shopOpen").addEventListener("click", () => { SFX.menu(); openShop(); });
$("goBtn").addEventListener("click", () => { SFX.menu(); openStages(); });

// ---------- 스테이지 선택 ----------
// 도착한 적 있는 가장 높은 스테이지까지 열림 (0 = 스테이지 1)
let reached = Number(store.get("reached", 0)) || 0;
let cleared = store.get("cleared", []); if (!Array.isArray(cleared)) cleared = [];
if (!store.get("v8", false)) {          // 스테이지 7(아르겐타비스)이 새로 끼어들어서, 예전 최종전 기록을 스테이지 8로 옮겨 줌
  if (reached >= 6) reached++;
  cleared = cleared.map((s) => (s >= 6 ? s + 1 : s));
  store.set("reached", reached); store.set("cleared", cleared); store.set("v8", true);
}
let stageIdx = 0;
const startPower = (s) => [1, 2, 2, 3, 3, 4, 4, 4][s] || 4;   // 중간부터 시작하면 파워를 미리 채워 줌
const STAGE_GLOW = ["rgba(255,160,74,.35)", "rgba(182,107,255,.35)", "rgba(216,255,60,.3)", "rgba(255,210,60,.35)", "rgba(255,180,60,.35)", "rgba(127,220,255,.35)", "rgba(90,170,255,.38)", "rgba(255,80,170,.4)"];
function openStages() { stageIdx = Math.min(stageIdx, reached); drawStages(); show("stagesel"); }
function drawStages() {
  $("stageGrid").innerHTML = STAGES.map((st, i) => {
    const open = i <= reached, b = BOSS[st.boss];
    return `<button class="stage-card ${open ? "" : "locked"} ${i === stageIdx ? "on" : ""} ${st.final ? "final" : ""}" data-s="${i}" style="--glow:${STAGE_GLOW[i] || STAGE_GLOW[0]}">
      ${cleared.includes(i) ? `<span class="clear">CLEAR ✓</span>` : ""}
      <span class="num">${st.final ? "👑 FINAL · " : ""}${st.name}</span>
      <img src="${st.boss}.png" alt="">
      <b>${open ? b.kr : "???"}</b>
      <small>${open ? st.planet : "아직 가 보지 않은 곳"}</small>
      ${open ? (i > 0 ? `<span class="pw">시작 파워 ${startPower(i)}단계</span>` : "") : `<span class="lockmsg">🔒 STAGE ${i} 클리어하면 열려요</span>`}
    </button>`;
  }).join("");
}
$("stageGrid").addEventListener("click", (e) => {
  const c = e.target.closest(".stage-card"); if (!c) return;
  const i = Number(c.dataset.s);
  if (i > reached) { SFX.hit(); return; }
  stageIdx = i; SFX.power(); startGame(i);
});
$("stageBack").addEventListener("click", () => { SFX.menu(); drawShips(); show("select"); });

// ---------- 설정 화면 ----------
const DIFF_NOTE = { easy: "쉬움: 목숨 +2개, 적 탄이 느리고 적이 약해요", normal: "보통: 원래 그대로의 게임이에요", hard: "어려움: 목숨 -1개, 적 탄이 빠르고 적이 튼튼해요" };
const CHECKS = ["music", "sound", "shotSound", "shake", "flash", "hitbox", "itemBarOn", "autofire", "autoPause"];
const RANGES = { master: (v) => v + "%", musicVol: (v) => v + "%", volume: (v) => v + "%", touchSens: (v) => (v / 10).toFixed(1) + "x" };
let settingsFrom = "title";
function openSettings(from = "title") { settingsFrom = from; syncSettings(); show("settings"); }
function syncSettings() {
  document.querySelectorAll("#diff button").forEach((b) => b.classList.toggle("on", b.dataset.v === settings.diff));
  $("diffNote").textContent = DIFF_NOTE[settings.diff] + (settingsFrom === "pause" ? " (다음 게임부터 바뀌어요)" : "");
  CHECKS.forEach((k) => ($(k).checked = !!settings[k]));
  Object.entries(RANGES).forEach(([k, f]) => { $(k).value = settings[k]; $(k + "V").textContent = f(settings[k]); });
  document.querySelectorAll("#settings .sub-opt").forEach((o) => {
    const off = (o.querySelector("#musicVol") && !settings.music) || ((o.querySelector("#volume") || o.querySelector("#shotSound")) && !settings.sound);
    o.style.opacity = off ? 0.45 : 1;
  });
}
$("diff").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  settings.diff = b.dataset.v; saveSettings(); syncSettings(); SFX.menu();
});
CHECKS.forEach((k) => $(k).addEventListener("change", (e) => {
  settings[k] = e.target.checked; saveSettings(); syncSettings(); SFX.menu();
  if (k === "music") settings.music && !(G && G.paused) ? resumeMusic() : stopMusic();
  if (k === "itemBarOn") $("itemBar").hidden = !settings.itemBarOn;
}));
Object.keys(RANGES).forEach((k) => {
  $(k).addEventListener("input", (e) => { settings[k] = Number(e.target.value); saveSettings(); syncSettings(); if (k !== "volume" && k !== "touchSens") bgm.volume = musicVolume(); });
  if (k === "volume" || k === "master") $(k).addEventListener("change", () => SFX.menu());
});
document.querySelectorAll("[data-test]").forEach((b) => b.addEventListener("click", () => {
  const t = b.dataset.test;
  if (t === "shot") beep("square", 880, 0.05, 0.03, -300); else SFX[t]();     // 총소리 끄기와 상관없이 들려줌
}));
$("resetSettings").addEventListener("click", () => {
  if (!confirm("설정을 처음 값으로 돌릴까요? (기록과 포인트는 그대로예요)")) return;
  Object.assign(settings, DEFAULT_SETTINGS); saveSettings(); syncSettings(); bgm.volume = musicVolume(); settings.music ? resumeMusic() : stopMusic(); SFX.power();
});
$("wipeAll").addEventListener("click", () => {
  if (!confirm("정말 모든 기록을 지울까요?\n포인트, 산 기체, 아이템, 열린 스테이지, 순위, 통계가 모두 사라지고 되돌릴 수 없어요.")) return;
  if (!confirm("마지막 확인: 정말 지울까요? (먼저 기록 화면에서 세이브 코드를 복사해 두면 나중에 되살릴 수 있어요)")) return;
  noFlush = true;
  const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("px-")) ks.push(k); }
  ks.forEach((k) => localStorage.removeItem(k));
  alert("모든 기록을 지웠어요. 게임을 처음부터 시작할게요."); location.reload();
});
function closeSettings() {
  SFX.menu();
  if (settingsFrom === "pause" && G) { show("game"); $("pauseBox").hidden = false; $("itemBar").hidden = !settings.itemBarOn; }
  else show("title");
}
$("settingsBack").addEventListener("click", closeSettings);
$("pauseSettings").addEventListener("click", () => { SFX.menu(); openSettings("pause"); });

// =====================================================
//  입력 (키보드 + 터치)
// =====================================================
const keys = {};
addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") { if (e.code === "Enter" && e.target.id === "nameIn") $("nameOk").click(); return; }   // 글자 입력 중에는 게임 조작 안 함
  if (!$("records").hidden && e.code === "Escape") { show("title"); return; }
  keys[e.code] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!$("title").hidden) {
    if (e.code === "ArrowDown") { menuIdx = (menuIdx + 1) % 4; placeCursor(); SFX.menu(); }
    if (e.code === "ArrowUp") { menuIdx = (menuIdx + 3) % 4; placeCursor(); SFX.menu(); }
    if (e.code === "Enter" || e.code === "Space") menuGo(menuBtns[menuIdx].dataset.menu);
    if (e.code === "KeyD") menuGo("dex");
    if (e.code === "KeyS") menuGo("shop");
    if (e.code === "KeyR") menuGo("records");
    if (e.code === "KeyC" && store.get("save", null)) menuGo("continue");
  } else if (!$("select").hidden) {
    if (e.code === "ArrowRight" || e.code === "ArrowLeft") {
      const n = SHIPS.length, step = e.code === "ArrowRight" ? 1 : n - 1;
      let i = settings.ship; do { i = (i + step) % n; } while (!isOwned(SHIPS[i]));
      settings.ship = i; saveSettings(); drawShips(); SFX.menu();
    }
    if (e.code === "Enter") { SFX.menu(); openStages(); }
    if (e.code === "Escape") show("title");
  } else if (!$("stagesel").hidden) {
    const n = STAGES.length;
    if (e.code === "ArrowRight") { stageIdx = Math.min(reached, (stageIdx + 1) % n); drawStages(); SFX.menu(); }
    if (e.code === "ArrowLeft") { stageIdx = Math.max(0, stageIdx - 1); drawStages(); SFX.menu(); }
    if (e.code === "ArrowDown") { stageIdx = Math.min(reached, stageIdx + 5, n - 1); drawStages(); SFX.menu(); }
    if (e.code === "ArrowUp") { stageIdx = Math.max(0, stageIdx - 5); drawStages(); SFX.menu(); }
    if (e.code === "Enter") { SFX.power(); startGame(stageIdx); }
    if (e.code === "Escape") { drawShips(); show("select"); }
  } else if (!$("shop").hidden) {
    if (e.code === "Escape") $("shopBack").click();
  } else if (!$("dex").hidden) {
    const tabs = ["ship", "special", "mob", "boss", "final", "item", "perm", "planet", "company", "music"], n = dexTab === "music" ? TRACKS.length : dexTab === "planet" ? PLANETS.length : DEX[dexTab].length;
    if (dexTab === "music" && (e.code === "Enter" || e.code === "Space")) { e.preventDefault(); jbToggle(dexIdx); return; }
    if (e.code === "ArrowDown") { dexIdx = (dexIdx + 1) % n; drawDex(); SFX.menu(); }
    if (e.code === "ArrowUp") { dexIdx = (dexIdx + n - 1) % n; drawDex(); SFX.menu(); }
    if (e.code === "ArrowRight" || e.code === "ArrowLeft") { const t = (tabs.indexOf(dexTab) + (e.code === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length; SFX.menu(); openDex(tabs[t]); }
    if (e.code === "Escape") show("title");
  } else if (!$("howto").hidden) {
    if (e.code === "ArrowRight") openHow((howIdx + 1) % 6);
    if (e.code === "ArrowLeft") openHow((howIdx + 5) % 6);
    if (e.code === "Escape") show("title");
  } else if (!$("settings").hidden) {
    if (e.code === "Escape") closeSettings();
  } else if (!$("game").hidden && G && !G.over) {
    if (e.code === "KeyP" || e.code === "Escape") togglePause();
    const d = /^(Digit|Numpad)([1-5])$/.exec(e.code); if (d) useItem(Number(d[2]) - 1);
  }
});
addEventListener("keyup", (e) => (keys[e.code] = false));

// 터치: 손가락을 끈 만큼 비행기가 따라 움직임
const cv = $("cv"), ctx = cv.getContext("2d");
let drag = null;
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
cv.addEventListener("pointerdown", (e) => {
  if (!G || G.paused) return;
  const p = toGame(e); drag = { sx: p.x, sy: p.y, px: G.p.x, py: G.p.y, id: e.pointerId }; G.touching = true;
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const p = toGame(e);
  const k = settings.touchSens / 10;
  G.p.x = clamp(drag.px + (p.x - drag.sx) * k, 20, W - 20);
  G.p.y = clamp(drag.py + (p.y - drag.sy) * k, 40, H - 30);
});
const endDrag = () => { drag = null; if (G) G.touching = false; };
cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);

// =====================================================
//  게임 상태
// =====================================================
let G = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// 스테이지: 잡몹 구간 → 보스
const STAGES = [
  { name: "STAGE 1", planet: "행성 피로크리스 궤도", mobs: ["mob1", "mob2"],         time: 28, boss: "boss1" },
  { name: "STAGE 2", planet: "행성 아비소스 궤도",   mobs: ["mob1", "mob2", "mob3"], time: 32, boss: "boss2" },
  { name: "STAGE 3", planet: "행성 톡시카 궤도",     mobs: ["mob2", "mob3", "mob1"], time: 36, boss: "boss3" },
  { name: "STAGE 4", planet: "하이브 프라임 - 여왕의 둥지", mobs: ["mob3", "mob1", "mob2"], time: 32, boss: "boss4" },
  { name: "STAGE 5", planet: "행성 호월 - 아홉 달의 하늘", mobs: ["mob4", "mob5", "mob4", "mob2"], time: 34, boss: "boss5" },
  { name: "STAGE 6", planet: "행성 팔레오스 - 고대의 바다", mobs: ["mob6", "mob7", "mob8", "mob6"], time: 36, boss: "boss6" },
  { name: "STAGE 7", planet: "은하수 오작교 - 새들의 다리", mobs: ["mob12", "mob13", "mob14", "mob12"], time: 36, boss: "boss8" },
  { name: "STAGE 8", planet: "군단의 심장 - 요새 행성 넥서스", mobs: ["mob9", "mob10", "mob11", "mob9"], time: 38, boss: "boss7", final: true },
];
const MOB = {
  mob1: { hp: 3,  score: 100, fire: 2.6 },
  mob2: { hp: 2,  score: 150, fire: 0 },
  mob3: { hp: 12, score: 400, fire: 1.8 },
  mob4: { hp: 5,  score: 250, fire: 2.0 },   // 두카비
  mob5: { hp: 9,  score: 350, fire: 1.6 },   // 도캐비
  mob6: { hp: 8,  score: 300, fire: 2.4 },   // 가재재
  mob7: { hp: 6,  score: 300, fire: 2.8 },   // 빔 레이
  mob8: { hp: 10, score: 400, fire: 1.5 },   // 리다도스
  mob9:  { hp: 5,  score: 350, fire: 2.2 },  // 캣아이
  mob10: { hp: 6,  score: 400, fire: 2.0 },  // 오보르
  mob11: { hp: 8,  score: 450, fire: 1.6 },  // 보보트
  mob12: { hp: 5,  score: 350, fire: 2.0 },  // 카치치
  mob13: { hp: 8,  score: 450, fire: 1.8 },  // 마기기
  mob14: { hp: 3,  score: 200, fire: 3.2 },  // 비두두
};
const BOSS = {
  "boss1":      { hp: 260, score: 5000,  name: "SPEAR",      kr: "스피어" },
  "boss2":      { hp: 340, score: 7000,  name: "TENTACLE",   kr: "텐티클" },
  "boss3":      { hp: 430, score: 9000,  name: "MUTANT",     kr: "뮤턴트" },
  "boss4":      { hp: 560, score: 12000, name: "ALPHA WASP", kr: "알파 와스프" },
  "boss5":      { hp: 660, score: 14000, name: "GUMIHO DRAGON", kr: "구미호 드래곤" },
  "boss6":      { hp: 740, score: 16000, name: "DUNKLEOS", kr: "둔클레오스" },
  "boss8":      { hp: 900, score: 22000, name: "ARGENTAVIS", kr: "아르겐타비스" },
  "boss7":      { hp: 1100, score: 30000, name: "POWER SPACESHIP", kr: "파워 스페이스 쉽", final: true },
};

function startGame(startStage = stageIdx) {
  if (!isOwned(SHIPS[settings.ship])) settings.ship = 0;
  startStage = clamp(startStage, 0, Math.min(reached, STAGES.length - 1));
  const ship = SHIPS[settings.ship], d = DIFF[settings.diff];
  G = {
    ship, d, t: 0, score: 0, best: store.get("best", 0),
    p: { x: W / 2, y: H - 90, inv: 2, cool: 0, power: startPower(startStage) },
    lives: Math.max(1, ship.lives + d.extraLives),
    shots: [], foes: [], eb: [], items: [], fx: [], stars: [],
    stage: startStage, startStage, phase: "intro", phaseT: 0, spawnT: 0, boss: null,
    shake: 0, flash: 0, paused: false, over: false, banner: null,
  };
  for (let i = 0; i < 90; i++) G.stars.push({ x: rand(0, W), y: rand(0, H), z: rand(0.3, 1.6) });
  setBanner(STAGES[startStage].name, STAGES[startStage].planet);
  $("pauseBox").hidden = true; $("endBox").hidden = true;
  show("game"); resize(); last = performance.now();
  playMusic("stage" + (startStage + 1));
  Object.assign(G, { stealthT: 0, diaT: 0, barT: 0, drain: 0, bonusPts: 0, itemCD: 0, perm: permOwned(settings.equip) ? settings.equip : "", shockT: 0 });
  if (G.perm === "joker") G.p.power = 4;
  drawItemBar(); placeItemBar(); $("itemBar").hidden = !settings.itemBarOn;
  stats.plays++; saveCheckpoint(); flushStats();
}

function setBanner(big, small, time = 2.2) { G.banner = { big, small, t: time, max: time }; }

function togglePause(force) {
  if (!G || G.over) return;
  G.paused = force ?? !G.paused;
  $("pauseBox").hidden = !G.paused;
  if (!G.paused) { last = performance.now(); resumeMusic(); } else bgm.pause();
}
$("pauseBtn").addEventListener("click", () => togglePause());
$("resumeBtn").addEventListener("click", () => togglePause(false));
$("retryBtn").addEventListener("click", () => { saveRank(); startGame(G ? G.startStage : stageIdx); });
$("toStageBtn").addEventListener("click", () => { saveRank(); G = null; bgmKey = null; playMusic("title"); openStages(); });
document.querySelectorAll("[data-to-title]").forEach((b) => b.addEventListener("click", () => { saveRank(); flushStats(); G = null; bgmKey = null; show("title"); }));
addEventListener("pagehide", flushStats);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flushStats();
  if (document.hidden) { if (G && !G.over && !$("game").hidden && settings.autoPause) togglePause(true); else if (!G || $("game").hidden) bgm.pause(); }
  else if ($("game").hidden) resumeMusic();
});

// =====================================================
//  만들기: 총알, 적, 아이템, 효과
// =====================================================
function playerFire() {
  const p = G.p, s = G.ship, lv = p.power, dmg = s.dmg, startN = G.shots.length;
  // 특수 탄 만들기: kind(모양), ang(각도), spd(속도), pierce(관통) 등
  const special = (o) => G.shots.push({
    x: p.x + (o.dx || 0), y: p.y - 26, vx: Math.sin(o.ang) * o.spd, vy: -Math.cos(o.ang) * o.spd,
    w: o.w, h: o.h, dmg: dmg * (o.k || 1), col: s.id, kind: o.kind, pierce: !!o.pierce, hits: o.pierce ? new Set() : null,
    life: o.life || 3, chain: o.chain || 0, bounces: o.bounces || 0, spd: o.spd,
  });
  const add = (dx, ang, spd = 760, w = 4, h = 14, k = 1) =>
    G.shots.push({ x: p.x + dx, y: p.y - 26, vx: Math.sin(ang) * spd, vy: -Math.cos(ang) * spd, w, h, dmg: dmg * k, col: s.id });
  if (s.shot === "twin") {
    add(-9, 0); add(9, 0);
    if (lv >= 2) { add(-18, -0.12); add(18, 0.12); }
    if (lv >= 3) { add(-24, -0.26, 700); add(24, 0.26, 700); }
    if (lv >= 4) add(0, 0, 900, 6, 20, 1.5);
  } else if (s.shot === "needle") {
    add(-5, 0, 950, 3, 18); add(5, 0, 950, 3, 18);
    if (lv >= 2) { add(-14, 0, 950, 3, 18); add(14, 0, 950, 3, 18); }
    if (lv >= 3) { add(-20, -0.06, 950, 3, 18); add(20, 0.06, 950, 3, 18); }
    if (lv >= 4) { add(0, 0, 1000, 4, 24, 1.4); }
  } else if (s.shot === "spread") {
    const n = 1 + lv * 2, step = 0.14;
    for (let i = 0; i < n; i++) add(0, (i - (n - 1) / 2) * step, 680, 5, 12);
  } else if (s.shot === "crescent") {          // 크레센트 블랙홀: 관통하는 초승달
    const angs = [0, ...(lv >= 2 ? [-0.2, 0.2] : []), ...(lv >= 3 ? [-0.4, 0.4] : [])];
    angs.forEach((a) => special({ kind: "crescent", ang: a, spd: 520, w: 34 + lv * 4, h: 12, pierce: true, k: lv >= 4 ? 1.4 : 1 }));
  } else if (s.shot === "flame") {             // 파워 피닉스: 가까이 퍼지는 불꽃
    const n = 2 + lv * 2;
    for (let i = 0; i < n; i++) special({ kind: "flame", ang: rand(-0.16 - lv * 0.06, 0.16 + lv * 0.06), spd: rand(480, 600), w: 10, h: 10, life: 0.5 + lv * 0.06 });
  } else if (s.shot === "ice") {               // 마이티 프로스트: 맞으면 느려지는 얼음 조각
    const n = [2, 3, 4, 5][lv - 1], step = 0.09;
    for (let i = 0; i < n; i++) special({ kind: "ice", ang: (i - (n - 1) / 2) * step, spd: 720, w: 8, h: 16, dx: (i - (n - 1) / 2) * 6 });
  } else if (s.shot === "thunder") {           // 스톰레인 썬더볼트: 옆 적에게 튀는 번개
    const n = Math.min(lv, 3);
    for (let i = 0; i < n; i++) special({ kind: "bolt", ang: (i - (n - 1) / 2) * 0.12, spd: 820, w: 6, h: 18, chain: lv >= 4 ? 3 : 1 + Math.floor(lv / 2) });
  } else if (s.shot === "venom") {             // 베놈 사소리: 독이 쌓이는 독침
    add(-8, 0, 760, 4, 12); add(8, 0, 760, 4, 12);
    G.shots.slice(-2).forEach((b) => (b.kind = "venom"));
    if (lv >= 2) { special({ kind: "venom", ang: -0.15, spd: 700, w: 6, h: 10 }); special({ kind: "venom", ang: 0.15, spd: 700, w: 6, h: 10 }); }
    if (lv >= 3) { special({ kind: "venom", ang: -0.3, spd: 680, w: 6, h: 10 }); special({ kind: "venom", ang: 0.3, spd: 680, w: 6, h: 10 }); }
    if (lv >= 4) special({ kind: "venom", ang: 0, spd: 820, w: 9, h: 16, k: 1.6 });
  } else if (s.shot === "missile") {           // 갤럭시 블로우: 쌍발 + 유도 미사일
    add(-8, 0, 800, 4, 12, 0.8); add(8, 0, 800, 4, 12, 0.8);
    p.volley = (p.volley || 0) + 1;
    if (p.volley % 2 === 0) for (let i = 0; i < lv; i++) special({ kind: "missile", ang: (i % 2 ? 1 : -1) * (0.9 + Math.floor(i / 2) * 0.4), spd: 330, w: 6, h: 12, dx: (i % 2 ? 1 : -1) * 22, life: 2.6, k: 1.3 });
  } else if (s.shot === "laser") {            // 블래스터 오메가: 관통 레이저
    special({ kind: "laser", ang: 0, spd: 1300, w: lv >= 3 ? 10 : 7, h: 64, pierce: true, k: lv >= 4 ? 1.5 : 1 });
    if (lv >= 2) { special({ kind: "laser", ang: 0, spd: 1300, w: 4, h: 50, pierce: true, dx: -20, k: 0.5 }); special({ kind: "laser", ang: 0, spd: 1300, w: 4, h: 50, pierce: true, dx: 20, k: 0.5 }); }
    if (lv >= 4) { special({ kind: "laser", ang: -0.12, spd: 1300, w: 4, h: 50, pierce: true, dx: -26, k: 0.5 }); special({ kind: "laser", ang: 0.12, spd: 1300, w: 4, h: 50, pierce: true, dx: 26, k: 0.5 }); }
  } else if (s.shot === "bounce") {            // 하이퍼 피치: 벽에 튕기는 반사탄
    const n = 1 + lv * 2, spread = 0.18;
    for (let i = 0; i < n; i++) special({ kind: "bounce", ang: (i - (n - 1) / 2) * spread, spd: 620, w: 9, h: 9, bounces: 2 });
  } else if (s.shot === "heavy") {
    add(0, 0, 620, 9, 20);
    if (lv >= 2) { add(-16, -0.05, 620, 7, 16, 0.7); add(16, 0.05, 620, 7, 16, 0.7); }
    if (lv >= 3) { add(-26, -0.15, 620, 7, 16, 0.7); add(26, 0.15, 620, 7, 16, 0.7); }
    if (lv >= 4) { add(0, 0, 700, 14, 28, 1.6); }
  }
  // 영구 아이템
  if (G.perm === "combat" && s.shot !== "missile") {        // 파워 컴벳: 3번 쏠 때마다 유도 미사일 2발
    p.cv = (p.cv || 0) + 1;
    if (p.cv % 3 === 0) for (const d of [-1, 1]) special({ kind: "missile", ang: d * 0.9, spd: 330, w: 6, h: 12, dx: d * 22, life: 2.6, k: 1.2 });
  }
  if (G.perm === "mirror") for (let i = startN; i < G.shots.length; i++) { const b = G.shots[i]; if (!b.bounces) { b.bounces = 1; b.mirror = true; } }   // 레이저 미러: 벽에 한 번 튕김
  SFX.shot();
}

function spawnMob(type, x, y, move) {
  const s = size(type), m = MOB[type];
  G.foes.push({ type, x, y, w: s.w, h: s.h, hp: m.hp * G.d.hp * (1 + G.stage * 0.25), score: m.score, t: 0,
    move, fire: m.fire ? rand(0.6, m.fire) : 0, hitT: 0, baseX: x, dir: Math.random() < 0.5 ? -1 : 1 });
}

// 잡몹 편대 만들기
function spawnWave() {
  const st = STAGES[G.stage], type = st.mobs[Math.floor(Math.random() * st.mobs.length)];
  const kind = Math.floor(Math.random() * 4);
  if (type === "mob3") { spawnMob("mob3", rand(80, W - 80), -60, "slow"); return; }
  if (type === "mob5") { for (let i = 0; i < 2; i++) spawnMob("mob5", 120 + i * 240, -50 - i * 40, "zigzag"); return; }
  if (type === "mob6") { for (let i = 0; i < 3; i++) spawnMob("mob6", 100 + i * 140, -50 - i * 25, "crab"); return; }
  if (type === "mob7") { const x = rand(140, W - 140); for (let i = 0; i < 3; i++) spawnMob("mob7", x, -50 - i * 80, "glide"); return; }
  if (type === "mob8") { spawnMob("mob8", 90, -50, "strafe"); spawnMob("mob8", W - 90, -90, "strafe"); return; }
  if (type === "mob12") { const left = Math.random() < 0.5; for (let i = 0; i < 4; i++) spawnMob("mob12", left ? -30 - i * 55 : W + 30 + i * 55, 70 + i * 22, left ? "swoopR" : "swoopL"); return; }
  if (type === "mob13") { for (let i = 0; i < 3; i++) spawnMob("mob13", 100 + i * 140, -50 - i * 30, "dive"); return; }
  if (type === "mob14") { const x = rand(100, W - 100); for (let i = 0; i < 6; i++) spawnMob("mob14", x, -40 - i * 68, "sine"); return; }
  if (type === "mob9") { const x = rand(120, W - 120); for (let i = 0; i < 3; i++) spawnMob("mob9", x + (i - 1) * 110, -50 - Math.abs(i - 1) * 40, "bloom"); return; }
  if (type === "mob10") { spawnMob("mob10", rand(90, W / 2 - 40), -50, "stare"); if (Math.random() < 0.6) spawnMob("mob10", rand(W / 2 + 40, W - 90), -110, "stare"); return; }
  if (type === "mob11") { for (let i = 0; i < 3; i++) spawnMob("mob11", W / 2 + (i - 1) * 120, -50 - Math.abs(i - 1) * 50, "vform"); return; }
  if (kind === 0) for (let i = 0; i < 5; i++) spawnMob(type, 70 + i * 85, -40 - i * 30, "down");
  else if (kind === 1) { const x = rand(90, W - 90); for (let i = 0; i < 4; i++) spawnMob(type, x, -40 - i * 60, "sine"); }
  else if (kind === 2) { const left = Math.random() < 0.5; for (let i = 0; i < 5; i++) spawnMob(type, left ? -30 - i * 45 : W + 30 + i * 45, 80 + i * 18, left ? "swoopR" : "swoopL"); }
  else for (let i = 0; i < 3; i++) spawnMob(type, 110 + i * 130, -50, "dive");
}

function spawnBoss() {
  const id = STAGES[G.stage].boss, s = size(id), b = BOSS[id];
  const hp = b.hp * G.d.hp;
  G.boss = { isBoss: true, id, x: W / 2, y: -s.h, w: s.w, h: s.h, hp, max: hp, t: 0, ang: 0, fireT: 1.5, hitT: 0, name: b.name, score: b.score, entering: true };
  setBanner("WARNING", b.kr + " 접근 중!", 2.5); SFX.warn();
}

function enemyBullet(x, y, ang, spd, r = 5, col = "#ff5a7a") {
  spd *= G.d.bulletSpd;
  G.eb.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r, col });
}
const aim = (x, y) => Math.atan2(G.p.y - y, G.p.x - x);
function ring(x, y, n, spd, off = 0, col) { for (let i = 0; i < n; i++) enemyBullet(x, y, off + (i / n) * Math.PI * 2, spd, 5, col); }
function fan(x, y, n, spread, spd, col) { const a = aim(x, y); for (let i = 0; i < n; i++) enemyBullet(x, y, a + (i - (n - 1) / 2) * spread, spd, 5, col); }

function explode(x, y, n = 18, col = ["#ffd23c", "#ff7a2f", "#fff"], big = 1) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(60, 260) * big;
    G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.35, 0.8) * big, max: 0.8 * big, sz: rand(2, 5) * big, col: col[i % col.length] });
  }
}
function drop(x, y, force) {
  const r = Math.random(), P = G.perm === "joker" ? "H" : "P";      // 조커 배터리를 끼면 P 대신 하트가 나와요
  if (force === "both") { G.items.push({ x: x - 20, y, kind: P, t: 0 }); G.items.push({ x: x + 20, y, kind: "H", t: 0 }); return; }
  if (r < 0.07) G.items.push({ x, y, kind: P, t: 0 });
  else if (r < 0.095) G.items.push({ x, y, kind: "H", t: 0 });
}

// =====================================================
//  업데이트 (매 프레임)
// =====================================================
function update(dt) {
  G.t += dt; G.phaseT += dt; stats.time += dt;
  updateItems(dt); updatePerm(dt);
  const p = G.p, s = G.ship;

  // 별 배경
  G.stars.forEach((st) => { st.y += st.z * 60 * dt * (G.boss ? 1.6 : 1); if (st.y > H) { st.y = 0; st.x = rand(0, W); } });

  // 배너
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }

  // --- 진행 단계 ---
  if (G.phase === "intro" && G.phaseT > 2.2) { G.phase = "mobs"; G.phaseT = 0; G.spawnT = 0.5; }
  if (G.phase === "mobs") {
    G.spawnT -= dt;
    if (G.spawnT <= 0) { spawnWave(); G.spawnT = Math.max(0.9, 2.1 - G.stage * 0.3) / Math.sqrt(G.d.fire); }
    if (G.phaseT > STAGES[G.stage].time) { G.phase = "wait"; G.phaseT = 0; }
  }
  if (G.phase === "wait" && (G.foes.length === 0 || G.phaseT > 4)) { G.phase = "boss"; G.phaseT = 0; spawnBoss(); }
  if (G.phase === "clear" && G.phaseT > 3.5) {
    G.stage++;
    if (G.stage >= STAGES.length) return endGame(true);
    G.phase = "intro"; G.phaseT = 0; setBanner(STAGES[G.stage].name, STAGES[G.stage].planet);
    if (G.stage > reached) { reached = G.stage; store.set("reached", reached); }
    playMusic("stage" + (G.stage + 1));
    saveCheckpoint(); flushStats();
  }

  // --- 플레이어 이동 ---
  let mx = 0, my = 0;
  if (keys.ArrowLeft || keys.KeyA) mx--; if (keys.ArrowRight || keys.KeyD) mx++;
  if (keys.ArrowUp || keys.KeyW) my--;   if (keys.ArrowDown || keys.KeyS) my++;
  if (mx && my) { mx *= 0.707; my *= 0.707; }
  p.x = clamp(p.x + mx * s.speed * dt, 20, W - 20);
  p.y = clamp(p.y + my * s.speed * dt, 40, H - 30);
  p.inv = Math.max(0, p.inv - dt);

  // --- 발사 ---
  p.cool -= dt;
  const firing = keys.Space || settings.autofire || isTouch || G.touching;
  if (firing && p.cool <= 0 && G.phase !== "clear" && !p.dead) { playerFire(); p.cool = s.delay; }

  // --- 내 총알 ---
  G.shots.forEach((b) => {
    if (b.kind === "missile") {                 // 가장 가까운 적을 향해 방향 틀기
      const t = nearestTarget(b.x, b.y);
      if (t) {
        const want = Math.atan2(t.y - b.y, t.x - b.x), cur = Math.atan2(b.vy, b.vx);
        let d = want - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        const a = cur + clamp(d, -6 * dt, 6 * dt), sp = Math.min(620, Math.hypot(b.vx, b.vy) + 500 * dt);
        b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
      }
      if (Math.random() < 0.5) G.fx.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 0.25, max: 0.25, sz: 3, col: "#ff8ad8" });
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if ((b.kind === "bounce" || b.mirror) && b.bounces > 0) {
      if (b.x < 6 || b.x > W - 6) { b.vx *= -1; b.x = clamp(b.x, 6, W - 6); b.bounces--; }
      else if (b.y < 6) { b.vy *= -1; b.y = 6; b.bounces--; }
    }
    if (b.kind === "flame") { b.w += 22 * dt; b.h += 22 * dt; }
    b.life -= dt; if (b.life <= 0) b.dead = true;
  });
  G.shots = G.shots.filter((b) => b.y > -70 && b.y < H + 40 && b.x > -20 && b.x < W + 20 && !b.dead);

  // 독, 얼음 효과
  const tick = (t) => {
    if (t.slowT > 0) t.slowT -= dt;
    if (t.poisonT > 0) { t.poisonT -= dt; damage(t, t.poison * dt, true); if (t.poisonT <= 0) t.poison = 0; }
  };
  G.foes.forEach(tick); if (G.boss && !G.boss.entering) tick(G.boss);

  // --- 잡몹 ---
  const realDt = dt;
  G.foes.forEach((f) => {
    const dt = f.slowT > 0 ? realDt * 0.45 : realDt;   // 얼면 느려짐
    f.t += dt; f.hitT = Math.max(0, f.hitT - dt);
    if (f.move === "down") f.y += 120 * dt;
    if (f.move === "sine") { f.y += 110 * dt; f.x = f.baseX + Math.sin(f.t * 2.4) * 90; }
    if (f.move === "swoopR") { f.x += 190 * dt; f.y += Math.sin(f.t * 1.5) * 60 * dt + 35 * dt; }
    if (f.move === "swoopL") { f.x -= 190 * dt; f.y += Math.sin(f.t * 1.5) * 60 * dt + 35 * dt; }
    if (f.move === "dive") { f.y += (f.t < 1 ? 90 : 300) * dt; if (f.t > 1) f.x += (p.x - f.x) * 0.6 * dt; }
    if (f.move === "crab") {                  // 가재재: 천천히 오다가 집게를 들고 내 쪽으로 돌진
      f.y += 45 * dt; f.lungeT = (f.lungeT ?? rand(1, 2)) - dt;
      if (f.lungeT <= 0 && f.y > 60) { f.tx = G.p.x; f.lungeT = 2.4; f.lunging = 0.45; }
      if (f.lunging > 0) { f.x += (f.tx - f.x) * 5 * dt; f.y += 130 * dt; f.lunging -= dt; }
    }
    if (f.move === "glide") { f.y += 85 * dt; f.x = f.baseX + Math.sin(f.t * 1.3) * 120; }   // 빔 레이: 크게 물결치며 활공
    if (f.move === "strafe") {                // 리다도스: 내려와서 좌우로 순찰
      if (f.y < 140) f.y += 110 * dt; else { f.y += 10 * dt; f.x += f.dir * 90 * dt; if (f.x < 60 || f.x > W - 60) f.dir *= -1; }
    }
    if (f.move === "bloom") { f.y += (f.y < 200 ? 80 : 30) * dt; f.x = f.baseX + Math.sin(f.t * 1.8) * 40; }   // 캣아이: 꽃처럼 천천히 피어나며 내려옴
    if (f.move === "stare") {                 // 오보르: 멈춰서 나를 노려보다가 떠남
      if (f.t < 6) { f.y += (f.y < 120 ? 120 : 0) * dt; f.x += (G.p.x - f.x) * 0.7 * dt; } else f.y += 160 * dt;
    }
    if (f.move === "vform") f.y += (f.y < 180 ? 110 : 55) * dt;   // 보보트: V자 편대로 내려옴
    if (f.move === "zigzag") { f.y += (f.y < 160 ? 90 : 45) * dt; f.x += f.dir * 150 * dt; if (f.x < 50 || f.x > W - 50) f.dir *= -1; }
    if (f.move === "slow") { f.y += (f.y < 140 ? 70 : 22) * dt; f.x += f.dir * 50 * dt; if (f.x < 60 || f.x > W - 60) f.dir *= -1; }
    if (f.fire && f.y > 20 && f.y < H * 0.7) {
      f.fire -= dt * G.d.fire;
      if (f.fire <= 0) {
        if (f.type === "mob3") fan(f.x, f.y + 20, 3, 0.25, 170, "#9dff3c");
        else if (f.type === "mob4") fan(f.x, f.y + 10, 2, 0.22, 190, "#4dffd8");          // 두카비: 두 갈래
        else if (f.type === "mob5") { fan(f.x, f.y + 10, 3, 0.2, 210, "#ff3b3b"); }        // 도캐비: 붉은 세 갈래
        else if (f.type === "mob6") fan(f.x, f.y + 20, 2, 0.4, 200, "#ff5a3c");             // 가재재: 양 집게탄
        else if (f.type === "mob7") { for (let i = 0; i < 6; i++) enemyBullet(f.x, f.y + 14 + i * 14, Math.PI / 2, 270, 4, "#ff4d4d"); } // 빔 레이: 눈에서 일직선 빔
        else if (f.type === "mob8") { for (const dx of [-30, 30]) for (let i = 0; i < 2; i++) enemyBullet(f.x + dx, f.y + 10 + i * 16, Math.PI / 2, 250, 4, "#ff6a3c"); } // 리다도스: 양쪽 포드 연사
        else if (f.type === "mob12") fan(f.x, f.y + 10, 2, 0.2, 210, "#6a9bff");               // 카치치: 두 갈래
        else if (f.type === "mob13") fan(f.x, f.y + 12, 3, 0.18, 230, "#ff3b3b");              // 마기기: 붉은 세 갈래
        else if (f.type === "mob14") enemyBullet(f.x, f.y + 10, aim(f.x, f.y), 160, 4, "#c8d0e0"); // 비두두: 느린 한 발
        else if (f.type === "mob9") ring(f.x, f.y, 6, 120, f.t, "#ff8ad8");                  // 캣아이: 꽃잎 6장
        else if (f.type === "mob10") { const a = aim(f.x, f.y); for (let i = 0; i < 4; i++) enemyBullet(f.x + Math.cos(a) * i * 14, f.y + Math.sin(a) * i * 14, a, 260, 4, "#4d8bff"); } // 오보르: 눈빛 조준 빔
        else if (f.type === "mob11") { for (const dx of [-22, 22]) enemyBullet(f.x + dx, f.y + 20, Math.PI / 2, 240, 5, "#5ad8ff"); }   // 보보트: 쌍발
        else enemyBullet(f.x, f.y + 10, aim(f.x, f.y), 180);
        f.fire = MOB[f.type].fire * rand(0.8, 1.4);
      }
    }
  });
  G.foes = G.foes.filter((f) => !f.dead && f.y < H + 80 && f.x > -280 && f.x < W + 280);

  // --- 보스 ---
  const B = G.boss;
  if (B) updateBoss(B, dt);

  // --- 적 총알 ---
  G.eb.forEach((b) => {
    if (b.home > 0) {                           // 여우불: 잠깐 동안 플레이어를 따라옴
      b.home -= dt;
      const want = Math.atan2(G.p.y - b.y, G.p.x - b.x), cur = Math.atan2(b.vy, b.vx), sp = Math.hypot(b.vx, b.vy);
      let d = want - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      const a = cur + clamp(d, -1.6 * dt, 1.6 * dt); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
  });
  G.eb = G.eb.filter((b) => b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20 && !b.dead);

  // --- 아이템 ---
  G.items.forEach((it) => { it.t += dt; it.y += 70 * dt; it.x += Math.sin(it.t * 3) * 30 * dt; });
  G.items = G.items.filter((it) => it.y < H + 20 && !it.dead);

  // --- 효과 ---
  G.fx.forEach((f) => { if (!f.line) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.vy *= 0.96; } f.life -= dt; });
  G.fx = G.fx.filter((f) => f.life > 0);
  G.shake = Math.max(0, G.shake - dt * 20); G.flash = Math.max(0, G.flash - dt * 2);

  collide();
}

function updateBoss(B, dt) {
  B.t += dt; B.hitT = Math.max(0, B.hitT - dt);
  const targetY = 50 + B.h / 2;
  if (B.entering) { B.y += 70 * dt; if (B.y >= targetY) { B.y = targetY; B.entering = false; } return; }
  const rage = B.hp / B.max;            // 체력이 줄수록 더 사나워짐
  const id = B.id;
  if (B.dash) {                         // 둔클레오스 돌진: 노리기 → 돌진 → 돌아가기
    const D = B.dash; D.t += dt;
    if (D.ph === "aim") { B.x += (D.tx - B.x) * 3 * dt; B.x += rand(-2, 2); if (D.t > 0.7) { D.ph = "go"; D.t = 0; SFX.hurt(); } }
    else if (D.ph === "go") { B.y += 560 * dt; if (B.y >= D.ty) { B.y = D.ty; D.ph = "back"; D.t = 0; ring(B.x, B.y + B.h * 0.3, 14, 150, 0, "#eaf6ff"); if (settings.shake) G.shake = 8; } }
    else { B.y -= 240 * dt; if (B.y <= targetY) { B.y = targetY; B.dash = null; B.t0 = B.t; } }
    return;
  }
  if (id === "boss7") return updateFinal(B, dt, targetY, rage);
  // 움직임
  const prevX = B.x;
  const sway = id === "boss4" ? 150 : 120;
  B.x = W / 2 + Math.sin(B.t * (id === "boss4" ? 0.9 : 0.7)) * sway;
  if (id === "boss4") B.y = targetY + Math.sin(B.t * 1.3) * 25;
  if (id === "boss5") { B.x = W / 2 + Math.sin(B.t * 0.8) * 95; B.y = targetY + Math.sin(B.t * 1.6) * 30; }
  if (id === "boss8") { B.x = W / 2 + Math.sin(B.t * 0.75) * 80; B.y = targetY + 18 + Math.sin(B.t * 2.2) * 12; }   // 날갯짓하듯 오르내림
  if (id === "boss6") B.x = prevX + (W / 2 + Math.sin(B.t * 0.6) * 100 - prevX) * Math.min(1, 2.5 * dt);   // 돌진 뒤 부드럽게 제자리로
  B.act = 0;                                         // 공격 모션 프레임 (0 = 평소 날갯짓)
  if (id === "boss6") {                              // 둔클레오스 불꽃 브레스: 충전 → 경고 → 발사 → 연기
    const mode = Math.floor(B.t / 3.5) % 4, tm = B.t % 3.5;
    if (mode === 3) {
      B.act = tm < 0.5 ? 5 : tm < 1.2 ? 6 : tm < 2.6 ? 7 : 8;
      if (tm >= 0.5 && tm < 1.2) B.laser = { ph: "warn", t: 0, x: B.x, w: 60, fire: true, top: 0.42 };
      else if (tm >= 1.2 && tm < 2.6) {
        if (!B.laser || B.laser.ph !== "fire") {
          B.laser = { ph: "fire", t: 0, x: B.x, w: 60, fire: true, top: 0.42 };
          SFX.bigBoom(); if (settings.shake) G.shake = 8;
          for (const s of [-1, 1]) for (let k = 0; k < 3; k++) enemyBullet(B.x + s * 50, B.y + B.h * 0.35, Math.PI / 2 - s * (0.55 + k * 0.22), 190 + k * 20, 8, "#ff8a2f");
        }
        B.laser.x = B.x; B.laser.t = tm - 1.2;
      } else B.laser = null;
      return;
    }
    B.laser = null;
  }
  if (id === "boss5") {                              // 구미호 드래곤: 용의 숨결 전에 기운을 모으는 모션
    const mode = Math.floor(B.t / 3.5) % 3, tm = B.t % 3.5;
    if (mode === 2) { B.act = tm < 0.45 ? 5 : tm < 0.9 ? 6 : 7; if (tm < 0.9) return; }
    else if (mode === 0 && B.t > 3.5 && tm < 0.5) B.act = 8;
  }

  B.fireT -= dt * G.d.fire * (rage < 0.5 ? 1.35 : 1) * (B.slowT > 0 ? 0.6 : 1);
  B.ang += dt * (id === "boss2" ? 2.2 : 1.4);
  const cx = B.x, cy = B.y + B.h * 0.2;
  if (B.fireT > 0) return;

  if (id === "boss1") {
    if (Math.floor(B.t) % 4 < 2) { fan(cx, cy, 5, 0.18, 200, "#7ff3ff"); B.fireT = 0.7; }
    else { for (let i = -2; i <= 2; i++) enemyBullet(cx + i * 40, cy, Math.PI / 2 + Math.sin(B.t * 3) * 0.6, 190, 5, "#ff9a3c"); B.fireT = 0.35; }
    if (rage < 0.5 && Math.random() < 0.3) ring(cx, cy, 14, 150, B.ang, "#7ff3ff");
  } else if (id === "boss2") {
    for (let k = 0; k < 2; k++) enemyBullet(cx, cy, B.ang + k * Math.PI, 170, 5, "#ffb43c");
    B.fireT = 0.09;
    if (Math.floor(B.t * 10) % 25 === 0) fan(cx, cy, 7, 0.14, 230, "#b66bff");
    if (rage < 0.5 && Math.floor(B.t * 10) % 30 === 0) ring(cx, cy, 20, 140, 0, "#9dff3c");
  } else if (id === "boss3") {
    const mode = Math.floor(B.t / 3) % 3;
    if (mode === 0) { ring(cx, cy, 16, 150, B.ang, "#9dff3c"); B.fireT = 0.8; }
    if (mode === 1) { fan(cx, cy, 3, 0.12, 280, "#ff5aff"); B.fireT = 0.25; }
    if (mode === 2) { for (let i = 0; i < 2; i++) enemyBullet(rand(30, W - 30), cy, Math.PI / 2, rand(150, 220), 5, "#ffe23c"); B.fireT = 0.12; }
    if (rage < 0.6 && Math.random() < 0.02 && G.foes.length < 6) { spawnMob("mob1", cx - 90, cy, "down"); spawnMob("mob1", cx + 90, cy, "down"); }
  } else if (id === "boss6") {
    // 둔클레오스: 이빨 탄막 → 거품 소용돌이 → 돌진 물기 → 불꽃 브레스(위에서 처리)
    const mode = Math.floor(B.t / 3.5) % 4;
    if (mode !== B.lastMode) { B.lastMode = mode; B.dashDone = false; }
    if (mode === 0) { fan(cx, cy + 30, 7, 0.15, 230, "#f4efe0"); B.fireT = 0.5; }
    if (mode === 1) { for (let k = 0; k < 2; k++) enemyBullet(cx, cy, B.ang * 1.2 + k * Math.PI, 130, 7, "#7fdcff"); B.fireT = 0.1; }
    if (mode === 2) {
      if (!B.dashDone) { B.dashDone = true; B.dash = { ph: "aim", t: 0, tx: clamp(G.p.x, 100, W - 100), ty: clamp(G.p.y - 150, 220, H - 240) }; }
      else { fan(cx, cy + 30, 3, 0.25, 200, "#f4efe0"); B.fireT = 0.7; }
    }
    if (rage < 0.5 && Math.floor(B.t * 10) % 30 === 0) ring(cx, cy, 16, 120, B.ang, "#7fdcff");
    if (rage < 0.35 && Math.random() < 0.012 && G.foes.length < 5) { spawnMob("mob6", cx - 100, cy, "crab"); spawnMob("mob6", cx + 100, cy, "crab"); }
  } else if (id === "boss8") {
    // 아르겐타비스: 깃털 폭풍 → 쌍기관포 + 까치 → 오작교 다리 탄막
    const mode = Math.floor(B.t / 4) % 3;
    const wl = B.x - B.w * 0.36, wr = B.x + B.w * 0.36, wy = B.y - B.h * 0.12, al = B.x - B.w * 0.3, ar = B.x + B.w * 0.3, ay = B.y + B.h * 0.38;
    if (mode === 0) { fan(wl, wy, 4, 0.16, 220, "#7fd0ff"); fan(wr, wy, 4, 0.16, 220, "#7fd0ff"); B.fireT = 0.55; }
    if (mode === 1) {
      const g = (B.gun = !B.gun) ? al : ar;
      enemyBullet(g, ay, aim(g, ay), 290, 4, "#ffb43c"); B.fireT = 0.11;
      if (Math.random() < 0.04 && G.foes.length < 5) { const left = Math.random() < 0.5; for (let i = 0; i < 2; i++) spawnMob("mob12", left ? -30 - i * 50 : W + 30 + i * 50, 120 + i * 20, left ? "swoopR" : "swoopL"); }
    }
    if (mode === 2) {                    // 다리처럼 한 줄로 내려오는 탄막: 틈으로 빠져나가기
      const gap = clamp(G.p.x + rand(-120, 120), 70, W - 70);
      for (let x = 14; x < W; x += 26) if (Math.abs(x - gap) > 52) enemyBullet(x, B.y + B.h * 0.3, Math.PI / 2, 140, 5, "#ffd23c");
      B.fireT = 1.15;
    }
    if (rage < 0.5 && Math.floor(B.t * 10) % 26 === 0) ring(B.x, B.y, 18, 140, B.ang, "#b66bff");
    if (rage < 0.35 && Math.random() < 0.012 && G.foes.length < 5) for (let i = 0; i < 2; i++) spawnMob("mob13", 120 + i * 240, -40, "dive");
  } else if (id === "boss5") {
    // 구미호 드래곤: 아홉 꼬리 부채 → 여우불 → 용의 숨결
    const mode = Math.floor(B.t / 3.5) % 3;
    if (mode === 0) { fan(cx, cy, 9, 0.13, 210, "#ffb43c"); B.fireT = 0.85; }
    if (mode === 1) {
      for (let i = 0; i < 3; i++) { enemyBullet(cx + (i - 1) * 60, cy, Math.PI / 2 + (i - 1) * 0.5, 150, 7, "#b66bff"); G.eb[G.eb.length - 1].home = 1.6; }
      B.fireT = 0.6;
    }
    if (mode === 2) { enemyBullet(cx, cy + 20, Math.PI / 2 + Math.sin(B.t * 2.5) * 0.9, 260, 5, "#ff7a2f"); enemyBullet(cx, cy + 20, Math.PI / 2 - Math.sin(B.t * 2.5) * 0.9, 260, 5, "#ff7a2f"); B.fireT = 0.06; }
    if (rage < 0.5 && Math.floor(B.t * 10) % 28 === 0) ring(cx, cy, 18, 140, B.ang, "#ffd23c");
    if (rage < 0.35 && Math.random() < 0.012 && G.foes.length < 5) { spawnMob("mob4", cx - 110, cy, "down"); spawnMob("mob4", cx + 110, cy, "down"); }
  } else {
    // 알파 와스프(4번째 중간 보스): 체력에 따라 3단계
    const phase = rage > 0.66 ? 1 : rage > 0.33 ? 2 : 3;
    if (phase === 1) {
      for (let k = 0; k < 3; k++) enemyBullet(cx, cy, B.ang + k * (Math.PI * 2 / 3), 160, 5, "#7ff3ff");
      if (Math.floor(B.t * 10) % 12 === 0) fan(cx, cy, 5, 0.16, 240, "#ffd23c");
      B.fireT = 0.13;
    } else if (phase === 2) {
      ring(cx, cy, 22, 150, B.ang, "#ff7a2f");
      fan(cx, cy, 7, 0.1, 260, "#ffd23c");
      B.fireT = 0.65;
      if (Math.random() < 0.15 && G.foes.length < 6) spawnMob("mob2", Math.random() < 0.5 ? -30 : W + 30, 120, Math.random() < 0.5 ? "swoopR" : "swoopL");
    } else {
      for (let k = 0; k < 4; k++) enemyBullet(cx, cy, B.ang * 1.6 + k * Math.PI / 2, 190, 5, "#ff4d6d");
      if (Math.floor(B.t * 10) % 8 === 0) fan(cx, cy, 5, 0.2, 280, "#7ff3ff");
      if (Math.floor(B.t * 10) % 20 === 0) ring(cx, cy, 26, 130, 0, "#ffd23c");
      B.fireT = 0.12;
    }
  }
}

// 최종 보스 파워 스페이스 쉽: 체력에 따라 3단계, 눈에서 레이저
function updateFinal(B, dt, targetY, rage) {
  const phase = rage > 0.66 ? 1 : rage > 0.33 ? 2 : 3;
  if (phase !== (B.phase || 1)) {
    B.phase = phase; G.eb = []; B.fireT = 1.2; if (settings.shake) G.shake = 10; SFX.warn();
    setBanner(phase === 2 ? "PHASE 2" : "FINAL PHASE", phase === 2 ? "눈이 빛나기 시작했어요!" : "파워 스페이스 쉽이 폭주해요!", 2);
  }
  B.x = W / 2 + Math.sin(B.t * 0.55) * (phase === 3 ? 90 : 70);
  B.y = targetY + 22 + Math.sin(B.t * 1.1) * 14;   // 체력바와 겹치지 않게 조금 아래
  const L = B.laser;
  if (L) {                                  // 레이저: 경고 → 발사
    L.t += dt;
    if (L.ph === "warn") { L.x += (G.p.x - L.x) * (phase === 3 ? 1.6 : 1) * dt; if (L.t > 1.0) { L.ph = "fire"; L.t = 0; SFX.bigBoom(); if (settings.shake) G.shake = 6; } }
    else if (L.t > 0.9) B.laser = null;
  }
  B.fireT -= dt * G.d.fire * (B.slowT > 0 ? 0.6 : 1);
  B.ang += dt * 1.5;
  if (B.fireT > 0) return;
  const cx = B.x, cy = B.y + B.h * 0.2, gunL = B.x - B.w * 0.36, gunR = B.x + B.w * 0.36, gy = B.y + B.h * 0.4;
  const laserEvery = phase === 2 ? 5 : 3.6;
  if (phase >= 2 && !B.laser && B.t - (B.lastLaser || 0) > laserEvery) { B.lastLaser = B.t; B.laser = { ph: "warn", t: 0, x: G.p.x, w: 46 }; }
  if (phase === 1) {
    // 양쪽 대포 연사 + 눈에서 조준탄
    const sw = Math.sin(B.t * 2) * 0.35;
    enemyBullet(gunL, gy, Math.PI / 2 + sw, 230, 5, "#5ad8ff"); enemyBullet(gunR, gy, Math.PI / 2 - sw, 230, 5, "#5ad8ff");
    if (Math.floor(B.t * 10) % 14 === 0) fan(cx, cy, 5, 0.17, 220, "#ffd23c");
    B.fireT = 0.16;
  } else if (phase === 2) {
    // 분홍 깃털 날개탄 + 대포
    if (Math.floor(B.t * 10) % 10 === 0) { for (let i = 0; i < 5; i++) { enemyBullet(B.x - B.w * 0.45, B.y, Math.PI * 0.35 + i * 0.12, 180, 5, "#ff5aa8"); enemyBullet(B.x + B.w * 0.45, B.y, Math.PI * 0.65 - i * 0.12, 180, 5, "#ff5aa8"); } }
    else { enemyBullet(gunL, gy, aim(gunL, gy), 250, 4, "#5ad8ff"); enemyBullet(gunR, gy, aim(gunR, gy), 250, 4, "#5ad8ff"); }
    B.fireT = 0.32;
    if (Math.random() < 0.05 && G.foes.length < 4) spawnMob("mob11", Math.random() < 0.5 ? 80 : W - 80, -40, "vform");
  } else {
    // 폭주: 네 갈래 회전탄 + 원형탄 + 레이저 자주
    for (let k = 0; k < 4; k++) enemyBullet(cx, cy, B.ang * 1.4 + k * Math.PI / 2, 180, 5, "#ff5aa8");
    if (Math.floor(B.t * 10) % 18 === 0) ring(cx, cy, 22, 130, B.ang, "#7ff3ff");
    if (Math.floor(B.t * 10) % 9 === 0) { enemyBullet(gunL, gy, aim(gunL, gy), 270, 5, "#ffd23c"); enemyBullet(gunR, gy, aim(gunR, gy), 270, 5, "#ffd23c"); }
    B.fireT = 0.13;
    if (Math.random() < 0.012 && G.foes.length < 4) { spawnMob("mob9", 90, -40, "bloom"); spawnMob("mob10", W - 90, -40, "stare"); }
  }
}

// =====================================================
//  충돌 처리
// =====================================================
const hitBox = (o, sx = 0.38, sy = 0.32) => ({ rx: o.w * sx, ry: o.h * sy });
function inEllipse(px, py, o, sx, sy, pad = 0) {
  const { rx, ry } = hitBox(o, sx, sy);
  const dx = (px - o.x) / (rx + pad), dy = (py - o.y) / (ry + pad);
  return dx * dx + dy * dy <= 1;
}
// 적(잡몹·보스)에게 피해 주기
function damage(t, amount, quiet) {
  if (t.dead || (t === G.boss && !G.boss)) return;
  t.hp -= amount; if (!quiet) t.hitT = 0.06;
  if (t.isBoss) { G.score += quiet ? 0 : 5; if (t.hp <= 0 && G.boss === t) killBoss(t); return; }
  if (t.hp <= 0) { t.dead = true; G.score += t.score; stats.kills++; if (G.diaT > 0) G.bonusPts += t.score / 10 * 2; explode(t.x, t.y, t.type === "mob3" ? 30 : 16); SFX.boom(); drop(t.x, t.y); }
  else if (!quiet) SFX.hit();
}
function nearestTarget(x, y, except) {
  let best = null, bd = 1e9;
  for (const f of G.foes) if (!f.dead && f !== except && f.y > 0) { const d = (f.x - x) ** 2 + (f.y - y) ** 2; if (d < bd) { bd = d; best = f; } }
  if (G.boss && !G.boss.entering && G.boss !== except) { const d = (G.boss.x - x) ** 2 + (G.boss.y - y) ** 2; if (d < bd) best = G.boss; }
  return best;
}
function onHit(b, t) {
  damage(t, b.dmg);
  if (b.kind === "ice") t.slowT = 1.3;
  if (b.kind === "venom") { t.poison = Math.min(t.isBoss ? 10 : 6, (t.poison || 0) + 0.7); t.poisonT = 3; }
  if (b.kind === "flame") b.dead = true;
  if (b.kind === "bolt") {                       // 번개: 가까운 다른 적에게 튐
    let from = t;
    for (let i = 0; i < b.chain; i++) {
      const n = nearestTarget(from.x, from.y, from);
      if (!n || (n.x - from.x) ** 2 + (n.y - from.y) ** 2 > 190 * 190) break;
      G.fx.push({ line: true, x: from.x, y: from.y, x2: n.x, y2: n.y, life: 0.15, max: 0.15, col: "#ffe94d" });
      damage(n, b.dmg * 0.6, true); n.hitT = 0.06; from = n;
    }
  }
}
function collide() {
  const p = G.p, B = G.boss;
  if (p.dead) return;
  // 내 총알 → 적
  for (const b of G.shots) {
    if (b.dead) continue;
    for (const f of G.foes) {
      if (f.dead || (b.hits && b.hits.has(f))) continue;
      if (inEllipse(b.x, b.y, f, 0.42, 0.38, 3 + b.w / 3)) {
        if (b.pierce) b.hits.add(f); else b.dead = true;
        onHit(b, f);
        if (!b.pierce) break;
      }
    }
    if (!b.dead && G.boss && !G.boss.entering && !(b.hits && b.hits.has(G.boss)) && inEllipse(b.x, b.y, G.boss, 0.36, 0.34, 3 + b.w / 3)) {
      if (b.pierce) b.hits.add(G.boss); else b.dead = true;
      if (Math.random() < 0.3) explode(b.x, b.y, 3, ["#fff", "#ffd23c"], 0.5);
      onHit(b, G.boss);
    }
  }
  if (p.inv > 0 || G.phase === "clear" || G.stealthT > 0) { pickItems(); return; }
  // 적 총알·몸통 → 나 (판정은 비행기 가운데 작은 원)
  const pr = 6;
  for (const b of G.eb) {
    const dx = b.x - p.x, dy = b.y - p.y;
    if (dx * dx + dy * dy < (b.r + pr) ** 2) { b.dead = true; hurt(); return; }
  }
  if (B && B.laser && B.laser.ph === "fire" && Math.abs(p.x - B.laser.x) < B.laser.w / 2 + 4 && p.y > B.y) { hurt(); return; }
  if (G.barT <= 0) for (const f of G.foes) if (!f.dead && inEllipse(p.x, p.y, f, 0.35, 0.3, 6)) { f.hp -= 5; if (f.hp <= 0) { f.dead = true; explode(f.x, f.y); } hurt(); return; }
  if (B && !B.entering && inEllipse(p.x, p.y, B, 0.3, 0.28, 6)) { hurt(); return; }
  pickItems();
}
function pickItems() {
  const p = G.p;
  for (const it of G.items) {
    if (Math.abs(it.x - p.x) < 28 && Math.abs(it.y - p.y) < 30) {
      it.dead = true; SFX.power();
      if (it.kind === "P") { if (p.power < 4) p.power++; else G.score += 1000; }
      else { if (G.lives < 6) G.lives++; else G.score += 1000; }
    }
  }
}
function hurt() {
  const p = G.p;
  G.lives--; SFX.hurt(); explode(p.x, p.y, 30, ["#ff4d6d", "#fff", "#7ff3ff"]);
  if (settings.shake) G.shake = 12; G.flash = 0.6;
  G.eb = [];                                // 맞으면 화면의 적 총알을 지워 줌
  p.power = G.perm === "joker" ? 4 : Math.max(1, p.power - 1);   // 조커 배터리는 파워가 안 줄어요
  if (G.lives <= 0 && G.ship.revive && !G.revived) {   // 파워 피닉스: 한 번 부활
    G.revived = true; G.lives = 1; p.power = 4;
    explode(p.x, p.y, 60, ["#ffd23c", "#ff7a2f", "#fff"], 1.5); setBanner("PHOENIX", "불사조처럼 부활!", 1.8); SFX.power();
  }
  if (G.lives <= 0) { p.dead = true; return setTimeout(() => endGame(false), 900); }
  p.inv = 2.2; p.x = W / 2; p.y = H - 90;
}
function killBoss(B) {
  G.score += B.score; G.boss = null; G.eb = []; if (G.diaT > 0) G.bonusPts += B.score / 10 * 2;
  for (let i = 0; i < 6; i++) setTimeout(() => G && explode(B.x + rand(-B.w / 3, B.w / 3), B.y + rand(-B.h / 3, B.h / 3), 40, undefined, 1.6), i * 150);
  SFX.bigBoom(); if (settings.shake) G.shake = 20; G.flash = 1;
  G.foes.forEach((f) => { f.dead = true; explode(f.x, f.y, 10); });
  G.phase = "clear"; G.phaseT = 0;
  stats.bosses[B.id] = (stats.bosses[B.id] || 0) + 1; flushStats();
  if (!cleared.includes(G.stage)) { cleared.push(G.stage); store.set("cleared", cleared); }
  drop(B.x, B.y, "both");
  if (G.stage < STAGES.length - 1) setBanner(STAGES[G.stage].name, "CLEAR!", 3);
  else setBanner("ALL CLEAR!", "군단을 물리치고 우주를 지켜냈어요!", 3.5);
}

function endGame(win) {
  if (!G || G.over) return;
  G.over = true;
  stopMusic();
  store.set("save", null);                        // 게임이 끝나면 이어하기 기록은 지움
  stats.bestStage = Math.max(stats.bestStage, G.stage + 1);
  if (win) stats.clears++; else stats.gameovers++;
  stats.bestScore = Math.max(stats.bestScore, G.score); flushStats();
  G.win = win; G.rankSaved = false;
  const best = Math.max(G.best, G.score); store.set("best", best);
  $("endTitle").textContent = win ? "🏆 ALL CLEAR! 🏆" : "GAME OVER";
  $("endScore").textContent = G.score.toLocaleString();
  $("endBest").textContent = G.score >= G.best && G.score > 0 ? "🏆 최고 기록 달성!" : `최고 기록 ${best.toLocaleString()}`;
  const dia = Math.floor(G.bonusPts || 0);                       // 포인트 다이아 보너스
  const earned = Math.floor(G.score / 10) + (win ? 3000 : 0) + dia;   // 점수 10점 = 1포인트, 최종 클리어 보너스 3000P
  points += earned; store.set("points", points);
  $("endPoints").textContent = `💰 +${fmt(earned)}P${win ? " (클리어 보너스 포함)" : ""}${dia ? ` · 💎 다이아 보너스 +${fmt(dia)}P` : ""} · 보유 ${fmt(points)}P`;
  $("endBox").hidden = false;
  const r = rankPlace(G.score);
  $("nameBox").hidden = r < 0; $("nameBox").querySelector(".name-row").hidden = false;
  if (r >= 0) { $("nameRank").textContent = `🏆 TOP 10 진입! ${r + 1}위예요. 이름을 남겨 주세요`; $("nameIn").value = store.get("lastName", ""); setTimeout(() => $("nameIn").focus(), 50); }
}

// =====================================================
//  그리기
// =====================================================
function drawSprite(name, x, y, flash, alpha = 1) {
  const s = size(name);
  ctx.globalAlpha = alpha;
  ctx.drawImage(IMG[name], x - s.w / 2, y - s.h / 2, s.w, s.h);
  if (flash) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(IMG[name], x - s.w / 2, y - s.h / 2, s.w, s.h); ctx.globalCompositeOperation = "source-over"; }
  ctx.globalAlpha = 1;
}
const SHOT_COL = { plane4: ["#fff", "#ff4d6d"], plane1: ["#fff", "#b98bff"], plane2: ["#fff", "#7ff3ff"], plane3: ["#fff", "#a46bff"],
  sp1: ["#fff", "#b66bff"], sp2: ["#fff2a0", "#ff7a2f"], sp3: ["#fff", "#9fe8ff"], sp4: ["#fff", "#ffe94d"],
  sp5: ["#eaffc0", "#5ee83a"], sp6: ["#fff", "#ff5ad0"], sp7: ["#fff", "#ff2a3a"], sp8: ["#fff", "#ff6fae"] };

// 특수 탄 모양 그리기
function drawShot(b, sc) {
  const k = b.kind;
  if (!k || k === "normal") {
    ctx.fillStyle = sc[1]; ctx.fillRect(b.x - b.w / 2 - 1, b.y - b.h / 2, b.w + 2, b.h);
    ctx.fillStyle = sc[0]; ctx.fillRect(b.x - b.w / 4, b.y - b.h / 2, b.w / 2, b.h); return;
  }
  const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
  ctx.shadowColor = sc[1]; ctx.shadowBlur = 10;
  if (k === "crescent") {
    ctx.lineCap = "round"; ctx.strokeStyle = sc[1]; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, b.w * 0.55, b.w * 0.7, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = "#e6d4ff"; ctx.lineWidth = 2; ctx.stroke();
  } else if (k === "flame") {
    ctx.globalAlpha = Math.min(1, b.life * 2.5);
    ctx.fillStyle = sc[1]; ctx.beginPath(); ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sc[0]; ctx.beginPath(); ctx.arc(0, 0, b.w / 4, 0, Math.PI * 2); ctx.fill();
  } else if (k === "ice") {
    ctx.fillStyle = sc[1]; ctx.beginPath(); ctx.moveTo(0, -b.h / 2); ctx.lineTo(b.w / 2, 0); ctx.lineTo(0, b.h / 2); ctx.lineTo(-b.w / 2, 0); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(-1, -b.h / 2 + 3, 2, b.h - 6);
  } else if (k === "bolt") {
    ctx.strokeStyle = sc[1]; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(0, -b.h / 2); ctx.lineTo(4, -3); ctx.lineTo(-4, 3); ctx.lineTo(0, b.h / 2); ctx.stroke();
  } else if (k === "venom") {
    ctx.fillStyle = sc[1]; ctx.beginPath(); ctx.ellipse(0, 0, b.w / 2 + 1, b.h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sc[0]; ctx.fillRect(-1, -b.h / 2 + 2, 2, b.h / 2);
  } else if (k === "missile") {
    ctx.fillStyle = sc[1]; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = "#fff"; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, 3);
    ctx.fillStyle = "#ffd23c"; ctx.fillRect(-2, b.h / 2, 4, 4 + Math.random() * 4);
  } else if (k === "laser") {
    ctx.fillStyle = sc[1]; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = "#fff"; ctx.fillRect(-b.w / 6, -b.h / 2, b.w / 3, b.h);
  } else if (k === "bounce") {
    ctx.fillStyle = sc[1]; ctx.beginPath(); ctx.arc(0, 0, b.w / 2 + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, b.w / 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function draw() {
  ctx.save();
  if (G.shake) ctx.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake));
  // 배경
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#060818"); g.addColorStop(1, "#101a3d");
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  G.stars.forEach((s) => { ctx.fillStyle = s.z > 1.2 ? "#fff" : s.z > 0.7 ? "#9fb8ff" : "#4f5e9a"; ctx.fillRect(s.x, s.y, s.z * 1.6, s.z * 1.6 * (G.boss ? 2.5 : 1)); });

  // 아이템
  G.items.forEach((it) => {
    const bob = Math.sin(it.t * 6) * 2;
    ctx.fillStyle = it.kind === "P" ? "#ffd23c" : "#ff4d6d";
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
    ctx.fillRect(it.x - 12, it.y - 12 + bob, 24, 24); ctx.shadowBlur = 0;
    ctx.fillStyle = it.kind === "P" ? "#5a3a00" : "#fff";
    ctx.font = "bold 16px 'Press Start 2P', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(it.kind === "P" ? "P" : "♥", it.x, it.y + 1 + bob);
  });

  // 적
  const status = (t) => {
    if (t.slowT > 0) { ctx.fillStyle = "rgba(160,230,255,.85)"; for (let i = 0; i < 3; i++) ctx.fillRect(t.x - t.w * 0.3 + i * t.w * 0.3, t.y - t.h * 0.45, 4, 4); }
    if (t.poisonT > 0 && Math.random() < 0.35) G.fx.push({ x: t.x + rand(-t.w / 4, t.w / 4), y: t.y + rand(-t.h / 4, t.h / 4), vx: 0, vy: -30, life: 0.4, max: 0.4, sz: 3, col: "#7dff3c" });
  };
  G.foes.forEach((f) => { drawSprite(f.type, f.x, f.y, f.hitT > 0); status(f); });
  if (G.boss && G.boss.dash && G.boss.dash.ph === "aim") {   // 돌진 경고: 빨간 줄
    const bx = G.boss.x - G.boss.w * 0.3, bw = G.boss.w * 0.6, bh = G.boss.dash.ty - G.boss.y + G.boss.h * 0.5;
    ctx.fillStyle = `rgba(255,40,70,${0.3 + 0.18 * Math.sin(G.t * 30)})`; ctx.fillRect(bx, G.boss.y, bw, bh);
    ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.strokeRect(bx, G.boss.y, bw, bh); ctx.setLineDash([]);
    ctx.fillStyle = "#fff"; ctx.font = "bold 22px 'Press Start 2P', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (Math.floor(G.t * 8) % 2) ctx.fillText("!", G.boss.x, G.boss.y + bh * 0.6);
  }
  if (G.boss && G.boss.laser) {             // 최종 보스 레이저
    const L = G.boss.laser, top = G.boss.y + G.boss.h * (L.top ?? 0.15);
    if (L.ph === "warn") {
      ctx.fillStyle = L.fire ? `rgba(255,120,40,${0.15 + 0.12 * Math.sin(G.t * 30)})` : `rgba(90,200,255,${0.15 + 0.12 * Math.sin(G.t * 30)})`; ctx.fillRect(L.x - L.w / 2, top, L.w, H - top);
      ctx.strokeStyle = L.fire ? "#ff8a2f" : "#5ad8ff"; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(L.x - L.w / 2, top, L.w, H - top); ctx.setLineDash([]);
      ctx.fillStyle = "#fff"; ctx.font = "bold 22px 'Press Start 2P', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (Math.floor(G.t * 8) % 2) ctx.fillText("!", L.x, H * 0.6);
    } else if (L.fire) {                       // 불꽃 기둥
      const w = L.w * (0.85 + 0.15 * Math.sin(G.t * 40));
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(255,70,20,.55)"; ctx.fillRect(L.x - w / 2 - 10, top, w + 20, H - top);
      ctx.fillStyle = "rgba(255,150,40,.8)"; ctx.fillRect(L.x - w / 2, top, w, H - top);
      ctx.fillStyle = "rgba(255,240,170,.9)"; ctx.fillRect(L.x - w / 5, top, w / 2.5, H - top);
      ctx.globalCompositeOperation = "source-over";
      if (Math.random() < 0.7) G.fx.push({ x: L.x + rand(-w / 2, w / 2), y: rand(top, H), vx: rand(-60, 60), vy: rand(-40, 40), life: 0.35, max: 0.35, sz: rand(3, 6), col: Math.random() < 0.5 ? "#ffd23c" : "#ff5a1a" });
    } else {
      const k = 1 - L.t / 0.9, w = L.w * (0.7 + 0.3 * Math.sin(G.t * 60));
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(60,150,255,${0.55 * k + 0.2})`; ctx.fillRect(L.x - w / 2 - 8, top, w + 16, H - top);
      ctx.fillStyle = `rgba(160,230,255,${0.8 * k + 0.2})`; ctx.fillRect(L.x - w / 2, top, w, H - top);
      ctx.fillStyle = "#fff"; ctx.fillRect(L.x - w / 6, top, w / 3, H - top);
      ctx.globalCompositeOperation = "source-over";
    }
  }
  if (G.boss) { drawSprite(bossFrame(G.boss), G.boss.x, G.boss.y, G.boss.hitT > 0); status(G.boss); }

  // 내 총알
  const sc = SHOT_COL[G.ship.id];
  G.shots.forEach((b) => drawShot(b, sc));

  // 플레이어 (무적일 때 깜빡임)
  const p = G.p;
  if (!p.dead && (p.inv <= 0 || Math.floor(G.t * 12) % 2 === 0)) {
    // 엔진 불꽃
    ctx.fillStyle = Math.floor(G.t * 20) % 2 ? "#ffd23c" : "#ff7a2f";
    const sz = size(G.ship.id);
    ctx.fillRect(p.x - 4, p.y + sz.h / 2 - 4, 8, 8 + Math.random() * 6);
    if (G.barT > 0) drawBarrier(p);
    drawSprite(G.ship.id, p.x, p.y, false, G.stealthT > 0 ? 0.35 + 0.15 * Math.sin(G.t * 10) : 1);
    if (G.stealthT > 0) { ctx.strokeStyle = "rgba(120,255,120,.7)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 30, G.t * 3, G.t * 3 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (isTouch || p.inv > 0 || settings.hitbox) { ctx.strokeStyle = "rgba(127,243,255,.8)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.stroke(); }
  }

  // 적 총알
  G.eb.forEach((b) => {
    ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 2, 0, Math.PI * 2); ctx.fill();
  });

  // 폭발 조각
  G.fx.forEach((f) => {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    if (f.line) {                                    // 연쇄 번개
      ctx.strokeStyle = f.col; ctx.lineWidth = 3; ctx.shadowColor = f.col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(f.x, f.y);
      for (let i = 1; i < 6; i++) ctx.lineTo(f.x + (f.x2 - f.x) * i / 6 + rand(-8, 8), f.y + (f.y2 - f.y) * i / 6 + rand(-8, 8));
      ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.shadowBlur = 0;
    } else if (f.text) {                             // 아이템 글자
      ctx.font = "bold 16px 'Pretendard', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.7)"; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
    } else { ctx.fillStyle = f.col; ctx.fillRect(f.x - f.sz / 2, f.y - f.sz / 2, f.sz, f.sz); }
  });
  ctx.globalAlpha = 1;
  ctx.restore();

  if (G.flash && settings.flash) { ctx.fillStyle = `rgba(255,255,255,${G.flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
  drawHUD();
}

function drawHUD() {
  ctx.textBaseline = "top"; ctx.textAlign = "left";
  ctx.font = "12px 'Press Start 2P', monospace";
  ctx.fillStyle = "#8ff4ff"; ctx.fillText("SCORE", 12, 12);
  ctx.fillStyle = "#fff"; ctx.fillText(String(G.score).padStart(7, "0"), 12, 30);
  ctx.textAlign = "center"; ctx.fillStyle = "#ff8fa3"; ctx.fillText("HI", W / 2 - 10, 12);
  ctx.fillStyle = "#fff"; ctx.fillText(String(Math.max(G.best, G.score)).padStart(7, "0"), W / 2 - 10, 30);

  // 목숨
  const icon = IMG[G.ship.id], s = size(G.ship.id), iw = 20, ih = iw * s.h / s.w;
  for (let i = 0; i < G.lives; i++) ctx.drawImage(icon, 12 + i * 24, H - 14 - ih, iw, ih);
  drawPermHud();
  // 파워
  ctx.textAlign = "right"; ctx.font = "10px 'Press Start 2P', monospace";
  ctx.fillStyle = "#ffd23c"; ctx.fillText("POWER", W - 12, H - 34);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i < G.p.power ? "#ffd23c" : "#2a3365"; ctx.fillRect(W - 12 - (4 - i) * 16, H - 20, 12, 8); }

  drawItemTimers();
  // 보스 체력
  const B = G.boss;
  if (B) {
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(60, 56, W - 120, 12);
    ctx.fillStyle = B.hp / B.max < 0.33 ? "#ff4d6d" : "#ffd23c"; ctx.fillRect(62, 58, (W - 124) * Math.max(0, B.hp / B.max), 8);
    ctx.textAlign = "center"; ctx.font = "9px 'Press Start 2P', monospace"; ctx.fillStyle = "#fff"; ctx.fillText(B.name, W / 2, 72);
  }

  // 배너 (STAGE 1 / WARNING 등)
  const bn = G.banner;
  if (bn) {
    const k = Math.min(1, (bn.max - bn.t) * 4, bn.t * 3);
    ctx.globalAlpha = k;
    const warn = bn.big === "WARNING";
    ctx.fillStyle = warn ? "rgba(120,0,20,.55)" : "rgba(10,20,60,.55)"; ctx.fillRect(0, H / 2 - 60, W, 110);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "26px 'Press Start 2P', monospace";
    ctx.fillStyle = warn ? (Math.floor(G.t * 6) % 2 ? "#ff4d6d" : "#fff") : "#8ff4ff";
    ctx.fillText(bn.big, W / 2, H / 2 - 18);
    ctx.font = "bold 18px Pretendard, sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(bn.small, W / 2, H / 2 + 22);
    ctx.globalAlpha = 1;
  }
}

// =====================================================
//  화면 크기 맞추기 + 게임 루프
// =====================================================
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
}
addEventListener("resize", () => { if (G) { resize(); placeItemBar(); } });

let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  if (!G || $("game").hidden) return;
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (!G.paused && !G.over) update(dt);
  draw();
}
requestAnimationFrame(loop);

// 처음 화면
show("title");


// =====================================================
//  기록: 통계 · 이어하기 · TOP 10 · 세이브 코드
// =====================================================
const DIFF_KR = { easy: "쉬움", normal: "보통", hard: "어려움" };
const stats = Object.assign({ plays: 0, kills: 0, time: 0, clears: 0, gameovers: 0, bestStage: 0, bestScore: 0, bosses: {} }, store.get("stats", {}));
let noFlush = false;   // 코드를 불러온 직후에는 예전 통계로 덮어쓰지 않게
function flushStats() { if (!noFlush) store.set("stats", stats); }

// ---------- 이어하기: 스테이지가 시작될 때마다 저장 ----------
function saveCheckpoint() {
  if (!G) return;
  store.set("save", { stage: G.stage, startStage: G.startStage, score: G.score, lives: G.lives, power: G.p.power,
    ship: settings.ship, diff: settings.diff, revived: !!G.revived, bonusPts: G.bonusPts || 0, date: Date.now() });
}
function showContinue() {
  const s = store.get("save", null);
  $("contOpen").hidden = !s; document.querySelector(".cont-m").hidden = !s;
  if (s) $("contInfo").textContent = `STAGE ${s.stage + 1} · ${fmt(s.score)}점`;
}
function continueGame() {
  const s = store.get("save", null); if (!s) return;
  settings.ship = s.ship; settings.diff = s.diff; saveSettings();
  stats.plays--;                                   // 이어하기는 새 판으로 세지 않음
  startGame(s.stage);
  Object.assign(G, { score: s.score, lives: s.lives, revived: s.revived, startStage: s.startStage, bonusPts: s.bonusPts || 0 });
  G.p.power = s.power;
  setBanner("CONTINUE", `${STAGES[s.stage].name} · ${STAGES[s.stage].planet}`, 2.4);
  saveCheckpoint();
}
$("contOpen").addEventListener("click", () => menuGo("continue"));

// ---------- TOP 10 ----------
const getRank = () => { const r = store.get("rank", []); return Array.isArray(r) ? r : []; };
function rankPlace(score) {
  if (score <= 0) return -1;
  const r = getRank(); const i = r.findIndex((e) => score > e.score);
  return i >= 0 ? i : r.length < 10 ? r.length : -1;
}
function saveRank() {
  if (!G || !G.over || G.rankSaved || $("nameBox").hidden) return;
  const name = ($("nameIn").value.trim() || "PLAYER").slice(0, 8);
  const d = new Date(), date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  const entry = { name, score: G.score, ship: G.ship.name, img: G.ship.id, stage: G.win ? "ALL CLEAR" : `STAGE ${G.stage + 1}`, diff: DIFF_KR[settings.diff] || "", date, t: Date.now() };
  const r = getRank(); r.push(entry); r.sort((a, b) => b.score - a.score); r.length = Math.min(r.length, 10);
  store.set("rank", r); store.set("lastName", name);
  G.rankSaved = true; G.rankT = entry.t;
  return r.findIndex((e) => e.t === entry.t);
}
$("nameOk").addEventListener("click", () => {
  const i = saveRank(); if (i === undefined) return;
  SFX.power(); $("nameRank").textContent = `✓ ${i + 1}위로 저장했어요! (타이틀 → RECORDS에서 볼 수 있어요)`;
  $("nameBox").querySelector(".name-row").hidden = true;
});

// ---------- 기록 화면 ----------
let recTab = "rank";
function openRecords(tab = recTab) {
  recTab = tab;
  document.querySelectorAll("#recTabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  $("recRank").hidden = tab !== "rank"; $("recStats").hidden = tab !== "stats"; $("recCode").hidden = tab !== "code";
  if (tab === "rank") drawRank();
  if (tab === "stats") drawStats();
  if (tab === "code") { $("codeOut").value = makeCode(); $("codeMsg").textContent = ""; }
  show("records");
}
$("recOpen").addEventListener("click", () => menuGo("records"));
$("recTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { SFX.menu(); openRecords(b.dataset.tab); } });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function drawRank() {
  const r = getRank();
  if (!r.length) { $("recRank").innerHTML = `<p class="rec-empty">아직 기록이 없어요.<br>게임을 끝내고 이름을 남기면 여기에 순위가 올라가요!</p>`; return; }
  $("recRank").innerHTML = `<table class="rank-table"><tr><th>순위</th><th>이름</th><th>점수</th><th>기체</th><th>도달</th><th class="hide-m">난이도</th><th class="hide-m">날짜</th></tr>
    ${r.map((e, i) => `<tr class="r${i + 1}"><td>${i + 1}</td><td class="nm">${esc(e.name)}</td><td class="sc">${fmt(e.score)}</td>
      <td><img src="${esc(e.img)}.png" alt=""><span class="hide-m">${esc(e.ship)}</span></td><td>${e.stage === "ALL CLEAR" ? "🏆 ALL CLEAR" : esc(e.stage)}</td>
      <td class="hide-m">${esc(e.diff)}</td><td class="hide-m">${esc(e.date)}</td></tr>`).join("")}</table>`;
}
function drawStats() {
  const t = Math.floor(stats.time), hm = t >= 3600 ? `${Math.floor(t / 3600)}시간 ${Math.floor(t % 3600 / 60)}분` : `${Math.floor(t / 60)}분 ${t % 60}초`;
  const tile = (label, val) => `<div class="stat"><small>${label}</small><b>${val}</b></div>`;
  const order = STAGES.map((s) => s.boss);
  $("recStats").innerHTML = `<div class="stat-grid">
      ${tile("플레이 횟수", fmt(stats.plays) + "판")}${tile("총 플레이 시간", hm)}${tile("물리친 잡몹", fmt(stats.kills))}${tile("최고 점수", fmt(Math.max(stats.bestScore, store.get("best", 0))))}
      ${tile("가장 멀리 간 곳", stats.bestStage ? "STAGE " + stats.bestStage : "-")}${tile("ALL CLEAR", fmt(stats.clears) + "번")}${tile("GAME OVER", fmt(stats.gameovers) + "번")}${tile("보유 포인트", fmt(points) + "P")}
    </div>
    <h4>👾 보스 처치 기록</h4>
    <div class="boss-kills">${order.map((id) => { const n = stats.bosses[id] || 0;
      return `<div class="boss-kill ${n ? "" : "none"}"><img src="${id}.png" alt=""><span>${n ? BOSS[id].kr : "???"}</span><b>${n}번</b></div>`; }).join("")}</div>`;
}

// ---------- 세이브 코드 ----------
function checksum(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h.toString(36); }
function makeCode() {
  flushStats();
  const data = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("px-")) data[k] = localStorage.getItem(k); }
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = ""; bytes.forEach((b) => (bin += String.fromCharCode(b)));
  const b64 = btoa(bin);
  return `PXE-${b64}-${checksum(b64)}`;
}
function readCode(code) {
  const m = code.replace(/\s+/g, "").match(/^PXE-([A-Za-z0-9+/=]+)-([0-9a-z]+)$/);
  if (!m || checksum(m[1]) !== m[2]) return null;
  try {
    const bin = atob(m[1]), bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    return data && typeof data === "object" ? data : null;
  } catch { return null; }
}
$("codeCopy").addEventListener("click", async () => {
  const box = $("codeOut"); box.value = makeCode();
  try { await navigator.clipboard.writeText(box.value); $("codeMsg").textContent = "✓ 복사했어요! 안전한 곳에 붙여 넣어 보관하세요."; }
  catch { box.select(); document.execCommand("copy"); $("codeMsg").textContent = "✓ 복사했어요! (안 되면 코드를 직접 드래그해서 복사하세요)"; }
  SFX.power();
});
$("codeLoad").addEventListener("click", () => {
  const data = readCode($("codeIn").value);
  if (!data) { SFX.hit(); $("codeMsg").textContent = "✗ 코드가 올바르지 않아요. 처음부터 끝까지 빠짐없이 붙여 넣었는지 확인해 주세요."; return; }
  if (!confirm("지금 이 브라우저의 기록이 코드 속 기록으로 바뀌어요. 불러올까요?")) return;
  const old = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("px-")) old.push(k); }
  noFlush = true;
  old.forEach((k) => localStorage.removeItem(k));
  Object.entries(data).forEach(([k, v]) => { if (k.startsWith("px-") && typeof v === "string") localStorage.setItem(k, v); });
  alert("기록을 불러왔어요! 게임을 다시 시작할게요.");
  location.reload();
});
showContinue();


// =====================================================
//  일회성 아이템 (상점에서 사고 게임 중에 사용)
// =====================================================
const ITEMS = [
  { id: "heart",   img: "item1", name: "하트 젬",       price: 800,  desc: "목숨을 1개 회복해요 (최대 6개)" },
  { id: "clover",  img: "item2", name: "스텔스 클로버", price: 1200, desc: "6초 동안 몸이 투명해져서 적의 공격이 나를 통과해요" },
  { id: "diamond", img: "item3", name: "포인트 다이아", price: 1500, desc: "30초 동안 적을 물리칠 때마다 포인트가 3배" },
  { id: "bomb",    img: "item4", name: "스페이드 봄버", price: 2000, desc: "화면의 잡몹과 적 탄을 모두 날리고 보스 체력을 30% 깎아요" },
  { id: "bat",     img: "item5", name: "배트 팬던트",   price: 2500, desc: "10초 동안 붉은 베리어: 적 탄을 막고, 닿은 적의 체력을 흡수해요" },
];
const ITEM_MAX = 9;
const inv = Object.assign({ heart: 0, clover: 0, diamond: 0, bomb: 0, bat: 0 }, store.get("inv", {}));
const saveInv = () => store.set("inv", inv);

function drawItemShop() {
  $("itemGrid").innerHTML = ITEMS.map((it) => {
    const full = inv[it.id] >= ITEM_MAX, lack = it.price - points;
    return `<div class="card"><img src="${it.img}.png" alt=""><b>${it.name}</b><small>${it.desc}</small>
      <span class="price">${fmt(it.price)} P</span><span class="have">보유 ${inv[it.id]} / ${ITEM_MAX}</span>
      <button data-item="${it.id}" ${full || lack > 0 ? "disabled" : ""}>${full ? "가득 찼어요" : lack > 0 ? `${fmt(lack)}P 부족` : "1개 구매"}</button></div>`;
  }).join("");
}
$("itemGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-item]"); if (!b || b.disabled) return;
  const it = ITEMS.find((x) => x.id === b.dataset.item);
  if (points < it.price || inv[it.id] >= ITEM_MAX) return;
  points -= it.price; inv[it.id]++; store.set("points", points); saveInv();
  SFX.power(); showPoints(); drawShop();
  $("shopMsg").textContent = `🎒 ${it.name}을(를) 샀어요! (보유 ${inv[it.id]}개) 게임 중에 숫자키 ${ITEMS.indexOf(it) + 1}번이나 아이템 버튼으로 쓰세요.`;
});

// ---------- 게임 화면 아이템 버튼 ----------
function drawItemBar() {
  $("itemBar").innerHTML = ITEMS.map((it, i) => `<button class="item-btn ${inv[it.id] ? "" : "empty"}" data-use="${i}" title="${it.name} (${i + 1})">
    <span class="k">${i + 1}</span><img src="${it.img}.png" alt="${it.name}"><span class="n">${inv[it.id]}</span></button>`).join("");
}
function placeItemBar() {
  const r = cv.getBoundingClientRect(), bar = $("itemBar"), bh = 52;
  const below = innerHeight - r.bottom;                     // 세로 휴대폰은 화면 아래 빈 곳에
  bar.style.top = (below > bh + 8 ? r.bottom + (below - bh) / 2 : r.bottom - bh - (r.height * 0.075)) + "px";
}
$("itemBar").addEventListener("pointerdown", (e) => {
  const b = e.target.closest("[data-use]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); useItem(Number(b.dataset.use));
});

function itemToast(text, col = "#ffd23c") { G.fx.push({ text, x: G.p.x, y: G.p.y - 46, vx: 0, vy: -40, life: 1.4, max: 1.4, col }); }
function useItem(i) {
  const it = ITEMS[i];
  if (!G || !it || G.paused || G.over || G.p.dead || G.itemCD > 0) return;
  if (inv[it.id] <= 0) { SFX.hit(); itemToast(`${it.name} 없음 · 상점에서 사요`, "#8792bd"); return; }
  const p = G.p, B = G.boss;
  if (it.id === "heart") {
    if (G.lives >= 6) { itemToast("목숨이 이미 가득해요", "#8792bd"); return; }
    G.lives++; explode(p.x, p.y, 26, ["#ff4d6d", "#ffb3c6", "#fff"]); itemToast("+1 LIFE ♥", "#ff6f8f");
  }
  if (it.id === "clover") { G.stealthT = 6; itemToast("STEALTH!", "#7dff6a"); }
  if (it.id === "diamond") { G.diaT = 30; itemToast("POINT x3!", "#7fe8ff"); }
  if (it.id === "bomb") {
    G.eb = []; G.flash = 1; if (settings.shake) G.shake = 22; SFX.bigBoom();
    for (let k = 0; k < 4; k++) setTimeout(() => G && explode(rand(60, W - 60), rand(80, H * 0.6), 40, ["#ffb43c", "#ff5a1a", "#fff", "#222"], 1.8), k * 90);
    G.foes.forEach((f) => damage(f, 9999));
    if (B) { if (B.entering) { B.entering = false; B.y = 50 + B.h / 2; } damage(B, B.max * 0.3); explode(B.x, B.y, 50, ["#ffb43c", "#fff"], 1.6); }
    itemToast("SPADE BOMBER!!", "#ffb43c");
  }
  if (it.id === "bat") { G.barT = 10; G.drain = 0; itemToast("VAMPIRIC BARRIER", "#ff4d6d"); }
  inv[it.id]--; saveInv(); G.itemCD = 0.4; SFX.power();
  drawItemBar(); const btn = document.querySelector(`[data-use="${i}"]`); if (btn) btn.classList.add("pop");
}

const BAR_R = 78;
function updateItems(dt) {
  G.itemCD = Math.max(0, G.itemCD - dt);
  if (G.stealthT > 0) G.stealthT -= dt;
  if (G.diaT > 0) G.diaT -= dt;
  if (G.barT > 0) {
    G.barT -= dt;
    const p = G.p;
    for (const b of G.eb) if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (BAR_R + b.r) ** 2) { b.dead = true; if (Math.random() < 0.4) G.fx.push({ x: b.x, y: b.y, vx: (p.x - b.x) * 2, vy: (p.y - b.y) * 2, life: 0.3, max: 0.3, sz: 3, col: "#ff4d6d" }); }
    const suck = (t, rate) => {
      const dmg = rate * dt; damage(t, dmg, true); t.hitT = 0.05; G.drain += dmg;
      if (Math.random() < 0.5) G.fx.push({ x: t.x + rand(-10, 10), y: t.y + rand(-10, 10), vx: (p.x - t.x) * 2.5, vy: (p.y - t.y) * 2.5, life: 0.35, max: 0.35, sz: 4, col: "#ff2a4a" });
    };
    for (const f of G.foes) if (!f.dead && Math.hypot(f.x - p.x, f.y - p.y) < BAR_R + Math.min(f.w, f.h) * 0.35) suck(f, 26);
    const B = G.boss; if (B && !B.entering && inEllipse(p.x, p.y, B, 0.36, 0.34, BAR_R)) suck(B, 20);
    if (G.drain >= 70) {                       // 흡수한 체력이 쌓이면 목숨 회복
      G.drain -= 70;
      if (G.lives < 6) { G.lives++; itemToast("흡혈! +1 LIFE", "#ff4d6d"); SFX.power(); }
    }
  }
}
function drawBarrier(p) {
  const k = Math.min(1, G.barT / 1.5), pulse = 1 + Math.sin(G.t * 8) * 0.04;
  const blink = G.barT < 2 && Math.floor(G.t * 10) % 2 ? 0.4 : 1;
  const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, BAR_R * pulse);
  g.addColorStop(0, "rgba(255,40,70,0)"); g.addColorStop(0.7, `rgba(200,20,50,${0.18 * k * blink})`); g.addColorStop(1, `rgba(255,60,90,${0.45 * k * blink})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, BAR_R * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255,90,110,${0.9 * blink})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, BAR_R * pulse, 0, Math.PI * 2); ctx.stroke();
}
function drawItemTimers() {
  const list = [["item2", G.stealthT, 6], ["item3", G.diaT, 30], ["item5", G.barT, 10]].filter((x) => x[1] > 0);
  ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.font = "9px 'Press Start 2P', monospace";
  list.forEach(([img, t, max], i) => {
    const y = 20 + i * 26, x = W - 12;
    ctx.globalAlpha = t < 2 && Math.floor(G.t * 8) % 2 ? 0.4 : 1;
    ctx.drawImage(IMG[img], x - 62, y - 11, 22, 22);
    ctx.fillStyle = "#fff"; ctx.fillText(Math.ceil(t) + "s", x, y);
    ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fillRect(x - 36, y + 8, 36, 3); ctx.fillStyle = "#ffd23c"; ctx.fillRect(x - 36, y + 8, 36 * t / max, 3);
  });
  ctx.globalAlpha = 1; ctx.textBaseline = "top";
}

// ---------- HOW TO PLAY 탭 ----------
let howIdx = 0;
function openHow(i) {
  howIdx = i;
  document.querySelectorAll("#howTabs button").forEach((b, k) => b.classList.toggle("on", k === i));
  document.querySelectorAll(".how-page").forEach((p, k) => { p.hidden = k !== i; if (k === i) p.scrollTop = 0; });
  show("howto");
}
$("howTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { SFX.menu(); openHow(Number(b.dataset.h)); } });

// 보스 모션: 평소엔 날갯짓 반복, 공격할 때는 B.act 프레임
function bossFrame(B) {
  const a = ANIM[B.id]; if (!a) return B.id;
  const name = B.act ? `${B.id}_${B.act}` : `${B.id}_${a.idle[Math.floor(B.t * a.fps) % a.idle.length]}`;
  return IMG[name] && IMG[name].naturalWidth ? name : B.id;     // 그림이 아직 안 불러와졌으면 기본 그림
}


// =====================================================
//  설치형 게임 (PWA): 오프라인 저장 + 설치 버튼
// =====================================================
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvt = null;
function showInstall(on) { $("instOpen").hidden = !on; document.querySelector(".inst-m").hidden = !on; }
if (location.protocol.startsWith("http") && "serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; showInstall(true); });
addEventListener("appinstalled", () => { installEvt = null; showInstall(false); instMsg("🎉 설치 완료!", "<p>바탕화면(휴대폰은 홈 화면)의 <b>PIXEL EXEL</b> 아이콘으로 게임을 열 수 있어요. 한 번 열어 두면 <b>인터넷 없이도</b> 할 수 있어요.</p>"); });
if (isIOS && !isStandalone() && location.protocol.startsWith("http")) showInstall(true);   // 아이폰은 설치 버튼 대신 안내
function instMsg(title, html) { $("instModal").querySelector("h2").textContent = title; $("instText").innerHTML = html; $("instModal").hidden = false; }
$("instClose").addEventListener("click", () => { SFX.menu(); $("instModal").hidden = true; });
async function doInstall() {
  if (installEvt) {
    installEvt.prompt();
    const r = await installEvt.userChoice; installEvt = null;
    if (r.outcome !== "accepted") showInstall(false);
    return;
  }
  if (isIOS) instMsg("📥 아이폰·아이패드에 설치", `<ol><li><b>사파리</b>로 이 페이지를 열어요</li><li>아래(또는 위)의 <b>공유 버튼 ⬆️</b>을 눌러요</li><li><b>홈 화면에 추가</b>를 눌러요</li><li>오른쪽 위 <b>추가</b>를 누르면 끝!</li></ol>`);
  else instMsg("📥 설치하기", `<p>주소창 오른쪽의 <b>설치 아이콘(⊕ 또는 💻)</b>을 누르거나, 브라우저 메뉴 <b>⋮ → 앱 설치(PIXEL EXEL 설치)</b>를 눌러요.</p><p>크롬이나 엣지에서 할 수 있어요.</p>`);
}
$("instOpen").addEventListener("click", () => { SFX.menu(); doInstall(); });


// =====================================================
//  도감: 배경음악 듣기 (주크박스)
// =====================================================
const josaWa = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? "과" : "와"; };   // 받침 있으면 "과"
const TRACKS = [
  { key: "title", name: "PIXEL EXEL 메인 테마", where: "타이틀 화면", img: "plane4", glow: "rgba(255,80,90,.3)", text: "게임을 켜면 가장 먼저 들리는 곡이에요. EXEL 편대가 출격을 준비하는 격납고의 분위기를 떠올려 보세요." },
  ...STAGES.map((s, i) => ({ key: "stage" + (i + 1), name: `${s.name} 테마`, where: s.planet, img: s.boss, glow: STAGE_GLOW[i],
    text: `${s.name}에서 흐르는 곡이에요. 보스 <b>${BOSS[s.boss].kr}</b>${josaWa(BOSS[s.boss].kr)} 싸울 때도 이 음악이 함께해요.${s.final ? " 마지막 결전의 곡이에요!" : ""}` })),
];
var jb = new Audio(); jb.preload = "metadata";
var jbIdx = -1, jbLoop = true, jbTimer = null;
jb.addEventListener("ended", () => { if (!jbLoop) { const n = (jbIdx + 1) % TRACKS.length; dexIdx = n; jbPlay(n); } });
const mmss = (t) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "-:--");
function jbPlay(i) {
  const t = TRACKS[i]; if (!t) return;
  stopMusic();                                    // 원래 배경음악은 잠깐 멈춤
  if (jbIdx !== i || !jb.src) { jb.src = BGM[t.key]; jb.currentTime = 0; }
  jbIdx = i; jb.loop = jbLoop; jb.volume = Math.max(0.05, musicVolume());
  jb.play().catch(() => {});
  clearInterval(jbTimer); jbTimer = setInterval(jbTick, 250);
  drawDex();
}
function jbToggle(i) { if (jbIdx === i && !jb.paused) { jb.pause(); drawDex(); } else jbPlay(i); }
function jbStop() {
  if (!jb || (jbIdx < 0 && jb.paused)) return;      // 처음 불러올 때는 아직 없음
  jb.pause(); clearInterval(jbTimer); jbIdx = -1;
  if (!$("title").hidden || !$("dex").hidden) resumeMusic();     // 타이틀 음악 다시
}
function jbTick() {
  const s = $("jbSeek"); if (!s) return;
  if (!s.matches(":active")) s.value = jb.duration ? (jb.currentTime / jb.duration) * 1000 : 0;
  $("jbCur").textContent = mmss(jb.currentTime); $("jbDur").textContent = mmss(jb.duration);
}
function drawJukebox() {
  $("dexList").innerHTML = TRACKS.map((t, i) => `
    <button class="dex-item ${i === dexIdx ? "on" : ""} ${i === jbIdx && !jb.paused ? "playing" : ""}" data-i="${i}">
      <img src="${t.img}.png" alt=""><span><b>${t.name}</b><small>${t.where}</small></span>
    </button>`).join("");
  const t = TRACKS[dexIdx], on = dexIdx === jbIdx && !jb.paused;
  $("dexDetail").innerHTML = `
    <div class="jb">
      <div class="jb-cover ${on ? "on" : ""}" style="--glow:${t.glow}"><img src="${t.img}.png" alt=""><div class="jb-eq"><i></i><i></i><i></i><i></i><i></i></div></div>
      <div><div class="dex-name">🎵 ${t.name}</div><div class="dex-en">${t.where}</div></div>
      <div class="jb-ctrl">
        <button class="jb-play" id="jbPlay" aria-label="재생">${on ? "❚❚" : "▶"}</button>
        <div class="jb-prog"><input type="range" id="jbSeek" min="0" max="1000" value="0" ${dexIdx === jbIdx ? "" : "disabled"}><div class="jb-time"><span id="jbCur">0:00</span><span id="jbDur">${dexIdx === jbIdx ? mmss(jb.duration) : "-:--"}</span></div></div>
      </div>
      <div class="jb-opts">
        <button class="mini ${jbLoop ? "on" : ""}" id="jbLoop">🔁 한 곡 반복</button>
        <button class="mini ${jbLoop ? "" : "on"}" id="jbNext">⏭ 끝나면 다음 곡</button>
        <span>음량은 설정의 <b>음악 크기</b>를 따라가요</span>
      </div>
      <div class="dex-sec"><h4>▶ 곡 소개</h4><p>${t.text}</p></div>
    </div>`;
  if (dexIdx === jbIdx) jbTick();
}
$("dexDetail").addEventListener("click", (e) => {
  if (dexTab !== "music") return;
  if (e.target.closest("#jbPlay")) jbToggle(dexIdx);
  if (e.target.closest("#jbLoop")) { jbLoop = true; jb.loop = true; drawDex(); }
  if (e.target.closest("#jbNext")) { jbLoop = false; jb.loop = false; drawDex(); }
});
$("dexDetail").addEventListener("input", (e) => {
  if (e.target.id === "jbSeek" && jb.duration) jb.currentTime = (e.target.value / 1000) * jb.duration;
});
jb.addEventListener("loadedmetadata", () => { if (dexTab === "music" && !$("dex").hidden) jbTick(); });


// =====================================================
//  도감: 행성 (도감 속 행성 이야기를 모아서 보여 줌)
// =====================================================
const PLANETS = (() => {
  const home = { name: "지구", en: "EARTH", orb: "radial-gradient(circle at 35% 35%, #bfe8ff, #2a7aff 40%, #1a9a4a 55%, #0a2050)", glow: "#3aa8ff",
    info: "엑셀윙즈 본사가 있는 우리의 고향", text: "푸른 바다와 초록 땅이 있는 행성이에요. 하늘 도시 윙즈 시티에 엑셀윙즈 본사가 있고, EXEL 편대는 이곳에서 출격해요. 군단이 노리는 다음 목표이기도 해요.", natives: [], stages: [], home: true };
  const map = new Map(), kinds = { mob: "잡몹", boss: "중간 보스", final: "최종 보스" };
  const where = (img) => STAGES.map((s, i) => (s.boss === img || s.mobs.includes(img) ? i + 1 : 0)).filter(Boolean);
  for (const t of ["final", "boss", "mob"]) for (const e of DEX[t]) {
    const p = e.planet; if (!p) continue;
    if (!map.has(p.name)) map.set(p.name, { ...p, natives: [], stages: [] });
    const P = map.get(p.name);
    P.natives.push({ img: e.img, name: e.name, kind: kinds[t] });
    for (const s of where(e.img)) if (!P.stages.includes(s)) P.stages.push(s);
  }
  for (const it of [...DEX.item, ...DEX.perm]) {                 // 아이템의 고향인 행성
    const n = it.origin.name.split(" ").pop();
    if (map.has(n)) map.get(n).items = [...(map.get(n).items || []), it];
  }
  const list = [...map.values()].map((P) => ({ ...P, stages: P.stages.sort((a, b) => a - b) }));
  list.sort((a, b) => (a.stages[0] || 99) - (b.stages[0] || 99) || (a.natives[0].kind === "잡몹") - (b.natives[0].kind === "잡몹"));
  return [home, ...list];
})();
function drawPlanets() {
  $("dexList").innerHTML = PLANETS.map((p, i) => `
    <button class="dex-item ${i === dexIdx ? "on" : ""}" data-i="${i}">
      <span class="mini-orb" style="--orb:${p.orb};--glow:${p.glow}"></span><span><b>${p.name}</b><small>${p.en}</small></span>
    </button>`).join("");
  const p = PLANETS[dexIdx];
  const tags = [p.home ? "우리의 고향" : "군단이 차지한 행성", ...(p.stages.length ? [p.stages.map((s) => "STAGE " + s).join(" · ")] : p.home ? [] : ["게임에는 아직 안 나와요"])];
  $("dexDetail").innerHTML = `
    <div class="dex-top">
      <div class="dex-pic"><span class="big-orb" style="--orb:${p.orb};--glow:${p.glow}"></span></div>
      <div>
        <div class="dex-name">${p.name}</div>
        <div class="dex-en">${p.en}</div>
        <div class="dex-tags">${tags.map((t) => `<span>${t}</span>`).join("")}</div>
        <p style="color:#c7d3f0;margin:10px 0 0">${p.info}</p>
      </div>
    </div>
    <div class="dex-sec"><h4>▶ 행성 이야기</h4><p>${p.text}</p></div>
    ${p.natives.length ? `<div class="dex-sec"><h4>▶ 이곳 출신</h4><div class="natives">${p.natives.map((n) => `<span class="native"><img src="${n.img}.png" alt=""><span>${n.name}<small>${n.kind}</small></span></span>`).join("")}</div></div>` : ""}
    ${p.items ? `<div class="dex-sec"><h4>▶ 이곳에서 온 아이템</h4><div class="natives">${p.items.map((n) => `<span class="native"><img src="${n.img}.png" alt=""><span>${n.name}<small>${n.img.startsWith("perm") ? "영구 아이템" : "일회성 아이템"}</small></span></span>`).join("")}</div></div>` : ""}
    ${p.home ? `<div class="dex-sec"><h4>▶ 이곳 출신</h4><div class="natives"><span class="native"><img src="plane4.png" alt=""><span>EXEL 편대<small>엑셀윙즈의 조종사들</small></span></span></div></div>` : ""}`;
}

// =====================================================
//  도감: 엑셀윙즈 (회사와 이야기)
// =====================================================
function drawCompany() {
  const list = DEX.company;
  $("dexList").innerHTML = list.map((e, i) => `
    <button class="dex-item ${i === dexIdx ? "on" : ""}" data-i="${i}">
      <img src="${e.img}.png" alt=""><span><b>${e.name}</b><small>${e.en}</small></span>
    </button>`).join("");
  const e = list[dexIdx];
  $("dexDetail").innerHTML = `
    <div class="dex-top">
      <div class="dex-pic"><img src="${e.img}.png" alt="${e.name}" ${e.img === "icon-512" ? 'style="border-radius:22px;max-height:150px"' : ""}></div>
      <div>
        <div class="dex-name">${e.name}</div>
        <div class="dex-en">${e.en}</div>
        <div class="dex-tags">${e.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      </div>
    </div>
    ${e.sections.map(([h, p]) => `<div class="co-sec"><h4>${h}</h4><p>${p}</p></div>`).join("")}`;
}


// =====================================================
//  영구 아이템 (한 번 사면 계속 · 게임 전에 하나만 장착)
// =====================================================
var PERMS = [
  { id: "joker",  img: "perm1", name: "조커 배터리",     price: 6000, desc: "파워가 언제나 최대(4단계)로 유지되고, 적이 P 대신 ♥를 떨어뜨려요" },
  { id: "shock",  img: "perm2", name: "쇼킹 그레네이드", price: 4500, desc: "가까이 온 적에게 자동으로 번개가 튀어요 (스톰레인 썬더볼트의 감전 능력)" },
  { id: "magnet", img: "perm3", name: "마그넷 링",       price: 2500, desc: "떨어진 P와 ♥가 내 비행기 쪽으로 끌려와요" },
  { id: "combat", img: "perm4", name: "파워 컴벳",       price: 5000, desc: "유도 미사일이 함께 발사돼요 (갤럭시 블로우의 능력)" },
  { id: "mirror", img: "perm5", name: "레이저 미러",     price: 5500, desc: "내 총알이 벽에 한 번 튕겨요 (하이퍼 피치의 반사탄 능력)" },
];
var perms = store.get("perms", []); if (!Array.isArray(perms)) perms = [];
const permOwned = (id) => !!id && perms.includes(id);
if (settings.equip === undefined) settings.equip = "";

// ---------- 상점 ----------
function drawPermShop(focusId) {
  $("permGrid").innerHTML = PERMS.map((it) => {
    const own = permOwned(it.id), lack = it.price - points;
    return `<div class="card perm-card ${own ? "owned" : ""} ${it.id === focusId ? "focus" : ""}"><img src="${it.img}.png" alt=""><b>${it.name}</b><small>${it.desc}</small>
      <span class="price">${own ? (settings.equip === it.id ? "장착 중" : "보유 중") : fmt(it.price) + " P"}</span>
      <button data-perm="${it.id}" ${own || lack > 0 ? "disabled" : ""}>${own ? "✓ 보유 중" : lack > 0 ? `${fmt(lack)}P 부족` : "구매하기"}</button></div>`;
  }).join("");
}
$("permGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-perm]"); if (!b || b.disabled) return;
  const it = PERMS.find((x) => x.id === b.dataset.perm);
  if (permOwned(it.id) || points < it.price) return;
  if (!confirm(`${it.name}을(를) ${fmt(it.price)}P에 살까요?\n한 번 사면 계속 쓸 수 있어요.`)) return;
  points -= it.price; perms.push(it.id); store.set("points", points); store.set("perms", perms);
  const auto = !settings.equip; if (auto) { settings.equip = it.id; saveSettings(); }
  SFX.power(); showPoints(); drawShop();
  $("shopMsg").textContent = `💍 ${it.name}을(를) 샀어요! ${auto ? "바로 장착했어요." : "기체 선택 화면에서 장착을 바꿀 수 있어요."}`;
});

// ---------- 기체 선택 화면에서 장착 ----------
function drawEquip() {
  const cur = PERMS.find((x) => x.id === settings.equip && permOwned(x.id));
  $("equipRow").innerHTML = `<button class="eq-slot ${!cur ? "on" : ""}" data-eq=""><span class="eq-none">✕</span><small>장착 안 함</small></button>` +
    PERMS.map((it) => `<button class="eq-slot ${cur && cur.id === it.id ? "on" : ""} ${permOwned(it.id) ? "" : "locked"}" data-eq="${it.id}" title="${it.name}">
      <img src="${it.img}.png" alt=""><small>${permOwned(it.id) ? it.name : "🔒 " + fmt(it.price) + "P"}</small></button>`).join("");
  $("equipInfo").innerHTML = cur ? `<b>${cur.name}</b> 장착 중 · ${cur.desc}` : "장착한 영구 아이템이 없어요. 상점에서 사면 여기서 하나 고를 수 있어요.";
}
$("equipRow").addEventListener("click", (e) => {
  const b = e.target.closest("[data-eq]"); if (!b) return;
  const id = b.dataset.eq;
  if (id && !permOwned(id)) { SFX.menu(); openShop(id); return; }      // 안 산 것은 상점으로
  settings.equip = id; saveSettings(); SFX.menu(); drawEquip();
});

// ---------- 게임 중 효과 ----------
function updatePerm(dt) {
  const p = G.p; if (!G.perm || p.dead) return;
  if (G.perm === "joker") p.power = 4;
  if (G.perm === "magnet") for (const it of G.items) {             // 마그넷 링: P와 ♥를 끌어당김
    const dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy);
    if (d < 280 && d > 1) { const sp = 380 + (280 - d) * 2; it.x += dx / d * sp * dt; it.y += dy / d * sp * dt; }
  }
  if (G.perm === "shock" && G.phase !== "clear") {                   // 쇼킹 그레네이드: 가까운 적 감전
    G.shockT -= dt;
    if (G.shockT <= 0) {
      const t = nearestTarget(p.x, p.y);
      if (t && !t.entering && (t.x - p.x) ** 2 + (t.y - p.y) ** 2 < (t.isBoss ? 230 : 180) ** 2) {
        const dmg = G.ship.dmg * (1.6 + p.power * 0.4);
        G.fx.push({ line: true, x: p.x, y: p.y - 10, x2: t.x, y2: t.y, life: 0.18, max: 0.18, col: "#ffe94d" });
        damage(t, dmg, true); t.hitT = 0.08;
        const n = nearestTarget(t.x, t.y, t);                       // 옆 적에게 한 번 더 튐
        if (n && (n.x - t.x) ** 2 + (n.y - t.y) ** 2 < 170 * 170) { G.fx.push({ line: true, x: t.x, y: t.y, x2: n.x, y2: n.y, life: 0.15, max: 0.15, col: "#ffe94d" }); damage(n, dmg * 0.6, true); n.hitT = 0.06; }
        beep("sawtooth", 1400, 0.06, 0.025, -900);
        G.shockT = 0.45;
      } else G.shockT = 0.1;
    }
  }
}
function drawPermHud() {
  if (!G.perm) return;
  const it = PERMS.find((x) => x.id === G.perm), x = 12 + 6 * 24 + 8, y = H - 40;   // 목숨 6개 자리 오른쪽에 고정 → 목숨과 안 겹침
  ctx.fillStyle = "rgba(6,10,30,.7)"; ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, 30, 30, 6) : ctx.rect(x, y, 30, 30); ctx.fill(); ctx.stroke();
  ctx.drawImage(IMG[it.img], x + 3, y + 3, 24, 24);
  if (G.perm === "shock" && G.shockT > 0.3) { ctx.fillStyle = "rgba(255,233,77,.35)"; ctx.fillRect(x, y, 30, 30); }
}
