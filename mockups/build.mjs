import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";

const ROOT = path.resolve("mockups");
const buildDir = path.join(process.env.USERPROFILE || process.env.HOME, ".vibe", "build");
const req = createRequire(path.join(buildDir, "package.json"));
const pw = req("playwright-core");
const sharp = req("sharp");
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";

const only = process.argv[2];
const activeSlugs = only ? only.split(",") : null;

const NICHES = [
  {
    slug: "shinmontazh",
    caption: "Сайт шиномонтажки",
    mockSub: "Тёмный лендинг автосервиса с онлайн-записью и прайсом",
    bg: "#23262b", ink: "#f6f7f9", soft: "#a3aab5", accent: "#f97316", glow: "rgba(249,115,22,.22)",
    photo: "new-shinmontazh.webp", imgPos: "45% center",
    site: {
      brand: "КОЛЕСО 24", icon: "wheel",
      menu: ["Услуги", "Цены", "Отзывы", "Контакты"], phone: "+7 (908) 905-10-79",
      badge: "Круглосуточно · Без очереди",
      h1: "Шиномонтаж 24/7 – запись за 30 минут",
      lead: "Переобувка, балансировка и ремонт проколов за 20–40 минут. Приезжайте по записи – мастер уже ждёт вас.",
      cta: "Записаться на шиномонтаж", secondary: "Смотреть цены",
      facts: ["Гарантия на работы", "Оплата картой", "Свой шинный склад"],
      cardTitle: "Ближайшее окно", cardText: "Сегодня в 18:30 · 20 минут",
      services: [["Переобувка R13–R16", "от 1 800 ₽"], ["Балансировка колёс", "от 300 ₽"], ["Ремонт прокола", "от 500 ₽"]],
      canvas: "#111418", surface: "#191d23", text: "#f3f4f6", muted: "#9ca3af", line: "#2a3038",
      primary: "#f97316", primaryInk: "#18100a", fontHead: "Unbounded", fontBody: "Manrope", headWeight: 600, dark: true
    }
  },
  {
    slug: "flowers",
    caption: "Лендинг по доставке цветов",
    mockSub: "Нежный дизайн магазина букетов с быстрым заказом",
    bg: "#faf2ef", ink: "#33272a", soft: "#6f5b60", accent: "#b85c6e", glow: "rgba(184,92,110,.14)",
    photo: "new-flowers.jpg", imgPos: "center 65%",
    site: {
      brand: "Флёр", icon: "flower",
      menu: ["Каталог", "Поводы", "Доставка", "Отзывы"], phone: "+7 (908) 905-10-79",
      badge: "Свежие цветы · Доставка по Москве",
      h1: "Доставка свежих букетов по Москве за 2 часа",
      lead: "Соберём букет под ваш повод и бюджет. Перед отправкой курьера пришлём фото готовой композиции.",
      cta: "Выбрать букет", secondary: "Собрать свой",
      facts: ["Фото перед доставкой", "Открытка в подарок", "Свежесть 7 дней"],
      cardTitle: "Букет дня", cardText: "Красные розы · 2 490 ₽",
      services: [["Розы и пионы", "от 2 490 ₽"], ["Авторские букеты", "от 3 200 ₽"], ["Цветы в коробке", "от 2 800 ₽"]],
      canvas: "#fffaf8", surface: "#ffffff", text: "#33272a", muted: "#7a686c", line: "#eadcd8",
      primary: "#b85c6e", primaryInk: "#ffffff", fontHead: "Playfair Display", fontBody: "Manrope", headWeight: 700, dark: false
    }
  },
  {
    slug: "trademark",
    caption: "Сайт по регистрации товарных знаков",
    mockSub: "Строгий сайт юридических услуг с проверкой названия",
    bg: "#f1f4f9", ink: "#0f2547", soft: "#4b5c78", accent: "#1d4ed8", glow: "rgba(29,78,216,.10)",
    photo: "new-trademark.jpg", imgPos: "center 65%",
    site: {
      brand: "ПатентБюро ®", icon: "shield",
      menu: ["Услуги", "Стоимость", "Этапы", "Кейсы"], phone: "+7 (908) 905-10-79",
      badge: "Сопровождение в Роспатенте",
      h1: "Регистрация товарного знака под ключ – от заявки до свидетельства",
      lead: "Проверим уникальность обозначения, подготовим документы и сопроводим заявку до получения свидетельства.",
      cta: "Проверить название бесплатно", secondary: "Стоимость услуг",
      facts: ["12 лет практики", "Договор и чек", "Отчёт каждый месяц"],
      cardTitle: "Экспресс-проверка", cardText: "Оценим риски отказа за 1 день",
      services: [["Проверка названия", "0 ₽"], ["Подача заявки", "от 15 000 ₽"], ["Сопровождение", "под ключ"]],
      canvas: "#f8fafc", surface: "#ffffff", text: "#0f2547", muted: "#52627a", line: "#dbe3ef",
      primary: "#163a6b", primaryInk: "#ffffff", fontHead: "Manrope", fontBody: "Manrope", headWeight: 800, dark: false
    }
  },
  {
    slug: "robotics",
    caption: "Сайт секции робототехники",
    mockSub: "Технологичный лендинг детского кружка с записью на пробный урок",
    bg: "#0b1426", ink: "#f0f6ff", soft: "#93a4c0", accent: "#22d3ee", glow: "rgba(34,211,238,.18)",
    photo: "new-robotics.png", imgPos: "center center", imgFit: "contain", imgBg: "#f7f9fc", crop: { left: 12, top: 22, width: 246, height: 256 },
    site: {
      brand: "РобоКласс", icon: "bot",
      menu: ["Программы", "Преподаватели", "Расписание", "Цены"], phone: "+7 (908) 905-10-79",
      badge: "Детям 6–14 лет · Группы до 8 человек",
      h1: "Робототехника для детей 6–14 лет – первое занятие бесплатно",
      lead: "Собираем механизмы из LEGO и программируем на Arduino. Развиваем логику и инженерное мышление.",
      cta: "Записаться на пробный урок", secondary: "Программы курса",
      facts: ["Опытные наставники", "Всё оборудование наше", "Рядом с метро"],
      cardTitle: "Пробный урок – 0 ₽", cardText: "Суббота и воскресенье · 90 минут",
      services: [["6–9 лет: LEGO", "механика"], ["10–14 лет: Arduino", "код и схемы"], ["Мини-группы", "до 8 детей"]],
      canvas: "#0d172b", surface: "#14233d", text: "#f0f6ff", muted: "#94a8c7", line: "#243a5c",
      primary: "#22d3ee", primaryInk: "#08202a", fontHead: "Unbounded", fontBody: "Manrope", headWeight: 600, dark: true
    }
  },
  {
    slug: "grooming",
    caption: "Сайт студии груминга",
    mockSub: "Тёплый лендинг салона для питомцев с онлайн-записью",
    bg: "#f7f1e8", ink: "#332a22", soft: "#746558", accent: "#a66a45", glow: "rgba(166,106,69,.14)",
    photo: "grooming-new.jpg", imgPos: "center 45%", heroFile: "grooming.jpg",
    site: {
      brand: "Лапа и Стиль", icon: "paw",
      menu: ["Услуги и цены", "Грумеры", "Отзывы", "Контакты"], phone: "+7 (908) 905-10-79",
      badge: "Забота без стресса · Безопасная косметика",
      h1: "Груминг собак и кошек – онлайн-запись и забота без стресса",
      lead: "Стрижка, мытьё и уход за шерстью в спокойном салоне. Опытные грумеры найдут подход к любому питомцу.",
      cta: "Записаться онлайн", secondary: "Услуги и цены",
      facts: ["Опыт от 5 лет", "Без наркоза", "Чай и вода для хвостатых"],
      cardTitle: "Стрижка от 1 500 ₽", cardText: "Займёт 1–1,5 часа · Фото после",
      services: [["Гигиеническая стрижка", "от 1 500 ₽"], ["Комплексный уход", "от 2 800 ₽"], ["Мытьё и сушка", "от 1 200 ₽"]],
      canvas: "#fdfaf5", surface: "#ffffff", text: "#332a22", muted: "#7a6c5f", line: "#e8dfd2",
      primary: "#9c6240", primaryInk: "#ffffff", fontHead: "Lora", fontBody: "Manrope", headWeight: 700, dark: false,
      contactsBlock: true, showcaseBlock: true, phoneHref: "tel:+79089051079",
      hours: "Ежедневно с 9:00 до 21:00", address: "Москва, ул. Лесная, д. 12", shortAddress: "Москва, ул. Лесная, 12"
    }
  }
].filter((n) => !activeSlugs || activeSlugs.includes(n.slug));

const ICONS = {
  wheel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.3 4.3M14.1 14.1l4.3 4.3M18.4 5.6l-4.3 4.3M9.9 14.1l-4.3 4.3"/></svg>`,
  flower: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 5 14 3 15 5.5S12 9.5 12 9.5ZM14.5 12c4.5-2 6.5 2 4 3S14.5 12 14.5 12ZM12 14.5c2 4.5-2 6.5-3 4s3-4 3-4ZM9.5 12c-4.5 2-6.5-2-4-3s4 3 4 3ZM10.2 10.2C6.5 7.5 9 4.5 11 6s-.8 4.2-.8 4.2ZM13.8 10.2c.8-4.7 4.5-2.7 4 .2s-4-.2-4-.2ZM13.8 13.8c4.5 2.2 2.2 5.5-.2 4.2s.2-4.2.2-4.2ZM10.2 13.8c-.8 4.7-4.5 2.7-4-.2s4 .2 4 .2Z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 4.8-3.4 7.8-8 9-4.6-1.2-8-4.2-8-9V6l8-3Z"/><path d="M8.5 12l2.3 2.3 4.7-4.7"/></svg>`,
  bot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 4h6M9 13h.01M15 13h.01M9 17h6M2 12v4M22 12v4"/></svg>`,
  paw: `<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="15.5" rx="4.5" ry="3.8"/><ellipse cx="6" cy="10" rx="2" ry="2.8" transform="rotate(-20 6 10)"/><ellipse cx="10" cy="7" rx="2" ry="2.8"/><ellipse cx="14" cy="7" rx="2" ry="2.8"/><ellipse cx="18" cy="10" rx="2" ry="2.8" transform="rotate(20 18 10)"/></svg>`
};

function fontCss() {
  const extra = fs.readFileSync(path.join(ROOT, "fonts", "extra-fonts.css"), "utf8").replace(/FONT_PATH/g, "fonts");
  return `
@font-face { font-family: 'Manrope'; font-style: normal; font-weight: 400 800; font-display: swap; src: url(fonts/manrope-cyrillic.woff2) format('woff2'); unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116; }
@font-face { font-family: 'Manrope'; font-style: normal; font-weight: 400 800; font-display: swap; src: url(fonts/manrope-latin.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'Unbounded'; font-style: normal; font-weight: 500 700; font-display: swap; src: url(fonts/unbounded-cyrillic.woff2) format('woff2'); unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116; }
@font-face { font-family: 'Unbounded'; font-style: normal; font-weight: 500 700; font-display: swap; src: url(fonts/unbounded-latin.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
${extra}`;
}

function siteHtml(n) {
  const s = n.site;
  const isSerif = s.fontHead === "Playfair Display" || s.fontHead === "Lora";
  const heroSize = s.fontHead === "Unbounded" ? "33px" : s.fontHead === "Lora" ? "41px" : isSerif ? "44px" : "38px";
  const mobSize = s.fontHead === "Unbounded" ? "21px" : isSerif ? "27px" : "26px";
  const cb = Boolean(s.contactsBlock);
  const phoneHref = s.phoneHref || "tel:+79089051079";
  const contactsCss = cb ? `
header, .nav { height: 56px; }
h1 { font-size: 35px; }
.hero { padding-top: 16px; padding-bottom: 14px; gap: 40px; }
.visual { height: 280px; }
.badge { margin-bottom: 12px; }
.lead { font-size: 15px; margin-bottom: 14px; }
.actions { margin-bottom: 12px; }
.services { padding-bottom: 12px; }
.svc { padding: 14px 20px; }
.contacts-section { padding: 6px 0 32px; scroll-margin-top: 16px; }
.contacts-card { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 20px 28px; display: flex; justify-content: space-between; align-items: center; gap: 28px; flex-wrap: wrap; box-shadow: 0 12px 32px rgba(51,42,34,.05); }
.contacts-kicker { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--primary); }
.contacts-card h2 { font-family: ${s.fontHead}, sans-serif; font-size: 22px; font-weight: ${s.headWeight}; line-height: 1.2; margin: 4px 0 8px; letter-spacing: -0.01em; }
.contacts-phone { display: inline-block; font-family: ${s.fontHead}, sans-serif; font-size: 32px; font-weight: 700; color: var(--text); text-decoration: none; line-height: 1.2; margin-bottom: 6px; transition: color .15s; }
.contacts-phone:hover { color: var(--primary); }
.contacts-hours { color: var(--primary); font-weight: 700; font-size: 14.5px; margin-bottom: 3px; }
.contacts-address { color: var(--muted); font-size: 14.5px; }
.contacts-actions { display: flex; flex-direction: column; gap: 10px; min-width: 250px; }
.messenger-btns { display: flex; gap: 10px; }
.msg-btn { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 10px 14px; border-radius: 10px; font-size: 14px; font-weight: 700; text-decoration: none; border: 1px solid var(--line); transition: transform .15s, box-shadow .15s; }
.msg-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(51,42,34,.08); }
.msg-btn svg { width: 17px; height: 17px; flex-shrink: 0; }
.msg-wa { background: #eaf7ee; color: #1f7a3d; border-color: #cdebd6; }
.msg-tg { background: #eaf3fb; color: #246b9e; border-color: #d2e5f5; }
.site-footer { border-top: 1px solid var(--line); padding: 22px 0; background: #f8f2e8; }
.footer-inner { display: flex; justify-content: space-between; align-items: center; gap: 14px 24px; flex-wrap: wrap; font-size: 14.5px; color: var(--muted); }
.footer-phone { font-weight: 800; color: var(--text); text-decoration: none; font-size: 16px; white-space: nowrap; }
.footer-phone:hover { color: var(--primary); }
.mobile-bar { display: none; }
.showcase-section { margin: 16px 0 64px; padding: 44px 48px; background: linear-gradient(135deg, #f5eadb 0%, #fbf7f0 100%); border: 1px solid var(--line); border-radius: 26px; display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 44px; align-items: center; overflow: hidden; }
.showcase-info h2 { font-family: ${s.fontHead}, sans-serif; font-size: 32px; font-weight: ${s.headWeight}; line-height: 1.18; margin: 14px 0; letter-spacing: -0.015em; }
.showcase-info > p { color: var(--muted); font-size: 16px; line-height: 1.55; margin-bottom: 22px; max-width: 500px; }
.showcase-list { list-style: none; display: grid; gap: 12px; margin-bottom: 22px; }
.showcase-list li { display: flex; align-items: center; gap: 11px; font-size: 15px; font-weight: 600; }
.showcase-check { width: 24px; height: 24px; border-radius: 50%; background: #ead9c6; color: var(--primary); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.showcase-check svg { width: 13px; height: 13px; }
.showcase-hint { font-size: 13px; color: var(--muted); font-style: italic; }
.showcase-phone-wrap { display: flex; justify-content: center; }
.phone-mockup { position: relative; width: 240px; height: 500px; background: #231c16; border-radius: 40px; padding: 10px; box-shadow: 0 28px 56px rgba(51,42,34,.22), inset 0 0 0 2px #4d4034; transform: rotate(2deg); transition: transform .3s ease; flex-shrink: 0; }
.phone-mockup:hover { transform: rotate(0deg); }
.phone-mockup-notch { position: absolute; top: 15px; left: 50%; transform: translateX(-50%); width: 76px; height: 20px; background: #231c16; border-radius: 12px; z-index: 3; }
.phone-mockup-status { height: 30px; border-radius: 28px 28px 0 0; background: #fdfaf5; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; font-size: 11px; font-weight: 700; color: #332a22; position: relative; z-index: 2; }
.phone-mockup-signal { font-size: 10px; color: #5c4f43; }
.phone-mockup-view { height: 450px; border-radius: 0 0 28px 28px; overflow: hidden; background: #fdfaf5; }
.phone-mockup-view img { display: block; width: 100%; height: auto; transition: transform 3.2s ease-in-out; }
.phone-mockup:hover .phone-mockup-view img { transform: translateY(-160px); }` : "";
  const contactsMobCss = cb ? `
  body { padding-bottom: 72px; }
  header, .nav { height: 56px; }
  .nav { gap: 8px; }
  .logo { font-size: 15px; gap: 6px; }
  .logo svg { width: 19px; height: 19px; }
  .phone { font-size: 12.5px; padding: 6px 10px; }
  .hero { padding-top: 16px; padding-bottom: 14px; gap: 14px; }
  .badge { margin-bottom: 10px; }
  h1 { font-size: 25px; margin-bottom: 10px; }
  .lead { font-size: 13.5px; margin-bottom: 14px; }
  .actions { margin-bottom: 12px; }
  .visual { height: 165px; }
  .visual img { object-position: center 40%; }
  .services { gap: 8px; padding-bottom: 14px; }
  .svc { padding: 10px 14px; }
  .svc b, .svc span { font-size: 13.5px; }
  .contacts-section { padding: 8px 0 36px; }
  .contacts-card { padding: 20px 18px; border-radius: 16px; gap: 16px; }
  .contacts-card h2 { font-size: 20px; margin: 4px 0 8px; }
  .contacts-phone { font-size: 27px; margin-bottom: 6px; }
  .contacts-actions { width: 100%; min-width: 0; }
  .showcase-section { grid-template-columns: 1fr; padding: 28px 20px; gap: 28px; margin: 8px 0 44px; border-radius: 20px; }
  .showcase-info h2 { font-size: 26px; margin: 12px 0; }
  .showcase-info > p { font-size: 15px; margin-bottom: 18px; }
  .showcase-list li { font-size: 14px; align-items: flex-start; }
  .showcase-hint { display: none; }
  .phone-mockup { transform: none; margin: 0 auto; }
  .phone-mockup:hover { transform: none; }
  .phone-mockup:hover .phone-mockup-view img { transform: none; }
  .footer-inner { flex-direction: column; align-items: flex-start; gap: 8px; }
  .mobile-bar { display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; gap: 10px; padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px)); background: rgba(253,250,245,.97); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-top: 1px solid var(--line); box-shadow: 0 -6px 20px rgba(51,42,34,.08); }
  .mobile-bar-btn { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 12px 10px; border-radius: 10px; font-size: 15px; font-weight: 700; line-height: 1.2; text-decoration: none; }
  .mobile-bar-btn svg { width: 17px; height: 17px; flex-shrink: 0; }
  .mobile-bar-call { background: var(--primary); color: var(--primary-ink); }
  .mobile-bar-book { background: var(--surface); color: var(--text); border: 1px solid var(--line); }` : "";
  const phoneSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>`;
  const contactsHtml = cb ? `
  <section class="contacts-section" id="contacts">
    <div class="contacts-card">
      <div class="contacts-main">
        <span class="contacts-kicker">Контакты</span>
        <h2>Запишитесь на уход за питомцем</h2>
        <a class="contacts-phone" href="${phoneHref}">${s.phone}</a>
        <p class="contacts-hours">${s.hours}</p>
        <p class="contacts-address">${s.address}</p>
      </div>
      <div class="contacts-actions">
        <a class="btn" href="${phoneHref}">Позвонить в салон</a>
        <div class="messenger-btns">
          <a class="msg-btn msg-wa" href="https://wa.me/79089051079" target="_blank" rel="noopener" aria-label="Написать Ринату в WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.1c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-3.4-1.1-5.6-4.5-5.8-4.7-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.2.3-.1.5.2.4.9 1.5 1.9 2.4 1.3 1.1 2.3 1.5 2.7 1.6.2.1.4.1.5-.1l.8-.9c.2-.2.4-.2.6-.1l2.1 1c.2.1.4.2.4.3.1.2.1.8-.2 1.4Z"/></svg>WhatsApp</a>
          <a class="msg-btn msg-tg" href="https://t.me/+79089051079" target="_blank" rel="noopener" aria-label="Написать Ринату в Telegram"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3L18.8 19c-.2 1-.8 1.2-1.7.8l-4.7-3.5-2.3 2.2c-.3.3-.5.4-.9.4l.3-4.8 8.7-7.9c.4-.3-.1-.5-.6-.2L7.2 12.6l-4.6-1.4c-1-.3-1-1 .2-1.5L20.5 3.2c.8-.3 1.5.2 1.4 1.1Z"/></svg>Telegram</a>
        </div>
      </div>
    </div>
  </section>` : "";
  const showcaseHtml = s.showcaseBlock ? `
  <section class="showcase-section" id="mobile">
    <div class="showcase-info">
      <span class="badge"><i></i>Мобильная версия</span>
      <h2>Адаптив под смартфон</h2>
      <p>С сайтом удобно записаться прямо с телефона: номер всегда на виду в шапке, а кнопки «Позвонить» и «Записаться» закреплены внизу экрана.</p>
      <ul class="showcase-list">
        <li><span class="showcase-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Звонок в один тап – ${s.phone}</li>
        <li><span class="showcase-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Крупные кнопки записи и понятный прайс</li>
        <li><span class="showcase-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Читаемые фото и контакты без горизонтального скролла</li>
      </ul>
      <span class="showcase-hint">Наведите курсор на смартфон, чтобы пролистать к контактам</span>
    </div>
    <div class="showcase-phone-wrap">
      <div class="phone-mockup">
        <div class="phone-mockup-notch"></div>
        <div class="phone-mockup-status"><span>9:41</span><span class="phone-mockup-signal">5G ▰</span></div>
        <div class="phone-mockup-view">
          <img src="./grooming-mobile-preview.jpg" alt="Мобильная версия сайта студии груминга на смартфоне" width="390" height="1080" loading="lazy" decoding="async">
        </div>
      </div>
    </div>
  </section>` : "";
  const footerHtml = cb ? `
<footer class="site-footer">
  <div class="container footer-inner">
    <span>© 2026 · ${s.brand} · Ринат</span>
    <span>${s.shortAddress}</span>
    <a class="footer-phone" href="${phoneHref}">${s.phone}</a>
  </div>
</footer>
<div class="mobile-bar">
  <a class="mobile-bar-btn mobile-bar-call" href="${phoneHref}">${phoneSvg}Позвонить</a>
  <a class="mobile-bar-btn mobile-bar-book" href="#contacts">Записаться</a>
</div>` : "";
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${n.caption}</title>
<style>
${fontCss()}
:root {
  --canvas: ${s.canvas}; --surface: ${s.surface}; --text: ${s.text}; --muted: ${s.muted};
  --line: ${s.line}; --primary: ${s.primary}; --primary-ink: ${s.primaryInk};
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--canvas); color: var(--text); font-family: ${s.fontBody}, sans-serif; font-size: 16px; line-height: 1.5; -webkit-font-smoothing: antialiased; }
.container { max-width: 1280px; margin: 0 auto; padding: 0 44px; }
header { height: 68px; border-bottom: 1px solid var(--line); }
.nav { height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.logo { display: flex; align-items: center; gap: 10px; font-family: ${s.fontHead}, sans-serif; font-weight: ${s.headWeight}; font-size: 18px; color: var(--text); text-decoration: none; white-space: nowrap; }
.logo svg { width: 25px; height: 25px; color: var(--primary); flex-shrink: 0; }
.menu { display: flex; gap: 26px; list-style: none; }
.menu a { color: var(--muted); text-decoration: none; font-size: 14.5px; font-weight: 500; }
.head-right { display: flex; align-items: center; gap: 18px; }
.phone { color: var(--text); text-decoration: none; font-weight: 700; font-size: 15px; white-space: nowrap; }
.head-btn { padding: 8px 17px; border-radius: 100px; border: 1px solid var(--line); background: var(--surface); color: var(--text); font-size: 13.5px; font-weight: 600; text-decoration: none; white-space: nowrap; }
.hero { display: grid; grid-template-columns: 1.06fr 0.94fr; gap: 52px; align-items: center; padding-top: 28px; padding-bottom: 26px; }
.badge { display: inline-flex; align-items: center; gap: 8px; padding: 5px 13px; border-radius: 100px; background: ${s.dark ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.035)"}; border: 1px solid var(--line); color: var(--primary); font-size: 12.5px; font-weight: 600; margin-bottom: 14px; }
.badge i { width: 7px; height: 7px; border-radius: 50%; background: var(--primary); }
h1 { font-family: ${s.fontHead}, sans-serif; font-weight: ${s.headWeight}; font-size: ${heroSize}; line-height: ${s.fontHead === "Unbounded" ? "1.2" : "1.12"}; letter-spacing: ${isSerif ? "-0.01em" : "-0.02em"}; margin-bottom: 14px; }
.lead { color: var(--muted); font-size: 16px; line-height: 1.5; max-width: 540px; margin-bottom: 20px; }
.actions { display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 14px 26px; border-radius: ${isSerif ? "10px" : "100px"}; background: var(--primary); color: var(--primary-ink); font-weight: 700; font-size: 15px; text-decoration: none; box-shadow: 0 10px 24px ${s.dark ? "rgba(0,0,0,.25)" : "rgba(0,0,0,.08)"}; white-space: nowrap; }
.btn-ghost { color: var(--text); font-weight: 600; font-size: 14.5px; text-decoration: none; border-bottom: 1px solid var(--line); padding-bottom: 2px; white-space: nowrap; }
.facts { display: flex; flex-wrap: wrap; gap: 14px; color: var(--muted); font-size: 13px; }
.facts span { display: inline-flex; align-items: center; gap: 6px; }
.facts svg { width: 15px; height: 15px; color: var(--primary); flex-shrink: 0; }
.visual { position: relative; height: 410px; }
.visual img { width: 100%; height: 100%; object-fit: ${n.imgFit || "cover"}; object-position: ${n.imgPos || "center"}; background: ${n.imgBg || "transparent"}; border-radius: ${isSerif ? "24px 24px 24px 80px" : "22px"}; display: block; box-shadow: 0 24px 50px rgba(0,0,0,${s.dark ? ".35" : ".10"}); }
.float-card { position: absolute; left: -22px; bottom: 24px; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 14px 18px; box-shadow: 0 16px 36px rgba(0,0,0,${s.dark ? ".35" : ".10"}); }
.float-card b { display: block; font-size: 15px; font-weight: 800; margin-bottom: 2px; }
.float-card span { font-size: 13px; color: var(--muted); }
.services { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding-bottom: 28px; }
.svc { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 18px 22px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.svc b { font-size: 15px; font-weight: 700; }
.svc span { color: var(--primary); font-weight: 800; font-size: 15px; white-space: nowrap; }
${contactsCss}
@media (max-width: 768px) {
  .container { padding: 0 20px; }
  header, .nav { height: 62px; }
  .menu, .head-btn { display: none; }
  .phone { font-size: 14px; padding: 7px 13px; border: 1px solid var(--line); border-radius: 100px; background: var(--surface); }
  .logo { font-size: 17px; }
  .logo svg { width: 22px; height: 22px; }
  .hero { grid-template-columns: 1fr; gap: 22px; padding-top: 22px; padding-bottom: 20px; }
  .badge { font-size: 11.5px; padding: 5px 11px; margin-bottom: 12px; }
  h1 { font-size: ${mobSize}; line-height: ${s.fontHead === "Unbounded" ? "1.2" : "1.16"}; margin-bottom: 12px; letter-spacing: -0.02em; }
  .lead { font-size: 14.5px; line-height: 1.48; margin-bottom: 18px; }
  .actions { flex-direction: column; align-items: stretch; gap: 12px; margin-bottom: 16px; }
  .btn { width: 100%; padding: 14px 20px; font-size: 15px; }
  .btn-ghost { display: none; }
  .facts { gap: 10px 14px; font-size: 12px; }
  .visual { height: 250px; }
  .visual img { border-radius: ${isSerif ? "18px 18px 18px 48px" : "16px"}; }
  .float-card { left: 12px; bottom: 12px; padding: 10px 14px; border-radius: 12px; }
  .float-card b { font-size: 13.5px; }
  .float-card span { font-size: 11.5px; }
  .services { grid-template-columns: 1fr; gap: 10px; }
${contactsMobCss}
}
</style></head><body>
<header><div class="container nav">
  <a class="logo" href="#">${ICONS[s.icon]}<span>${s.brand}</span></a>
  <ul class="menu">${s.menu.map((m) => `<li><a href="${cb && m === "Контакты" ? "#contacts" : "#"}">${m}</a></li>`).join("")}</ul>
  <div class="head-right"><a class="phone" href="${phoneHref}">${s.phone}</a><a class="head-btn" href="${cb ? "#contacts" : "#"}">Заказать звонок</a></div>
</div></header>
<main class="container">
  <section class="hero">
    <div>
      <div class="badge"><i></i>${s.badge}</div>
      <h1>${s.h1}</h1>
      <p class="lead">${s.lead}</p>
      <div class="actions"><a class="btn" href="${cb ? "#contacts" : "#"}">${s.cta}</a><a class="btn-ghost" href="#">${s.secondary}</a></div>
      <div class="facts">${s.facts.map((f) => `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>${f}</span>`).join("")}</div>
    </div>
    <div class="visual">
      <img src="${n.heroFile ? `./${n.heroFile}` : `assets/${n.photo && n.photo.endsWith(".png") ? "hero.png" : "hero.jpg"}`}" alt="${n.caption}">
      <div class="float-card"><b>${s.cardTitle}</b><span>${s.cardText}</span></div>
    </div>
  </section>
  <section class="services">${s.services.map(([t, p]) => `<div class="svc"><b>${t}</b><span>${p}</span></div>`).join("")}</section>
${contactsHtml}
${showcaseHtml}
</main>
${footerHtml}
</body></html>`;
}

// ---------- 1. Создаём папки сайтов ----------
for (const n of NICHES) {
  const dir = path.join(ROOT, "sites", n.slug);
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  fs.cpSync(path.join(ROOT, "fonts"), path.join(dir, "fonts"), { recursive: true });
  const photoName = n.photo || ({ shinmontazh: "shin.jpg", flowers: "flowers.jpg", trademark: "tm.jpg", robotics: "robot.jpg", grooming: "groom.jpg" }[n.slug]);
  const srcPhoto = path.join(ROOT, "photos", photoName);
  if (n.heroFile) {
    fs.copyFileSync(srcPhoto, path.join(dir, n.heroFile));
  } else if (n.crop) {
    await sharp(srcPhoto).extract(n.crop).png().toFile(path.join(dir, "assets", "hero.png"));
  } else if (photoName.endsWith(".png")) {
    fs.copyFileSync(srcPhoto, path.join(dir, "assets", "hero.png"));
  } else if (photoName.endsWith(".webp")) {
    await sharp(srcPhoto).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(path.join(dir, "assets", "hero.jpg"));
  } else {
    fs.copyFileSync(srcPhoto, path.join(dir, "assets", "hero.jpg"));
  }
  fs.writeFileSync(path.join(dir, "index.html"), siteHtml(n));
}

if (process.argv.includes("--html-only")) {
  console.log("HTML демо-сайтов обновлён без пересборки мокапов.");
  process.exit(0);
}

// ---------- 2. Статический сервер ----------
const mime = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", woff2: "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, "sites", decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, ""));
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, "index.html") : p;
  if (!f.startsWith(path.join(ROOT, "sites")) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": mime[path.extname(f).slice(1)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const browser = await pw.chromium.launch({ executablePath: chrome, headless: true });

async function shootSite(url, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width < 768, hasTouch: width < 768 });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const buf = await page.screenshot({ type: "png" });
  await ctx.close();
  return buf;
}

// ---------- 3. Композиция мокапа 1320×880 ----------
const W = 1320, H = 880;
const lapW = 710;
const lapX = 582, lapY = 100;
const lapScreenH = Math.round((lapW - 24) * 900 / 1440);
const deckD = Math.round(lapW * 0.42), deckA = 78, persp = Math.round(lapW * 4), deckM = -Math.round(lapW * 0.01), deckWp = lapW - 2 * deckM;
const deckZ = deckD * Math.sin(deckA * Math.PI / 180), deckS = persp / (persp - deckZ);
const deckHp = Math.round(deckD * Math.cos(deckA * Math.PI / 180) * deckS);
const keyRows = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2],
  [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.9],
  [2.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.4],
  [1, 1, 1, 1.3, 5.2, 1.3, 1, 1, 1, 1],
];
const keyboard = keyRows.map((r) => `<div class="krow">${r.map((k) => `<i style="flex:${k}"></i>`).join("")}</div>`).join("");

const phoneH = 460, phoneW = Math.round(phoneH * 390 / 844);
const phoneX = 532, phoneY = 390;
const scrW = phoneW - 18, sbH = Math.round(scrW * 47 / 390), sbFs = Math.max(8, Math.round(scrW * 0.042));
const islW = Math.round(scrW * 0.26), islH = Math.round(scrW * 0.072);

const statusIcons = (ink) => `<svg viewBox="0 0 66 12" height="${Math.round(sbFs * 0.95)}" fill="${ink}"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="4.5" y="6" width="3" height="6" rx=".8"/><rect x="9" y="3.5" width="3" height="8.5" rx=".8"/><rect x="13.5" y="1" width="3" height="11" rx=".8"/><path d="M29 2.2c2.9 0 5.5 1.1 7.4 3l-1.4 1.4A8.4 8.4 0 0 0 29 4.2a8.4 8.4 0 0 0-6 2.4l-1.4-1.4c1.9-1.9 4.5-3 7.4-3Zm0 3.6c1.9 0 3.6.7 4.9 2l-1.4 1.4A4.9 4.9 0 0 0 29 7.8c-1.4 0-2.6.5-3.5 1.4l-1.4-1.4c1.3-1.3 3-2 4.9-2Zm0 3.5c.9 0 1.7.4 2.3 1L29 12.6l-2.3-2.3c.6-.6 1.4-1 2.3-1Z"/><rect x="41.5" y=".8" width="20" height="10.4" rx="3" fill="none" stroke="${ink}" stroke-opacity=".45"/><rect x="43.3" y="2.6" width="14" height="6.8" rx="1.6"/><rect x="62.6" y="4" width="1.8" height="4" rx=".8" fill-opacity=".45"/></svg>`;

for (const n of NICHES) {
  const url = `${baseUrl}/${n.slug}/`;
  if (n.site.showcaseBlock) {
    n.site.showcaseBlock = false;
    fs.writeFileSync(path.join(ROOT, "sites", n.slug, "index.html"), siteHtml(n));
    const previewBuf = await shootSite(url, 390, 1080);
    await sharp(previewBuf).jpeg({ quality: 88 }).toFile(path.join(ROOT, "sites", n.slug, "grooming-mobile-preview.jpg"));
    n.site.showcaseBlock = true;
    fs.writeFileSync(path.join(ROOT, "sites", n.slug, "index.html"), siteHtml(n));
  }
  const desk = await shootSite(url, 1440, 900);
  const mob = await shootSite(url, 390, 844 - 47);

  const sbColor = n.site.canvas;
  const sbInk = n.site.dark ? "#f8fafc" : "#14171c";
  const rim = n.site.dark ? "#6e7682" : "#383d44";
  const dataUrl = (b) => `data:image/png;base64,${b.toString("base64")}`;
  const fontFamilyHead = n.site.fontHead === "Playfair Display" ? "'Playfair Display', Georgia, serif" : n.site.fontHead === "Lora" ? "'Lora', Georgia, serif" : "'Manrope', sans-serif";
  const mockTitleSize = n.caption.length > 28 ? "38px" : "46px";

  const page = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
${fontCss()}
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: ${n.bg}; font-family: 'Manrope', sans-serif; color: ${n.ink}; position: relative; }
.glow { position: absolute; inset: 0; background:
    radial-gradient(55% 65% at 76% 28%, ${n.glow}, transparent 72%),
    radial-gradient(45% 55% at 8% 88%, ${n.glow}, transparent 72%); }
.laptop { position: absolute; left: ${lapX}px; top: ${lapY}px; width: ${lapW}px; }
.laptop .screen { box-sizing: border-box; border: 12px solid #1c1e22; border-bottom-width: 18px; border-radius: 16px 16px 6px 6px; background: #1c1e22; overflow: hidden;
    box-shadow: 0 0 0 1.5px ${rim}, 0 30px 60px rgb(0 0 0 / .32), 0 8px 18px rgb(0 0 0 / .2); }
.laptop .screen img { display: block; width: 100%; height: ${lapScreenH}px; object-fit: cover; object-position: top; }
.laptop .hinge { height: 5px; margin: 0 1.5%; background: linear-gradient(#0d0e10, #2a2d31); }
.laptop .deckwrap { perspective: ${persp}px; perspective-origin: 50% 0; height: ${deckHp}px; margin: 0 ${deckM}px; }
.laptop .deck { height: ${deckD}px; transform-origin: 50% 0; transform: rotateX(${deckA}deg);
    background: linear-gradient(#626973, #454a52 60%, #363a40); border-radius: 0 0 ${Math.round(lapW * 0.03)}px ${Math.round(lapW * 0.03)}px;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.14);
    box-sizing: border-box; padding: ${Math.round(lapW * 0.02)}px ${Math.round(lapW * 0.11)}px 0; }
.laptop .kb { display: flex; flex-direction: column; gap: ${Math.round(lapW * 0.0045)}px; padding: ${Math.round(lapW * 0.005)}px; background: #1f2125; border-radius: 6px; }
.laptop .krow { display: flex; gap: ${Math.round(lapW * 0.0045)}px; height: ${Math.round(lapW * 0.034)}px; }
.laptop .krow i { display: block; background: linear-gradient(#141518, #0b0c0e); border-radius: 3px; box-shadow: inset 0 1px 0 rgb(255 255 255 / .06); }
.laptop .pad { width: 38%; height: ${Math.round(lapW * 0.13)}px; margin: ${Math.round(lapW * 0.016)}px auto 0; border-radius: 8px; background: linear-gradient(#4b5058, #3a3e44); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .25); }
.laptop .lip { height: ${Math.max(6, Math.round(lapW * 0.011))}px; margin: 0 ${Math.round(deckM - deckWp * (deckS - 1) / 2)}px; background: linear-gradient(#7a818a, #34373c); border-radius: 0 0 ${Math.round(lapW * 0.02)}px ${Math.round(lapW * 0.02)}px;
    box-shadow: 0 14px 28px rgb(0 0 0 / .28), 0 4px 8px rgb(0 0 0 / .2); position: relative; }
.laptop .lip::after { content: ""; position: absolute; left: 50%; top: 0; width: 13%; height: 45%; transform: translateX(-50%); background: #1a1c1f; border-radius: 0 0 6px 6px; }
.phone { position: absolute; left: ${phoneX}px; top: ${phoneY}px; width: ${phoneW}px; height: ${phoneH}px; box-sizing: border-box;
    border: 9px solid #1c1e22; border-radius: ${Math.round(phoneW * 0.13)}px; background: #1c1e22; overflow: hidden;
    box-shadow: 0 0 0 1.5px ${rim}, 0 30px 60px rgb(0 0 0 / .34), 0 6px 14px rgb(0 0 0 / .22); }
.phone .scr { display: flex; flex-direction: column; width: 100%; height: 100%; border-radius: ${Math.round(phoneW * 0.10)}px; overflow: hidden; background: ${sbColor}; }
.phone .sb { position: relative; flex: 0 0 ${sbH}px; display: flex; align-items: center; justify-content: space-between; padding: 0 ${Math.round(scrW * 0.085)}px 0 ${Math.round(scrW * 0.1)}px;
    font: 600 ${sbFs}px/1 -apple-system, "Segoe UI", system-ui, sans-serif; color: ${sbInk}; }
.phone .sb::after { content: ""; position: absolute; left: 50%; top: ${Math.round((sbH - islH) / 2)}px; width: ${islW}px; height: ${islH}px; transform: translateX(-50%); background: #0b0c0e; border-radius: ${islH}px; }
.phone img { display: block; width: 100%; flex: 1 1 auto; min-height: 0; object-fit: cover; object-position: top; }
.text { position: absolute; left: 64px; top: 148px; width: 440px; }
.text .sub { font-size: 12px; font-weight: 700; line-height: 1.4; letter-spacing: .11em; text-transform: uppercase; color: ${n.accent}; margin: 0 0 20px; white-space: nowrap; }
.text h1 { font-family: ${fontFamilyHead}; font-size: ${mockTitleSize}; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; margin: 0; color: ${n.ink}; }
.text .line { width: 58px; height: 4px; border-radius: 2px; background: ${n.accent}; margin: 28px 0 20px; }
.text .desc { font-size: 17px; line-height: 1.5; color: ${n.soft}; margin: 0; }
</style></head><body>
<div class="glow"></div>
<div class="laptop"><div class="screen"><img src="${dataUrl(desk)}" alt=""></div><div class="hinge"></div>
  <div class="deckwrap"><div class="deck"><div class="kb">${keyboard}</div><div class="pad"></div></div></div><div class="lip"></div></div>
<div class="phone"><div class="scr"><div class="sb"><span>9:41</span>${statusIcons(sbInk)}</div><img src="${dataUrl(mob)}" alt=""></div></div>
<div class="text"><p class="sub">Одностраничный сайт · Адаптив под телефон</p><h1>${n.caption}</h1><div class="line"></div><p class="desc">${n.mockSub}</p></div>
</body></html>`;

  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  await pg.setContent(page, { waitUntil: "networkidle" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(250);
  const out = path.join(ROOT, `mockup-${n.slug}.png`);
  await pg.screenshot({ path: out, type: "png" });
  await ctx.close();
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(`Готово: ${out} (1320×880, ${kb} КБ)`);
}

await browser.close();
server.close();
