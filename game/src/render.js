// Sunspire Lagoon — the painted scene: sky, lagoon, pier, angler and fish.
// Everything is drawn with canvas paths; there are no image assets.

import { VIEW, SPOTS } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function txt(ctx, s, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

function skyColors(hour) {
  if (hour < 8) return ['#2e4a8f', '#e8836b', '#ffd9a0'];
  if (hour < 16.5) return ['#2f9fd8', '#8fd8ef', '#e8fbff'];
  if (hour < 18.5) return ['#3a5fa8', '#f28c5a', '#ffe3a3'];
  return ['#1d2a5e', '#7a4a8f', '#f2a56b'];
}

function drawSky(ctx, hour, t) {
  const [top, mid, low] = skyColors(hour);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);

  // sun with halo, low over the lagoon
  const sunX = 648, sunY = hour < 16.5 ? 150 : 238;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,236,170,0.95)');
  halo.addColorStop(0.35, 'rgba(255,190,90,0.45)');
  halo.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(sunX, sunY, 36, 0, Math.PI * 2); ctx.fill();

  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (const [cx, cy, s] of [[215, 118, 1], [520, 100, 0.75], [855, 128, 0.9], [1175, 108, 0.7]]) {
    const drift = Math.sin(t * 0.05 + cx) * 8;
    for (const [ox, oy, r] of [[0, 0, 34], [38, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + drift + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(30,40,70,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [bx, by, s] of [[430, 120, 1], [500, 96, 0.8], [700, 140, 0.9], [640, 105, 0.65]]) {
    const flap = Math.sin(t * 5 + bx) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 13 * s, by + flap); ctx.quadraticCurveTo(bx - 4 * s, by - 6 * s, bx, by);
    ctx.quadraticCurveTo(bx + 4 * s, by - 6 * s, bx + 13 * s, by + flap);
    ctx.stroke();
  }
  // layered mountains + pine ridge
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VIEW.waterY);
    for (let x = 0; x <= VIEW.w; x += 40) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.w, VIEW.waterY); ctx.closePath(); ctx.fill();
  };
  ridge(330, 120, 'rgba(70,90,150,0.55)', 1.7);
  ridge(345, 78, 'rgba(38,92,96,0.8)', 4.2);
  ctx.fillStyle = '#17494c';
  for (let x = 470; x < 1280; x += 26) {
    const h = 34 + ((x * 37) % 30);
    const y = VIEW.waterY + 2;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x + 11, y); ctx.lineTo(x - 11, y); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - h - 16); ctx.lineTo(x + 8, y - h * 0.45); ctx.lineTo(x - 8, y - h * 0.45); ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, spot, t) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, '#37c8c0'); g.addColorStop(0.25, SPOTS[spot].tint);
  g.addColorStop(0.75, '#0a5d74'); g.addColorStop(1, '#063d57');
  ctx.fillStyle = g; ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 12 + i * 8;
    const spread = 26 + i * 3.4;
    const x = 655 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 6;
    const w = 16 + ((i * 29) % 42);
    ctx.fillStyle = `rgba(255,214,110,${0.5 - i * 0.008})`;
    rr(ctx, x - w / 2, y, w, 3.4, 2); ctx.fill();
  }
  // light rays under the surface
  ctx.fillStyle = 'rgba(190,255,240,0.07)';
  for (const rx of [560, 760, 980, 1160]) {
    ctx.beginPath();
    ctx.moveTo(rx, VIEW.waterY); ctx.lineTo(rx + 70, VIEW.waterY);
    ctx.lineTo(rx - 60, VIEW.h); ctx.lineTo(rx - 170, VIEW.h); ctx.closePath(); ctx.fill();
  }
  // surface wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173) % 1240) + 20 + Math.sin(t * 1.4 + i * 2.1) * 7;
    const y = VIEW.waterY + 16 + ((i * 61) % 300);
    ctx.beginPath(); ctx.arc(x, y, 12 + (i % 4) * 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // lake bed: rocks, coral, weed
  ctx.fillStyle = '#0b4a5e';
  ctx.beginPath(); ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= VIEW.w; x += 80) ctx.lineTo(x, VIEW.h - 26 - Math.abs(Math.sin(x * 0.01)) * 34);
  ctx.lineTo(VIEW.w, VIEW.h); ctx.closePath(); ctx.fill();
  for (const [x, y, r, c] of [[880, 688, 30, '#ff7a59'], [950, 700, 22, '#ff9d5c'], [1120, 692, 34, '#e85d8a'], [620, 700, 20, '#ffb35c']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const a of [-0.7, -0.3, 0.1, 0.5]) {
      ctx.beginPath(); ctx.moveTo(x, y + 16);
      ctx.quadraticCurveTo(x + Math.sin(a) * r, y - r * 0.4, x + Math.sin(a) * r * 1.5, y - r);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(46,184,120,0.8)'; ctx.lineWidth = 5;
  for (let i = 0; i < 14; i++) {
    const x = 480 + i * 58 + ((i * 31) % 24);
    const sway = Math.sin(t * 1.6 + i) * 9;
    ctx.beginPath(); ctx.moveTo(x, VIEW.h - 8);
    ctx.quadraticCurveTo(x + sway, VIEW.h - 60, x + sway * 1.6, VIEW.h - 96 - (i % 3) * 22);
    ctx.stroke();
  }
  // lily pads + flowers
  for (const [x, y, r] of [[700, 430, 30], [782, 462, 22], [1215, 470, 34], [560, 486, 20]]) {
    ctx.fillStyle = '#2fae62';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3fca7c';
    ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - 3, r * 0.55, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const [x, y] of [[706, 422], [1210, 460]]) {
    ctx.fillStyle = '#ff8fb8';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 4, 7, 4.5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawFish(ctx, x, y, len, sp, flip = 1, alpha = 1, wiggle = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const h = len * (sp.pattern === 'eel' ? 0.13 : 0.27);
  const wag = Math.sin(wiggle) * len * 0.06;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.quadraticCurveTo(-len * 0.62, -h * 0.95 + wag, -len * 0.66, -h * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.52, wag * 0.4, -len * 0.66, h * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.6, h * 0.9 + wag, -len * 0.38, 0);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, sp.body); g.addColorStop(0.72, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -h, -len * 0.1, -h * 0.92);
  ctx.quadraticCurveTo(-len * 0.42, -h * 0.55, -len * 0.44, 0);
  ctx.quadraticCurveTo(-len * 0.42, h * 0.55, -len * 0.1, h * 0.92);
  ctx.quadraticCurveTo(len * 0.28, h, len * 0.5, 0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  // pattern
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(20,60,40,0.35)';
    for (const bx of [-0.22, -0.02, 0.18]) ctx.fillRect(len * bx, -h, len * 0.09, h * 2);
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(len * (-0.3 + (i % 3) * 0.26), h * (-0.45 + Math.floor(i / 3) * 0.45), len * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(len * 0.08, -h * 0.3, len * 0.2, h * 0.55, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-len * 0.28, h * 0.35, len * 0.14, h * 0.45, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (sp.pattern === 'scales' || sp.pattern === 'plates') {
    ctx.strokeStyle = 'rgba(120,70,0,0.4)'; ctx.lineWidth = Math.max(1.5, len * 0.012);
    for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 5; cI++) {
      ctx.beginPath();
      ctx.arc(len * (-0.32 + cI * 0.17), h * (-0.5 + rI * 0.5), len * 0.09, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-len * 0.44, -h * 0.16, len * 0.9, h * 0.32);
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.85);
  ctx.quadraticCurveTo(len * 0.05, -h * 1.5, len * 0.22, -h * 0.8);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.62, -len * 0.12, -h * 0.85);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.14, h * 0.35);
  ctx.quadraticCurveTo(len * 0.02, h * 1.05, -len * 0.1, h * 0.95);
  ctx.quadraticCurveTo(len * 0.02, h * 0.5, len * 0.14, h * 0.35);
  ctx.closePath(); ctx.fill();
  if (sp.pattern === 'bill') {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(2, len * 0.02); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(len * 0.48, -h * 0.1); ctx.lineTo(len * 0.86, -h * 0.28); ctx.stroke();
  }
  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1.6, len * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.46, h * 0.12 * s);
      ctx.quadraticCurveTo(len * 0.66, h * 0.4 * s, len * 0.8, h * 0.22 * s); ctx.stroke();
    }
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = Math.max(1.6, len * 0.016);
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.72, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.28, len * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.28, len * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = Math.max(1.4, len * 0.013);
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.14, len * 0.045, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawPierAndHut(ctx, t) {
  // shop hut on the left bank
  ctx.fillStyle = '#7a4a26'; ctx.fillRect(8, 352, 158, 122);
  ctx.fillStyle = '#8f5a30';
  for (let i = 0; i < 5; i++) ctx.fillRect(8, 362 + i * 24, 158, 4);
  ctx.fillStyle = '#c73e2e';
  ctx.beginPath(); ctx.moveTo(-6, 356); ctx.lineTo(87, 292); ctx.lineTo(180, 356); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e05240';
  ctx.beginPath(); ctx.moveTo(14, 352); ctx.lineTo(87, 300); ctx.lineTo(160, 352); ctx.closePath(); ctx.fill();
  // striped awning + window with fish silhouettes
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff6e6' : '#e05240'; ctx.fillRect(24 + i * 22, 366, 22, 16); }
  ctx.fillStyle = '#ffe9b0'; rr(ctx, 28, 390, 118, 58, 6); ctx.fill();
  ctx.strokeStyle = '#5e3a1c'; ctx.lineWidth = 4; rr(ctx, 28, 390, 118, 58, 6); ctx.stroke();
  ctx.fillStyle = '#b96a12';
  ctx.beginPath(); ctx.ellipse(62, 420, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(44, 420); ctx.lineTo(32, 410); ctx.lineTo(32, 430); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e8b9b';
  ctx.beginPath(); ctx.ellipse(112, 414, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(98, 414); ctx.lineTo(88, 406); ctx.lineTo(88, 422); ctx.closePath(); ctx.fill();
  txt(ctx, 'PIER SHOP', 87, 340, 19, '#fff6e6', 'center', 900);

  // pier deck
  const deckY = 474;
  ctx.fillStyle = '#6e4525';
  for (const px of [196, 300, 404]) ctx.fillRect(px, deckY, 16, 150);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const px of [196, 300, 404]) ctx.fillRect(px + 10, deckY, 6, 150);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#a06a38' : '#b07a42';
    ctx.fillRect(150 + i * 36, deckY - 14, 34, 16);
  }
  ctx.fillStyle = '#7a4f28'; ctx.fillRect(150, deckY + 2, 324, 9);
  // posts + rope rail + lanterns
  for (const px of [168, 452]) {
    ctx.fillStyle = '#5e3a1c'; ctx.fillRect(px, deckY - 86, 11, 86);
  }
  ctx.strokeStyle = 'rgba(255,240,210,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(173, deckY - 78);
  ctx.quadraticCurveTo(310, deckY - 58, 457, deckY - 78); ctx.stroke();
  for (const px of [173, 457]) {
    const glow = ctx.createRadialGradient(px, deckY - 96, 2, px, deckY - 96, 42);
    glow.addColorStop(0, 'rgba(255,220,130,0.9)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow; ctx.fillRect(px - 44, deckY - 140, 88, 88);
    ctx.fillStyle = '#3a2a18'; rr(ctx, px - 9, deckY - 108, 18, 24, 4); ctx.fill();
    ctx.fillStyle = '#ffd94d'; rr(ctx, px - 5, deckY - 103, 10, 14, 3); ctx.fill();
  }
  // bucket with caught fish + tackle box + crate
  ctx.fillStyle = '#d64533';
  ctx.beginPath(); ctx.moveTo(398, deckY - 42); ctx.lineTo(448, deckY - 42); ctx.lineTo(441, deckY - 12); ctx.lineTo(405, deckY - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2705c'; ctx.fillRect(398, deckY - 42, 50, 8);
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath(); ctx.ellipse(420, deckY - 47, 16, 7, -0.45, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(406, deckY - 40); ctx.lineTo(394, deckY - 56); ctx.lineTo(412, deckY - 56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(430, deckY - 51, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7d8f'; rr(ctx, 196, deckY - 40, 56, 28, 5); ctx.fill();
  ctx.fillStyle = '#ffd94d'; rr(ctx, 216, deckY - 46, 16, 8, 3); ctx.fill();
  txt(ctx, 'TACKLE', 224, deckY - 25, 11, '#eafffb', 'center', 900);
  ctx.fillStyle = '#8f5a30'; ctx.fillRect(150, deckY - 52, 40, 40);
  ctx.strokeStyle = '#5e3a1c'; ctx.lineWidth = 3; ctx.strokeRect(150, deckY - 52, 40, 40);
  ctx.beginPath(); ctx.moveTo(150, deckY - 52); ctx.lineTo(190, deckY - 12); ctx.stroke();
  // reeds in front of the pier
  ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = 470 + i * 16, sway = Math.sin(t * 1.8 + i * 1.3) * 6;
    ctx.beginPath(); ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(x + sway, 560, x + sway * 1.7, 492 - (i % 3) * 26); ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(x + sway * 1.7, 486 - (i % 3) * 26, 5, 15, sway * 0.02, 0, Math.PI * 2); ctx.fill();
  }
}

export function rodTip(bend) {
  return { x: 528 - bend * 58, y: 208 + bend * 72 };
}

function drawAngler(ctx, bend, t, holding) {
  const x = 322, feet = 460;
  const lean = bend * 10;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 8, feet + 4, 52, 9, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#33566e'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, feet - 74); ctx.lineTo(x - 20, feet - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feet - 74); ctx.lineTo(x + 30, feet - 8); ctx.stroke();
  ctx.fillStyle = '#274b3a';
  rr(ctx, x - 38, feet - 14, 34, 13, 5); ctx.fill();
  rr(ctx, x + 16, feet - 14, 36, 13, 5); ctx.fill();
  // torso: vest over shirt
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  ctx.moveTo(x - 30 + lean * 0.4, feet - 78);
  ctx.quadraticCurveTo(x - 36 + lean, feet - 150, x - 14 + lean, feet - 168);
  ctx.lineTo(x + 26 + lean, feet - 168);
  ctx.quadraticCurveTo(x + 38 + lean, feet - 120, x + 30, feet - 78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e7d5b';
  ctx.beginPath();
  ctx.moveTo(x - 8 + lean, feet - 168); ctx.lineTo(x + 26 + lean, feet - 168);
  ctx.quadraticCurveTo(x + 38 + lean, feet - 120, x + 30, feet - 78);
  ctx.lineTo(x - 2, feet - 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#256b4d';
  rr(ctx, x + 6 + lean * 0.6, feet - 118, 22, 18, 4); ctx.fill();
  rr(ctx, x + 6 + lean * 0.6, feet - 92, 22, 14, 4); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  for (const py of [-156, -136, -116]) { ctx.beginPath(); ctx.arc(x + 2 + lean * 0.8, feet + py, 3.4, 0, Math.PI * 2); ctx.fill(); }
  // head + hat
  const hx = x + 8 + lean, hy = feet - 192;
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(hx, hy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a06e';
  ctx.beginPath(); ctx.arc(hx + 22, hy + 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(hx + 12, hy - 4, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4a2b'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(hx + 13, hy + 7, 7, 0.3, 1.7); ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 16, 40, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#96602f';
  ctx.beginPath();
  ctx.moveTo(hx - 24, hy - 16);
  ctx.quadraticCurveTo(hx - 20, hy - 46, hx + 2, hy - 47);
  ctx.quadraticCurveTo(hx + 26, hy - 46, hx + 28, hy - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d64533'; ctx.fillRect(hx - 23, hy - 24, 50, 8);
  // arms to the rod handle
  const hand = { x: x + 62 + lean, y: feet - 128 };
  ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x + 22 + lean, feet - 152); ctx.quadraticCurveTo(x + 52 + lean, feet - 140, hand.x, hand.y); ctx.stroke();
  ctx.strokeStyle = '#e09a2e'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + 14 + lean, feet - 146); ctx.quadraticCurveTo(x + 44 + lean, feet - 118, hand.x - 16, hand.y + 16); ctx.stroke();
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(hand.x, hand.y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hand.x - 16, hand.y + 16, 8, 0, Math.PI * 2); ctx.fill();
  if (holding) return hand;
  // rod: handle, reel, blank bent by load
  const tip = rodTip(bend);
  ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hand.x - 34, hand.y + 26); ctx.lineTo(hand.x + 14, hand.y - 8); ctx.stroke();
  ctx.fillStyle = '#c73e2e';
  ctx.beginPath(); ctx.arc(hand.x - 2, hand.y + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(hand.x - 2, hand.y + 16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#274b3a'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hand.x + 10, hand.y - 6);
  ctx.quadraticCurveTo(hand.x + 96, hand.y - 92 - bend * 6, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hand.x + 10, hand.y - 8);
  ctx.quadraticCurveTo(hand.x + 96, hand.y - 94 - bend * 6, tip.x, tip.y - 2);
  ctx.stroke();
  return hand;
}

export function drawScene(ctx, state, t) {
  drawSky(ctx, state.hour, t);
  drawWater(ctx, state.spot, t);

  // shadow fish cruising under the surface — the targets you cast at
  for (const s of state.shadows) {
    const bob = Math.sin(t * 2 + s.phase) * 4;
    ctx.fillStyle = 'rgba(6,50,66,0.35)';
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 16, s.len * 0.5, 7, 0, 0, Math.PI * 2); ctx.fill();
    drawFish(ctx, s.x, s.y + bob, s.len, s.sp, s.dir, 0.5, t * 7 + s.phase * 9);
    // ripple ring over each shadow
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    const ringR = 20 + Math.sin(t * 2.4 + s.phase) * 5;
    ctx.beginPath(); ctx.ellipse(s.x, VIEW.waterY + 26 + (s.y - 420) * 0.12, ringR, ringR * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // ripples + splash particles
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.75 - r.age * 0.8)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + r.age * 66, (8 + r.age * 66) * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawPierAndHut(ctx, t);

  // cast target marker on the water
  if (state.mode === 'aim' || state.mode === 'power') {
    const tx = state.targetX, ty = VIEW.waterY + 118 + (state.targetX - 620) * 0.06;
    const pulse = 1 + Math.sin(t * 6) * 0.12;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(tx, ty, 34 * pulse, 12 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,217,77,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(tx, ty, 52 * pulse, 19 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    txt(ctx, 'CAST HERE', tx, ty - 30, 14, '#ffeeb0', 'center', 900);
  }

  drawAngler(ctx, state.rodBend, t, false);

  // the line: rod tip to bobber / lure / hooked fish, sagging or taut
  if (state.lineTo) {
    const tip = rodTip(state.rodBend);
    const end = state.lineTo;
    const sag = state.lineTaut ? 6 : 46;
    ctx.strokeStyle = state.lineTaut ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = state.lineTaut ? 2.6 : 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
    ctx.stroke();
  }
  if (state.bobber) {
    const b = state.bobber;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e03a2a';
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.stroke();
  }
  // hooked fish thrashing at the line's end
  if (state.hooked) {
    const f = state.hooked;
    drawFish(ctx, f.x, f.y, f.len, f.sp, f.dir, 1, t * 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(f.x, Math.max(f.y + 14, VIEW.waterY + 30), 30 + i * 20 + Math.sin(t * 9 + i) * 5, 10 + i * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
