/* ============================================================
   ДАННЫЕ — их удобно менять
   ============================================================ */

// Картины для блока «Случайный экспонат». right — номер верного ответа (0, 1 или 2).
// h и top подгоняют положение картины в рамке, at — где сначала стоит луч (из макета Figma).
// У каждой картины два файла: цветной (для луча) и «-dim» (в темноте).
const PAINTINGS = [
  { img: 'quiz-oak', color: 'lime', at: 0.735, h: 100, top: 0, title: '«Срубленный дуб»', by: 'Иван Шишкин.', museum: '', dim: { h: 100, top: 0 }, answers: ['Исаак Левитан', 'Иван Шишкин', 'Виктор Васнецов'], right: 1 },
  { img: 'quiz-morning', color: 'lime', at: 0.67, h: 121.89, top: -21.94, title: '«Утро в сосновом лесу»', by: 'Иван Шишкин и Константин Савицкий, 1889.', museum: 'Третьяковская галерея, Москва', answers: ['Исаак Левитан', 'Шишкин и Савицкий', 'Алексей Саврасов'], right: 1 },
  { img: 'quiz-wave', color: 'lime', at: 0.62, h: 122.42, top: -14.69, title: '«Девятый вал»', by: 'Иван Айвазовский, 1850.', museum: 'Русский музей, Санкт-Петербург', answers: ['Иван Айвазовский', 'Архип Куинджи', 'Алексей Боголюбов'], right: 0 },
  { img: 'quiz-morozova', color: 'lime', at: 0.679, h: 121.83, top: -12.18, title: '«Боярыня Морозова»', by: 'Василий Суриков, 1887.', museum: 'Третьяковская галерея, Москва', answers: ['Илья Репин', 'Виктор Васнецов', 'Василий Суриков'], right: 2 },
  { img: 'quiz-son', color: 'lime', at: 0.665, h: 146.19, top: -8.77, title: '«Возвращение блудного сына»', by: 'Рембрандт ван Рейн, около 1668.', museum: 'Эрмитаж, Санкт-Петербург', answers: ['Питер Пауль Рубенс', 'Рембрандт', 'Караваджо'], right: 1 },
  { img: 'quiz-barge', color: 'lime', at: 0.56, h: 149.56, top: -22.43, title: '«Бурлаки на Волге»', by: 'Илья Репин, 1870–1873.', museum: 'Русский музей, Санкт-Петербург', answers: ['Илья Репин', 'Василий Перов', 'Иван Крамской'], right: 0 },
  { img: 'quiz-bogatyrs', color: 'lime', at: 0.7, h: 118.78, top: 0, title: '«Богатыри»', by: 'Виктор Васнецов, 1881–1898.', museum: 'Третьяковская галерея, Москва', answers: ['Михаил Врубель', 'Николай Рерих', 'Виктор Васнецов'], right: 2 },
  { img: 'quiz-pompeii', color: 'lime', at: 0.66, h: 127.8, top: -19.17, title: '«Последний день Помпеи»', by: 'Карл Брюллов, 1833.', museum: 'Русский музей, Санкт-Петербург', answers: ['Фёдор Бруни', 'Карл Брюллов', 'Александр Иванов'], right: 1 },
];

// Список городов в форме «Напомнить о ночи»
const CITIES = ['Архангельск', 'Барнаул', 'Екатеринбург', 'Казань', 'Краснодар', 'Москва', 'Новосибирск', 'Омск', 'Санкт-Петербург'];

// Куда отправлять заявки из формы «Напомнить о ночи».
// Адрес формы из Formspree. Заявки приходят в ваш аккаунт.
const FORM_URL = 'https://formspree.io/f/mbgypdld';

/* ============================================================ */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const phone = matchMedia('(max-width: 899px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const norm = s => s.trim().toLowerCase().replace(/ё/g, 'е');

// один «пиксель макета» без учёта полосы прокрутки
function setUnit() {
  const w = root.clientWidth;
  root.style.setProperty('--u', (phone.matches ? Math.min(w / 390, 1.6) : w / 1440) + 'px');
}
setUnit();
addEventListener('resize', setUnit);

/* ---------- текст «О Ночи музеев» по строкам ---------- */
const leads = $$('.lead');
leads.forEach(p => { p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' '); });
function markLines() {
  leads.forEach(p => {
    let line = -1, last = -1;
    $$('span', p).forEach(s => {
      if (s.offsetTop !== last) { last = s.offsetTop; line++; }
      s.style.setProperty('--line', line);
    });
  });
}
document.fonts.ready.then(markLines);

/* ---------- запуск анимаций: когда видна четверть блока, один раз ---------- */
if (!calm) root.classList.add('js');

function onSeen(el, fn, share = .25) {
  const io = new IntersectionObserver(([e]) => {
    // очень высокие блоки: достаточно, чтобы они заняли четверть экрана
    if (e.intersectionRatio >= share || e.intersectionRect.height >= innerHeight * share) {
      io.disconnect();
      fn();
    }
  }, { threshold: [0, .05, .1, .15, .2, .25, .5] });
  io.observe(el);
}
document.fonts.ready.then(() => {
  $$('.anim').forEach(el => {
    const share = el.classList.contains('footer') && phone.matches ? .5 : .25;
    onSeen(el, () => {
      el.classList.add('in');
      if (el.matches('.stat')) countUp($('b', el));
      if (el.matches('.rubric')) { if (phone.matches) swapFont($('.cap', el)); }
      if (el.matches('.quiz')) { startQuiz(); preload(1); }
    }, share);
  });
});

// числа «год назад» считаются от нуля
function countUp(b) {
  if (calm) return;
  const end = +b.dataset.count, start = performance.now();
  const fmt = n => end > 9999 ? n.toLocaleString('ru-RU') : String(n);
  (function step(now) {
    const t = Math.min((now - start) / 1200, 1);
    b.textContent = fmt(Math.round(end * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

// первая буква рубрики быстро меняет три шрифта
async function swapFont(cap) {
  if (calm || cap.dataset.busy) return;
  cap.dataset.busy = 1;
  const img = $('img', cap), ch = cap.closest('h3').getAttribute('aria-label')[0];
  const span = document.createElement('span');
  cap.append(span);
  img.style.visibility = 'hidden';
  for (const f of ['font-serif', 'font-script', 'font-mono']) {
    span.className = 'swap ' + f;
    span.textContent = ch;
    await wait(100);
  }
  span.remove();
  img.style.visibility = '';
  delete cap.dataset.busy;
}
$$('.rubric h3').forEach(h => h.addEventListener('mouseenter', () => swapFont($('.cap', h))));

/* ---------- навигация: на телефоне получает фон после прокрутки ---------- */
const topbar = $('.topbar');
const onScroll = () => topbar.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- меню на телефоне ---------- */
const menu = $('#menu'), burger = $('.burger');
function toggleMenu(open) {
  menu.classList.toggle('open', open);
  menu.inert = !open;
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => toggleMenu(true));
$('.close', menu).addEventListener('click', () => toggleMenu(false));
$$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

/* ---------- поиск по городам ---------- */
const rays = $('.rays');
$('.search').addEventListener('input', e => {
  const q = norm(e.target.value);
  rays.classList.toggle('filtering', !!q);
  $$('.city', rays).forEach(c => c.classList.toggle('match', !!q && norm(c.dataset.city).startsWith(q)));
  const first = $('.match', rays);
  if (first && phone.matches) rays.scrollTo({ left: first.offsetLeft - 16 });
});

/* ---------- случайный экспонат ---------- */
const quiz = $('.quiz'), art = $('.art'), light = $('.light'), info = $('.info');
const HINT = 'Ведите луч по картине<br>и угадайте, кто её написал';
let current = 0, x = null, target = null, frame = 0, touched = false;

// положение луча: доля ширины картины (0…1) — его центр
function place(centreAt) {
  const w = phone.matches ? .328 : .246;
  const left = Math.max(0, Math.min(1 - w, centreAt - w / 2));
  light.style.setProperty('--l', left * 100 + '%');
  art.style.setProperty('--cx', (left + w * .5) * 100 + '%');
}
// луч мягко догоняет курсор (одинаково на любом экране, 60 или 120 кадров в секунду)
let last = 0;
function follow(now) {
  const dt = last ? Math.min(now - last, 50) : 16;
  last = now;
  x += (target - x) * (1 - Math.exp(-dt / 180));
  place(x);
  if (Math.abs(target - x) > .0005) frame = requestAnimationFrame(follow);
  else frame = last = 0;
}
function moveTo(t) {
  if (x === null) x = PAINTINGS[current].at;
  target = t;
  if (!frame) frame = requestAnimationFrame(follow);
}
function point(e) {
  if (quiz.classList.contains('solved')) return;
  if (e.pointerType !== 'mouse' && e.type === 'pointermove' && !e.buttons) return;
  touched = true;
  quiz.classList.remove('hinting');
  const r = art.getBoundingClientRect();
  moveTo((e.clientX - r.left) / r.width);
}
// на компьютере луч идёт за курсором по всему блоку, на телефоне — за пальцем по картине
quiz.addEventListener('pointermove', e => { if (!phone.matches || art.contains(e.target)) point(e); });
art.addEventListener('pointerdown', point);

function show(i) {
  const p = PAINTINGS[current = i];
  quiz.classList.remove('solved');
  quiz.style.setProperty('--beam', `var(--${p.color})`);
  const dim = $('.art-dim', art);
  dim.src = `assets/${p.img}-dim.webp`;
  $('.light img', art).src = `assets/${p.img}.webp`;
  [[dim, p.dim || p], [$('.light img', art), p]].forEach(([img, at]) => {
    img.style.height = at.h + '%';
    img.style.top = at.top + '%';
  });
  // луч встаёт на своё место для этой картины
  cancelAnimationFrame(frame);
  frame = last = 0;
  x = target = p.at;
  place(x);
  info.innerHTML = `<p>${HINT}</p>`;
  const box = $('.answers');
  box.innerHTML = '';
  p.answers.forEach((name, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.addEventListener('click', () => answer(b, n === p.right));
    box.append(b);
  });
}

function answer(button, correct) {
  if (quiz.classList.contains('solved')) return;
  if (navigator.vibrate) navigator.vibrate(correct ? 30 : [30, 50, 30]);
  if (!correct) {
    button.classList.remove('wrong');
    void button.offsetWidth; // перезапуск анимации
    button.classList.add('wrong');
    return;
  }
  const p = PAINTINGS[current];
  button.classList.add('right');
  button.insertAdjacentHTML('beforeend', '<img src="assets/check.svg" alt="верно">');
  quiz.classList.remove('hinting');
  quiz.classList.add('solved');
  info.innerHTML = `<h3>${p.title}</h3><p>${p.by}<br>${p.museum}</p>`;
}

// подсказка: луч один раз плавно проезжает вправо, влево и возвращается
function hint() {
  touched = false;
  setTimeout(() => {
    if (calm || touched || quiz.classList.contains('solved')) return;
    const p = PAINTINGS[current];
    const path = [p.at, .9, .45, p.at], part = 900, start = performance.now();
    quiz.classList.add('hinting');
    (function step(now) {
      if (touched || PAINTINGS[current] !== p) return quiz.classList.remove('hinting');
      const t = Math.min(Math.max(now - start, 0) / (part * 3), 1) * 3;
      const i = Math.min(Math.floor(t), 2);
      const ease = (1 - Math.cos(Math.PI * (t - i))) / 2;
      x = target = path[i] + (path[i + 1] - path[i]) * ease;
      place(x);
      if (t < 3) requestAnimationFrame(step);
      else quiz.classList.remove('hinting');
    })(start);
  }, 500);
}
async function startQuiz() {
  quiz.classList.add('dropping');
  await wait(1100);
  quiz.classList.remove('dropping');
  hint();
}

let changing = false;
$('.next').addEventListener('click', async () => {
  if (changing) return;
  changing = true;
  quiz.classList.add('leaving', 'dropping');
  const next = (current + 1) % PAINTINGS.length;
  const loaded = preload(next); // новая картина появляется только загруженной
  await wait(700);
  await loaded;
  show(next);
  quiz.classList.remove('leaving');
  await wait(1100);
  quiz.classList.remove('dropping');
  changing = false;
  preload((current + 1) % PAINTINGS.length);
});
function preload(i) {
  return Promise.all(['-dim', ''].map(end => {
    const img = new Image();
    img.src = `assets/${PAINTINGS[i].img}${end}.webp`;
    return img.decode().catch(() => {});
  }));
}
show(0);

/* ---------- вопросы: открыт только один ---------- */
$$('.qa button').forEach(button => button.addEventListener('click', async () => {
  const item = button.parentElement, open = !item.classList.contains('open');
  $$('.qa').forEach(q => {
    q.classList.toggle('open', q === item && open);
    $('button', q).setAttribute('aria-expanded', q === item && open);
  });
  if (open && phone.matches) {
    await wait(380);
    if (item.getBoundingClientRect().bottom > innerHeight) item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}));

/* ---------- напомнить о ночи ---------- */
const form = $('.remind form'), city = form.elements.city, sheetSearch = $('.sheet-search');
const dropdown = $('.dropdown'), options = $('ul', dropdown), send = $('.send');

function renderCities(q = '') {
  const found = CITIES.filter(c => norm(c).startsWith(norm(q)));
  options.innerHTML = found.map(c => `<li role="option" class="${c === city.value ? 'selected' : ''}">${c}</li>`).join('');
  dropdown.classList.toggle('none', !found.length);
}
function choosing(open) {
  form.classList.toggle('choosing', open);
  city.setAttribute('aria-expanded', open);
  city.readOnly = phone.matches;
  city.placeholder = open && !phone.matches ? 'Введите город' : 'Город';
  dropdown.style.transform = '';
  if (phone.matches) document.body.style.overflow = open ? 'hidden' : '';
}
city.readOnly = phone.matches;
function openList() { sheetSearch.value = ''; renderCities(); choosing(true); }
city.addEventListener('click', openList);
city.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || (e.key === 'Enter' && phone.matches)) { e.preventDefault(); openList(); } });
city.addEventListener('input', () => { renderCities(city.value); form.classList.add('choosing'); });
sheetSearch.addEventListener('input', () => renderCities(sheetSearch.value));
options.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  city.value = li.textContent;
  resetForm();
  if (phone.matches) renderCities(sheetSearch.value); else choosing(false);
});
$('.done').addEventListener('click', () => choosing(false));
$('.backdrop').addEventListener('click', () => choosing(false));
addEventListener('pointerdown', e => {
  if (!phone.matches && !e.target.closest('.select, .dropdown')) choosing(false);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') { choosing(false); toggleMenu(false); }
});
// шторку можно смахнуть вниз
let startY = null;
for (const handle of [$('.grip'), $('.sheet-title')]) {
  handle.addEventListener('pointerdown', e => { startY = e.clientY; handle.setPointerCapture(e.pointerId); dropdown.style.transition = 'none'; });
  handle.addEventListener('pointermove', e => { if (startY !== null) dropdown.style.transform = `translateY(${Math.max(0, e.clientY - startY)}px)`; });
  handle.addEventListener('pointerup', e => {
    const far = e.clientY - startY > 80;
    startY = null;
    dropdown.style.transition = dropdown.style.transform = '';
    if (far) choosing(false);
  });
}

/* ---------- отправка формы ---------- */
const errorText = $('.error', form);
let sending = false;
function fail(message, field) {
  errorText.textContent = message;
  form.classList.add('invalid');
  form.classList.toggle('bad-email', field === form.elements.email);
  if (field) field.focus();
}
function resetForm() {
  form.classList.remove('invalid', 'bad-email');
  send.textContent = 'Напомнить';
  send.classList.remove('sent');
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending || send.classList.contains('sent')) return;
  resetForm();
  const email = form.elements.email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return fail('Проверьте адрес почты', email);
  if (!FORM_URL) return fail('Форма пока не подключена');
  sending = true;
  send.textContent = 'Отправляем…';
  try {
    const response = await fetch(FORM_URL, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(response.status);
    send.textContent = 'Готово';
    send.classList.add('sent');
  } catch {
    send.textContent = 'Напомнить';
    fail('Не отправилось, попробуйте ещё раз');
  }
  sending = false;
});
form.elements.email.addEventListener('input', resetForm);

/* ---------- почта копируется по клику (на компьютере) ---------- */
$('.mail').addEventListener('click', async e => {
  if (phone.matches || !navigator.clipboard) return; // откроется письмо
  e.preventDefault();
  const a = e.currentTarget;
  try { await navigator.clipboard.writeText('pro@team.culture.ru'); }
  catch { location.href = a.href; return; }
  a.classList.add('copied');
  setTimeout(() => a.classList.remove('copied'), 1500);
});
