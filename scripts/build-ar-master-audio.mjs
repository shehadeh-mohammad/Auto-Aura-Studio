import ffmpegPath from 'ffmpeg-static';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 48000;
const FPS = 60;
const ROOT = process.cwd();
const VO_SRC = path.join(ROOT, 'public', 'audio', 'voiceover-ar.mp3.mp3');
const FOLEY_DIR = path.join(ROOT, 'public', 'audio', 'sfx', 'foley');
const EXPORT_DIR = path.join(ROOT, 'exports', 'reel-ar');
const VO_MASTERED_WAV = path.join(EXPORT_DIR, 'voiceover-ar-mastered-only.wav');
const VO_STUDIO_WAV = path.join(EXPORT_DIR, 'voiceover-ar-studio.wav');
const MASTER_AUDIO_OUT = path.join(EXPORT_DIR, 'master-audio.wav');
const TIMELINE_TS_OUT = path.join(ROOT, 'src', 'reels', 'reel-ar', 'arabicTimeline.ts');
const SFX_MAP_PATH = path.join(ROOT, 'src', 'reels', 'reel-ar', 'arabicSfxMap.ts');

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
 * Synthesize an ultra-clean Apple/iMessage-caliber incoming voice-note chime (0.34s)
 * placed right before the male AutoAura voice begins at 15.03s.
 */
function generateVoiceNoteChime(outPath) {
  const dur = 0.36;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    // Two-note soft crystalline ascending fourth (A5 880Hz -> D6 1174.66Hz)
    const env1 = Math.min(1, t / 0.004) * Math.exp(-t * 18);
    const n1 = env1 * (0.65 * Math.sin(2 * Math.PI * 880 * t) + 0.25 * Math.sin(2 * Math.PI * 1760 * t));

    const t2 = Math.max(0, t - 0.068);
    const env2 = t >= 0.068 ? Math.min(1, t2 / 0.004) * Math.exp(-t2 * 13.5) : 0;
    const n2 = env2 * (0.72 * Math.sin(2 * Math.PI * 1174.66 * t2) + 0.22 * Math.sin(2 * Math.PI * 2349.32 * t2));

    L[i] = (n1 * 0.72 + n2 * 0.82) * 0.58;
    R[i] = (n1 * 0.68 + n2 * 0.86) * 0.58;
  }

  writeStereoWav(outPath, L, R);
}

function parseArabicSfxCueMap() {
  const cueFile = fs.readFileSync(SFX_MAP_PATH, 'utf8');
  const cues = [];
  const blockRegex = /\{([^{}]+file:\s*'[^']+'[^{}]+)\}/g;
  let m;
  while ((m = blockRegex.exec(cueFile)) !== null) {
    const blk = m[1];
    const fileMatch = blk.match(/file:\s*'([^']+)'/);
    const timeMatch = blk.match(/timeSec:\s*([\d.]+)/);
    const gainMatch = blk.match(/gainDb:\s*(-?[\d.]+)/);
    const rateMatch = blk.match(/playbackRate:\s*([\d.]+)/);
    const hpMatch = blk.match(/highpassHz:\s*([\d.]+)/);
    const lpMatch = blk.match(/lowpassHz:\s*([\d.]+)/);
    const bpMatch = blk.match(/bandpassHz:\s*\[([\d.]+),\s*([\d.]+)\]/);
    const tsMatch = blk.match(/trimStartSec:\s*([\d.]+)/);
    const durMatch = blk.match(/durationSec:\s*([\d.]+)/);
    const fiMatch = blk.match(/fadeInSec:\s*([\d.]+)/);
    const foMatch = blk.match(/fadeOutSec:\s*([\d.]+)/);

    if (fileMatch && timeMatch && gainMatch) {
      cues.push({
        file: fileMatch[1],
        timeSec: Number(timeMatch[1]),
        gainDb: Number(gainMatch[1]),
        playbackRate: rateMatch ? Number(rateMatch[1]) : 1.0,
        highpassHz: hpMatch ? Number(hpMatch[1]) : null,
        lowpassHz: lpMatch ? Number(lpMatch[1]) : null,
        bandpassHz: bpMatch ? [Number(bpMatch[1]), Number(bpMatch[2])] : null,
        trimStartSec: tsMatch ? Number(tsMatch[1]) : 0,
        durationSec: durMatch ? Number(durMatch[1]) : null,
        fadeInSec: fiMatch ? Number(fiMatch[1]) : null,
        fadeOutSec: foMatch ? Number(foMatch[1]) : null,
      });
    }
  }
  return cues;
}

function main() {
  if (!ffmpegPath) throw new Error('ffmpeg-static not resolved');
  if (!fs.existsSync(VO_SRC)) throw new Error(`Voiceover not found at ${VO_SRC}`);

  fs.mkdirSync(EXPORT_DIR, { recursive: true });
  fs.mkdirSync(FOLEY_DIR, { recursive: true });

  // Keep exports/reel-ar/voiceover-ar-mastered-only.wav 100% untouched if it already exists!
  if (!fs.existsSync(VO_MASTERED_WAV)) {
    console.log('[AR Audio] Mastering Arabic voiceover (-14 LUFS, -1.0 dBTP, whisper-safe)...');
    const voFilter =
      'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,' +
      'highpass=f=85,' +
      'afftdn=nf=-25:tn=1,' +
      'equalizer=f=3200:t=q:w=1.4:g=2.5,' +
      'acompressor=threshold=-18dB:ratio=2.4:attack=15:release=140:makeup=1.5,' +
      'loudnorm=I=-14:TP=-1.0:LRA=11';

    execFileSync(
      ffmpegPath,
      ['-y', '-i', VO_SRC, '-af', voFilter, '-acodec', 'pcm_s16le', '-ar', String(SAMPLE_RATE), '-ac', '2', VO_MASTERED_WAV],
      { stdio: 'pipe' }
    );
  } else {
    console.log('[AR Audio] Keeping existing exports/reel-ar/voiceover-ar-mastered-only.wav untouched.');
  }

  // 2.5 Build clean studio voiceover (exports/reel-ar/voiceover-ar-studio.wav):
  //     Surgical de-reverb, 85Hz HPF, 340Hz boxiness cut, broadcast compression, and 3.5kHz air
  //     strictly on female narrator segments — leaving the 15.033s–22.800s male voice note untouched.
  console.log('[AR Audio] Mastering female narrator into voiceover-ar-studio.wav (preserving 15.033s-22.800s voice note)...');
  const studioFilter = [
    '[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asplit=2[fem_in][male_in]',
    '[fem_in]highpass=f=85,afftdn=nf=-34:tn=1,agate=threshold=0.014:ratio=2.2:attack=8:release=95,equalizer=f=340:t=q:w=1.4:g=-2.8,acompressor=threshold=-19dB:ratio=2.6:attack=8:release=95:makeup=1.5dB,equalizer=f=3500:t=q:w=1.2:g=1.5,' +
      "volume=eval=frame:volume='if(between(t,15.033,22.800),0,if(between(t,15.013,15.033),(15.033-t)/0.020,if(between(t,22.800,22.820),(t-22.800)/0.020,1)))'[fem_clean]",
    "[male_in]volume=eval=frame:volume='if(between(t,15.033,22.800),1,if(between(t,15.013,15.033),(t-15.013)/0.020,if(between(t,22.800,22.820),(22.820-t)/0.020,0)))'[male_clean]",
    '[fem_clean][male_clean]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-14.1:TP=-1.0:LRA=11:linear=true[studio_out]',
  ].join(';');

  execFileSync(
    ffmpegPath,
    ['-y', '-i', VO_MASTERED_WAV, '-filter_complex', studioFilter, '-map', '[studio_out]', '-acodec', 'pcm_s16le', '-ar', String(SAMPLE_RATE), '-ac', '2', VO_STUDIO_WAV],
    { stdio: 'pipe' }
  );

  // 3. Extract exact duration and 60fps RMS amplitude envelope from mastered voiceover
  console.log('[AR Audio] Extracting 60fps RMS amplitude envelope...');
  const rawPcm = execFileSync(
    ffmpegPath,
    ['-i', VO_MASTERED_WAV, '-f', 'f32le', '-ac', '1', '-ar', String(SAMPLE_RATE), '-'],
    { maxBuffer: 64 * 1024 * 1024 }
  );
  const samples = new Float32Array(rawPcm.buffer, rawPcm.byteOffset, Math.floor(rawPcm.byteLength / 4));
  const durationSec = samples.length / SAMPLE_RATE;
  const totalFrames = Math.ceil(durationSec * FPS);
  const samplesPerFrame = SAMPLE_RATE / FPS;

  const rawRms = [];
  let maxRms = 0.0001;
  for (let f = 0; f < totalFrames; f++) {
    const start = Math.floor(f * samplesPerFrame);
    const end = Math.min(samples.length, Math.floor((f + 1) * samplesPerFrame));
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += samples[i] * samples[i];
    }
    const rms = end > start ? Math.sqrt(sumSq / (end - start)) : 0;
    rawRms.push(rms);
    if (rms > maxRms) maxRms = rms;
  }

  // Smooth & normalize envelope (0.000 -> 1.000)
  const envelope = rawRms.map((val, idx) => {
    const prev = rawRms[Math.max(0, idx - 1)];
    const next = rawRms[Math.min(rawRms.length - 1, idx + 1)];
    const smooth = (prev * 0.22 + val * 0.56 + next * 0.22) / (maxRms * 0.82);
    return Number(Math.min(1, Math.max(0, smooth)).toFixed(3));
  });

  // Write src/reels/reel-ar/arabicTimeline.ts
  const timelineTs = `// Auto-generated by scripts/build-ar-master-audio.mjs from public/audio/voiceover-ar.mp3.mp3
// Exact measured duration: ${durationSec.toFixed(4)}s (${totalFrames} frames @ ${FPS} FPS)
// Exact male AI voice-note segment (Beat 3A): 15.033s -> 22.800s = 7.767s ("0:08")

export const ARABIC_REEL_FPS = ${FPS};
export const ARABIC_REEL_DURATION_SEC = ${Number(durationSec.toFixed(4))};
export const ARABIC_REEL_TOTAL_FRAMES = ${totalFrames};

export const ARABIC_VOICE_NOTE_START_SEC = 15.033;
export const ARABIC_VOICE_NOTE_END_SEC = 22.8;
export const ARABIC_VOICE_NOTE_DURATION_SEC = 7.767;
export const ARABIC_VOICE_NOTE_LABEL = '0:08';

export const ARABIC_BEATS = {
  // Beat 1: Cold automated reply menu + R->L scan + laser brackets on "بوت" + glass shatter
  beat1Start: 0.0,
  beat1End: 6.65,
  // Beat 2: Omnichannel sapphire node graph + alpha-masked ignitions + Aura Flash V5 match-cut zoom
  beat2Start: 6.65,
  beat2End: 14.88,
  // Beat 3A: Male AI Voice Note (0:08) + Dark-Glass Hoodie Store Card + laser bracket scan
  beat3aStart: 14.88,
  beat3aEnd: 23.0,
  // Beat 3B: 7-Day Memory Recall ("اليوم" -> "بعد 7 أيام" + Orb C2 arc + Memory Chip + radial ring)
  beat3bStart: 22.95,
  beat3bEnd: 28.9,
  // Beat 3C: RTL iPhone Instagram DM + 3 Stacked Arabic Milestone Cards + Whispered Closer
  beat3cStart: 28.9,
  beat3cEnd: 37.55,
  // Beat 4: Orbital Petal Lockup + Arabic CTA
  beat4Start: 37.55,
  beat4End: ${Number(durationSec.toFixed(4))},
} as const;

/** Normalized 60 FPS RMS amplitude envelope extracted directly from mastered voiceover-ar.mp3.mp3 */
export const ARABIC_VOICEOVER_ENVELOPE: number[] = [
${envelope
  .reduce((rows, v, i) => {
    if (i % 16 === 0) rows.push([]);
    rows[rows.length - 1].push(v.toFixed(3));
    return rows;
  }, [])
  .map((row) => '  ' + row.join(', ') + ',')
  .join('\n')}
];

export function sampleArabicVoiceEnvelope(frame: number): number {
  const idx = Math.max(0, Math.min(ARABIC_VOICEOVER_ENVELOPE.length - 1, Math.round(frame)));
  return ARABIC_VOICEOVER_ENVELOPE[idx] ?? 0;
}
`;

  fs.mkdirSync(path.dirname(TIMELINE_TS_OUT), { recursive: true });
  fs.writeFileSync(TIMELINE_TS_OUT, timelineTs, 'utf8');
  console.log(`[AR Audio] Wrote ${TIMELINE_TS_OUT} (${totalFrames} frames, ${durationSec.toFixed(4)}s)`);

  // 4. Mix Mastered Voiceover + SFX Bus (with extra -6dB Whisper Protection ducking during 35.60s–37.60s)
  const cues = parseArabicSfxCueMap();
  const validCues = cues.filter((c) => {
    const p = path.join(ROOT, 'public', 'audio', 'sfx', c.file);
    if (!fs.existsSync(p)) {
      console.warn(`[AR Audio] Skipping missing cue: ${p}`);
      return false;
    }
    return true;
  });

  console.log(`[AR Audio] Mixing ${validCues.length} SFX cues with Whisper Protection (-6dB @ 35.6s-37.6s)...`);
  const args = ['-y', '-i', VO_STUDIO_WAV];
  const filterParts = ['[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[vo]'];
  const sfxLabels = [];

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
    if (cue.durationSec) {
      const tStart = cue.trimStartSec || 0;
      const tEnd = tStart + cue.durationSec;
      chain.push(`atrim=${tStart.toFixed(3)}:${tEnd.toFixed(3)},asetpts=PTS-STARTPTS`);
    } else if (cue.trimStartSec && cue.trimStartSec > 0) {
      chain.push(`atrim=start=${cue.trimStartSec.toFixed(3)},asetpts=PTS-STARTPTS`);
    }
    if (cue.highpassHz) {
      chain.push(`highpass=f=${cue.highpassHz}`);
    }
    if (cue.lowpassHz) {
      chain.push(`lowpass=f=${cue.lowpassHz}`);
    }
    if (cue.bandpassHz) {
      chain.push(`highpass=f=${cue.bandpassHz[0]},lowpass=f=${cue.bandpassHz[1]}`);
    }
    if (cue.fadeInSec && cue.fadeInSec > 0) {
      chain.push(`afade=t=in:st=0:d=${cue.fadeInSec.toFixed(3)}`);
    }
    if (cue.fadeOutSec && cue.fadeOutSec > 0 && cue.durationSec) {
      const foStart = Math.max(0, cue.durationSec - cue.fadeOutSec);
      chain.push(`afade=t=out:st=${foStart.toFixed(3)}:d=${cue.fadeOutSec.toFixed(3)}`);
    }
    chain.push(`volume=${cue.gainDb}dB`);
    chain.push(`adelay=${delayMs}|${delayMs}`);

    const label = `[s${inputIdx}]`;
    filterParts.push(`[${inputIdx}:a]${chain.join(',')}${label}`);
    sfxLabels.push(label);
  });

  // Combine SFX bus, apply smooth -6dB ducking across whisper window 35.60s–37.60s, then mix with voiceover
  filterParts.push(
    `${sfxLabels.join('')}amix=inputs=${sfxLabels.length}:duration=longest:dropout_transition=0:normalize=0,` +
      `volume=eval=frame:volume='if(between(t,35.60,37.60),0.501,1.0)'[sfx_ducked]`
  );
  filterParts.push(
    `[vo][sfx_ducked]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-13.7:TP=-1.0:LRA=11:linear=true,alimiter=limit=0.891:level=disabled[out]`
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
    MASTER_AUDIO_OUT
  );

  execFileSync(ffmpegPath, args, { stdio: 'pipe' });

  // Measure final loudness & true peak via ebur128
  const probe = spawnSync(
    ffmpegPath,
    ['-i', MASTER_AUDIO_OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const summaryLines = probe.stderr
    .split('\n')
    .filter((l) => l.includes('I:') || l.includes('Peak:') || l.includes('LRA:') || l.includes('Duration:'))
    .slice(-6);
  console.log('[AR Audio] Mastered exports/reel-ar/master-audio.wav successfully:');
  console.log(summaryLines.join('\n'));
}

main();
