import { chromium } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const PORT = 4173;
const URL = `http://localhost:${PORT}/?render=1`;
const OUT_DIR = process.argv[2] || path.resolve(process.cwd(), 'exports/qa-frames');

const KEYFRAMES = [
  85, 255, 460, 545, 595, 635, 685, 840, 1230, 1505, 1658, 1820,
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
    page.on('pageerror', (e) => console.error('PAGE ERROR:', e.message));

    await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForFunction(() => window.__STUDIO_READY__ === true);
    await page.evaluate(() => document.fonts.ready);

    // Wait for all <img> elements to decode cleanly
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
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }, frame);
      const outFile = path.join(OUT_DIR, `f${String(frame).padStart(4, '0')}.png`);
      await page.screenshot({ path: outFile, type: 'png', animations: 'allow' });
      console.log(`Captured f${String(frame).padStart(4, '0')}.png in ${Date.now() - f0}ms`);
    }
    console.log(`Captured ${KEYFRAMES.length} QA keyframes in ${Date.now() - t0}ms`);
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
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
