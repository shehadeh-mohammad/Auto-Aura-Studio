import { chromium } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const PORT = 4173;
const URL = `http://localhost:${PORT}/?render=1&reel=ar`;
const OUT_DIR = process.argv[2] || path.resolve(process.cwd(), 'exports/reel-ar/qa-frames');

// 20 Sequential QA Keyframes proving continuous camera motion, overdrive portal,
// SaaS Memory Tree draw, contained iPhone DM stack, floating whisper, and final CTA:
const KEYFRAMES = [
  90,   // Beat 1 Hook: R->L mid-pan + tracking spotlight + 0.30x dot-grid depth
  150,  // Beat 1 Hook: R->L line 2 framing
  320,  // Beat 1 Zoom-Out: "ما حدا بيشتري من بوت." + Cold Bot Glass Card
  1705, // Beat 3B Tree bottom: Merge Node with enlarged AutoAura logo
  1860, // Beat 3C iPhone DM: enlarged AutoAura header logo + "تمت القراءة" (no Seen) + closer framing
  1940, // Beat 3C Zoom-Out + Orb strike Card 1 punch-in (1.12x)
  2000, // Beat 3C Orb strike Card 2 punch-in (1.19x)
  2065, // Beat 3C Orb strike Card 3 punch-in (1.26x)
];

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

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  // Clear old QA stills so only the fresh 20 verified stills exist
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT_DIR, f));
  }

  let viteProc = null;
  if (!(await checkServer(URL))) {
    viteProc = spawn('npx.cmd', ['vite', '--port', String(PORT), '--strictPort'], {
      cwd: process.cwd(),
      stdio: 'pipe',
      shell: true,
    });
    for (let i = 0; i < 40; i++) {
      if (await checkServer(URL)) break;
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  let browser;
  const pageErrors = [];
  const failedRequests = [];

  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox'],
    });
    const context = await browser.newContext({
      viewport: { width: 1080, height: 1920 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('pageerror', (e) => {
      pageErrors.push(e.message);
      console.error('PAGE ERROR:', e.message);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
        console.error(`HTTP ${res.status()}: ${res.url()}`);
      }
    });

    await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForFunction(() => window.__STUDIO_READY__ === true);
    await page.evaluate(() => {
      document.body.classList.add('is-headless-render');
      return document.fonts.ready;
    });

    const loadedFonts = await page.evaluate(() =>
      Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => `${f.family}:${f.weight}`)
    );
    console.log('Loaded fonts:', [...new Set(loadedFonts)].join(', '));

    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? img.decode().catch(() => {})
            : new Promise((res) => {
                img.onload = () => res();
                img.onerror = () => res();
              })
        )
      );
    });

    const t0 = Date.now();
    for (const frame of KEYFRAMES) {
      const f0 = Date.now();
      await page.evaluate(async (f) => {
        await window.__SET_FRAME__(f, 60);
        await document.fonts.ready;
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? img.decode().catch(() => {})
              : new Promise((res) => {
                  img.onload = () => res();
                  img.onerror = () => res();
                })
          )
        );
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }, frame);

      const outFile = path.join(OUT_DIR, `f${String(frame).padStart(4, '0')}.png`);
      await page.screenshot({ path: outFile, type: 'png', animations: 'allow' });
      console.log(`Captured f${String(frame).padStart(4, '0')}.png in ${Date.now() - f0}ms`);
    }

    console.log(`Captured ${KEYFRAMES.length} Arabic Reel QA keyframes in ${Date.now() - t0}ms`);
    console.log(`Console/Page errors: ${pageErrors.length} | Failed asset requests: ${failedRequests.length}`);
    if (pageErrors.length > 0 || failedRequests.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close();
    if (viteProc && viteProc.pid) {
      try {
        execSync(`taskkill /pid ${viteProc.pid} /T /F`, { stdio: 'ignore' });
      } catch {
        // ignore
      }
    }
  }
}

main()
  .then(() => process.exit(process.exitCode || 0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
