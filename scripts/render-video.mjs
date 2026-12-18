/**
 * PIPELINE RULE: ALWAYS export and display full-reel QA stills (`exports/qa-frames/`)
 * FIRST before starting any MP4 render, then immediately proceed into the fast `1x DPR`
 * MP4 encode automatically without pausing—allowing live visual inspection while rendering.
 */
import { chromium } from 'playwright';
import ffmpegPath from 'ffmpeg-static';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const WIDTH = 1080;
const HEIGHT = 1920;
const DEFAULT_FPS = 60;
const PORT = 4173;

function parseArgs() {
  const args = process.argv.slice(2);
  const fastFlag = args.includes('--fast');

  const opts = {
    fast: fastFlag,
    fps: DEFAULT_FPS,
    out: fastFlag ? 'exports/autoaura-v2-fast.mp4' : 'exports/output.mp4',
    audio: null,
    url: `http://localhost:${PORT}/?render=1${fastFlag ? '&fast=1' : ''}`,
    maxFrames: null,
    dpr: 1,
    outWidth: null,
    outHeight: null,
    preset: fastFlag ? 'veryfast' : 'medium',
    crf: fastFlag ? 18 : 16,
    workers: fastFlag ? 4 : 1,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--fps' && args[i + 1]) {
      opts.fps = Number(args[++i]);
    } else if (args[i] === '--out' && args[i + 1]) {
      opts.out = args[++i];
    } else if (args[i] === '--audio' && args[i + 1]) {
      opts.audio = args[++i];
    } else if (args[i] === '--url' && args[i + 1]) {
      opts.url = args[++i];
    } else if (args[i] === '--frames' && args[i + 1]) {
      opts.maxFrames = Number(args[++i]);
    } else if (args[i] === '--dpr' && args[i + 1]) {
      opts.dpr = Number(args[++i]);
    } else if (args[i] === '--outWidth' && args[i + 1]) {
      opts.outWidth = Number(args[++i]);
    } else if (args[i] === '--outHeight' && args[i + 1]) {
      opts.outHeight = Number(args[++i]);
    } else if (args[i] === '--preset' && args[i + 1]) {
      opts.preset = args[++i];
    } else if (args[i] === '--crf' && args[i + 1]) {
      opts.crf = Number(args[++i]);
    } else if (args[i] === '--workers' && args[i + 1]) {
      opts.workers = Math.max(1, Number(args[++i]));
    }
  }
  return opts;
}

function checkServer(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensureViteServer(url) {
  const alreadyUp = await checkServer(url);
  if (alreadyUp) {
    console.log(`[Studio] Connected to running Vite server at ${url}`);
    return null;
  }

  console.log('[Studio] Starting Vite dev server...');
  const isWin = process.platform === 'win32';
  const serverProc = spawn(
    isWin ? 'npx.cmd' : 'npx',
    ['vite', '--port', String(PORT), '--strictPort'],
    {
      stdio: 'pipe',
      shell: isWin,
    }
  );

  for (let attempt = 0; attempt < 40; attempt++) {
    if (await checkServer(url)) {
      console.log(`[Studio] Vite server ready at ${url}`);
      return serverProc;
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  serverProc.kill();
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

async function createWorkerTab(context, url, useFastCdp) {
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    console.error('[Browser PageError]', err.message);
  });

  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForFunction(() => window.__STUDIO_READY__ === true, null, {
    timeout: 30000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const cdp = useFastCdp ? await context.newCDPSession(page) : null;
  return { page, cdp };
}

async function captureFrameOnWorker(worker, frameIdx, fpsVal, useFastCdp) {
  await worker.page.evaluate(
    async ({ f, fps }) => {
      if (window.__SET_FRAME__) {
        await window.__SET_FRAME__(f, fps);
      }
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    },
    { f: frameIdx, fps: fpsVal }
  );

  if (useFastCdp && worker.cdp) {
    const { data } = await worker.cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 94,
      optimizeForSpeed: true,
    });
    return Buffer.from(data, 'base64');
  }

  return await worker.page.screenshot({
    type: 'png',
    animations: 'allow',
    timeout: 60000,
  });
}

async function main() {
  const globalStart = Date.now();
  const opts = parseArgs();
  if (!ffmpegPath) {
    throw new Error('ffmpeg-static binary path could not be resolved.');
  }

  const outPath = path.resolve(process.cwd(), opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const viteProc = await ensureViteServer(opts.url);

  let browser;
  try {
    console.log(
      `[Studio] Launching headless Chromium (${WIDTH}x${HEIGHT} @ ${opts.dpr}x DPR, workers=${opts.workers}, mode=${opts.fast ? 'FAST' : 'MASTER'})...`
    );
    browser = await chromium.launch({
      headless: true,
      args: [
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--disable-frame-rate-limit',
        '--disable-gpu-vsync',
        '--disable-renderer-backgrounding',
        '--disable-background-timer-throttling',
        '--no-sandbox',
      ],
    });

    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: opts.dpr,
    });

    const workers = await Promise.all(
      Array.from({ length: opts.workers }, () =>
        createWorkerTab(context, opts.url, opts.fast)
      )
    );

    const totalFrames =
      opts.maxFrames ??
      (await workers[0].page.evaluate(() => window.__TOTAL_FRAMES__ ?? 1200));

    console.log(
      `[Render] Capturing ${totalFrames} frames at ${opts.fps} FPS (${opts.preset}, crf=${opts.crf}) -> ${outPath}`
    );

    const inputCodec = opts.fast ? 'mjpeg' : 'png';
    const ffmpegArgs = [
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      inputCodec,
      '-r',
      String(opts.fps),
      '-i',
      '-',
    ];

    if (opts.audio) {
      const audioPath = path.resolve(process.cwd(), opts.audio);
      if (!fs.existsSync(audioPath)) {
        throw new Error(`Audio file not found: ${audioPath}`);
      }
      ffmpegArgs.push('-i', audioPath);
    }

    const targetW = opts.outWidth ?? WIDTH;
    const targetH = opts.outHeight ?? HEIGHT;
    const capturedW = Math.round(WIDTH * opts.dpr);
    const capturedH = Math.round(HEIGHT * opts.dpr);
    if (capturedW !== targetW || capturedH !== targetH) {
      ffmpegArgs.push('-vf', `scale=${targetW}:${targetH}:flags=lanczos`);
    }

    ffmpegArgs.push(
      '-c:v',
      'libx264',
      '-preset',
      opts.preset,
      '-crf',
      String(opts.crf),
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart'
    );

    if (opts.audio) {
      ffmpegArgs.push('-c:a', 'aac', '-b:a', '320k', '-shortest');
    }

    ffmpegArgs.push(outPath);

    const ffmpegProc = spawn(ffmpegPath, ffmpegArgs, {
      stdio: ['pipe', 'inherit', 'pipe'],
    });

    let ffmpegStderr = '';
    ffmpegProc.stderr.on('data', (chunk) => {
      ffmpegStderr += chunk.toString();
    });

    const ffmpegDone = new Promise((resolve, reject) => {
      ffmpegProc.on('close', (code) => {
        if (code === 0) resolve();
        else
          reject(
            new Error(`FFmpeg exited with code ${code}:\n${ffmpegStderr}`)
          );
      });
      ffmpegProc.on('error', reject);
    });

    const renderStart = Date.now();
    const batchSize = workers.length;

    for (let baseFrame = 0; baseFrame < totalFrames; baseFrame += batchSize) {
      const count = Math.min(batchSize, totalFrames - baseFrame);
      const buffers = await Promise.all(
        Array.from({ length: count }, (_, idx) =>
          captureFrameOnWorker(
            workers[idx],
            baseFrame + idx,
            opts.fps,
            opts.fast
          )
        )
      );

      for (const buf of buffers) {
        const canContinue = ffmpegProc.stdin.write(buf);
        if (!canContinue) {
          await new Promise((r) => ffmpegProc.stdin.once('drain', r));
        }
      }

      const doneFrames = baseFrame + count;
      if (doneFrames % 120 === 0 || doneFrames === totalFrames) {
        const elapsed = ((Date.now() - renderStart) / 1000).toFixed(1);
        const pct = ((doneFrames / totalFrames) * 100).toFixed(0);
        console.log(
          `[Render] Frame ${doneFrames}/${totalFrames} (${pct}%) - ${elapsed}s`
        );
      }
    }

    ffmpegProc.stdin.end();
    await ffmpegDone;

    const stats = fs.statSync(outPath);
    const totalSec = ((Date.now() - globalStart) / 1000).toFixed(1);
    console.log(
      `[Success] Rendered ${outPath} (${(stats.size / (1024 * 1024)).toFixed(2)} MB) in ${totalSec}s`
    );
  } finally {
    if (browser) await browser.close();
    if (viteProc && viteProc.pid) {
      try {
        if (process.platform === 'win32') {
          execSync(`taskkill /pid ${viteProc.pid} /T /F`, { stdio: 'ignore' });
        } else {
          viteProc.kill('SIGTERM');
        }
      } catch {
        // Ignore if already exited
      }
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[Render Error]', err);
    process.exit(1);
  });
