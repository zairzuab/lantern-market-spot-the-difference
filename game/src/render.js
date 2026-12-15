// Lantern Market — rendering: wooden signboard HUD, two framed pictures,
// found rings on both panels, hint pulse, misclick marks, overlays.

import { PANEL_W, PANEL_H, LEVELS } from './scenes.js';
import { W, H, PANELS } from './game.js';
import { sfx } from './audio.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function backdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a38');
  g.addColorStop(0.55, '#33234a');
  g.addColorStop(1, '#1c1429');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,220,160,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.globalAlpha = 0.08 + ((i * 31) % 40) / 160;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function header(ctx, game) {
  // signboard
  ctx.fillStyle = '#3d2817';
  rr(ctx, 24, 18, W - 48, 128, 16); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#4e3421';
  rr(ctx, 36, 30, W - 72, 104, 12); ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('🏮 Lantern Market', 58, 66);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#e8cfa0';
  ctx.fillText('spot the difference', 62, 108);

  const level = game.level;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`Level ${game.levelIndex + 1} · ${level.name}`, W / 2 + 60, 58);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#d9c29a';
  ctx.fillText(level.subtitle, W / 2 + 60, 90);
  // found pips
  const total = level.diffs.length;
  const pipW = 26;
  const startX = W / 2 + 60 - (total * pipW) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(startX + i * pipW + pipW / 2, 120, 8, 0, 7);
    if (game.found.has(i)) {
      ctx.fillStyle = '#6bcb77'; ctx.fill();
      ctx.strokeStyle = '#2d5a3d';
    } else {
      ctx.fillStyle = 'rgba(255,240,210,0.14)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,217,138,0.55)';
    }
    ctx.lineWidth = 2; ctx.stroke();
  }

  // right stats: remaining counter, timer, score, hints
  ctx.textAlign = 'right';
  const rx = W - 58;
  ctx.fillStyle = game.remaining > 0 ? '#ffd98a' : '#6bcb77';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(game.remaining > 0 ? `${game.remaining} to find` : 'all found!', rx, 56);
  const t = Math.max(0, Math.ceil(game.timeLeft));
  const mm = String(Math.floor(t / 60));
  const ss = String(t % 60).padStart(2, '0');
  ctx.fillStyle = t <= 15 && game.screen === 'play' ? '#ff8a7a' : '#fff3d6';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(`⏱ ${mm}:${ss}`, rx, 94);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#d9c29a';
  ctx.fillText(`score ${game.score}   ·   💡 hints ${game.hintsLeft} (H)`, rx, 122);
}

function panel(ctx, game, index) {
  const p = PANELS[index];
  const shake = game.now < game.shakeUntil
    ? Math.sin(game.now * 90) * 5 * (game.shakeUntil - game.now)
    : 0;
  ctx.save();
  ctx.translate(p.x + shake, p.y);
  // frame
  ctx.fillStyle = '#54331d';
  rr(ctx, -8, -8, PANEL_W + 16, PANEL_H + 16, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 8);
  ctx.clip();
  game.level.draw(ctx, index);
  ctx.restore();

  // label
  ctx.fillStyle = 'rgba(36,22,14,0.85)';
  rr(ctx, 12, 12, index === 0 ? 118 : 150, 34, 17); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(index === 0 ? 'ORIGINAL' : 'ALTERED COPY', 12 + (index === 0 ? 59 : 75), 30);

  // found rings
  for (const i of game.found) {
    const d = game.level.diffs[i];
    ctx.strokeStyle = '#6bcb77';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 5, 0, 7); ctx.stroke();
    // check badge
    ctx.fillStyle = '#2d5a3d';
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b8f0c0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.72 - 6, d.y - d.r * 0.72);
    ctx.lineTo(d.x + d.r * 0.72 - 1.5, d.y - d.r * 0.72 + 5);
    ctx.lineTo(d.x + d.r * 0.72 + 6.5, d.y - d.r * 0.72 - 5.5);
    ctx.stroke();
  }

  // hint pulse
  if (game.hintPulse && game.now < game.hintPulse.until) {
    const d = game.level.diffs[game.hintPulse.diff];
    const phase = (game.now * 1.6) % 1;
    ctx.strokeStyle = `rgba(255,217,61,${0.95 - phase * 0.6})`;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 6 + phase * 26, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd93d';
    ctx.font = '30px Georgia, serif';
    ctx.fillText('💡', d.x, d.y - d.r - 24);
  }

  // misclick marks
  for (const m of game.missMarks) {
    if (m.panel !== index) continue;
    const a = Math.min(1, (m.until - game.now) / 0.5);
    ctx.strokeStyle = `rgba(255,80,70,${a})`;
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 16, m.y - 16); ctx.lineTo(m.x + 16, m.y + 16);
    ctx.moveTo(m.x + 16, m.y - 16); ctx.lineTo(m.x - 16, m.y + 16);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,120,110,${a})`;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('−10s', m.x, m.y - 32);
  }

  // sparkles on fresh finds
  for (const s of game.sparkles) {
    if (s.panel !== index) continue;
    const age = game.now - s.born;
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + age * 2;
      const dist = 18 + age * 70;
      ctx.fillStyle = `rgba(255,224,130,${1 - age / 0.9})`;
      ctx.beginPath();
      ctx.arc(s.x + Math.cos(ang) * dist, s.y + Math.sin(ang) * dist, 3.4 - age * 2, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

function footer(ctx, game) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (game.message && game.now < game.messageUntil) {
    ctx.font = 'bold 24px Georgia, serif';
    const w = ctx.measureText(game.message).width + 56;
    ctx.fillStyle = 'rgba(36,22,14,0.88)';
    rr(ctx, W / 2 - w / 2, H - 56, w, 42, 21); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(game.message, W / 2, H - 34);
  } else {
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = 'rgba(232,207,160,0.75)';
    ctx.fillText(
      'Click a difference in either picture · misclick −10s · H hint · R restart · M sound' +
        (sfx.muted ? ' (off)' : ''),
      W / 2, H - 34);
  }
}

function overlay(ctx, title, lines, button) {
  ctx.fillStyle = 'rgba(18,11,26,0.62)';
  ctx.fillRect(0, 146, W, H - 146);
  const bw = 640, bh = 330, bx = (W - bw) / 2, by = 252;
  ctx.fillStyle = '#3d2817';
  rr(ctx, bx, by, bw, bh, 20); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#4e3421';
  rr(ctx, bx + 14, by + 14, bw - 28, bh - 28, 14); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(title, W / 2, by + 74);
  ctx.font = '23px Georgia, serif';
  ctx.fillStyle = '#f0e2c8';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, by + 138 + i * 36));
  const pulse = 1 + Math.sin(performance.now() / 280) * 0.03;
  ctx.save();
  ctx.translate(W / 2, by + bh - 52);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#b3541e';
  rr(ctx, -170, -27, 340, 54, 27); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(button, 0, 1);
  ctx.restore();
}

export function render(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  panel(ctx, game, 0);
  panel(ctx, game, 1);
  footer(ctx, game);
  if (game.screen === 'title') {
    overlay(ctx, '🏮 Lantern Market', [
      'Two pictures, side by side — but the copy is not quite right.',
      `${LEVELS.length} scenes · ${LEVELS.reduce((n, l) => n + l.diffs.length, 0)} hidden differences`,
      'Ring every difference before the lanterns burn down.',
      'Misclicks cost 10 seconds. Three hints per scene.',
    ], '▶  Start hunting');
  } else if (game.screen === 'levelDone') {
    overlay(ctx, '✨ Scene complete!', [
      `${game.level.name} — every difference found.`,
      `Score so far: ${game.score}`,
      `Next: ${LEVELS[game.levelIndex + 1].name}`,
    ], '▶  Next scene');
  } else if (game.screen === 'win') {
    overlay(ctx, '🏆 Market Master!', [
      `All ${LEVELS.length} scenes solved — ${game.totalFound} differences ringed.`,
      `Final score: ${game.score}   ·   misclicks: ${game.misses}`,
      'The lanterns approve of your eyes.',
    ], '↻  Play again');
  } else if (game.screen === 'timeUp') {
    overlay(ctx, '🕯 The lanterns went out', [
      `${game.remaining} difference${game.remaining === 1 ? '' : 's'} still hiding in ${game.level.name}.`,
      `Score: ${game.score}`,
    ], '↻  Try again');
  }
}
