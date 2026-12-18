import ffmpegPath from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 48000;
const ROOT = process.cwd();
const FOLEY_DIR = path.join(ROOT, 'public', 'audio', 'sfx', 'foley');
const MASTER_OUT = path.join(ROOT, 'exports', 'master-audio.wav');
const VOICEOVER_PATH = path.join(ROOT, 'public', 'audio', 'voiceover.mp3');

function writeStereoWav(filePath, leftSamples, rightSamples) {
  const numFrames = leftSamples.length;
  const dataSize = numFrames * 4;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-0.98, Math.min(0.98, leftSamples[i]));
    const r = Math.max(-0.98, Math.min(0.98, rightSamples[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

/**
 * 1. Procedural Turbine Spin-Up SFX (3.12s):
 * Exponentially rising angular harmonic acceleration (`40°/s -> 1,440°/s`)
 * with smoothly rising amplitude (-21dB -> -15dB normalized envelope), sweeping cutoff,
 * and crisp ignition release transient at t = 3.00s.
 */
function generateTurbineSpinUp(outPath) {
  const dur = 3.12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);

  let phase1 = 0;
  let phase2 = 0;
  let phase3 = 0;
  let pulsePhase = 0;
  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const u = Math.min(1, t / 3.0);

    // Match exponential turbine spin curve u^2.4
    const accel = Math.pow(u, 2.4);
    const baseFreq = 115 + 395 * accel;
    const spinRateHz = 3.5 + 38 * accel;

    phase1 += (2 * Math.PI * baseFreq) / SAMPLE_RATE;
    phase2 += (2 * Math.PI * baseFreq * 2.005) / SAMPLE_RATE;
    phase3 += (2 * Math.PI * baseFreq * 3.01) / SAMPLE_RATE;
    pulsePhase += (2 * Math.PI * spinRateHz) / SAMPLE_RATE;

    // Gentle orbital stereo shimmer modulation
    const modL = 0.72 + 0.28 * Math.sin(pulsePhase);
    const modR = 0.72 + 0.28 * Math.sin(pulsePhase + 0.65);

    const rawHarmonic =
      0.52 * Math.sin(phase1) +
      0.32 * Math.sin(phase2) +
      0.16 * Math.sin(phase3);

    // Smooth rising low-pass cutoff (520Hz -> 3600Hz)
    const cutoffHz = 520 + 3080 * Math.pow(u, 1.8);
    const alpha = Math.min(0.95, (2 * Math.PI * cutoffHz) / (SAMPLE_RATE + 2 * Math.PI * cutoffHz));

    lpL += alpha * (rawHarmonic * modL - lpL);
    lpR += alpha * (rawHarmonic * modR - lpR);

    // Amplitude curve ramping smoothly from 0.50 (-6dB relative -> -21dB mix) up to 1.0 (-15dB mix)
    const riseEnv = (0.50 + 0.50 * Math.pow(u, 1.5)) * Math.min(1, t / 0.14);
    const endFade = t > 3.0 ? Math.exp(-(t - 3.0) * 32) : 1.0;

    // Crisp crystalline ignition release pop right at 3.00s
    let releaseBurst = 0;
    if (t >= 2.98 && t <= 3.12) {
      const rt = t - 2.98;
      releaseBurst =
        Math.exp(-rt * 28) *
        0.55 *
        (Math.sin(2 * Math.PI * 1046.5 * rt) + 0.5 * Math.sin(2 * Math.PI * 1568 * rt));
    }

    const gain = 0.58;
    L[i] = (lpL * riseEnv * endFade + releaseBurst) * gain;
    R[i] = (lpR * riseEnv * endFade + releaseBurst * 0.96) * gain;
  }

  writeStereoWav(outPath, L, R);
}

/**
 * 2. Procedural Crystalline Glass Impact + Upward Rebound Chime:
 * Steps up harmonically across +0st -> +3st -> +7st for Impacts 1, 2, 3.
 */
function generateReboundChime(outPath, semitones, durationSec, isFinalBlaze) {
  const n = Math.floor(SAMPLE_RATE * durationSec);
  const L = new Float32Array(n);
  const R = new Float32Array(n);

  const pitchMult = Math.pow(2, semitones / 12);
  const rootFreq = 698.46 * pitchMult; // F5 base -> +3st G#5 -> +7st C6

  let p1 = 0;
  let p2 = 0;
  let p3 = 0;
  let p4 = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    // Upward parabolic pitch bend simulating physical elastic rebound lift
    const reboundBend = 1 + 0.022 * Math.sin(Math.min(1, t / 0.18) * (Math.PI / 2));

    p1 += (2 * Math.PI * rootFreq * reboundBend) / SAMPLE_RATE;
    p2 += (2 * Math.PI * rootFreq * 1.5 * reboundBend) / SAMPLE_RATE;
    p3 += (2 * Math.PI * rootFreq * 2.004 * reboundBend) / SAMPLE_RATE;
    p4 += (2 * Math.PI * rootFreq * 3.01 * reboundBend) / SAMPLE_RATE;

    // Crisp 4ms damped glass tap transient
    const clickEnv = Math.exp(-t * 320);
    const glassClick = clickEnv * 0.42 * Math.sin(2 * Math.PI * (2400 * pitchMult) * t);

    // Harmonic glass body decay
    const bodyEnv = Math.min(1, t / 0.003) * Math.exp(-t * (isFinalBlaze ? 5.2 : 8.5));
    const glassBody =
      0.55 * Math.sin(p1) +
      0.26 * Math.sin(p2) +
      (isFinalBlaze ? 0.24 : 0.14) * Math.sin(p3) +
      (isFinalBlaze ? 0.14 : 0.06) * Math.sin(p4);

    L[i] = (glassClick + bodyEnv * glassBody) * 0.72;
    R[i] = (glassClick * 0.95 + bodyEnv * (glassBody + 0.05 * Math.sin(p3 + 0.4))) * 0.70;
  }

  writeStereoWav(outPath, L, R);
}

function parseSfxCueMap() {
  const cueFile = fs.readFileSync(
    path.join(ROOT, 'src', 'assets', 'sfxCueMap.ts'),
    'utf8'
  );
  const cues = [];
  const blockRegex = /\{([^{}]+file:\s*'[^']+'[^{}]+)\}/g;
  let m;
  while ((m = blockRegex.exec(cueFile)) !== null) {
    const blk = m[1];
    const fileMatch = blk.match(/file:\s*'([^']+)'/);
    const timeMatch = blk.match(/timeSec:\s*([\d.]+)/);
    const gainMatch = blk.match(/gainDb:\s*(-?[\d.]+)/);
    const rateMatch = blk.match(/playbackRate:\s*([\d.]+)/);
    const lpMatch = blk.match(/lowpassHz:\s*([\d.]+)/);

    if (fileMatch && timeMatch && gainMatch) {
      cues.push({
        file: fileMatch[1],
        timeSec: Number(timeMatch[1]),
        gainDb: Number(gainMatch[1]),
        playbackRate: rateMatch ? Number(rateMatch[1]) : 1.0,
        lowpassHz: lpMatch ? Number(lpMatch[1]) : null,
      });
    }
  }
  return cues;
}

function main() {
  if (!ffmpegPath) {
    throw new Error('ffmpeg-static not resolved');
  }

  console.log('[Audio] Synthesizing procedural turbine spin-up & 3 glass rebound chimes...');
  generateTurbineSpinUp(path.join(FOLEY_DIR, 'turbine-spin-up.wav'));
  generateReboundChime(path.join(FOLEY_DIR, 'rebound-chime-01.wav'), 0, 0.48, false);
  generateReboundChime(path.join(FOLEY_DIR, 'rebound-chime-02.wav'), 3, 0.48, false);
  generateReboundChime(path.join(FOLEY_DIR, 'rebound-chime-03.wav'), 7, 0.68, true);

  const cues = parseSfxCueMap();
  console.log(`[Audio] Parsed ${cues.length} SFX cues from src/assets/sfxCueMap.ts`);

  const validCues = cues.filter((c) => {
    const p = path.join(ROOT, 'public', 'audio', 'sfx', c.file);
    if (!fs.existsSync(p)) {
      console.warn(`[Audio] Skipping missing cue file: ${p}`);
      return false;
    }
    return true;
  });

  const args = ['-y', '-i', VOICEOVER_PATH];
  const filterParts = ['[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[vo]'];
  const mixLabels = ['[vo]'];

  validCues.forEach((cue, idx) => {
    const inputIdx = idx + 1;
    args.push('-i', path.join(ROOT, 'public', 'audio', 'sfx', cue.file));
    const delayMs = Math.max(0, Math.round(cue.timeSec * 1000));
    const chain = [];

    if (cue.playbackRate && Math.abs(cue.playbackRate - 1.0) > 0.005) {
      chain.push(`asetrate=${SAMPLE_RATE}*${cue.playbackRate.toFixed(3)},aresample=${SAMPLE_RATE}`);
    } else {
      chain.push(`aresample=${SAMPLE_RATE}`);
    }
    chain.push('aformat=sample_fmts=fltp:channel_layouts=stereo');
    if (cue.lowpassHz) {
      chain.push(`lowpass=f=${cue.lowpassHz}`);
    }
    chain.push(`volume=${cue.gainDb}dB`);
    chain.push(`adelay=${delayMs}|${delayMs}`);

    const label = `[s${inputIdx}]`;
    filterParts.push(`[${inputIdx}:a]${chain.join(',')}${label}`);
    mixLabels.push(label);
  });

  filterParts.push(
    `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[out]`
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[out]',
    '-acodec',
    'pcm_s16le',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '2',
    MASTER_OUT
  );

  fs.mkdirSync(path.dirname(MASTER_OUT), { recursive: true });
  execFileSync(ffmpegPath, args, { stdio: 'inherit' });
  const stat = fs.statSync(MASTER_OUT);
  console.log(`[Audio] Generated ${MASTER_OUT} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main();
