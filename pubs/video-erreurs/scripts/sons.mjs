// Génère tous les sons de la pub par synthèse (aucun son sous droits).
// Sortie : public/sons/*.wav (mono, 44,1 kHz, 16 bits)
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'public', 'sons');
fs.mkdirSync(OUT, {recursive: true});

// Bruit pseudo-aléatoire déterministe
let seed = 12345;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;

const writeWav = (name, data) => {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0.98 ? 0.98 / peak : 1;
  const buf = Buffer.alloc(44 + data.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + data.length * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * gain)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log('ok', name, (data.length / SR).toFixed(2) + ' s');
};

// Filtre passe-bande à état variable (SVF)
const svf = () => {
  let low = 0, band = 0;
  return (x, freq, q) => {
    const f = 2 * Math.sin((Math.PI * Math.min(freq, SR / 6)) / SR);
    low += f * band;
    const high = x - low - q * band;
    band += f * high;
    return {low, band, high};
  };
};

// 1) Whoosh doux : bruit filtré dont la fréquence monte puis descend
const whoosh = (dur = 0.5) => {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const filt = svf();
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * Math.pow(t, 0.7)) ** 2;
    const freq = 300 + 2200 * Math.sin(Math.PI * t);
    out[i] = filt(noise(), freq, 0.9).band * env * 0.9;
  }
  return out;
};

// 2) Tic-tac : petit clic boisé
const tick = (pitch) => {
  const n = Math.floor(0.12 * SR);
  const out = new Float32Array(n);
  const filt = svf();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 70);
    const tone = Math.sin(2 * Math.PI * pitch * t) * 0.7 + Math.sin(2 * Math.PI * pitch * 2.7 * t) * 0.25;
    out[i] = (tone + filt(noise(), 3500, 0.6).band * 0.6) * env;
  }
  return out;
};

// Cloche douce (pour réussite / CTA)
const bell = (out, start, freq, amp, decay = 3.5) => {
  const s = Math.floor(start * SR);
  for (let i = s; i < out.length; i++) {
    const t = (i - s) / SR;
    const env = Math.min(1, t * 400) * Math.exp(-t * decay);
    out[i] += amp * env * (Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * freq * 2 * t) + 0.12 * Math.sin(2 * Math.PI * freq * 3.01 * t));
  }
};

// 3) Son de réussite : arpège montant do-mi-sol-do + scintillement
const success = () => {
  const out = new Float32Array(Math.floor(1.6 * SR));
  [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => bell(out, k * 0.08, f, 0.32, 3));
  bell(out, 0.32, 1568, 0.12, 5);
  bell(out, 0.36, 2093, 0.08, 6);
  return out;
};

// 4) "Piège" : deux notes descendantes, douces
const piege = () => {
  const out = new Float32Array(Math.floor(0.6 * SR));
  [[0, 330], [0.14, 247]].forEach(([st, f]) => {
    const s = Math.floor(st * SR);
    for (let i = s; i < out.length; i++) {
      const t = (i - s) / SR;
      const env = Math.min(1, t * 300) * Math.exp(-t * 9);
      // onde triangulaire adoucie
      const ph = (f * t) % 1;
      const tri = 4 * Math.abs(ph - 0.5) - 1;
      out[i] += 0.45 * env * (tri * 0.6 + Math.sin(2 * Math.PI * f * t) * 0.4);
    }
  });
  return out;
};

// 5) Impact d'ouverture : basse qui descend + souffle
const impact = () => {
  const n = Math.floor(0.8 * SR);
  const out = new Float32Array(n);
  const filt = svf();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 40 + 90 * Math.exp(-t * 18);
    ph += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 5) * 0.9 + filt(noise(), 900, 1).low * Math.exp(-t * 12) * 0.5;
  }
  return out;
};

// 6) Pop léger pour les apparitions (cartes, badges)
const pop = () => {
  const n = Math.floor(0.15 * SR);
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 500 + 700 * Math.exp(-t * 40);
    ph += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 30) * 0.7;
  }
  return out;
};

// 7) Fond rythmé discret : 120 BPM, 20 s (kick doux, shaker, basse ronde)
const beat = () => {
  const dur = 29;
  const n = dur * SR;
  const out = new Float32Array(n);
  const bpm = 120;
  const beatLen = 60 / bpm;
  const addKick = (st, amp) => {
    const s = Math.floor(st * SR);
    let ph = 0;
    for (let i = s; i < Math.min(n, s + 0.35 * SR); i++) {
      const t = (i - s) / SR;
      ph += (2 * Math.PI * (45 + 70 * Math.exp(-t * 30))) / SR;
      out[i] += Math.sin(ph) * Math.exp(-t * 9) * amp;
    }
  };
  const hat = svf();
  const addHat = (st, amp) => {
    const s = Math.floor(st * SR);
    for (let i = s; i < Math.min(n, s + 0.06 * SR); i++) {
      const t = (i - s) / SR;
      out[i] += hat(noise(), 7000, 0.7).high * Math.exp(-t * 60) * amp;
    }
  };
  // Basse : la - fa - do - sol (une mesure de 4 temps chacune)
  const roots = [110, 87.31, 130.81, 98];
  const addBass = (st, f, len, amp) => {
    const s = Math.floor(st * SR);
    for (let i = s; i < Math.min(n, s + len * SR); i++) {
      const t = (i - s) / SR;
      const env = Math.min(1, t * 60) * Math.exp(-t * 3);
      out[i] += (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t)) * env * amp;
    }
  };
  // Nappe très douce (accord)
  const addPad = (st, freqs, len, amp) => {
    const s = Math.floor(st * SR);
    for (let i = s; i < Math.min(n, s + len * SR); i++) {
      const t = (i - s) / SR;
      const env = Math.sin(Math.PI * Math.min(1, t / len));
      let v = 0;
      for (const f of freqs) v += Math.sin(2 * Math.PI * f * t + Math.sin(2 * Math.PI * 0.3 * t) * 0.5);
      out[i] += (v / freqs.length) * env * amp;
    }
  };
  const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
  const beats = Math.floor(dur / beatLen);
  for (let b = 0; b < beats; b++) {
    const t = b * beatLen;
    const bar = Math.floor(b / 4) % 4;
    addKick(t, b % 2 === 0 ? 0.55 : 0.4);
    addHat(t + beatLen / 2, 0.22);
    addHat(t + beatLen * 0.75, 0.1);
    if (b % 2 === 0) addBass(t, roots[bar], beatLen * 1.6, 0.3);
    if (b % 4 === 0) addPad(t, chords[bar], beatLen * 4, 0.12);
  }
  // fondu d'entrée / sortie
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] *= Math.min(1, t / 0.6) * Math.min(1, (dur - t) / 1.2);
  }
  return out;
};


// 8) Clic de toucher sur écran : très court et net
const clic = () => {
  const n = Math.floor(0.06 * SR);
  const out = new Float32Array(n);
  const filt = svf();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = (filt(noise(), 4200, 0.5).band * 0.8 + Math.sin(2 * Math.PI * 2400 * t) * 0.4) * Math.exp(-t * 120);
  }
  return out;
};

// 9) Page de calendrier qui tourne : petit froissement
const page = () => {
  const n = Math.floor(0.09 * SR);
  const out = new Float32Array(n);
  const filt = svf();
  for (let i = 0; i < n; i++) {
    const t = i / n;
    out[i] = filt(noise(), 1800 + 2500 * t, 0.8).band * Math.sin(Math.PI * t) * 0.9;
  }
  return out;
};


// 10) Ding : une note de cloche claire, pour chaque erreur
const ding = () => {
  const out = new Float32Array(Math.floor(1.4 * SR));
  bell(out, 0, 1318.5, 0.4, 3.2);
  bell(out, 0.005, 1975.5, 0.15, 4);
  return out;
};
writeWav('ding.wav', ding());
writeWav('clic.wav', clic());
writeWav('page.wav', page());
writeWav('whoosh.wav', whoosh(0.5));
writeWav('tick.wav', tick(1800));
writeWav('tock.wav', tick(1300));
writeWav('success.wav', success());
writeWav('piege.wav', piege());
writeWav('impact.wav', impact());
writeWav('pop.wav', pop());
writeWav('beat.wav', beat());
