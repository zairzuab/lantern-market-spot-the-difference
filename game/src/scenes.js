// Lantern Market — procedural scenes for spot-the-difference.
// Each scene draws into a 600x560 panel-local space. `variant` 0 is the
// original picture, variant 1 is the altered copy; every difference in
// the level's diff list is produced by exactly one variant branch below,
// so what the player sees and what the game checks can never drift apart.

export const PANEL_W = 600;
export const PANEL_H = 560;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function lantern(ctx, x, y, r, color, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
    g.addColorStop(0, color + '55');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,20,10,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y - r - 14); ctx.lineTo(x, y - r); ctx.stroke();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.25);
  body.addColorStop(0, '#fff6d8');
  body.addColorStop(0.45, color);
  body.addColorStop(1, shade(color, -45));
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.35)';
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.5 + 1, r, 0, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(x - r * 0.35, y - r - 4, r * 0.7, 5);
  ctx.fillRect(x - r * 0.35, y + r - 1, r * 0.7, 5);
  ctx.strokeStyle = '#c33';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r + 4); ctx.lineTo(x, y + r + 16); ctx.stroke();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function stringLights(ctx, x0, y0, x1, y1, sag, colors, seed) {
  ctx.strokeStyle = 'rgba(30,18,24,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  const count = 9;
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    lantern(ctx, x, y + 22, 11 + ((seed + i * 7) % 4), colors[(i + seed) % colors.length]);
  }
}

function stall(ctx, x, y, w, awning, sign, variant, opts = {}) {
  // counter
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x, y + 96, w, 74);
  ctx.fillStyle = '#7d4f2c';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 6, y + 104 + i * 14, w - 12, 3);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 6, y + 88, w + 12, 12);
  // posts
  ctx.fillStyle = '#4e2f1a';
  ctx.fillRect(x + 4, y + 18, 8, 76);
  ctx.fillRect(x + w - 12, y + 18, 8, 76);
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? awning : '#f3e3c2';
    ctx.beginPath();
    ctx.moveTo(x - 14 + i * ((w + 28) / 8), y + 26);
    ctx.lineTo(x - 14 + (i + 1) * ((w + 28) / 8), y + 26);
    ctx.lineTo(x - 6 + (i + 1) * ((w + 12) / 8), y - 6);
    ctx.lineTo(x - 6 + i * ((w + 12) / 8), y - 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = shade(awning.startsWith('#') ? awning : '#888888', -30);
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(x - 14 + (i + 0.5) * ((w + 28) / 8), y + 26, (w + 28) / 16, 0, Math.PI);
    ctx.fill();
  }
  // goods: jars and fruit piles
  const goods = opts.goods || ['#e4572e', '#f2a03d', '#7fb069', '#bc4749'];
  for (let i = 0; i < 4; i++) {
    const gx = x + 18 + i * ((w - 36) / 3);
    ctx.fillStyle = goods[i % goods.length];
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.arc(gx + (j % 3 - 1) * 11, y + 78 - Math.floor(j / 3) * 13, 8, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(gx - 8, y + 73, 2.5, 0, 7); ctx.fill();
  }
  // hanging sign
  if (sign) {
    ctx.fillStyle = '#3d2817';
    rr(ctx, x + w / 2 - 44, y + 34, 88, 30, 5); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sign, x + w / 2, y + 50);
  }
}

function person(ctx, x, y, s, coat, hat) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 16 * s, 4 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 15 * s, y - 44 * s, x - 6 * s, y - 58 * s);
  ctx.lineTo(x + 6 * s, y - 58 * s);
  ctx.quadraticCurveTo(x + 15 * s, y - 44 * s, x + 13 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x, y - 66 * s, 9 * s, 0, 7); ctx.fill();
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.ellipse(x, y - 72 * s, 15 * s, 4.5 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 72 * s, 8.5 * s, Math.PI, 0); ctx.fill();
  }
}

function cat(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, 17, 10, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 15, y - 8, 8, 0, 7); ctx.fill();
  for (const dx of [9, 19]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 4, y - 13); ctx.lineTo(x + dx, y - 21); ctx.lineTo(x + dx + 4, y - 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 2);
  ctx.quadraticCurveTo(x - 30, y - 16, x - 24, y - 30);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x + 18, y - 9, 1.8, 0, 7); ctx.fill();
}

function crate(ctx, x, y, s) {
  ctx.fillStyle = '#9a6a3b';
  ctx.fillRect(x, y, s, s * 0.8);
  ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, s - 4, s * 0.8 - 4);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + s, y + s * 0.8);
  ctx.moveTo(x + s, y); ctx.lineTo(x, y + s * 0.8);
  ctx.stroke();
}

function rooftop(ctx, x, y, w, h, wall, roof, litWindows, variant, flipWindow) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 12, y + 4);
  ctx.quadraticCurveTo(x + w / 2, y - 12, x - 12, y + 4);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < litWindows.length; i++) {
    const wx = x + 16 + (i % 3) * ((w - 32) / 2) - 11;
    const wy = y + 26 + Math.floor(i / 3) * 44;
    let lit = litWindows[i];
    if (variant === 1 && i === flipWindow) lit = !lit;
    ctx.fillStyle = lit ? '#ffd98a' : '#2c2438';
    rr(ctx, wx, wy, 22, 30, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 11, wy); ctx.lineTo(wx + 11, wy + 30);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- scenes

function drawMarket(ctx, v) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, '#1d2447');
  sky.addColorStop(0.45, '#4a2c5a');
  sky.addColorStop(0.72, '#9c4a4a');
  sky.addColorStop(1, '#e08a4c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // stars
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 137) % PANEL_W, y = (i * 61) % 190;
    ctx.globalAlpha = 0.25 + ((i * 29) % 70) / 100;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon (diff: crescent flips side)
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(512, 66, 30, 0, 7); ctx.fill();
  ctx.fillStyle = '#232a52';
  ctx.beginPath(); ctx.arc(v === 1 ? 496 : 528, 58, 26, 0, 7); ctx.fill();
  // rooftops
  rooftop(ctx, -10, 210, 180, 190, '#3a2c4e', '#241a38', [1, 0, 1, 0, 1, 0], v, -1);
  rooftop(ctx, 168, 186, 200, 214, '#46335c', '#2b1f42', [1, 1, 0, 1, 0, 1], v, 4);
  rooftop(ctx, 430, 216, 190, 184, '#382a4c', '#221836', [0, 1, 1, 1, 0, 0], v, -1);
  // ground
  const gnd = ctx.createLinearGradient(0, 400, 0, PANEL_H);
  gnd.addColorStop(0, '#5c3a3a');
  gnd.addColorStop(1, '#33222e');
  ctx.fillStyle = gnd;
  ctx.fillRect(0, 400, PANEL_W, PANEL_H - 400);
  ctx.strokeStyle = 'rgba(255,190,120,0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 424 + i * 26);
    ctx.quadraticCurveTo(300, 414 + i * 26, 600, 424 + i * 26);
    ctx.stroke();
  }
  // lantern strings (diff: one lantern changes colour)
  stringLights(ctx, -10, 96, 300, 66, 66, ['#ff9f43', '#ff6b6b', '#ffd93d'], 0);
  stringLights(ctx, 300, 66, 612, 104, 60, ['#ffd93d', '#ff9f43', '#6bcb77'], 3);
  lantern(ctx, 150, 168, 17, v === 1 ? '#4ecdc4' : '#ff6b6b');
  lantern(ctx, 452, 158, 15, '#ff9f43');
  // stalls (diff: sign text, awning colour)
  stall(ctx, 26, 316, 196, '#c0392b', v === 1 ? 'NOODLES' : 'SPICES', v);
  stall(ctx, 378, 316, 196, v === 1 ? '#2471a3' : '#1e8449', 'TEA', v,
    { goods: ['#7fb069', '#a7c957', '#dde5b6', '#386641'] });
  // center cart with umbrella (diff: umbrella stripes)
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(252, 452, 96, 44);
  ctx.fillStyle = '#54331d';
  ctx.beginPath(); ctx.arc(272, 502, 13, 0, 7); ctx.arc(330, 502, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4e2f1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(300, 452); ctx.lineTo(300, 372); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? (v === 1 ? '#8e44ad' : '#e67e22') : '#f3e3c2';
    ctx.beginPath();
    ctx.moveTo(300, 356);
    ctx.arc(300, 392, 86, Math.PI + i * (Math.PI / 6), Math.PI + (i + 1) * (Math.PI / 6));
    ctx.closePath(); ctx.fill();
  }
  lantern(ctx, 252, 428, 12, '#ffd93d');
  lantern(ctx, 348, 428, 12, '#ff6b6b');
  // people (diff: hat colour)
  person(ctx, 248, 528, 1.05, '#31556e', v === 1 ? '#c0392b' : '#e9c46a');
  person(ctx, 356, 536, 0.95, '#6e3155', '#264653');
  person(ctx, 96, 540, 0.9, '#3f6212', null);
  // crates (diff: extra crate)
  crate(ctx, 478, 492, 44);
  crate(ctx, 486, 456, 38);
  if (v === 0) crate(ctx, 436, 500, 36);
  // cat on the left stall roof (diff: cat missing)
  if (v === 0) cat(ctx, 196, 300, '#2b2b3a');
  // bunting (diff: flag count)
  ctx.strokeStyle = 'rgba(20,12,20,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(222, 300); ctx.quadraticCurveTo(300, 336, 378, 300); ctx.stroke();
  const flags = v === 1 ? 6 : 7;
  const flagColors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4ecdc4', '#ff9f43'];
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const x = 222 + t * 156;
    const y = 300 + Math.sin(t * Math.PI) * 26;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 18);
    ctx.closePath(); ctx.fill();
  }
}

function drawHarbor(ctx, v) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#7fb2d9');
  sky.addColorStop(0.6, '#cfe3ee');
  sky.addColorStop(1, '#f6d9a8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, 340);
  // sun (diff: sun size)
  const sunR = v === 1 ? 26 : 38;
  const sg = ctx.createRadialGradient(96, 84, 4, 96, 84, sunR * 3);
  sg.addColorStop(0, 'rgba(255,214,120,0.9)');
  sg.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(96, 84, sunR * 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(96, 84, sunR, 0, 7); ctx.fill();
  // clouds (diff: extra cloud)
  const cloud = (x, y, s) => {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-26, 5, 19], [8, -12, 20]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
    }
  };
  cloud(300, 70, 1);
  cloud(500, 120, 0.8);
  if (v === 0) cloud(196, 140, 0.65);
  // gulls (diff: one gull missing)
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  };
  gull(392, 96, 1); gull(438, 128, 0.8);
  if (v === 0) gull(352, 140, 0.7);
  // lighthouse (diff: stripe colour)
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.moveTo(478, 340); ctx.lineTo(600, 340); ctx.lineTo(600, 300); ctx.lineTo(520, 288);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f4f1e8' : (v === 1 ? '#2471a3' : '#c0392b');
    const y = 288 - i * 38, wTop = 34 - i * 3, wBot = 37 - i * 3;
    ctx.beginPath();
    ctx.moveTo(548 - wBot, y); ctx.lineTo(548 + wBot, y);
    ctx.lineTo(548 + wTop, y - 38); ctx.lineTo(548 - wTop, y - 38);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(528, 116, 40, 22);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(536, 120, 24, 14);
  ctx.beginPath();
  ctx.moveTo(522, 116); ctx.lineTo(548, 92); ctx.lineTo(574, 116);
  ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 340, 0, PANEL_H);
  sea.addColorStop(0, '#3d7ea6');
  sea.addColorStop(1, '#1d4e6b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, PANEL_W, PANEL_H - 340);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 89) % 580 + 8, y = 356 + ((i * 47) % 180);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 5, x + 24, y);
    ctx.stroke();
  }
  // big boat (diff: sail emblem, flag)
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(120, 452); ctx.lineTo(330, 452); ctx.lineTo(296, 494); ctx.lineTo(152, 494);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#93592f';
  ctx.fillRect(112, 440, 226, 14);
  ctx.strokeStyle = '#4e2f1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(224, 440); ctx.lineTo(224, 252); ctx.stroke();
  ctx.fillStyle = '#f7f2e2';
  ctx.beginPath();
  ctx.moveTo(232, 262); ctx.quadraticCurveTo(316, 330, 232, 428);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(216, 282); ctx.quadraticCurveTo(150, 340, 216, 428);
  ctx.closePath(); ctx.fill();
  if (v === 0) {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.arc(262, 348, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7f2e2';
    ctx.beginPath(); ctx.arc(262, 348, 9, 0, 7); ctx.fill();
  }
  ctx.fillStyle = v === 1 ? '#2471a3' : '#c0392b';
  ctx.beginPath();
  ctx.moveTo(224, 252); ctx.lineTo(262, 262); ctx.lineTo(224, 274);
  ctx.closePath(); ctx.fill();
  // small boat (diff: hull colour)
  ctx.fillStyle = v === 1 ? '#1e8449' : '#93592f';
  ctx.beginPath();
  ctx.moveTo(392, 500); ctx.lineTo(486, 500); ctx.lineTo(464, 528); ctx.lineTo(412, 528);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4e2f1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(438, 500); ctx.lineTo(438, 430); ctx.stroke();
  ctx.fillStyle = '#f7f2e2';
  ctx.beginPath();
  ctx.moveTo(444, 438); ctx.quadraticCurveTo(486, 468, 444, 494);
  ctx.closePath(); ctx.fill();
  // buoys (diff: buoy missing)
  const buoy = (x, y, c) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4f1e8';
    ctx.fillRect(x - 11, y - 3, 22, 6);
  };
  buoy(70, 512, '#c0392b');
  if (v === 0) buoy(348, 532, '#e67e22');
  // pier posts + barrels (diff: barrel count)
  ctx.fillStyle = '#5a3d22';
  for (const x of [18, 66, 114]) ctx.fillRect(x, 396, 12, 90);
  ctx.fillRect(0, 388, 150, 12);
  const barrel = (x, y) => {
    ctx.fillStyle = '#8a5a33';
    rr(ctx, x, y, 30, 40, 7); ctx.fill();
    ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 11); ctx.lineTo(x + 30, y + 11);
    ctx.moveTo(x, y + 29); ctx.lineTo(x + 30, y + 29); ctx.stroke();
  };
  barrel(28, 348);
  if (v === 0) barrel(66, 348);
  crate(ctx, 104, 352, 36);
}

function drawGarden(ctx, v) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#a8d8c8');
  sky.addColorStop(1, '#e8f2d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // distant hills
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(150, 196, 320, 272);
  ctx.quadraticCurveTo(470, 200, 600, 280);
  ctx.lineTo(600, 560); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e9153';
  ctx.beginPath();
  ctx.moveTo(0, 368);
  ctx.quadraticCurveTo(200, 296, 420, 356);
  ctx.quadraticCurveTo(520, 330, 600, 362);
  ctx.lineTo(600, 560); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
  // tea house (diff: roof ornament, door curtain colour)
  ctx.fillStyle = '#f0e2c8';
  ctx.fillRect(196, 268, 208, 128);
  ctx.fillStyle = '#4a6741';
  ctx.beginPath();
  ctx.moveTo(172, 274);
  ctx.quadraticCurveTo(300, 196, 428, 274);
  ctx.quadraticCurveTo(300, 238, 172, 274);
  ctx.closePath(); ctx.fill();
  if (v === 0) {
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(300, 222, 9, 0, 7); ctx.fill();
    ctx.fillRect(297, 222, 6, 14);
  }
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(196, 268, 208, 10);
  for (const x of [196, 262, 330, 396]) ctx.fillRect(x, 268, 8, 128);
  ctx.fillStyle = v === 1 ? '#2471a3' : '#bc4749';
  ctx.fillRect(272, 300, 56, 44);
  ctx.fillStyle = '#f0e2c8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('茶', 300, 324);
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(280, 344, 40, 52);
  for (const x of [216, 352]) {
    ctx.fillStyle = '#ffe9a8';
    rr(ctx, x, 300, 36, 44, 4); ctx.fill();
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 18, 300); ctx.lineTo(x + 18, 344);
    ctx.moveTo(x, 322); ctx.lineTo(x + 36, 322);
    ctx.stroke();
  }
  // cherry tree (diff: blossom colour)
  ctx.strokeStyle = '#4e3421'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 470);
  ctx.quadraticCurveTo(104, 380, 84, 300);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(92, 360); ctx.quadraticCurveTo(140, 320, 176, 316); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(88, 330); ctx.quadraticCurveTo(48, 296, 26, 268); ctx.stroke();
  const blossom = v === 1 ? '#f4f1e8' : '#f2a7bb';
  const blossom2 = v === 1 ? '#e8e2d2' : '#e77e9b';
  for (let i = 0; i < 34; i++) {
    const x = 24 + ((i * 53) % 196), y = 196 + ((i * 37) % 150);
    ctx.fillStyle = i % 2 ? blossom : blossom2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(x, y, 15 + ((i * 11) % 13), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // pine (diff: pine missing a tier)
  ctx.strokeStyle = '#4e3421'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(508, 478); ctx.lineTo(508, 392); ctx.stroke();
  const tiers = v === 1 ? 3 : 4;
  for (let i = 0; i < tiers; i++) {
    const y = 400 - i * 42, w = 118 - i * 22;
    ctx.fillStyle = i % 2 ? '#2d5a3d' : '#35704a';
    ctx.beginPath();
    ctx.moveTo(508 - w / 2, y);
    ctx.quadraticCurveTo(508, y - 44, 508 + w / 2, y);
    ctx.quadraticCurveTo(508, y - 14, 508 - w / 2, y);
    ctx.closePath(); ctx.fill();
  }
  // pond (diff: koi count)
  ctx.fillStyle = '#7fc4bd';
  ctx.beginPath(); ctx.ellipse(300, 492, 196, 52, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(190 + i * 32, 478 + (i % 3) * 16, 16, 4, 0, 0, 7);
    ctx.stroke();
  }
  const koi = (x, y, c, flip) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 6, 0, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-15, 0); ctx.lineTo(-26, -7); ctx.lineTo(-26, 7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(6, -1, 4, 0, 7); ctx.fill();
    ctx.restore();
  };
  koi(228, 488, '#e4572e', 1);
  koi(356, 506, '#f2a03d', -1);
  if (v === 0) koi(300, 472, '#bc4749', 1);
  // stone lanterns (diff: one unlit)
  const stoneLantern = (x, y, lit) => {
    ctx.fillStyle = '#8d99ae';
    ctx.fillRect(x - 5, y - 34, 10, 34);
    rr(ctx, x - 15, y - 56, 30, 24, 4); ctx.fill();
    ctx.fillStyle = lit ? '#ffd98a' : '#4a4e57';
    rr(ctx, x - 9, y - 51, 18, 14, 3); ctx.fill();
    ctx.fillStyle = '#77839a';
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 56); ctx.lineTo(x, y - 76); ctx.lineTo(x + 22, y - 56);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 16, y - 4, 32, 6);
  };
  stoneLantern(150, 500, true);
  stoneLantern(456, 500, v === 0);
  // stepping stones + flowers (diff: flower colour patch)
  ctx.fillStyle = '#a8b2a0';
  for (const [x, y] of [[252, 540], [306, 548], [358, 540]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 26, 9, 0, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const x = 16 + ((i * 71) % 568), y = 420 + ((i * 43) % 124);
    if (Math.abs(x - 300) < 190 && y > 446) continue;
    ctx.fillStyle = i % 3 ? '#f6d186' : '#e77e9b';
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(p * 1.26) * 4, y + Math.sin(p * 1.26) * 4, 3.4, 0, 7);
      ctx.fill();
    }
  }
  ctx.fillStyle = v === 1 ? '#8e44ad' : '#e4572e';
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 15, y = 528 + (i % 2) * 10;
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(p * 1.26) * 4.5, y + Math.sin(p * 1.26) * 4.5, 4, 0, 7);
      ctx.fill();
    }
  }
  // cat by the pond (diff: cat present in variant)
  if (v === 1) cat(ctx, 486, 540, '#e8e2d2');
  // butterflies (diff: butterfly missing)
  const butterfly = (x, y, c) => {
    ctx.fillStyle = c;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + s * 8, y - 4, 8, 5, s * 0.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + s * 7, y + 4, 6, 4, -s * 0.6, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#333';
    ctx.fillRect(x - 1.5, y - 7, 3, 14);
  };
  butterfly(160, 380, '#8e44ad');
  if (v === 0) butterfly(440, 356, '#e67e22');
}

export const LEVELS = [
  {
    name: 'Lantern Market',
    subtitle: 'Dusk at the night market',
    time: 150,
    draw: drawMarket,
    diffs: [
      { x: 512, y: 66, r: 34, label: 'The moon turned around' },
      { x: 268, y: 300, r: 30, label: 'A window went dark' },
      { x: 150, y: 168, r: 26, label: 'A lantern changed colour' },
      { x: 124, y: 366, r: 40, label: 'The spice sign was repainted' },
      { x: 476, y: 330, r: 44, label: 'The tea awning changed colour' },
      { x: 300, y: 380, r: 52, label: 'The umbrella stripes changed' },
      { x: 248, y: 452, r: 30, label: 'A hat changed colour' },
      { x: 454, y: 518, r: 30, label: 'A crate vanished' },
      { x: 196, y: 292, r: 30, label: 'The market cat wandered off' },
      { x: 300, y: 322, r: 34, label: 'A bunting flag is missing' },
    ],
  },
  {
    name: 'Harbor Dawn',
    subtitle: 'Morning boats and gulls',
    time: 150,
    draw: drawHarbor,
    diffs: [
      { x: 96, y: 84, r: 44, label: 'The sun shrank' },
      { x: 196, y: 140, r: 40, label: 'A cloud drifted away' },
      { x: 352, y: 140, r: 26, label: 'A gull flew off' },
      { x: 548, y: 232, r: 40, label: 'The lighthouse stripes changed' },
      { x: 262, y: 348, r: 30, label: 'The sail emblem vanished' },
      { x: 243, y: 263, r: 28, label: 'The flag changed colour' },
      { x: 438, y: 514, r: 36, label: 'The small boat was repainted' },
      { x: 348, y: 532, r: 24, label: 'A buoy is missing' },
      { x: 81, y: 368, r: 28, label: 'A barrel rolled away' },
    ],
  },
  {
    name: 'Tea Garden',
    subtitle: 'Quiet water, cherry shade',
    time: 170,
    draw: drawGarden,
    diffs: [
      { x: 300, y: 228, r: 28, label: 'The roof ornament is gone' },
      { x: 300, y: 322, r: 36, label: 'The door curtain changed colour' },
      { x: 110, y: 262, r: 56, label: 'The blossoms turned white' },
      { x: 508, y: 300, r: 44, label: 'The pine lost a tier' },
      { x: 300, y: 472, r: 30, label: 'A koi swam away' },
      { x: 456, y: 462, r: 30, label: 'A stone lantern went out' },
      { x: 105, y: 534, r: 44, label: 'The flower patch changed colour' },
      { x: 486, y: 532, r: 30, label: 'A garden cat appeared' },
      { x: 440, y: 356, r: 26, label: 'A butterfly fluttered off' },
    ],
  },
];
