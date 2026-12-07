// Emberfield Cup — ball physics: friction, wall and post bounces,
// goal detection and a short trail so the ball reads at speed.

import { PITCH, goalMouths } from './pitch.js';

export function makeBall(x, y) {
  return { x, y, vx: 0, vy: 0, r: 11, trail: [] };
}

export function kickBall(ball, dx, dy, power) {
  const len = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / len) * power;
  ball.vy = (dy / len) * power;
}

// Returns 'left' | 'right' | null when a goal is scored, else null.
// A goal counts when the ball crosses a goal line inside the mouth.
export function stepBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const drag = Math.pow(0.35, dt); // strong-ish grass friction
  ball.vx *= drag;
  ball.vy *= drag;
  if (Math.hypot(ball.vx, ball.vy) < 4) { ball.vx = 0; ball.vy = 0; }

  const g = goalMouths();
  const p = PITCH;
  // Top and bottom touchlines bounce.
  if (ball.y - ball.r < p.y) { ball.y = p.y + ball.r; ball.vy = Math.abs(ball.vy) * 0.55; }
  if (ball.y + ball.r > p.y + p.h) { ball.y = p.y + p.h - ball.r; ball.vy = -Math.abs(ball.vy) * 0.55; }
  // Goal lines: inside the mouth the ball may cross (goal); outside it bounces.
  const inMouth = ball.y > g.left.top + 2 && ball.y < g.left.bottom - 2;
  if (ball.x - ball.r < p.x) {
    if (inMouth && ball.x < p.x - 4) return 'left';
    ball.x = p.x + ball.r; ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x + ball.r > p.x + p.w) {
    if (inMouth && ball.x > p.x + p.w + 4) return 'right';
    ball.x = p.x + p.w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.55;
  }
  // Goal posts: small hard circles at each mouth corner.
  // Posts are unforgiving: the ball keeps most of its pace off the woodwork.
  for (const mouth of [g.left, g.right]) {
    for (const py of [mouth.top, mouth.bottom]) {
      const dx = ball.x - mouth.x, dy = ball.y - py;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < ball.r + 5) {
        const nx = dx / d, ny = dy / d;
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) { ball.vx -= 2 * dot * nx; ball.vy -= 2 * dot * ny; }
        ball.x = mouth.x + nx * (ball.r + 5);
        ball.y = py + ny * (ball.r + 5);
      }
    }
  }
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.shift();
  return null;
}

export function drawBall(ctx, ball) {
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 4, ball.y + 8, ball.r, ball.r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // Trail, fading.
  ball.trail.forEach((t, i) => {
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (i / ball.trail.length) * 0.2})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, ball.r * (0.4 + 0.6 * (i / ball.trail.length)), 0, Math.PI * 2);
    ctx.fill();
  });
  // The ball: white with a dark pentagon patch.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x - 2, ball.y - 2, 4, 0, Math.PI * 2);
  ctx.fill();
}
