import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const configurations = [
  { version: 'vs-03', port: 7203 },
  { version: 'vs-02', port: 7202 }
];

const children = configurations.map(({ version, port }) => {
  const child = spawn('npm.cmd', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', String(port)], {
    cwd: path.join(root, 'mockups', 'archive', `shinomontazh-${version}`),
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    shell: true
  });
  child.stdout.on('data', () => {});
  child.stderr.on('data', () => {});
  return child;
});

async function waitForServer(url) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Preview unavailable: ${url}`);
}

async function stopServer(child) {
  if (child.exitCode !== null) return;
  if (process.platform === 'win32') {
    await new Promise((resolve) => {
      const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
      killer.once('exit', resolve);
      killer.once('error', resolve);
    });
  } else child.kill('SIGTERM');
}

const results = [];
let browser;
try {
  browser = await chromium.launch({ headless: true });
  for (const { version, port } of configurations) {
    const url = `http://127.0.0.1:${port}/`;
    await waitForServer(url);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(url, { waitUntil: 'networkidle' });
    const days = await page.locator('#booking-form [data-choice="day"]').count();
    const localAssets = await page.evaluate(() => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => url.includes('/assets/'))
      .every((url) => url.startsWith(location.origin)));
    await page.locator('#booking-form [data-choice="service"][data-value="Балансировка"]').click();
    await page.locator('#booking-form [data-choice="day"]').first().click();
    await page.locator('#booking-form [data-choice="time"][data-value="10:00"]').click();
    const ready = await page.locator('#message-state').innerText();
    results.push({ version, url, days, localAssets, ready, errors });
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  await Promise.all(children.map(stopServer));
}

console.log(JSON.stringify(results, null, 2));
if (results.length !== 2 || results.some((result) => result.days !== 4 || !result.localAssets || result.ready !== 'Готово' || result.errors.length)) process.exitCode = 1;
