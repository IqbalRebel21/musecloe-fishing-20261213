// Sunspire Lagoon — interface panels: HUD, tension meter, catch card,
// and the pier shop with the day's catch log and species journal.

import { VIEW, SPOTS, GEAR, SPECIES, phaseLabel } from './config.js';
import { rr, txt, drawFish } from './render.js';

const INK = '#12303e';
const PAPER = 'rgba(255,250,238,0.96)';
const GOLD = '#f2a93b';

function panel(ctx, x, y, w, h, fill = PAPER) {
  ctx.fillStyle = 'rgba(8,40,54,0.35)';
  rr(ctx, x + 4, y + 6, w, h, 16); ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,38,0.55)'; ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}

function clockText(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function drawHud(ctx, state) {
  panel(ctx, 16, 14, 1248, 56, 'rgba(10,52,66,0.88)');
  txt(ctx, 'SUNSPIRE LAGOON', 36, 42, 24, '#ffe9a8', 'left', 900);
  // day + clock + phase
  txt(ctx, `Day ${state.day}`, 330, 34, 17, '#ffffff', 'left', 900);
  txt(ctx, `${clockText(state.hour)} · ${phaseLabel(state.hour)}`, 330, 56, 14, '#bfeaf2', 'left', 700);
  // sun arc for the day
  const arcX = 520, arcY = 52;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(arcX, arcY, 30, Math.PI, Math.PI * 2); ctx.stroke();
  const frac = Math.min(1, Math.max(0, (state.hour - 6) / 14));
  const a = Math.PI + frac * Math.PI;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(arcX + Math.cos(a) * 30, arcY + Math.sin(a) * 30, 7, 0, Math.PI * 2); ctx.fill();
  // counters that prove the catch is counted
  const stat = (x, label, value, color) => {
    txt(ctx, label, x, 32, 12, '#9fd4de', 'left', 800);
    txt(ctx, value, x, 54, 21, color, 'left', 900);
  };
  stat(590, 'CAUGHT TODAY', `${state.caughtToday}`, '#ffffff');
  stat(742, 'DAY VALUE', `${state.dayValue} coins`, '#ffd94d');
  stat(918, 'WALLET', `${state.coins}`, '#ffe9a8');
  stat(1018, 'JOURNAL', `${state.journal.size}/${SPECIES.length} species`, '#b8ffd9');
  txt(ctx, state.muted ? 'M sound off' : 'M sound on', 1246, 42, 13, '#9fd4de', 'right', 700);
}

export function drawSpotTabs(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 212, y = 80, w = 202, h = 46;
    const active = state.spot === i;
    ctx.fillStyle = active ? GOLD : 'rgba(10,52,66,0.78)';
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = active ? '#fff3c4' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = active ? 3 : 1.6;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    txt(ctx, `${i + 1}  ${spot.name}`, x + 14, y + 16, 16, active ? INK : '#ffffff', 'left', 900);
    txt(ctx, `depth ${spot.depth}`, x + 14, y + 34, 12, active ? '#6e4525' : '#bfeaf2', 'left', 700);
  });
}

export function drawBottomBar(ctx, state) {
  panel(ctx, 16, 664, 1248, 44, 'rgba(10,52,66,0.88)');
  const hints = {
    title: 'ENTER or click — start the day        1/2/3 choose spot        L log & shop        M mute',
    aim: 'Mouse / A D — aim at a shadow fish        HOLD SPACE — charge cast, release to throw        1/2/3 spot        L log & shop',
    power: 'Release SPACE in the gold zone for a perfect cast!',
    cast: 'The lure is flying…',
    wait: 'Watch the bobber… press SPACE the instant it dives!        R reel in early',
    bite: 'BITE! Press SPACE NOW to set the hook!',
    fight: 'HOLD SPACE / mouse — reel in        RELEASE — let it run        Keep tension in the GREEN, never the red!',
    caught: 'ENTER / click — keep fishing        L — log & shop to sell the day',
    shop: 'Click a gear card to buy        S sell all fish        L / ESC back to the water',
    dayend: 'ENTER — sleep, then fish a new day',
  };
  txt(ctx, hints[state.mode] || hints.aim, 640, 686, 17, '#eafffb', 'center', 800);
}

export function drawTitlePanel(ctx, state) {
  panel(ctx, 700, 108, 548, 300);
  txt(ctx, 'SUNSPIRE', 736, 158, 54, '#c73e2e', 'left', 900);
  txt(ctx, 'LAGOON', 736, 210, 54, '#0e7d8c', 'left', 900);
  txt(ctx, 'Cast at the shadow fish. Read the bite.', 736, 252, 19, INK, 'left', 800);
  txt(ctx, 'Fight the tension line — never the red.', 736, 278, 19, INK, 'left', 800);
  txt(ctx, 'Fill the journal, sell the day at the pier shop.', 736, 304, 19, INK, 'left', 800);
  const rows = [
    ['3 spots', 'pier · reeds · deep'],
    ['12 species', 'dawn → dusk bites'],
    ['Gear shop', 'rod · line · lure'],
  ];
  rows.forEach(([a, b], i) => {
    const x = 736 + i * 178;
    ctx.fillStyle = ['#ffe3a3', '#c9f2e4', '#ffd9d3'][i];
    rr(ctx, x, 324, 168, 58, 12); ctx.fill();
    txt(ctx, a, x + 84, 344, 17, INK, 'center', 900);
    txt(ctx, b, x + 84, 366, 12, '#5e4a33', 'center', 700);
  });
}

export function drawPowerMeter(ctx, state) {
  const x = 880, y = 470, w = 330, h = 30;
  panel(ctx, x - 16, y - 44, w + 32, 104);
  txt(ctx, 'CAST POWER', x, y - 22, 16, INK, 'left', 900);
  txt(ctx, state.power > 0.82 ? 'PERFECT ZONE!' : 'release in the gold', x + w, y - 22, 14, '#c73e2e', 'right', 900);
  ctx.fillStyle = '#e8ddc8'; rr(ctx, x, y, w, h, 10); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#37c8c0'); grad.addColorStop(0.7, '#ffd94d'); grad.addColorStop(1, '#e03a2a');
  ctx.fillStyle = grad;
  if (state.power > 0.02) { rr(ctx, x, y, w * state.power, h, 10); ctx.fill(); }
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x + w * 0.82, y - 4, 3, h + 8);
  txt(ctx, 'too soft', x + 4, y + h + 16, 12, '#8a6a3b', 'left', 700);
  txt(ctx, 'gold = far + rare', x + w / 2, y + h + 16, 12, '#8a6a3b', 'center', 700);
  txt(ctx, 'snap!', x + w - 4, y + h + 16, 12, '#c73e2e', 'right', 800);
}

export function drawTensionMeter(ctx, state, t) {
  const x = 760, y = 150, w = 452, h = 218;
  panel(ctx, x, y, w, h);
  txt(ctx, 'FISH ON!', x + 24, y + 34, 34, '#c73e2e', 'left', 900);
  txt(ctx, state.fightName, x + w - 24, y + 34, 19, INK, 'right', 900);
  // tension bar with green sweet spot and red snap zone
  const bx = x + 24, bw = w - 48, by = y + 66;
  txt(ctx, 'LINE TENSION', bx, by - 12, 13, '#8a6a3b', 'left', 900);
  ctx.fillStyle = '#e8ddc8'; rr(ctx, bx, by, bw, 26, 9); ctx.fill();
  ctx.fillStyle = '#37b06a'; rr(ctx, bx + bw * 0.34, by, bw * 0.4, 26, 6); ctx.fill();
  ctx.fillStyle = '#e03a2a'; rr(ctx, bx + bw * 0.86, by, bw * 0.14, 26, 6); ctx.fill();
  const txPos = bx + bw * Math.min(1, state.tension);
  ctx.fillStyle = state.tension > 0.86 ? '#e03a2a' : INK;
  ctx.beginPath();
  ctx.moveTo(txPos, by - 4); ctx.lineTo(txPos - 8, by - 16); ctx.lineTo(txPos + 8, by - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(txPos - 2.5, by - 4, 5, 34);
  txt(ctx, 'slack', bx + 2, by + 40, 12, '#8a6a3b', 'left', 700);
  txt(ctx, 'GREEN = reeling sweet spot', bx + bw / 2, by + 40, 13, '#1d7a44', 'center', 900);
  txt(ctx, 'SNAP!', bx + bw - 2, by + 40, 12, '#c73e2e', 'right', 900);
  // distance + stamina
  const dy = y + 142;
  txt(ctx, `Distance ${state.distance.toFixed(1)} m`, bx, dy, 16, INK, 'left', 900);
  ctx.fillStyle = '#e8ddc8'; rr(ctx, bx + 150, dy - 9, bw - 150, 18, 8); ctx.fill();
  ctx.fillStyle = '#2e9db8';
  const distFrac = Math.max(0, Math.min(1, 1 - state.distance / 26));
  if (distFrac > 0.02) { rr(ctx, bx + 150, dy - 9, (bw - 150) * distFrac, 18, 8); ctx.fill(); }
  const sy = y + 176;
  txt(ctx, 'Fish stamina', bx, sy, 16, INK, 'left', 900);
  ctx.fillStyle = '#e8ddc8'; rr(ctx, bx + 150, sy - 9, bw - 150, 18, 8); ctx.fill();
  ctx.fillStyle = '#f2a93b';
  if (state.stamina > 0.02) { rr(ctx, bx + 150, sy - 9, (bw - 150) * state.stamina, 18, 8); ctx.fill(); }
  txt(ctx, state.fishRunning ? 'IT RUNS — release!' : 'HOLD to reel it in', x + w / 2, y + h - 20, 16,
    state.fishRunning ? '#c73e2e' : '#1d7a44', 'center', 900);
}

export function drawBiteAlert(ctx, t) {
  const scale = 1 + Math.sin(t * 18) * 0.07;
  ctx.save(); ctx.translate(880, 210); ctx.scale(scale, scale);
  ctx.fillStyle = '#e03a2a';
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'BITE!', 0, -8, 30, '#ffffff', 'center', 900);
  txt(ctx, 'SPACE!', 0, 22, 19, '#ffe9a8', 'center', 900);
  ctx.restore();
}

export function drawCatchCard(ctx, state, t) {
  const c = state.lastCatch;
  if (!c) return;
  const x = 640, y = 118, w = 592, h = 330;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#1d7a44'; rr(ctx, x, y, w, 62, 16); ctx.fill();
  ctx.fillStyle = '#1d7a44'; ctx.fillRect(x, y + 40, w, 22);
  txt(ctx, `CAUGHT!  #${state.caughtToday} today`, x + 26, y + 32, 30, '#ffffff', 'left', 900);
  txt(ctx, `+${c.value} coins`, x + w - 26, y + 32, 26, '#ffe9a8', 'right', 900);
  // big species portrait in a lagoon disc
  const cx = x + 168, cy = y + 182;
  const disc = ctx.createRadialGradient(cx, cy - 30, 10, cx, cy, 118);
  disc.addColorStop(0, '#7fe3dc'); disc.addColorStop(1, '#0e7d8c');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(cx, cy, 112, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 112, 0, Math.PI * 2); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.clip();
  drawFish(ctx, cx, cy + Math.sin(t * 3) * 4, 196, c.sp, 1, 1, t * 6);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(cx - 80 + i * 22, cy + 74 - ((i * 37) % 60), 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const tx = x + 312;
  txt(ctx, c.sp.name, tx, y + 104, 34, INK, 'left', 900);
  txt(ctx, c.sp.latin, tx, y + 134, 16, '#8a6a3b', 'left', 700);
  const lines = [
    ['Weight', `${c.kg.toFixed(2)} kg`],
    ['Length', `${Math.round(18 + c.kg * 11)} cm`],
    ['Caught at', `${SPOTS[state.spot].name}`],
    ['Worth', `${c.value} coins`],
  ];
  lines.forEach(([k, v], i) => {
    txt(ctx, k, tx, y + 172 + i * 34, 16, '#8a6a3b', 'left', 800);
    txt(ctx, v, tx + 104, y + 172 + i * 34, 18, INK, 'left', 900);
  });
  if (c.isNew) {
    ctx.save(); ctx.translate(x + 168, y + 252); ctx.rotate(-0.14);
    ctx.strokeStyle = '#c73e2e'; ctx.lineWidth = 4;
    rr(ctx, -72, -24, 144, 48, 10); ctx.stroke();
    txt(ctx, 'NEW SPECIES!', 0, 0, 18, '#c73e2e', 'center', 900);
    ctx.restore();
  } else {
    txt(ctx, `Journal ${state.journal.size}/${SPECIES.length}`, x + w - 26, y + 282, 16, '#1d7a44', 'right', 900);
  }
  txt(ctx, `Day total: ${state.caughtToday} fish · ${state.dayValue} coins`, x + 26, y + h - 24, 17, INK, 'left', 900);
}

export function drawShopPanel(ctx, state) {
  const x = 452, y = 88, w = 812, h = 562;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#7a4a26'; rr(ctx, x, y, w, 58, 16); ctx.fill();
  ctx.fillStyle = '#7a4a26'; ctx.fillRect(x, y + 36, w, 22);
  txt(ctx, 'PIER SHOP · CATCH LOG · JOURNAL', x + 24, y + 30, 24, '#fff6e6', 'left', 900);
  txt(ctx, `Wallet ${state.coins}`, x + w - 24, y + 30, 22, '#ffd94d', 'right', 900);

  // catch log (left column)
  const lx = x + 24, lw = 372;
  txt(ctx, `Today's catch — ${state.caughtToday} fish`, lx, y + 88, 18, INK, 'left', 900);
  const rows = state.log.slice(-7);
  if (!rows.length) txt(ctx, 'Nothing yet — cast a line!', lx, y + 122, 15, '#8a6a3b', 'left', 700);
  rows.forEach((entry, i) => {
    const ry = y + 118 + i * 37;
    ctx.fillStyle = i % 2 ? 'rgba(242,169,59,0.14)' : 'rgba(55,200,192,0.14)';
    rr(ctx, lx, ry - 16, lw, 33, 8); ctx.fill();
    drawFish(ctx, lx + 36, ry, 52, entry.sp, 1, 1, i * 2);
    txt(ctx, entry.sp.name, lx + 74, ry, 15.5, INK, 'left', 900);
    txt(ctx, `${entry.kg.toFixed(1)} kg`, lx + 232, ry, 14, '#5e4a33', 'left', 700);
    txt(ctx, `${entry.value}`, lx + lw - 12, ry, 16, '#b96a12', 'right', 900);
  });
  const totalY = y + 118 + Math.max(rows.length, 1) * 37 + 8;
  ctx.strokeStyle = 'rgba(122,74,38,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx, totalY - 14); ctx.lineTo(lx + lw, totalY - 14); ctx.stroke();
  txt(ctx, 'What the day was worth', lx, totalY + 10, 17, INK, 'left', 900);
  txt(ctx, `${state.dayValue} coins`, lx + lw, totalY + 10, 21, '#1d7a44', 'right', 900);
  // sell button
  const sellY = y + h - 64;
  ctx.fillStyle = state.dayValue > 0 ? '#1d7a44' : '#b9ac93';
  rr(ctx, lx, sellY, lw, 44, 12); ctx.fill();
  txt(ctx, state.dayValue > 0 ? `S — SELL ALL FISH  (+${state.dayValue})` : 'SOLD — the bucket is empty',
    lx + lw / 2, sellY + 22, 17, '#ffffff', 'center', 900);

  // gear shop (right column)
  const gx = x + 424, gw = w - 448;
  txt(ctx, 'Gear that changes the cast', gx, y + 88, 18, INK, 'left', 900);
  GEAR.forEach((gear, i) => {
    const gy = y + 108 + i * 84;
    const owned = state.gear.has(gear.id);
    const afford = state.coins >= gear.price;
    ctx.fillStyle = owned ? 'rgba(55,176,106,0.18)' : afford ? '#fff6e6' : 'rgba(190,175,150,0.35)';
    rr(ctx, gx, gy, gw, 74, 12); ctx.fill();
    ctx.strokeStyle = owned ? '#37b06a' : 'rgba(122,74,38,0.45)'; ctx.lineWidth = 2.2;
    rr(ctx, gx, gy, gw, 74, 12); ctx.stroke();
    // gear icon
    ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    if (gear.icon === 'rod') {
      ctx.beginPath(); ctx.moveTo(gx + 16, gy + 58); ctx.quadraticCurveTo(gx + 34, gy + 22, gx + 58, gy + 12); ctx.stroke();
      ctx.strokeStyle = 'rgba(18,48,62,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(gx + 58, gy + 12); ctx.lineTo(gx + 58, gy + 40); ctx.stroke();
      ctx.fillStyle = '#e03a2a'; ctx.beginPath(); ctx.arc(gx + 58, gy + 44, 5, 0, Math.PI * 2); ctx.fill();
    } else if (gear.icon === 'line') {
      ctx.strokeStyle = '#2e9db8';
      ctx.beginPath(); ctx.arc(gx + 36, gy + 37, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx + 36, gy + 37, 12, 0, Math.PI * 2); ctx.stroke();
    } else if (gear.icon === 'lure') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.ellipse(gx + 36, gy + 34, 20, 9, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(gx + 44, gy + 50, 8, 0.4, 4.4); ctx.stroke();
    } else {
      ctx.fillStyle = '#f2a93b'; rr(ctx, gx + 20, gy + 18, 32, 38, 7); ctx.fill();
      ctx.fillStyle = '#7a4a26'; rr(ctx, gx + 25, gy + 10, 22, 10, 4); ctx.fill();
      txt(ctx, 'HONEY', gx + 36, gy + 38, 9, '#fff6e6', 'center', 900);
    }
    txt(ctx, gear.name, gx + 74, gy + 24, 17, INK, 'left', 900);
    txt(ctx, gear.desc, gx + 74, gy + 47, 13.5, '#5e4a33', 'left', 700);
    txt(ctx, owned ? 'OWNED' : `${gear.price}`, gx + gw - 16, gy + 37, 19,
      owned ? '#1d7a44' : afford ? '#b96a12' : '#a33b2a', 'right', 900);
  });

  // journal strip along the bottom of the right column
  const jy = y + 108 + GEAR.length * 84 + 6;
  txt(ctx, `Species journal ${state.journal.size}/${SPECIES.length}`, gx, jy, 15, INK, 'left', 900);
  SPECIES.forEach((sp, i) => {
    const jx = gx + (i % 6) * 60, jyy = jy + 26 + Math.floor(i / 6) * 34;
    const found = state.journal.has(sp.id);
    ctx.fillStyle = found ? 'rgba(55,200,192,0.25)' : 'rgba(160,150,130,0.25)';
    rr(ctx, jx, jyy - 15, 54, 30, 8); ctx.fill();
    if (found) drawFish(ctx, jx + 27, jyy, 42, sp, 1, 1, i);
    else txt(ctx, '?', jx + 27, jyy, 17, '#8a7a5e', 'center', 900);
  });
}

export function drawDaySummary(ctx, state) {
  panel(ctx, 390, 150, 640, 380);
  txt(ctx, `Day ${state.day} is done`, 710, 204, 40, '#c73e2e', 'center', 900);
  txt(ctx, 'The lanterns come on over Sunspire Lagoon.', 710, 244, 18, INK, 'center', 700);
  const best = state.log.reduce((a, e) => (!a || e.value > a.value ? e : a), null);
  const lines = [
    ['Fish caught', `${state.caughtToday}`],
    ['Day value', `${state.dayValue} coins`],
    ['Best catch', best ? `${best.sp.name} · ${best.kg.toFixed(1)} kg` : '—'],
    ['Journal', `${state.journal.size}/${SPECIES.length} species`],
    ['Wallet', `${state.coins} coins`],
  ];
  lines.forEach(([k, v], i) => {
    const y = 292 + i * 42;
    ctx.fillStyle = i % 2 ? 'rgba(242,169,59,0.14)' : 'rgba(55,200,192,0.14)';
    rr(ctx, 450, y - 18, 520, 36, 9); ctx.fill();
    txt(ctx, k, 474, y, 17, '#5e4a33', 'left', 800);
    txt(ctx, v, 946, y, 19, INK, 'right', 900);
  });
}

export function drawToast(ctx, state) {
  if (!state.toast) return;
  const w = Math.max(320, state.toast.length * 11 + 48);
  panel(ctx, 640 - w / 2, 586, w, 52, 'rgba(10,52,66,0.92)');
  txt(ctx, state.toast, 640, 612, 19, '#ffe9a8', 'center', 900);
}

export function drawPanels(ctx, state, t) {
  drawHud(ctx, state);
  if (state.mode !== 'shop') drawSpotTabs(ctx, state);
  if (state.mode === 'title') drawTitlePanel(ctx, state);
  if (state.mode === 'power') drawPowerMeter(ctx, state);
  if (state.mode === 'fight') drawTensionMeter(ctx, state, t);
  if (state.mode === 'bite') drawBiteAlert(ctx, t);
  if (state.mode === 'caught') drawCatchCard(ctx, state, t);
  if (state.mode === 'shop') drawShopPanel(ctx, state);
  if (state.mode === 'dayend') drawDaySummary(ctx, state);
  drawToast(ctx, state);
  drawBottomBar(ctx, state);
}
