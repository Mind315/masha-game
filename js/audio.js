import { Speech } from "./speech.js";

let soundEnabled = true;
let musicEnabled = true;
let audioCtx = null;
let musicTimer = null;
let siren = null;

function ctx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function tone(freq, duration, type = "sine", gain = 0.08, delay = 0) {
  if (!soundEnabled) return;
  try {
    const c = ctx();
    if (c.state === "suspended") c.resume().catch(() => {});
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(c.destination);
    const t = c.currentTime + delay;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
  } catch {
    /* ignore */
  }
}

export const Audio = {
  setSound(on) {
    soundEnabled = on;
    if (siren) siren.volume.gain.setTargetAtTime(on ? .029 : 0, audioCtx.currentTime, .025);
  },

  setMusic(on) {
    musicEnabled = on;
    if (!on) this.stopMusic();
    else this.startMusic();
  },

  click() {
    tone(470, 0.095, "sine", 0.065);
    tone(940, 0.055, "sine", 0.012);
  },

  correct() {
    tone(523, 0.12, "sine", 0.058);
    tone(659, 0.12, "sine", 0.058, 0.1);
    tone(784, 0.18, "sine", 0.058, 0.2);
  },

  wrong() {
    tone(335, 0.16, "sine", 0.05);
    tone(285, 0.22, "sine", 0.04, 0.1);
  },

  peck() {
    tone(415, 0.075, "triangle", 0.07);
    tone(820, 0.045, "sine", 0.035);
  },

  gulp() {
    tone(325, 0.12, "sine", 0.06);
    tone(520, 0.13, "sine", 0.05, 0.075);
  },

  chirp() {
    tone(1380, 0.085, "sine", 0.035);
    tone(1820, 0.1, "sine", 0.026, 0.045);
    tone(1550, 0.12, "sine", 0.032, 0.17);
  },

  star() {
    tone(523, 0.1, "sine", 0.08);
    tone(659, 0.1, "sine", 0.08, 0.08);
    tone(784, 0.1, "sine", 0.08, 0.16);
    tone(1046, 0.25, "sine", 0.1, 0.24);
  },

  whoosh() {
    tone(380, 0.19, "sine", 0.045);
    tone(540, 0.23, "sine", 0.035, 0.05);
  },

  whistle() {
    for (const delay of [0, .32]) {
      tone(590, .38, "sine", .055, delay);
      tone(740, .36, "sine", .032, delay);
    }
  },
  siren() {
    for (const delay of [0,.38]) {
      tone(680,.24,"sine",.044,delay);
      tone(515,.22,"sine",.04,delay+.18);
    }
  },

  startSiren() {
    this.stopSiren();
    if (!soundEnabled) return;
    try {
      const c = ctx();
      if (c.state === "suspended") c.resume().catch(() => {});
      const voice = c.createOscillator(), sweep = c.createOscillator();
      const depth = c.createGain(), volume = c.createGain();
      voice.frequency.value = 620;
      sweep.frequency.value = 1.15;
      depth.gain.value = 152;
      sweep.connect(depth).connect(voice.frequency);
      voice.connect(volume).connect(c.destination);
      volume.gain.value = 0;
      volume.gain.setTargetAtTime(.029, c.currentTime, .06);
      voice.start();
      sweep.start();
      siren = {voice, sweep, volume};
    } catch { /* Audio may be unavailable. */ }
  },

  stopSiren() {
    if (!siren) return;
    const t = audioCtx.currentTime;
    siren.volume.gain.setTargetAtTime(0, t, .02);
    siren.voice.stop(t + .12);
    siren.sweep.stop(t + .12);
    siren = null;
  },

  railClack() {
    tone(116, .1, "triangle", .085);
    tone(160, .08, "triangle", .055, .09);
  },

  startMusic() {
    this.stopMusic();
    if (!musicEnabled) return;

    const notes = [262, 330, 392, 330, 349, 392, 440, 392];
    let i = 0;

    const playNote = () => {
      if (!musicEnabled) return;
      try {
        const c = ctx();
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[i % notes.length];
        const level = Speech.speaking ? 0.004 : 0.015;
        osc.connect(g);
        g.connect(c.destination);
        const t = c.currentTime;
        g.gain.setValueAtTime(level, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        osc.start(t);
        osc.stop(t + 0.45);
      } catch {
        /* ignore */
      }
      i++;
    };

    playNote();
    musicTimer = setInterval(playNote, 700);
  },

  stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  },
};
