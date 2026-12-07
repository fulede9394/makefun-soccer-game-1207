// Emberfield Cup — players, formations and simple team AI.
// Each team has a goalkeeper and five outfielders. The human controls
// the Ember Foxes captain; everyone else follows a small rule set:
// chase the ball when nearest, mark when close, support when far,
// and the goalkeeper shuffles along the goal line and dives at shots.

import { PITCH, pitchCentre } from './pitch.js';

export const TEAMS = {
  ember: { name: 'Ember Foxes', short: 'EMB', kit: '#ff7a1a', trim: '#ffd23f', keeper: '#f5f5f5' },
  azure: { name: 'Azure Herons', short: 'AZU', kit: '#1e90d6', trim: '#bfe8ff', keeper: '#ffe45e' },
};

const FORMATION = [
  { x: 0.12, y: 0.50 }, // goalkeeper
  { x: 0.30, y: 0.22 }, { x: 0.30, y: 0.78 },
  { x: 0.52, y: 0.32 }, { x: 0.52, y: 0.68 },
  { x: 0.72, y: 0.50 },
];

export function makeTeam(side, isHuman) {
  // side: -1 attacks right (Ember, left half), +1 attacks left (Azure).
  const players = FORMATION.map((spot, i) => {
    const homeX = side === -1
      ? PITCH.x + spot.x * PITCH.w
      : PITCH.x + PITCH.w - spot.x * PITCH.w;
    const homeY = PITCH.y + spot.y * PITCH.h;
    return {
      id: i, role: i === 0 ? 'keeper' : 'field',
      x: homeX, y: homeY, homeX, homeY,
      vx: 0, vy: 0, r: 15,
      stamina: 100, sprinting: false,
      hasBall: false,
    };
  });
  return { side, isHuman, players, captain: players[5] };
}

export function nearestTo(team, x, y) {
  let best = team.players[0], bd = Infinity;
  for (const p of team.players) {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

// Move a player toward a target at a given speed, draining stamina
// while sprinting and recovering while jogging.
export function moveToward(p, tx, ty, speed, dt, sprint) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const wantSprint = sprint && p.stamina > 5;
  const v = speed * (wantSprint ? 1.55 : 1);
  p.vx = (dx / d) * v; p.vy = (dy / d) * v;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.sprinting = wantSprint;
  p.stamina = Math.max(0, Math.min(100, p.stamina + (wantSprint ? -22 : 9) * dt));
}

export function clampToPitch(p) {
  p.x = Math.max(PITCH.x + p.r, Math.min(PITCH.x + PITCH.w - p.r, p.x));
  p.y = Math.max(PITCH.y + p.r, Math.min(PITCH.y + PITCH.h - p.r, p.y));
}

// One AI tick for a whole team. `attackX` is the x of the goal it attacks.
export function stepTeamAI(team, ball, oppGoalX, dt, tick) {
  const c = pitchCentre();
  const chaser = nearestTo(team, ball.x, ball.y);
  for (const p of team.players) {
    if (team.isHuman && p === team.captain) continue; // human-driven
    let tx = p.homeX, ty = p.homeY, speed = 150, sprint = false;
    if (p.role === 'keeper') {
      // Shuffle along the line tracking the ball, stay near the mouth.
      const goalX = team.side === -1 ? PITCH.x + 26 : PITCH.x + PITCH.w - 26;
      tx = goalX;
      ty = c.y + (ball.y - c.y) * 0.45;
      ty = Math.max(c.y - 70, Math.min(c.y + 70, ty));
      speed = 190;
      // Dive: if the ball is flying at the goal, rush it.
      const ballSpeed = Math.hypot(ball.vx, ball.vy);
      const closing = team.side === -1 ? ball.vx < -260 : ball.vx > 260;
      if (ballSpeed > 300 && closing && Math.abs(ball.x - goalX) < 260) {
        tx = ball.x; ty = ball.y; speed = 330; sprint = true;
      }
    } else if (p === chaser) {
      tx = ball.x; ty = ball.y; speed = 205; sprint = true;
    } else if (Math.hypot(ball.x - p.x, ball.y - p.y) < 260) {
      // Mark: sit between the ball and our goal.
      const goalX = team.side === -1 ? PITCH.x : PITCH.x + PITCH.w;
      tx = (ball.x + goalX) / 2; ty = (ball.y + c.y) / 2;
      speed = 170;
    } else {
      // Support run: drift toward the ball's half, holding shape.
      tx = p.homeX + (ball.x - c.x) * 0.22;
      ty = p.homeY + (ball.y - c.y) * 0.22;
      speed = 120;
    }
    moveToward(p, tx, ty, speed, dt, sprint);
    clampToPitch(p);
    // Keep teammates from stacking on one spot.
    for (const q of team.players) {
      if (q === p) continue;
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < 26) { p.x += (dx / d) * 2; p.y += (dy / d) * 2; }
    }
  }
  void oppGoalX; void tick;
}

export function drawPlayers(ctx, ember, azure) {
  for (const [team, info] of [[ember, TEAMS.ember], [azure, TEAMS.azure]]) {
    for (const p of team.players) {
      // Shadow.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(p.x + 3, p.y + 10, p.r, p.r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Body: kit circle with trim ring; keeper in a distinct shirt.
      ctx.fillStyle = p.role === 'keeper' ? info.keeper : info.kit;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.role === 'keeper' ? '#333333' : info.trim;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Shirt number.
      ctx.fillStyle = p.role === 'keeper' ? '#222222' : '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.id + 1), p.x, p.y + 0.5);
      // Captain ring for the human player.
      if (team.isHuman && p === team.captain) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Stamina bar under the captain.
      if (team.isHuman && p === team.captain) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(p.x - 18, p.y + p.r + 6, 36, 6);
        ctx.fillStyle = p.stamina > 30 ? '#7CFC00' : '#ff4444';
        ctx.fillRect(p.x - 17, p.y + p.r + 7, 34 * (p.stamina / 100), 4);
      }
    }
  }
}
