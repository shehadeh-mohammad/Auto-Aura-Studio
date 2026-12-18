import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const OUT_DIR = path.resolve(process.cwd(), 'public/nodes');

const HTML = (threeUrl) => `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>body{margin:0;background:transparent;overflow:hidden;}</style></head>
<body>
<canvas id="c" width="512" height="512"></canvas>
<script type="module">
import * as THREE from '${threeUrl}';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(512, 512, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

window.renderIcon = (kind) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.15, 5.2);
  camera.lookAt(0, 0, 0);

  // Studio Apple/Linear Lighting Rig (Key White, Cool Cyan Rim, Soft Slate Fill)
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
  keyLight.position.set(-2.5, 3.8, 4.2);
  scene.add(keyLight);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 3.6);
  cyanRim.position.set(3.6, 2.4, -1.8);
  scene.add(cyanRim);

  const bottomRim = new THREE.DirectionalLight(0x0ea5e9, 1.8);
  bottomRim.position.set(-2.2, -3.5, 1.5);
  scene.add(bottomRim);

  // Dark Obsidian-Slate PBR Material + Brushed Cyan-Silver Accent Material
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    reflectivity: 0.9,
  });

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });

  const cyanAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    metalness: 0.25,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const group = new THREE.Group();

  // Helper: extruded rounded-square obsidian slab
  const makeRoundedSquircle = (w, h, r, depth) => {
    const s = new THREE.Shape();
    const hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 6,
      curveSegments: 24,
    });
    geo.center();
    return geo;
  };

  if (kind === 'clock') {
    // Sleek dark obsidian-slate glass squircle clock badge + beveled cyan hands
    const body = new THREE.Mesh(makeRoundedSquircle(2.05, 2.05, 0.56, 0.42), obsidianMat);
    group.add(body);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.055, 20, 64), bezelMat);
    ring.position.z = 0.34;
    group.add(ring);

    const hourHand = new THREE.Mesh(makeRoundedSquircle(0.09, 0.42, 0.04, 0.07), cyanAccentMat);
    hourHand.position.set(0, 0.16, 0.38);
    group.add(hourHand);

    const minHand = new THREE.Mesh(makeRoundedSquircle(0.36, 0.085, 0.04, 0.07), cyanAccentMat);
    minHand.position.set(0.14, 0.0, 0.39);
    group.add(minHand);

    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 24), cyanAccentMat);
    hub.position.z = 0.42;
    group.add(hub);

    group.rotation.set(0.18, -0.28, 0.04);
  } else if (kind === 'size') {
    // Minimalist 3D obsidian-slate garment tag / size cube with cyan corner notch
    const cube = new THREE.Mesh(makeRoundedSquircle(1.75, 1.75, 0.34, 1.45), obsidianMat);
    group.add(cube);

    // Subtle brushed-metal band wrap
    const band = new THREE.Mesh(makeRoundedSquircle(1.82, 0.36, 0.1, 1.52), bezelMat);
    group.add(band);

    // Cyan specular tag jewel on front face
    const tag = new THREE.Mesh(makeRoundedSquircle(0.62, 0.62, 0.16, 0.12), cyanAccentMat);
    tag.position.set(0.28, 0.28, 0.86);
    group.add(tag);

    group.rotation.set(0.38, -0.52, 0.08);
  } else if (kind === 'chat') {
    // Sleek dark-glass 3D rounded message bubble with subtle cyan specular dots
    const s = new THREE.Shape();
    const hw = 1.05, hh = 0.78, r = 0.36;
    s.moveTo(-hw + r, -hh);
    s.lineTo(-0.32, -hh);
    s.lineTo(-0.62, -hh - 0.34);
    s.lineTo(-0.08, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 6,
      curveSegments: 24,
    });
    geo.center();
    const bubble = new THREE.Mesh(geo, obsidianMat);
    group.add(bubble);

    for (const dx of [-0.38, 0, 0.38]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), cyanAccentMat);
      dot.position.set(dx, 0.1, 0.35);
      group.add(dot);
    }

    group.rotation.set(0.16, -0.26, -0.04);
  }

  scene.add(group);
  renderer.render(scene, camera);
};
</script>
</body>
</html>`;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const root = process.cwd();
  const server = http.createServer((req, res) => {
    if (req.url === '/icons.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(HTML('/node_modules/three/build/three.module.js'));
      return;
    }
    const cleanUrl = (req.url || '/').split('?')[0];
    const filePath = path.join(root, cleanUrl);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise((r) => server.listen(4179, '127.0.0.1', r));

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 512, height: 512 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => console.error('PAGE ERR:', e.message));
    await page.goto('http://127.0.0.1:4179/icons.html', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof window.renderIcon === 'function');

    for (const [kind, filename] of [
      ['clock', 'icon-clock-3d.png'],
      ['size', 'icon-size-3d.png'],
      ['chat', 'icon-chat-3d.png'],
    ]) {
      await page.evaluate((k) => window.renderIcon(k), kind);
      await page.screenshot({
        path: path.join(OUT_DIR, filename),
        type: 'png',
        omitBackground: true,
      });
      console.log('Rendered 3D studio icon:', filename);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
