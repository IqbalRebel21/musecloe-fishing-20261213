// Sunspire Lagoon — game loop, input, casting, the bite, the tension fight.
// Aim at a shadow fish, charge the cast, read the bobber, then reel against
// a fish that runs: hold to gain line, release before the tension snaps it.

import { VIEW, SPECIES, SPOTS, GEAR, DAY, speciesFor } from './config.js';
import { drawScene } from './render.js';
import { drawPanels } from './panels.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w; canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || 7);
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const pick = arr => arr[Math.floor(rand() * arr.length)];

const state = {
  mode: 'title', day: 1, hour: 17.4, spot: 0,
  coins: 248, caughtToday: 0, dayValue: 0,
  journal: new Set(), log: [], gear: new Set(),
  shadows: [], ripples: [], particles: [],
  targetX: 880, power: 0, powerDir: 1,
  rodBend: 0.12, lineTo: null, lineTaut: false, bobber: null, hooked: null,
  castT: 0, castFrom: null, castDest: null,
  waitT: 0, biteAt: 0, biteWindow: 0,
  tension: 0, distance: 0, stamina: 1, fishRunning: false, runT: 0,
  fightSp: null, fightName: '', lastCatch: null,
  toast: '', toastT: 0, muted: false, reelSfxT: 0,
};

function toast(msg) { state.toast = msg; state.toastT = 2.6; }

function spawnShadows() {
  state.shadows = [];
  const pool = SPECIES.filter(s => s.spots.includes(state.spot));
  for (let i = 0; i < 7; i++) {
    const sp = pick(pool);
    state.shadows.push({
      x: 605 + i * 96 + rand() * 44, y: 442 + (i % 3) * 74 + rand() * 30,
      len: 60 + rand() * 42 + sp.fight * 26,
      sp, dir: rand() < 0.5 ? 1 : -1, phase: rand() * 9,
      speed: 14 + rand() * 26,
    });
  }
}

function splash(x, y, n = 16, color = '#eafffb') {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (rand() - 0.5) * 190, vy: -60 - rand() * 170,
      r: 2 + rand() * 4, age: 0, life: 0.55 + rand() * 0.4, color,
    });
  }
  state.ripples.push({ x, y: Math.max(y, VIEW.waterY + 24), age: 0 });
}

function startCast() {
  state.mode = 'cast'; state.castT = 0;
  const far = state.gear.has('rod2') ? 1.18 : 1;
  const destX = Math.min(1210, 560 + (state.targetX - 560) * (0.55 + state.power * 0.55) * far);
  state.castFrom = { x: 512, y: 228 };
  state.castDest = { x: destX, y: VIEW.waterY + 92 + (destX - 620) * 0.07 };
  sfx.cast();
}

function landLure() {
  state.mode = 'wait';
  state.bobber = { ...state.castDest };
  state.lineTo = state.bobber; state.lineTaut = false;
  splash(state.bobber.x, state.bobber.y, 18);
  sfx.splash();
  const baitBoost = state.gear.has('bait2') ? 0.6 : 1;
  const nearShadow = state.shadows.some(s => Math.abs(s.x - state.bobber.x) < 120);
  state.biteAt = (1.6 + rand() * 3.2) * baitBoost * (nearShadow ? 0.55 : 1.25);
  state.waitT = 0;
  toast(nearShadow ? 'Right beside a shadow fish…' : 'Quiet water — shadows are drifting over');
}

function triggerBite() {
  state.mode = 'bite'; state.biteWindow = 0.95;
  splash(state.bobber.x, state.bobber.y, 22);
  sfx.bite();
}

function hookFish() {
  const rareBoost = state.gear.has('lure2') ? 1 : 0;
  const sp = speciesFor(state.spot, state.hour, rareBoost, rand);
  state.fightSp = sp; state.fightName = sp.name;
  state.mode = 'fight';
  state.distance = 12 + state.power * 12;
  state.stamina = 1; state.tension = 0.42;
  state.fishRunning = false; state.runT = 1.2 + rand();
  state.bobber = null; state.lineTaut = true;
  state.hooked = { x: state.castDest.x, y: state.castDest.y + 26, len: 104 + sp.fight * 74, sp, dir: -1 };
  state.lineTo = { x: state.hooked.x - state.hooked.len * 0.48, y: state.hooked.y - 8 };
  splash(state.hooked.x, state.hooked.y, 30);
  sfx.hook();
}

function landCatch() {
  const sp = state.fightSp;
  const kg = sp.kg[0] + rand() * (sp.kg[1] - sp.kg[0]);
  const golden = state.hour >= 16.5 && state.hour < 18.5;
  const value = Math.round(sp.coins * (0.7 + kg / sp.kg[1]) * (golden ? 1.3 : 1));
  const isNew = !state.journal.has(sp.id);
  state.journal.add(sp.id);
  state.caughtToday += 1;
  state.dayValue += value;
  const entry = { sp, kg, value };
  state.log.push(entry);
  state.lastCatch = { ...entry, isNew };
  state.mode = 'caught';
  state.hooked = null; state.lineTo = null; state.lineTaut = false; state.rodBend = 0.12;
  splash(500, 470, 26, '#ffd94d');
  sfx.catchIt();
}

function loseFish(reason) {
  state.mode = 'aim';
  state.hooked = null; state.bobber = null; state.lineTo = null;
  state.lineTaut = false; state.rodBend = 0.12; state.power = 0;
  toast(reason);
  sfx.snap();
}

function sellAll() {
  if (state.dayValue <= 0) return;
  state.coins += state.dayValue;
  toast(`Sold the day for ${state.dayValue} coins`);
  state.dayValue = 0; state.log = []; state.caughtToday = 0;
  sfx.coin();
}

function buyGear(gear) {
  if (state.gear.has(gear.id)) { toast(`${gear.name} is already yours`); return; }
  if (state.coins < gear.price) { toast(`Need ${gear.price - state.coins} more coins for ${gear.name}`); return; }
  state.coins -= gear.price;
  state.gear.add(gear.id);
  toast(`${gear.name} equipped!`);
  sfx.coin();
}

function endDay() {
  state.mode = 'dayend';
  state.hooked = null; state.bobber = null; state.lineTo = null;
  sfx.dayEnd();
}

function nextDay() {
  state.day += 1; state.hour = DAY.startHour + 0.4;
  state.caughtToday = 0; state.dayValue = 0; state.log = [];
  state.mode = 'aim'; state.power = 0;
  spawnShadows();
  toast(`Day ${state.day} — dawn on the lagoon`);
}

// ---- deterministic scenes for screenshots (?shot=cover|fight|catch|shop)
function seedDemoCatch(spId, kg, value) {
  const sp = SPECIES.find(s => s.id === spId);
  state.journal.add(sp.id);
  state.log.push({ sp, kg, value });
  state.caughtToday += 1; state.dayValue += value;
  return { sp, kg, value };
}

function setupShot() {
  state.day = 3; state.hour = 17.7; state.spot = 0; state.coins = 248;
  spawnShadows();
  seedDemoCatch('sunminnow', 0.4, 8);
  seedDemoCatch('coralchub', 1.5, 24);
  seedDemoCatch('tidebass', 3.4, 71);
  seedDemoCatch('ambercarp', 4.6, 78);
  seedDemoCatch('violettrout', 2.2, 57);
  seedDemoCatch('reedperch', 1.1, 17);
  seedDemoCatch('glasspike', 2.8, 49);
  state.journal.add('mooneel'); state.journal.add('pearlcat');
  state.journal.add('azuremarlin'); state.journal.add('goldsturgeon');
  if (shot === 'cover') {
    state.mode = 'title';
    state.rodBend = 0.85;
    const sp = SPECIES.find(s => s.id === 'emberkoi');
    state.hooked = { x: 918, y: 490, len: 208, sp, dir: -1 };
    state.lineTo = { x: 918 - 100, y: 478 };
    state.lineTaut = true;
    splash(922, 512, 20);
  } else if (shot === 'fight') {
    state.mode = 'fight';
    const sp = SPECIES.find(s => s.id === 'azuremarlin');
    state.fightSp = sp; state.fightName = sp.name;
    state.tension = 0.66; state.distance = 9.4; state.stamina = 0.58;
    state.fishRunning = true; state.rodBend = 1;
    state.hooked = { x: 884, y: 508, len: 218, sp, dir: -1 };
    state.lineTo = { x: 884 - 104, y: 494 };
    state.lineTaut = true;
    splash(884, 528, 26);
  } else if (shot === 'catch') {
    const entry = seedDemoCatch('emberkoi', 6.4, 156);
    state.lastCatch = { ...entry, isNew: true };
    state.mode = 'caught';
    state.rodBend = 0.3;
    state.lineTo = null; state.lineTaut = false;
    state.bobber = null;
  } else if (shot === 'shop') {
    state.mode = 'shop';
    state.gear.add('bait2');
    state.rodBend = 0.4;
    state.lineTo = { x: 620, y: 452 }; state.lineTaut = false;
    state.bobber = { x: 620, y: 452 };
  }
}

// ---- input: keyboard and mouse drive the same actions
const keys = new Set();
let mouseDown = false;
let mouseX = 880;

function pressAction() {
  ensureAudio();
  if (state.mode === 'title') { state.mode = 'aim'; toast('Aim at a shadow fish, hold SPACE to cast'); }
  else if (state.mode === 'aim') { state.mode = 'power'; state.power = 0; state.powerDir = 1; }
  else if (state.mode === 'bite') hookFish();
  else if (state.mode === 'caught') { state.mode = 'aim'; state.power = 0; spawnShadows(); }
  else if (state.mode === 'dayend') nextDay();
}

function releaseAction() {
  if (state.mode === 'power') startCast();
}

addEventListener('keydown', e => {
  if (e.repeat) return;
  keys.add(e.code);
  ensureAudio();
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  if (e.code === 'Enter') pressAction();
  if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
    if (['title', 'aim', 'caught'].includes(state.mode)) {
      state.spot = Number(e.code.slice(-1)) - 1;
      spawnShadows(); sfx.click();
      toast(`${SPOTS[state.spot].name} — ${SPOTS[state.spot].hint}`);
    }
  }
  if (e.code === 'KeyL') {
    if (state.mode === 'shop') state.mode = 'aim';
    else if (['title', 'aim', 'caught', 'dayend'].includes(state.mode)) { state.mode = 'shop'; sfx.click(); }
  }
  if (e.code === 'Escape' && state.mode === 'shop') state.mode = 'aim';
  if (e.code === 'KeyS' && state.mode === 'shop') sellAll();
  if (e.code === 'KeyR' && state.mode === 'wait') {
    state.mode = 'aim'; state.bobber = null; state.lineTo = null; state.power = 0;
    toast('Reeled in — cast again');
  }
  if (e.code === 'KeyM') { state.muted = toggleMute(); toast(state.muted ? 'Sound off' : 'Sound on'); }
});
addEventListener('keyup', e => {
  keys.delete(e.code);
  if (e.code === 'Space') releaseAction();
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * VIEW.w / rect.width,
    y: (e.clientY - rect.top) * VIEW.h / rect.height,
  };
}
canvas.addEventListener('pointermove', e => { mouseX = canvasPos(e).x; });
canvas.addEventListener('pointerdown', e => {
  ensureAudio();
  const p = canvasPos(e);
  mouseDown = true; mouseX = p.x;
  if (state.mode === 'shop') {
    GEAR.forEach((gear, i) => {
      const gy = 88 + 108 + i * 84;
      if (p.x > 876 && p.x < 1240 && p.y > gy && p.y < gy + 74) buyGear(gear);
    });
    if (p.x > 476 && p.x < 848 && p.y > 586 && p.y < 630) sellAll();
    return;
  }
  if (['title', 'aim', 'caught'].includes(state.mode)) {
    SPOTS.forEach((spot, i) => {
      const x = 16 + i * 212;
      if (p.x > x && p.x < x + 202 && p.y > 80 && p.y < 126) {
        state.spot = i; spawnShadows(); sfx.click();
        toast(`${spot.name} — ${spot.hint}`);
        return;
      }
    });
  }
  pressAction();
});
addEventListener('pointerup', () => { mouseDown = false; releaseAction(); });

// ---- simulation
function update(dt) {
  if (state.toastT > 0) { state.toastT -= dt; if (state.toastT <= 0) state.toast = ''; }
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1240) s.dir = -1;
    if (s.x < 540) s.dir = 1;
  }
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter(r => r.age < 1.1);
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
  }
  state.particles = state.particles.filter(p => p.age < p.life);

  if (!shot && ['aim', 'power', 'cast', 'wait', 'bite', 'fight', 'caught'].includes(state.mode)) {
    state.hour += dt * DAY.minutesPerSecond / 60;
    if (state.hour >= DAY.endHour) { endDay(); return; }
  }

  if (state.mode === 'aim' || state.mode === 'power') {
    if (keys.has('KeyA') || keys.has('ArrowLeft')) state.targetX -= 420 * dt;
    if (keys.has('KeyD') || keys.has('ArrowRight')) state.targetX += 420 * dt;
    if (mouseX > 520) state.targetX += (mouseX - state.targetX) * Math.min(1, dt * 7);
    state.targetX = Math.max(580, Math.min(1210, state.targetX));
    state.rodBend += ((state.mode === 'power' ? 0.35 + state.power * 0.4 : 0.12) - state.rodBend) * dt * 8;
  }
  if (state.mode === 'power') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }
  if (state.mode === 'cast') {
    state.castT += dt * 1.7;
    const t = Math.min(1, state.castT);
    const x = state.castFrom.x + (state.castDest.x - state.castFrom.x) * t;
    const y = state.castFrom.y + (state.castDest.y - state.castFrom.y) * t - Math.sin(t * Math.PI) * 150;
    state.lineTo = { x, y }; state.lineTaut = false;
    state.rodBend = 0.7 - t * 0.45;
    if (t >= 1) landLure();
  }
  if (state.mode === 'wait') {
    state.waitT += dt;
    state.bobber.y = state.castDest.y + Math.sin(performance.now() / 420) * 3;
    state.lineTo = state.bobber;
    if (rand() < dt * 0.5) state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 6, age: 0 });
    if (state.waitT >= state.biteAt) triggerBite();
  }
  if (state.mode === 'bite') {
    state.bobber.y = state.castDest.y + 12 + Math.sin(performance.now() / 60) * 4;
    state.lineTo = state.bobber;
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.mode = 'aim'; state.bobber = null; state.lineTo = null; state.power = 0;
      toast('Too slow — it spat the hook and vanished');
      sfx.splash();
    }
  }
  if (state.mode === 'fight') {
    const reeling = keys.has('Space') || mouseDown;
    state.runT -= dt;
    if (state.runT <= 0) {
      state.fishRunning = !state.fishRunning && rand() < 0.75;
      state.runT = state.fishRunning ? 0.9 + rand() * 1.1 : 1.1 + rand() * 1.4;
      if (state.fishRunning) splash(state.hooked.x, state.hooked.y, 14);
    }
    const fight = state.fightSp.fight * (0.45 + state.stamina * 0.75);
    const lineBonus = state.gear.has('line2') ? 0.78 : 1;
    if (reeling) {
      state.tension += dt * (state.fishRunning ? 0.85 : 0.34) * fight * lineBonus;
      if (!state.fishRunning && state.tension > 0.3) {
        state.distance -= dt * (2.6 + state.tension * 2.4);
        state.stamina -= dt * 0.055 * (1.6 - state.fightSp.fight * 0.5);
      }
      state.reelSfxT -= dt;
      if (state.reelSfxT <= 0) { sfx.reel(); state.reelSfxT = 0.09; }
    } else {
      state.tension -= dt * 0.55;
      if (state.fishRunning) state.distance += dt * 1.7 * fight;
      state.stamina = Math.min(1, state.stamina + dt * 0.02);
    }
    state.tension = Math.max(0.04, state.tension);
    state.distance = Math.max(0, Math.min(30, state.distance));
    state.rodBend = 0.35 + state.tension * 0.75;
    const targetX = 560 + state.distance * 24;
    state.hooked.x += (targetX - state.hooked.x) * dt * 3;
    state.hooked.y = 448 + Math.sin(performance.now() / 190) * 16 - (state.fishRunning ? 26 : 0);
    state.hooked.dir = state.fishRunning ? 1 : -1;
    state.lineTo = {
      x: state.hooked.x + state.hooked.dir * state.hooked.len * 0.48,
      y: state.hooked.y - 10,
    };
    if (rand() < dt * 6) splash(state.hooked.x, state.hooked.y + 10, 5);
    if (state.tension >= 1) { loseFish('SNAP! The line broke — release when it runs'); return; }
    if (state.tension <= 0.05 && state.fishRunning) { loseFish('Slack line — the hook fell out'); return; }
    if (state.distance <= 0.4 || state.stamina <= 0) landCatch();
  }
}

spawnShadows();
if (shot) setupShot();
else toast('Golden hour soon — ember koi rise at the pier');

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else {
    for (const p of state.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
    state.particles = state.particles.filter(p => p.age < p.life);
    for (const r of state.ripples) r.age += dt;
    state.ripples = state.ripples.filter(r => r.age < 1.1);
  }
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, state, now / 1000);
  drawPanels(ctx, state, now / 1000);
  const status = document.getElementById('status');
  if (status) status.textContent = `${state.mode}, caught ${state.caughtToday} today, ${state.coins} coins`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
