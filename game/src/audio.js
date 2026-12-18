// Tiny WebAudio chimes, synthesized live: no sound files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sounds = {
  deal() { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.06, 0.1, 'triangle', 0.045)); },
  hover() { tone(1180, 0, 0.04, 'sine', 0.018); },
  play() { tone(340, 0, 0.08, 'triangle', 0.07); },
  winTrick() { tone(659, 0, 0.14); tone(880, 0.1, 0.2); },
  loseTrick() { tone(220, 0, 0.18, 'sawtooth', 0.035); },
  kindle() { tone(784, 0, 0.12); tone(988, 0.09, 0.12); tone(1319, 0.18, 0.26); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.34)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.2, 0.36, 'triangle')); },
};
