const menuButton = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
const booking = document.getElementById('booking');

function closeMenu(returnFocus = false) {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  mobileNav.hidden = true;
  document.body.classList.remove('menu-open');
  if (returnFocus) menuButton.focus();
}

if (menuButton && mobileNav) {
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !opening;
    document.body.classList.toggle('menu-open', opening);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) closeMenu(true);
  });

  document.addEventListener('click', (event) => {
    if (!mobileNav.hidden && !event.target.closest('.site-header')) closeMenu();
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('a[href="#booking"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    closeMenu();
    booking.scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });
    if (window.location.hash !== '#booking') history.pushState(null, '', '#booking');
  });
});

const form = document.getElementById('booking-form');
const dayChoices = document.getElementById('day-choices');
const resultText = document.getElementById('booking-result-text');
const messageState = document.getElementById('message-state');
const copyButton = document.getElementById('copy-request');
const copyStatus = document.getElementById('copy-status');
const selection = { service: '', day: '', time: '' };

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' });

function createDayButtons() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let offset = 0; offset < 4; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const formattedDate = dateFormatter.format(date);
    const weekday = weekdayFormatter.format(date);
    const specialLabel = offset === 0 ? 'Сегодня' : offset === 1 ? 'Завтра' : '';
    const value = offset === 0
      ? `сегодня, ${formattedDate}`
      : offset === 1
        ? `завтра, ${formattedDate}`
        : `${formattedDate}, ${weekday}`;

    const button = document.createElement('button');
    button.className = 'choice-button day-choice';
    button.type = 'button';
    button.dataset.choice = 'day';
    button.dataset.value = value;
    button.setAttribute('aria-pressed', 'false');

    const label = document.createElement('span');
    label.textContent = specialLabel || weekday;
    const detail = document.createElement('small');
    detail.textContent = formattedDate;
    button.append(label, detail);
    dayChoices.appendChild(button);
  }
}

function isReady() {
  return Boolean(selection.service && selection.day && selection.time);
}

function buildRequestText() {
  const service = selection.service || '[услуга]';
  const day = selection.day || '[день]';
  const time = selection.time || '[время]';
  return `Здравствуйте! Хочу записаться на шиномонтаж: ${service}, ${day} в ${time}.`;
}

function updatePreview() {
  const ready = isReady();
  const remaining = ['service', 'day', 'time'].filter((key) => !selection[key]).length;
  resultText.textContent = buildRequestText();
  messageState.textContent = ready ? 'Готово' : `Осталось: ${remaining}`;
  messageState.classList.toggle('is-ready', ready);
  copyButton.disabled = !ready;
  copyButton.textContent = 'Скопировать сообщение';
  copyStatus.textContent = '';
}

function selectChoice(choice, value) {
  selection[choice] = value;
  form.querySelectorAll(`[data-choice="${choice}"]`).forEach((button) => {
    const selected = button.dataset.value === value;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  updatePreview();
}

createDayButtons();
form.addEventListener('click', (event) => {
  const button = event.target.closest('[data-choice]');
  if (!button || !form.contains(button)) return;
  selectChoice(button.dataset.choice, button.dataset.value);
});
form.addEventListener('submit', (event) => event.preventDefault());
updatePreview();

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('copy_failed');
}

copyButton.addEventListener('click', async () => {
  if (!isReady()) return;
  try {
    await copyText(resultText.textContent);
    copyStatus.textContent = 'Сообщение скопировано. Осталось позвонить и подтвердить запись.';
    copyButton.textContent = 'Скопировано';
  } catch {
    copyStatus.textContent = 'Не удалось скопировать автоматически. Выделите текст выше вручную.';
  }
});
