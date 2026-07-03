/**
 * generate-audio.js
 * Synthesizes all game audio (SFX + looping background music) as 16-bit
 * mono WAV files into assets/audio/. Run with:  node scripts/generate-audio.js
 *
 * Keeping audio generated-from-code means no licensing worries and easy
 * tweaking — bump a constant and re-run.
 */
const fs = require('fs');
const path = require('path');

const SR = 22050; // sample rate
const OUT_DIR = path.join(__dirname, '..', 'assets', 'audio');

// ---------------------------------------------------------------- helpers
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

function writeWav(name, samples) {
  // Clamp + convert float [-1,1] to 16-bit PCM.
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT_DIR, name), Buffer.concat([header, data]));
  console.log(`wrote ${name} (${((header.length + data.length) / 1024).toFixed(0)} KB)`);
}

const buf = (seconds) => new Float32Array(Math.round(seconds * SR));

// Oscillators
const sine = (ph) => Math.sin(2 * Math.PI * ph);
const square = (ph, duty = 0.5) => ((ph % 1) < duty ? 1 : -1);
const triangle = (ph) => 4 * Math.abs(((ph % 1) + 1) % 1 - 0.5) - 1;
let noiseSeed = 1337;
const noise = () => {
  // Cheap deterministic PRNG so builds are reproducible.
  noiseSeed = (noiseSeed * 1103515245 + 12345) & 0x7fffffff;
  return (noiseSeed / 0x3fffffff) - 1;
};

/**
 * Renders a tone into `out` starting at `t0` seconds.
 * opts: { freq | freqEnd, dur, vol, osc, duty, attack, decayTo, vibHz, vibCents }
 */
function tone(out, t0, opts) {
  const {
    freq, freqEnd = opts.freq, dur, vol = 0.2, osc = 'sine', duty = 0.5,
    attack = 0.005, decayTo = 0.25, vibHz = 0, vibCents = 0,
  } = opts;
  const n0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  let phase = 0;
  for (let i = 0; i < n && n0 + i < out.length; i++) {
    const t = i / SR;
    const prog = i / n;
    let f = freq + (freqEnd - freq) * prog;
    if (vibHz) f *= Math.pow(2, (vibCents / 1200) * Math.sin(2 * Math.PI * vibHz * t));
    phase += f / SR;
    // Envelope: linear attack, exponential-ish decay, hard release at end.
    let env = t < attack ? t / attack : decayTo + (1 - decayTo) * Math.pow(1 - (t - attack) / (dur - attack), 1.5);
    if (prog > 0.9) env *= (1 - prog) / 0.1; // release
    const w = osc === 'square' ? square(phase, duty) : osc === 'tri' ? triangle(phase) : sine(phase);
    out[n0 + i] += w * env * vol;
  }
}

/** Short filtered-noise burst (hats, thuds, impacts). */
function noiseBurst(out, t0, dur, vol, lowpass = 0.3) {
  const n0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  let last = 0;
  for (let i = 0; i < n && n0 + i < out.length; i++) {
    const env = Math.pow(1 - i / n, 2);
    last = last + lowpass * (noise() - last); // one-pole lowpass
    out[n0 + i] += last * env * vol;
  }
}

// ------------------------------------------------------------------- SFX
fs.mkdirSync(OUT_DIR, { recursive: true });

// Jump: cheerful upward chirp.
{
  const s = buf(0.18);
  tone(s, 0, { freq: 320, freqEnd: 760, dur: 0.15, vol: 0.34, osc: 'square', duty: 0.3, decayTo: 0.4 });
  tone(s, 0, { freq: 640, freqEnd: 1520, dur: 0.12, vol: 0.1, osc: 'sine', decayTo: 0.3 });
  writeWav('jump.wav', s);
}

// Land: soft low thump.
{
  const s = buf(0.12);
  tone(s, 0, { freq: 150, freqEnd: 70, dur: 0.1, vol: 0.3, osc: 'sine', decayTo: 0.1 });
  noiseBurst(s, 0, 0.05, 0.12, 0.25);
  writeWav('land.wav', s);
}

// Coin/bowl collect: classic two-note sparkle.
{
  const s = buf(0.3);
  tone(s, 0, { freq: midiFreq(88), dur: 0.07, vol: 0.26, osc: 'square', duty: 0.5, decayTo: 0.6 }); // E6
  tone(s, 0.07, { freq: midiFreq(95), dur: 0.2, vol: 0.26, osc: 'square', duty: 0.5, decayTo: 0.25 }); // B6
  tone(s, 0.07, { freq: midiFreq(95) * 2, dur: 0.15, vol: 0.06, osc: 'sine', decayTo: 0.2 });
  writeWav('coin.wav', s);
}

// Stomp: squishy descending plop.
{
  const s = buf(0.22);
  tone(s, 0, { freq: 420, freqEnd: 90, dur: 0.18, vol: 0.32, osc: 'tri', decayTo: 0.2 });
  noiseBurst(s, 0, 0.08, 0.2, 0.35);
  writeWav('stomp.wav', s);
}

// Hurt: descending wobble buzz.
{
  const s = buf(0.32);
  tone(s, 0, { freq: 300, freqEnd: 120, dur: 0.28, vol: 0.28, osc: 'square', duty: 0.4, vibHz: 22, vibCents: 90, decayTo: 0.4 });
  writeWav('hurt.wav', s);
}

// Checkpoint: quick rising arpeggio (C6 E6 G6).
{
  const s = buf(0.5);
  [84, 88, 91].forEach((m, i) => {
    tone(s, i * 0.09, { freq: midiFreq(m), dur: 0.22, vol: 0.2, osc: 'square', duty: 0.5, decayTo: 0.3 });
  });
  writeWav('checkpoint.wav', s);
}

// Door unlock: warm chime (G5 C6 E6 G6).
{
  const s = buf(0.8);
  [79, 84, 88, 91].forEach((m, i) => {
    tone(s, i * 0.1, { freq: midiFreq(m), dur: 0.45, vol: 0.16, osc: 'sine', decayTo: 0.25 });
    tone(s, i * 0.1, { freq: midiFreq(m) * 2, dur: 0.3, vol: 0.05, osc: 'sine', decayTo: 0.2 });
  });
  writeWav('unlock.wav', s);
}

// Level complete: triumphant little fanfare.
{
  const s = buf(1.3);
  [[72, 0], [76, 0.12], [79, 0.24], [84, 0.36]].forEach(([m, t]) => {
    tone(s, t, { freq: midiFreq(m), dur: 0.25, vol: 0.22, osc: 'square', duty: 0.35, decayTo: 0.4 });
  });
  // Final held chord C E G C
  [72, 76, 79, 84].forEach((m) => {
    tone(s, 0.55, { freq: midiFreq(m), dur: 0.7, vol: 0.11, osc: 'tri', vibHz: 5, vibCents: 8, decayTo: 0.5 });
  });
  writeWav('win.wav', s);
}

// UI click.
{
  const s = buf(0.07);
  tone(s, 0, { freq: 900, freqEnd: 700, dur: 0.05, vol: 0.22, osc: 'sine', decayTo: 0.3 });
  writeWav('click.wav', s);
}

// -------------------------------------------------------------- MUSIC
// Cheerful 8-bar chiptune loop, C major, I–V–vi–IV, 116 BPM.
{
  const BPM = 116;
  const EIGHTH = 60 / BPM / 2;
  const BARS = 8;
  const total = BARS * 8 * EIGHTH;
  const s = buf(total);

  // Melody in MIDI notes, 8 eighth-slots per bar, 0 = rest.
  const melody = [
    76, 79, 84, 79, 76, 79, 81, 79, // C
    74, 79, 83, 79, 74, 79, 81, 83, // G
    84, 83, 81, 76, 81, 84, 83, 81, // Am
    77, 81, 84, 81, 77, 81, 79, 76, // F
    76, 79, 84, 86, 88, 86, 84, 79, // C (variation)
    83, 81, 79, 74, 79, 83, 86, 83, // G
    81, 84, 88, 84, 81, 84, 83, 81, // Am
    77, 79, 81, 83, 84, 0, 79, 0,   // F → G (turnaround)
  ];
  // Bass roots per bar; bar 8 walks F → G.
  const bassRoots = [48, 43, 45, 41, 48, 43, 45, 41];
  const bar8Bass = [41, 41, 41, 41, 43, 43, 43, 43];

  for (let slot = 0; slot < BARS * 8; slot++) {
    const t = slot * EIGHTH;
    const bar = Math.floor(slot / 8);
    const inBar = slot % 8;

    // Lead: bouncy square with light vibrato.
    const m = melody[slot];
    if (m) {
      tone(s, t, {
        freq: midiFreq(m), dur: EIGHTH * 0.92, vol: 0.15,
        osc: 'square', duty: 0.25, vibHz: 5.5, vibCents: 10, attack: 0.004, decayTo: 0.55,
      });
    }

    // Bass: root–fifth–octave bounce on every eighth.
    const root = bar === 7 ? bar8Bass[inBar] : bassRoots[bar];
    const bassNote = [0, 7, 12, 7][inBar % 4] + root;
    tone(s, t, { freq: midiFreq(bassNote), dur: EIGHTH * 0.85, vol: 0.13, osc: 'tri', decayTo: 0.35 });

    // Hat on offbeats for bounce.
    if (inBar % 2 === 1) noiseBurst(s, t, 0.03, 0.05, 0.6);

    // Soft pluck (chord fifth an octave up) on beats 2 & 4.
    if (inBar === 2 || inBar === 6) {
      tone(s, t, { freq: midiFreq(root + 19 + 12), dur: EIGHTH * 0.5, vol: 0.05, osc: 'tri', decayTo: 0.3 });
    }
  }
  writeWav('music.wav', s);
}

console.log('done.');
