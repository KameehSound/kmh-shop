import type { BeatRoom } from "./types";

const PITCH_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

// Krumhansl-Kessler / Temperley diatonic + triad-anchored profiles for modern beats & rock
const MAJOR_PROFILE = [
  6.8, 2.0, 3.4, 2.1, 4.9, 3.9, 2.3, 5.4, 2.2, 3.6, 2.2, 3.1,
];
const MINOR_PROFILE = [
  6.8, 2.3, 3.4, 5.3, 2.2, 3.6, 2.3, 5.3, 3.9, 2.5, 4.0, 2.8,
];

export interface DetectedAudioFeatures {
  bpm: number;
  key: string;
}

function pearsonCorrelation(a: number[], b: number[]): number {
  const n = a.length;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a[i];
    sumB += b[i];
  }
  const meanA = sumA / n;
  const meanB = sumB / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const denom = Math.sqrt(denA * denB);
  return denom > 0 ? num / denom : 0;
}

function goertzelMag(
  frame: Float32Array,
  targetFreq: number,
  sampleRate: number
): number {
  const n = frame.length;
  const k = (n * targetFreq) / sampleRate;
  const omega = (2 * Math.PI * k) / n;
  const coeff = 2 * Math.cos(omega);
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < n; i++) {
    s0 = frame[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return power > 0 ? Math.sqrt(power) : 0;
}

function sampleLinear(arr: Float32Array, idx: number): number {
  const i0 = Math.floor(idx);
  if (i0 < 0 || i0 + 1 >= arr.length) return 0;
  const frac = idx - i0;
  return arr[i0] * (1 - frac) + arr[i0 + 1] * frac;
}

export function detectBpmFromMono(
  samples: Float32Array,
  sampleRate: number,
  room: BeatRoom
): number {
  const hop = Math.max(128, Math.round(sampleRate / 172.2656));
  const win = hop * 4; // ~23.2ms window eliminates acoustic chord-beating aliasing
  const envRate = sampleRate / hop;
  const numFrames = Math.floor((samples.length - win) / hop);
  if (numFrames < 240) return 120;

  // Pre-filter low-band (<150 Hz) once in O(N)
  const n = samples.length;
  const lowSq = new Float32Array(n);
  const highSq = new Float32Array(n);
  const rc = 1 / (2 * Math.PI * 150);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const x = samples[i];
    lp += alpha * (x - lp);
    const hp = x - lp;
    lowSq[i] = lp * lp;
    highSq[i] = hp * hp;
  }

  const onset = new Float32Array(numFrames);
  let lowSum = 0;
  let highSum = 0;
  for (let i = 0; i < win; i++) {
    lowSum += lowSq[i];
    highSum += highSq[i];
  }

  let prevLow = Math.log1p(140 * (lowSum / win));
  let prevHigh = Math.log1p(80 * (highSum / win));

  for (let f = 1; f < numFrames; f++) {
    const startPrev = (f - 1) * hop;
    const startNew = startPrev + win;
    for (let i = 0; i < hop; i++) {
      lowSum += lowSq[startNew + i] - lowSq[startPrev + i];
      highSum += highSq[startNew + i] - highSq[startPrev + i];
    }
    const lowLog = Math.log1p(140 * Math.max(0, lowSum / win));
    const highLog = Math.log1p(80 * Math.max(0, highSum / win));

    const dLow = Math.max(0, lowLog - prevLow);
    const dHigh = Math.max(0, highLog - prevHigh);
    onset[f] = dLow * 1.5 + dHigh;

    prevLow = lowLog;
    prevHigh = highLog;
  }

  // Adaptive local threshold (~0.35s moving mean)
  const halfWin = Math.max(6, Math.round(envRate * 0.18));
  const cleaned = new Float32Array(numFrames);
  let maxVal = 1e-6;
  for (let i = 0; i < numFrames; i++) {
    const a = Math.max(0, i - halfWin);
    const b = Math.min(numFrames - 1, i + halfWin);
    let sum = 0;
    for (let j = a; j <= b; j++) sum += onset[j];
    const v = Math.max(0, onset[i] - sum / (b - a + 1));
    cleaned[i] = v;
    if (v > maxVal) maxVal = v;
  }

  // Slight Gaussian smoothing (3-tap) so sharp spikes correlate smoothly at exact fractional lag
  const smooth = new Float32Array(numFrames);
  for (let i = 1; i < numFrames - 1; i++) {
    smooth[i] =
      (0.25 * cleaned[i - 1] + 0.5 * cleaned[i] + 0.25 * cleaned[i + 1]) /
      maxVal;
  }

  // Normalized fractional-lag autocorrelation R(lag) + bar-aligned R(2*lag) + R(4*lag)
  const minBpm = 66;
  const maxBpm = 190;
  const rawCorr = new Map<number, number>();

  for (let bpm = minBpm; bpm <= maxBpm; bpm += 0.5) {
    const lag = (60 * envRate) / bpm;
    const lag2 = lag * 2;
    if (lag2 + 2 >= numFrames) continue;

    const limit = Math.floor(numFrames - lag2 - 2);
    let r1 = 0;
    let r2 = 0;
    let e0 = 0;
    let e1 = 0;
    let e2 = 0;

    for (let i = 0; i < limit; i++) {
      const x = smooth[i];
      const y1 = sampleLinear(smooth, i + lag);
      const y2 = sampleLinear(smooth, i + lag2);
      e0 += x * x;
      e1 += y1 * y1;
      e2 += y2 * y2;
      r1 += x * y1;
      r2 += x * y2;
    }

    const c1 = e0 > 0 && e1 > 0 ? r1 / Math.sqrt(e0 * e1) : 0;
    const c2 = e0 > 0 && e2 > 0 ? r2 / Math.sqrt(e0 * e2) : 0;
    rawCorr.set(bpm, c1 * 1.0 + c2 * 0.45);
  }

  // Apply gentle room tempo preference & pick peak
  let bestBpm = 120;
  let bestScore = -1;
  const center = room === "trap" ? 136 : room === "rnb" ? 104 : 124;

  for (const [bpm, sc] of rawCorr.entries()) {
    const prior = 1 + 0.1 * Math.exp(-Math.pow((bpm - center) / 46, 2));
    const weighted = sc * prior;
    if (weighted > bestScore) {
      bestScore = weighted;
      bestBpm = bpm;
    }
  }

  // Check if 2x (double-time) is the true subdivision (e.g. 70 -> 140 in Trap, or half-note pulse)
  if (bestBpm <= 92) {
    const dbl = bestBpm * 2;
    const dblRaw = rawCorr.get(dbl) ?? 0;
    const curRaw = rawCorr.get(bestBpm) ?? 1e-6;
    if (
      (room === "trap" && dbl >= 116 && dbl <= 176 && dblRaw >= curRaw * 0.68) ||
      (room !== "trap" && dblRaw > curRaw * 0.96)
    ) {
      bestBpm = dbl;
    }
  } else if (bestBpm >= 156 && room === "rnb") {
    const half = Math.round(bestBpm) / 2;
    const halfRaw = rawCorr.get(half) ?? 0;
    const curRaw = rawCorr.get(bestBpm) ?? 1e-6;
    if (halfRaw >= curRaw * 0.72) {
      bestBpm = half;
    }
  }

  return Math.round(bestBpm);
}

export function detectKeyFromMono(
  samples: Float32Array,
  sampleRate: number
): string {
  // 8192-sample window (~185ms at 44.1kHz -> ~5.4 Hz bin width, cleanly separating semitones from C3=130.8Hz up!)
  const frameSize = 8192;
  if (samples.length < frameSize) return "C Minor";

  const maxFrames = 36;
  const step = Math.max(
    Math.floor(frameSize / 2),
    Math.floor((samples.length - frameSize) / maxFrames)
  );

  const hann = new Float32Array(frameSize);
  for (let i = 0; i < frameSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (frameSize - 1)));
  }

  // Collect per-frame normalized 12-bin chroma so short drum hits don't skew sustained harmony
  const frameChromas: number[][] = [];
  const frameBuf = new Float32Array(frameSize);
  const detuneFactors = [0.9942, 1.0, 1.0058]; // ±10 cents

  for (
    let pos = 0;
    pos + frameSize <= samples.length && frameChromas.length < maxFrames;
    pos += step
  ) {
    let rms = 0;
    for (let i = 0; i < frameSize; i++) {
      const s = samples[pos + i];
      rms += s * s;
      frameBuf[i] = s * hann[i];
    }
    rms = Math.sqrt(rms / frameSize);
    if (rms < 0.006) continue;

    const localChroma = new Array<number>(12).fill(0);
    // Focus on harmonic range C3 (130.8 Hz, above kick fundamental sweep) to B5 (987.8 Hz)
    // plus light bass-note contribution from A2..B2 / C2..B2 attenuated
    for (let octave = 2; octave <= 5; octave++) {
      const octWeight =
        octave === 2 ? 0.35 : octave === 3 ? 1.35 : octave === 4 ? 1.25 : 0.75;
      for (let pc = 0; pc < 12; pc++) {
        const midi = (octave + 1) * 12 + pc;
        const baseFreq = 440 * Math.pow(2, (midi - 69) / 12);
        if (baseFreq < 95 || baseFreq >= sampleRate * 0.45) continue;

        let peakMag = 0;
        for (const df of detuneFactors) {
          const mag = goertzelMag(frameBuf, baseFreq * df, sampleRate);
          if (mag > peakMag) peakMag = mag;
        }
        localChroma[pc] += Math.log1p(peakMag * 8) * octWeight;
      }
    }

    const frameMax = Math.max(...localChroma, 1e-6);
    frameChromas.push(localChroma.map((v) => v / frameMax));
  }

  if (frameChromas.length === 0) return "C Minor";

  // Use median across frames for each pitch class (rejects transient drum outliers!)
  const chroma = new Array<number>(12).fill(0);
  for (let pc = 0; pc < 12; pc++) {
    const col = frameChromas.map((fc) => fc[pc]).sort((a, b) => a - b);
    // Trimmed mean of middle 60% of frames
    const lo = Math.floor(col.length * 0.2);
    const hi = Math.max(lo + 1, Math.ceil(col.length * 0.8));
    let sum = 0;
    for (let i = lo; i < hi; i++) sum += col[i];
    chroma[pc] = sum / (hi - lo);
  }

  let bestKey = "C Minor";
  let bestScore = -2;

  for (let root = 0; root < 12; root++) {
    const rotatedMajor = new Array<number>(12);
    const rotatedMinor = new Array<number>(12);
    for (let i = 0; i < 12; i++) {
      const idx = (i - root + 12) % 12;
      rotatedMajor[i] = MAJOR_PROFILE[idx];
      rotatedMinor[i] = MINOR_PROFILE[idx];
    }

    // Blend diatonic profile correlation + tonic triad presence (root, 3rd, 5th)
    const majTriad =
      (chroma[root] * 1.15 +
        chroma[(root + 4) % 12] * 1.0 +
        chroma[(root + 7) % 12] * 0.9) /
      3.05;
    const minTriad =
      (chroma[root] * 1.15 +
        chroma[(root + 3) % 12] * 1.0 +
        chroma[(root + 7) % 12] * 0.9) /
      3.05;

    const scoreMaj = pearsonCorrelation(chroma, rotatedMajor) + 0.35 * majTriad;
    if (scoreMaj > bestScore) {
      bestScore = scoreMaj;
      bestKey = `${PITCH_NAMES[root]} Major`;
    }

    const scoreMin = pearsonCorrelation(chroma, rotatedMinor) + 0.35 * minTriad;
    if (scoreMin > bestScore) {
      bestScore = scoreMin;
      bestKey = `${PITCH_NAMES[root]} Minor`;
    }
  }

  return bestKey;
}

export async function analyzeBeatAudioFile(
  file: File,
  room: BeatRoom = "trap"
): Promise<DetectedAudioFeatures> {
  const AudioCtx =
    typeof window !== "undefined"
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      : null;

  if (!AudioCtx) {
    throw new Error("Web Audio API no disponible en este navegador.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const ctx = new AudioCtx();

  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const sr = audioBuffer.sampleRate;
    const totalSamples = audioBuffer.length;
    const totalSec = totalSamples / sr;

    // Analyze up to 36s starting past intro (~14% in, capped at 14s) where drums & harmony are active
    const startSec = totalSec > 24 ? Math.min(14, totalSec * 0.14) : 0;
    const windowSec = Math.min(36, Math.max(8, totalSec - startSec));
    const startSample = Math.floor(startSec * sr);
    const count = Math.min(
      totalSamples - startSample,
      Math.floor(windowSec * sr)
    );

    const mono = new Float32Array(count);
    const ch0 = audioBuffer.getChannelData(0);
    if (audioBuffer.numberOfChannels > 1) {
      const ch1 = audioBuffer.getChannelData(1);
      for (let i = 0; i < count; i++) {
        mono[i] = 0.5 * (ch0[startSample + i] + ch1[startSample + i]);
      }
    } else {
      for (let i = 0; i < count; i++) {
        mono[i] = ch0[startSample + i];
      }
    }

    await new Promise((r) => setTimeout(r, 0));
    const bpm = detectBpmFromMono(mono, sr, room);

    await new Promise((r) => setTimeout(r, 0));
    const key = detectKeyFromMono(mono, sr);

    return { bpm, key };
  } finally {
    await ctx.close().catch(() => {});
  }
}
