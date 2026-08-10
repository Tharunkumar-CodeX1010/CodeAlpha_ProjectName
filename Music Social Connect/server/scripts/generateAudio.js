import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const musicDir = path.join(__dirname, "../public/music");

const midiToFreq = (note) => 440 * Math.pow(2, (note - 69) / 12);

const SAMPLE_RATE = 22050;

const tracks = [
  {
    key: "midnight-drive",
    title: "Midnight Drive",
    bpm: 82,
    root: 45,
    scale: [0, 3, 5, 7, 10],
    octave: 2,
    chords: [0, 3, 5, 3],
    style: "lofi",
  },
  {
    key: "sunset-loops",
    title: "Sunset Loops",
    bpm: 76,
    root: 43,
    scale: [0, 2, 4, 7, 9],
    octave: 2,
    chords: [0, 2, 4, 2],
    style: "lofi",
  },
  {
    key: "neon-alley",
    title: "Neon Alley",
    bpm: 108,
    root: 41,
    scale: [0, 3, 5, 7, 10],
    octave: 2,
    chords: [0, 5, 3, 7],
    style: "synth",
  },
  {
    key: "crimson-skies",
    title: "Crimson Skies",
    bpm: 120,
    root: 40,
    scale: [0, 2, 4, 7, 9],
    octave: 2,
    chords: [0, 5, 7, 4],
    style: "rock",
  },
  {
    key: "palm-court",
    title: "Palm Court",
    bpm: 96,
    root: 48,
    scale: [0, 2, 3, 5, 7, 9, 10],
    octave: 2,
    chords: [0, 2, 4, 5],
    style: "jazz",
  },
  {
    key: "monsoon-rain",
    title: "Monsoon Rain",
    bpm: 72,
    root: 47,
    scale: [0, 1, 5, 7, 8],
    octave: 2,
    chords: [0, 7, 5, 0],
    style: "indian",
  },
  {
    key: "concrete-poetry",
    title: "Concrete Poetry",
    bpm: 88,
    root: 41,
    scale: [0, 3, 5, 7, 10],
    octave: 2,
    chords: [0, 5, 3, 0],
    style: "hiphop",
  },
  {
    key: "paper-planes",
    title: "Paper Planes",
    bpm: 100,
    root: 45,
    scale: [0, 2, 4, 7, 9],
    octave: 2,
    chords: [0, 4, 5, 2],
    style: "indie",
  },
];

function makeEnvelope(i, total, attack, decay) {
  const a = Math.floor(attack * SAMPLE_RATE);
  const d = Math.floor(decay * SAMPLE_RATE);
  if (i < a) return i / a;
  if (i < a + d) return 1 - (0.6 * (i - a)) / d;
  return 0.4;
}

function synthTone(freq, seconds, amp, detune = 0, harmonic = 1) {
  const n = Math.floor(seconds * SAMPLE_RATE);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = makeEnvelope(i, n, 0.01, seconds * 0.3);
    const f = freq * Math.pow(2, detune / 1200);
    let v =
      Math.sin(2 * Math.PI * f * t) * 0.7 +
      Math.sin(2 * Math.PI * f * 2 * t) * 0.15 * harmonic +
      Math.sin(2 * Math.PI * f * 3 * t) * 0.08 * harmonic;
    buf[i] = v * env * amp;
  }
  return buf;
}

function synthPad(freq, seconds, amp) {
  const n = Math.floor(seconds * SAMPLE_RATE);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = makeEnvelope(i, n, 0.05, seconds * 0.6);
    let v =
      Math.sin(2 * Math.PI * freq * t) * 0.5 +
      Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.22 +
      Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.28;
    buf[i] = v * env * amp;
  }
  return buf;
}

function synthNoiseHat(seconds, amp) {
  const n = Math.floor(seconds * SAMPLE_RATE);
  const buf = new Float32Array(n);
  let seed = 12345;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < n; i++) {
    const env = makeEnvelope(i, n, 0.002, 0.03);
    buf[i] = (rand() * 2 - 1) * env * amp;
  }
  return buf;
}

function sumBuffers(mix, buf) {
  for (let i = 0; i < buf.length; i++) {
    mix[i] += buf[i];
  }
}

function generateTrack(config) {
  const beat = 60 / config.bpm;
  const bars = 6;
  const beatsPerBar = 4;
  const totalBeats = bars * beatsPerBar;
  const seconds = totalBeats * beat;
  const n = Math.floor(seconds * SAMPLE_RATE);
  const mix = new Float32Array(n);

  const rootFreq = midiToFreq(config.root);
  const addTone = (note, startBeat, durBeats, amp, detune) => {
    const freq = midiToFreq(config.root + note);
    const start = Math.floor(startBeat * beat * SAMPLE_RATE);
    const len = Math.floor(durBeats * beat * SAMPLE_RATE);
    const tone = synthTone(freq, len / SAMPLE_RATE, amp, detune, config.style === "synth" ? 1.5 : 1);
    for (let i = 0; i < tone.length; i++) {
      const idx = start + i;
      if (idx >= mix.length) break;
      mix[idx] += tone[i];
    }
  };

  const addPad = (note, startBeat, durBeats, amp) => {
    const freq = midiToFreq(config.root + note);
    const start = Math.floor(startBeat * beat * SAMPLE_RATE);
    const len = Math.floor(durBeats * beat * SAMPLE_RATE);
    const pad = synthPad(freq, len / SAMPLE_RATE, amp);
    for (let i = 0; i < pad.length; i++) {
      const idx = start + i;
      if (idx >= mix.length) break;
      mix[idx] += pad[i];
    }
  };

  const addHat = (startBeat, amp) => {
    const start = Math.floor(startBeat * beat * SAMPLE_RATE);
    const hat = synthNoiseHat(0.05, amp);
    for (let i = 0; i < hat.length; i++) {
      const idx = start + i;
      if (idx >= mix.length) break;
      mix[idx] += hat[i];
    }
  };

  const addBass = (note, startBeat, durBeats, amp) => {
    const freq = midiToFreq(config.root + note - 12);
    const start = Math.floor(startBeat * beat * SAMPLE_RATE);
    const len = Math.floor(durBeats * beat * SAMPLE_RATE);
    const tone = synthTone(freq, len / SAMPLE_RATE, amp, 0, 0.6);
    for (let i = 0; i < tone.length; i++) {
      const idx = start + i;
      if (idx >= mix.length) break;
      mix[idx] += tone[i];
    }
  };

  let seed = config.key.length * 999 + config.bpm;
  const rng = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };

  for (let bar = 0; bar < bars; bar++) {
    const chordRoot = config.scale[config.chords[bar % config.chords.length]];
    const chord = [0, 4, 7];
    const chordStart = bar * beatsPerBar;

    addPad(chordRoot, chordStart, beatsPerBar, 0.09);
    addBass(chordRoot, chordStart, beatsPerBar * 0.9, 0.18);

    for (let beat = 0; beat < beatsPerBar; beat++) {
      const pitch =
        config.scale[Math.floor(rng() * config.scale.length)] +
        config.octave * 12;
      addTone(pitch, chordStart + beat, 0.45, 0.16, rng() * 10 - 5);
      if (beat === 1 || beat === 3) addHat(chordStart + beat, 0.05);
    }

    for (let i = 0; i < 2; i++) {
      const pitch =
        chordRoot + chord[Math.floor(rng() * chord.length)] + 12;
      addTone(pitch, chordStart + rng() * 3.5, 0.3, 0.1, rng() * 8 - 4);
    }
  }

  let peak = 0;
  for (let i = 0; i < mix.length; i++) peak = Math.max(peak, Math.abs(mix[i]));
  const gain = peak > 0 ? 0.85 / peak : 1;
  for (let i = 0; i < mix.length; i++) mix[i] *= gain;

  return { mix, seconds };
}

function writeWav(buffer, filePath) {
  const dataLength = buffer.length * 2;
  const buf = Buffer.alloc(44 + dataLength);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataLength, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataLength, 40);

  for (let i = 0; i < buffer.length; i++) {
    const v = Math.max(-1, Math.min(1, buffer[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buf);
}

export const TRACKS = tracks.map((t) => ({
  key: t.key,
  title: t.title,
}));

export function generateAllAudio({ force = false } = {}) {
  if (!fs.existsSync(musicDir)) fs.mkdirSync(musicDir, { recursive: true });

  const results = [];
  for (const track of tracks) {
    const filePath = path.join(musicDir, `${track.key}.wav`);
    if (!force && fs.existsSync(filePath)) {
      results.push({ key: track.key, skipped: true, seconds: track.bpm });
      continue;
    }
    const { mix, seconds } = generateTrack(track);
    writeWav(mix, filePath);
    results.push({ key: track.key, seconds: Math.round(seconds) });
  }
  return results;
}

export function generateOne(trackKey) {
  const track = tracks.find((t) => t.key === trackKey);
  if (!track) throw new Error(`Unknown track: ${trackKey}`);
  const { mix, seconds } = generateTrack(track);
  const filePath = path.join(musicDir, `${track.key}.wav`);
  if (!fs.existsSync(musicDir)) fs.mkdirSync(musicDir, { recursive: true });
  writeWav(mix, filePath);
  return { ...track, seconds: Math.round(seconds) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = generateAllAudio({ force: true });
  console.log("Generated audio:", res.map((r) => `${r.key} (${r.seconds}s)`).join(", "));
}
