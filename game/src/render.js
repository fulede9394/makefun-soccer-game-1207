// Emberfield Cup — rendering: scoreboard, clock, banners, title and
// full-time screens, and the confetti that follows a goal.

import { TEAMS } from './players.js';
import { clockText, resultText } from './match.js';

export function drawScoreboard(ctx, match) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(340, 12, 600, 62);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(340, 12, 600, 62);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = TEAMS.ember.kit;
  ctx.fillText('EMBER FOXES', 470, 43);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${match.score.ember}  —  ${match.score.azure}`, 640, 43);
  ctx.fillStyle = TEAMS.azure.kit;
  ctx.fillText('AZURE HERONS', 810, 43);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(clockText(match), 640, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '13px sans-serif';
  ctx.fillText('EMBERFIELD CUP', 640, 66);
}

export function drawBanner(ctx, text, sub) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(290, 330, 700, 110);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 330, 700, 110);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(text, 640, 372);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText(sub, 640, 412);
  }
}

export function drawConfetti(ctx, match) {
  for (const c of match.confetti) {
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, c.y, c.size, c.size * 0.6);
  }
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(6,26,12,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('EMBERFIELD CUP', 640, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px sans-serif';
  ctx.fillText('Ember Foxes  vs  Azure Herons', 640, 310);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#cfe8d4';
  const lines = [
    'Move your captain (orange #6) with WASD or the arrow keys.',
    'Hold Shift to sprint — watch the green stamina bar.',
    'Tap Space for a short pass, hold Space and release to shoot.',
    'Or click the mouse to shoot toward the cursor.',
    'First to the most goals in 2 minutes wins. P pauses.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 380 + i * 32));
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press ENTER to kick off', 640, 590);
}

export function drawFulltime(ctx, match) {
  ctx.fillStyle = 'rgba(6,26,12,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('FULL TIME', 640, 280);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`Ember Foxes ${match.score.ember} — ${match.score.azure} Azure Herons`, 640, 350);
  ctx.font = '28px sans-serif';
  ctx.fillText(resultText(match), 640, 410);
  ctx.fillStyle = '#cfe8d4';
  ctx.font = '20px sans-serif';
  ctx.fillText('Press ENTER to play again', 640, 480);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P to resume', 640, 430);
}
