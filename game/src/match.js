// Emberfield Cup — match state: clock, score, phases and kickoff resets.
// Phases: 'title' -> 'play' -> 'goal' (short celebration) -> 'play'
// ... -> 'fulltime' when the clock hits zero. Restart returns to kickoff.

export const MATCH_SECONDS = 120;

export function makeMatch() {
  return {
    phase: 'title',
    clock: MATCH_SECONDS,
    score: { ember: 0, azure: 0 },
    phaseT: 0,           // seconds spent in the current phase
    lastGoal: null,      // 'ember' | 'azure' | null
    message: '',
    confetti: [],
  };
}

export function resetKickoff(match, ember, azure, ball, scorer) {
  const c = { x: 640, y: 400 };
  ball.x = c.x; ball.y = c.y; ball.vx = 0; ball.vy = 0; ball.trail = [];
  for (const team of [ember, azure]) {
    for (const p of team.players) {
      p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0;
      p.stamina = 100;
    }
  }
  match.phase = 'play';
  match.phaseT = 0;
  match.lastGoal = scorer || null;
  if (scorer) {
    match.message = scorer === 'ember'
      ? 'GOAL! Ember Foxes score!'
      : 'GOAL! Azure Herons score!';
    // Confetti burst over the pitch.
    match.confetti = [];
    for (let i = 0; i < 90; i++) {
      match.confetti.push({
        x: 200 + Math.random() * 880, y: 120 + Math.random() * 200,
        vx: (Math.random() - 0.5) * 120, vy: 40 + Math.random() * 120,
        color: ['#ff7a1a', '#ffd23f', '#1e90d6', '#ffffff', '#7CFC00'][i % 5],
        size: 4 + Math.random() * 5,
      });
    }
  }
}

// Advance the clock and phase timers. Returns 'fulltime' on the whistle.
export function stepMatch(match, dt) {
  match.phaseT += dt;
  if (match.phase === 'play') {
    match.clock -= dt;
    if (match.clock <= 0) {
      match.clock = 0;
      match.phase = 'fulltime';
      match.phaseT = 0;
      return 'fulltime';
    }
  }
  if (match.phase === 'goal' && match.phaseT > 2.2) {
    match.phase = 'play';
    match.phaseT = 0;
  }
  // Confetti falls and fades.
  for (const c of match.confetti) {
    c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 60 * dt;
  }
  match.confetti = match.confetti.filter((c) => c.y < 820);
  return null;
}

export function clockText(match) {
  const s = Math.max(0, Math.ceil(match.clock));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function resultText(match) {
  const { ember, azure } = match.score;
  if (ember > azure) return 'Ember Foxes win the Cup!';
  if (azure > ember) return 'Azure Herons win the Cup.';
  return 'A hard-fought draw.';
}
