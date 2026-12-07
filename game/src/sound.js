// Emberfield Cup — tiny WebAudio synth: whistle, kick thump, goal cheer
// and a UI click. No audio files; every sound is built from oscillators.

export function makeSound() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.15, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  }
  return {
    click() { tone(660, 0.08, 'square', 0.06); },
    kick(power) {
      tone(140, 0.12, 'sine', 0.25, 60);
      if (power > 500) tone(90, 0.18, 'triangle', 0.2, 45);
    },
    whistle(long) {
      const ac = ensure();
      if (!ac) return;
      for (const [at, dur] of long ? [[0, 0.35], [0.4, 0.35], [0.8, 0.6]] : [[0, 0.3]]) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'square'; osc.frequency.value = 2350;
        g.gain.setValueAtTime(0.0001, ac.currentTime + at);
        g.gain.exponentialRampToValueAtTime(0.08, ac.currentTime + at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
        osc.connect(g); g.connect(ac.destination);
        osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur);
      }
    },
    cheer() {
      // A rising crowd swell made of detuned noise-ish saws.
      const ac = ensure();
      if (!ac) return;
      for (let i = 0; i < 6; i++) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 300 + Math.random() * 500;
        g.gain.setValueAtTime(0.0001, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.05, ac.currentTime + 0.15);
        g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.1);
        osc.connect(g); g.connect(ac.destination);
        osc.start(); osc.stop(ac.currentTime + 1.2);
      }
      tone(523, 0.25, 'sine', 0.12);
      tone(659, 0.25, 'sine', 0.12);
      tone(784, 0.4, 'sine', 0.14);
    },
  };
}
