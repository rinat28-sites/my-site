import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const server = spawn('python', ['-m', 'http.server', '7110', '--bind', '127.0.0.1'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverLog = '';
server.stdout.on('data', (chunk) => { serverLog += chunk; });
server.stderr.on('data', (chunk) => { serverLog += chunk; });

const report = { checks: [], failures: [], errors: [], badResponses: [] };
const check = (value, message) => {
  report.checks.push({ message, ok: Boolean(value) });
  if (!value) report.failures.push(message);
};

async function waitForServer() {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch('http://127.0.0.1:7110/hub.html');
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Static server unavailable: ${serverLog}`);
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({ headless: true });

  async function verifyArchive(version) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('console', (message) => { if (message.type() === 'error') report.errors.push(`${version}: ${message.text()}`); });
    page.on('pageerror', (error) => report.errors.push(`${version}: ${error.message}`));
    page.on('response', (response) => { if (response.status() >= 400) report.badResponses.push(`${version}: ${response.status()} ${response.url()}`); });

    const base = `http://127.0.0.1:7110/mockups/archive/shinomontazh-${version}/`;
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    check(await page.locator('#booking-form [data-choice="day"]').count() === 4, `${version}: JavaScript загрузился и создал даты`);
    check((await page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily)).includes('Manrope'), `${version}: локальные стили и шрифт применены`);

    const images = page.locator('img');
    for (let index = 0; index < await images.count(); index += 1) {
      await images.nth(index).scrollIntoViewIfNeeded();
      await page.waitForFunction((i) => {
        const image = document.querySelectorAll('img')[i];
        return image && image.complete && image.naturalWidth > 0;
      }, index);
    }
    const imageState = await images.evaluateAll((items) => items.every((image) => image.complete && image.naturalWidth > 0));
    check(imageState, `${version}: все фотографии загружаются из архивной папки`);

    const localResources = await page.evaluate(() => performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => url.includes('/assets/')));
    check(localResources.length >= 7 && localResources.every((url) => url.startsWith(base)), `${version}: все ассеты открываются по относительным путям внутри архива`);

    await page.locator('#booking-form [data-choice="service"][data-value="Балансировка"]').click();
    await page.locator('#booking-form [data-choice="day"]').first().click();
    await page.locator('#booking-form [data-choice="time"][data-value="10:00"]').click();
    check(await page.locator('#message-state').innerText() === 'Готово', `${version}: форма собирает сообщение после кликов`);
    const preview = await page.locator('#booking-result-text').innerText();
    check(preview.includes('Балансировка') && preview.includes('10:00') && !preview.includes('[услуга]'), `${version}: текст-превью заполнен`);
    await page.close();
  }

  await verifyArchive('vs-03');
  await verifyArchive('vs-02');

  const hub = await browser.newPage();
  await hub.goto('http://127.0.0.1:7110/hub.html', { waitUntil: 'networkidle' });
  for (const version of ['vs-03', 'vs-02']) {
    const link = hub.locator(`a[href="mockups/archive/shinomontazh-${version}/"]`);
    check(await link.count() === 1 && await link.innerText() === 'Открыть', `${version}: в хабе есть кнопка «Открыть»`);
    check((await link.locator('xpath=ancestor::tr').innerText()).includes('архив'), `${version}: карточка находится в архиве со статусом «архив»`);
  }
  await hub.close();
  check(report.errors.length === 0, 'Архивы: нет ошибок консоли');
  check(report.badResponses.length === 0, 'Архивы: нет ответов 404/500');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 2500);
    server.once('exit', () => { clearTimeout(timer); resolve(); });
  });
}

console.log(JSON.stringify(report, null, 2));
if (report.failures.length) process.exitCode = 1;
