import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const vs03 = path.resolve(here, '..');
const shinomontazh = path.resolve(vs03, '..');
const vs02 = path.join(shinomontazh, 'vs-02');
const shots = path.join(shinomontazh, 'screenshots');
await mkdir(shots, { recursive: true });

const report = { checks: [], failures: [], errors: [], badResponses: [], screenshots: [] };
const check = (value, message) => {
  report.checks.push({ message, ok: Boolean(value) });
  if (!value) report.failures.push(message);
};

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '7101', '--strictPort'], {
  cwd: vs02,
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverLog = '';
server.stdout.on('data', (chunk) => { serverLog += chunk; });
server.stderr.on('data', (chunk) => { serverLog += chunk; });

async function waitForServer(url) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Server unavailable: ${url}. ${serverLog}`);
}

let browser;
try {
  await waitForServer('http://127.0.0.1:7101/');
  await waitForServer('http://127.0.0.1:7100/');
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  const watch = (page, name) => {
    page.on('console', (message) => { if (message.type() === 'error') report.errors.push(`${name}: ${message.text()}`); });
    page.on('pageerror', (error) => report.errors.push(`${name}: ${error.message}`));
    page.on('response', (response) => { if (response.status() >= 400) report.badResponses.push(`${name}: ${response.status()} ${response.url()}`); });
  };

  const settle = async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
  };

  const capture = async (page, filename) => {
    const target = path.join(shots, filename);
    await page.screenshot({ path: target, fullPage: false });
    report.screenshots.push(target);
  };

  const choice = (page, type, value) => page.locator(`#booking-form [data-choice="${type}"][data-value="${value}"]`);

  const page03 = await context.newPage();
  watch(page03, 'VS-03');
  await page03.goto('http://127.0.0.1:7100/', { waitUntil: 'networkidle' });
  await settle(page03);
  check(await page03.locator('.hero #booking').count() === 1, 'VS-03: форма находится на первом экране справа');
  check(await page03.locator('#booking-form input, #booking-form select').count() === 0, 'VS-03: в форме нет ручного ввода и выпадающих списков');
  check(await page03.locator('#booking-form [data-choice="service"]').count() === 5, 'VS-03: пять кнопок услуг');
  check(await page03.locator('#booking-form [data-choice="day"]').count() === 4, 'VS-03: сегодня, завтра и две ближайшие даты');
  check(await page03.locator('#booking-form [data-choice="time"]').count() === 13, 'VS-03: часы 09:00–21:00');
  check(await page03.locator('#copy-request').isDisabled(), 'VS-03: копирование отключено до полного выбора');
  const initial03 = await page03.locator('#booking-result-text').innerText();
  check(initial03.includes('[услуга]') && initial03.includes('[день]') && initial03.includes('[время]'), 'VS-03: начальное превью содержит понятные слоты');
  const heroLayout = await page03.evaluate(() => {
    const title = document.querySelector('.hero-copy').getBoundingClientRect();
    const card = document.querySelector('#booking').getBoundingClientRect();
    return { titleRight: title.right, cardLeft: card.left, cardTop: card.top, cardBottom: card.bottom, viewport: innerHeight, scrollY };
  });
  check(heroLayout.cardLeft > heroLayout.titleRight, 'VS-03: карточка расположена справа от заголовка');
  check(heroLayout.cardTop >= 0 && heroLayout.cardBottom <= 900, 'VS-03: карточка помещается в первый экран 1440×900');
  await capture(page03, 'vs-03-first-screen.png');

  const service03 = choice(page03, 'service', 'Балансировка');
  await service03.click();
  check(await service03.getAttribute('aria-pressed') === 'true', 'VS-03: выбранная услуга подсвечивается');
  const afterService03 = await page03.locator('#booking-result-text').innerText();
  check(afterService03.includes('Балансировка') && afterService03.includes('[день]'), 'VS-03: превью меняется сразу после выбора услуги');

  const day03 = page03.locator('#booking-form [data-choice="day"]').nth(1);
  const dayValue03 = await day03.getAttribute('data-value');
  await day03.click();
  check(await day03.getAttribute('aria-pressed') === 'true', 'VS-03: выбранный день подсвечивается');
  const afterDay03 = await page03.locator('#booking-result-text').innerText();
  check(afterDay03.includes(dayValue03) && afterDay03.includes('[время]'), 'VS-03: превью меняется сразу после выбора дня');
  check(await page03.locator('#copy-request').isDisabled(), 'VS-03: без времени сообщение ещё не готово');

  const time03 = choice(page03, 'time', '10:00');
  await time03.click();
  check(await time03.getAttribute('aria-pressed') === 'true', 'VS-03: выбранное время подсвечивается');
  const expected03 = `Здравствуйте! Хочу записаться на шиномонтаж: Балансировка, ${dayValue03} в 10:00.`;
  check(await page03.locator('#booking-result-text').innerText() === expected03, 'VS-03: итоговый текст собран по образцу');
  check(await page03.locator('#message-state').innerText() === 'Готово', 'VS-03: сообщение отмечено как готовое');
  check(await page03.locator('#copy-request').isEnabled(), 'VS-03: копирование доступно после полного выбора');
  check(await page03.evaluate(() => scrollY) === 0, 'VS-03: выбор не требует прокрутки');
  await page03.locator('#copy-request').click();
  await page03.waitForFunction(() => document.getElementById('copy-status').textContent.length > 0);
  check(/скопировано/i.test(await page03.locator('#copy-status').innerText()), 'VS-03: копирование подтверждено');
  check(await page03.evaluate(() => navigator.clipboard.readText()) === expected03, 'VS-03: в буфере готовое сообщение');
  await capture(page03, 'vs-03-message-preview.png');

  for (const width of [375, 768, 1024, 1440]) {
    await page03.setViewportSize({ width, height: 900 });
    await page03.goto('http://127.0.0.1:7100/', { waitUntil: 'networkidle' });
    const dimensions = await page03.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
    check(dimensions.content <= dimensions.viewport, `VS-03 ${width}: нет горизонтальной прокрутки`);
    const targets = await page03.locator('#booking-form .choice-button').evaluateAll((buttons) => buttons.every((button) => button.getBoundingClientRect().height >= 44));
    check(targets, `VS-03 ${width}: кнопки выбора имеют высоту не менее 44 px`);
  }

  await page03.setViewportSize({ width: 375, height: 812 });
  await page03.goto('http://127.0.0.1:7100/', { waitUntil: 'networkidle' });
  check(await page03.locator('.header-booking').isVisible(), 'VS-03 mobile: кнопка «Записаться» видна в шапке');
  await page03.locator('.header-booking').click();
  await page03.waitForTimeout(900);
  const anchorState = await page03.evaluate(() => ({ hash: location.hash, y: scrollY, top: document.querySelector('#booking').getBoundingClientRect().top }));
  check(anchorState.hash === '#booking' && anchorState.y > 0 && Math.abs(anchorState.top) < 100, 'VS-03 mobile: якорь #booking прокручивает к форме');

  await page03.setViewportSize({ width: 1366, height: 768 });
  await page03.goto('http://127.0.0.1:7100/', { waitUntil: 'networkidle' });
  const compactCard = await page03.locator('#booking').boundingBox();
  check(compactCard.y >= 0 && compactCard.y + compactCard.height <= 768, 'VS-03: карточка помещается в первый экран 1366×768');
  await page03.close();

  const page02 = await context.newPage();
  watch(page02, 'VS-02');
  await page02.setViewportSize({ width: 1440, height: 900 });
  await page02.goto('http://127.0.0.1:7101/', { waitUntil: 'networkidle' });
  await settle(page02);
  const initial02 = await page02.evaluate(() => ({
    bookingTop: document.querySelector('#booking').getBoundingClientRect().top,
    heroPhotos: document.querySelectorAll('.hero img').length,
    formInsideHero: Boolean(document.querySelector('.hero form')),
    viewport: innerWidth,
    content: document.documentElement.scrollWidth
  }));
  check(initial02.bookingTop >= 900, 'VS-02: форма остаётся ниже первого экрана');
  check(initial02.heroPhotos > 0 && !initial02.formInsideHero, 'VS-02: на первом экране фото и кнопки, без формы');
  check(initial02.content <= initial02.viewport, 'VS-02: нет горизонтальной прокрутки');
  check(await page02.locator('#booking-form input, #booking-form select').count() === 0, 'VS-02: в форме нет ручного ввода и выпадающих списков');
  check(await page02.locator('#booking-form [data-choice="radius"]').count() === 7, 'VS-02: радиус выбирается кнопками');
  check(await page02.locator('#booking-result').isVisible(), 'VS-02: живое превью видно без отдельной отправки');
  await capture(page02, 'vs-02-first-screen.png');

  await page02.locator('[data-service="Балансировка"]').click();
  await page02.waitForTimeout(600);
  const service02 = choice(page02, 'service', 'Балансировка');
  check(await service02.getAttribute('aria-pressed') === 'true', 'VS-02: внешняя кнопка услуги выбирает чип в форме');
  const afterService02 = await page02.locator('#booking-result-text').innerText();
  check(afterService02.includes('Балансировка') && afterService02.includes('[день]'), 'VS-02: превью меняется сразу после выбора услуги');

  await page02.locator('[data-radius="R16"]').click();
  await page02.waitForTimeout(600);
  const radius02 = choice(page02, 'radius', 'R16');
  check(await radius02.getAttribute('aria-pressed') === 'true', 'VS-02: внешняя кнопка радиуса выбирает чип в форме');
  check((await page02.locator('#booking-result-text').innerText()).includes('Радиус колёс: R16.'), 'VS-02: радиус сразу попадает в сообщение');

  const day02 = page02.locator('#booking-form [data-choice="day"]').nth(1);
  const dayValue02 = await day02.getAttribute('data-value');
  await day02.click();
  check(await day02.getAttribute('aria-pressed') === 'true', 'VS-02: выбранный день подсвечивается');
  check((await page02.locator('#booking-result-text').innerText()).includes(dayValue02), 'VS-02: день сразу попадает в сообщение');
  check(await page02.locator('#copy-request').isDisabled(), 'VS-02: без времени сообщение ещё не готово');

  const time02 = choice(page02, 'time', '10:00');
  await time02.click();
  check(await time02.getAttribute('aria-pressed') === 'true', 'VS-02: выбранное время подсвечивается');
  const expected02 = `Здравствуйте! Хочу записаться на шиномонтаж: Балансировка, ${dayValue02} в 10:00.\nРадиус колёс: R16.`;
  check(await page02.locator('#booking-result-text').innerText() === expected02, 'VS-02: итоговый текст собран по образцу с радиусом');
  check(await page02.locator('#message-state').innerText() === 'Готово', 'VS-02: сообщение отмечено как готовое');
  check(await page02.locator('#copy-request').isEnabled(), 'VS-02: копирование доступно после полного выбора');
  await page02.locator('#copy-request').click();
  await page02.waitForFunction(() => document.getElementById('copy-status').textContent.length > 0);
  check(/скопировано/i.test(await page02.locator('#copy-status').innerText()), 'VS-02: копирование подтверждено');
  const clipboard02 = await page02.evaluate(() => navigator.clipboard.readText());
  check(clipboard02.replace(/\r\n/g, '\n') === expected02, 'VS-02: в буфере готовое сообщение');
  await page02.locator('#booking-result').scrollIntoViewIfNeeded();
  await page02.waitForTimeout(250);
  await capture(page02, 'vs-02-message-preview.png');

  for (const width of [375, 768, 1024, 1440]) {
    await page02.setViewportSize({ width, height: 900 });
    await page02.goto('http://127.0.0.1:7101/', { waitUntil: 'networkidle' });
    const dimensions = await page02.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
    check(dimensions.content <= dimensions.viewport, `VS-02 ${width}: нет горизонтальной прокрутки`);
    const targets = await page02.locator('#booking-form .choice-button').evaluateAll((buttons) => buttons.every((button) => button.getBoundingClientRect().height >= 44));
    check(targets, `VS-02 ${width}: кнопки выбора имеют высоту не менее 44 px`);
  }

  const brokenAnchors = await page02.evaluate(() => Array.from(document.querySelectorAll('a[href^="#"]'))
    .map((link) => link.getAttribute('href'))
    .filter((href) => href !== '#' && !document.getElementById(href.slice(1))));
  check(brokenAnchors.length === 0, 'VS-02: все внутренние якоря ведут к существующим блокам');
  await page02.close();

  check(report.errors.length === 0, 'Нет ошибок консоли');
  check(report.badResponses.length === 0, 'Нет ответов 404/500');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 3000);
    server.once('exit', () => { clearTimeout(timer); resolve(); });
  });
  await writeFile(path.join(here, 'report.json'), JSON.stringify(report, null, 2));
}

console.log(JSON.stringify({ checks: report.checks.length, failures: report.failures, errors: report.errors, badResponses: report.badResponses, screenshots: report.screenshots, serverLog }, null, 2));
if (report.failures.length) process.exitCode = 1;
