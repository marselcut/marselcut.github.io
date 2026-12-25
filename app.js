import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { openMac, closeDemo } from './mac.js';
import { STAGES, processHtml, initProcess } from './process.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => still ? b : mix(b, a, Math.exp(-k * dt));
const local = id => id.startsWith('local-'); /* работа без YouTube: показываем только живой момент в ноутбуке */
const yt = id => 'https://www.youtube.com/watch?v=' + id;
const secsOf = d => d.split(':').reduce((a, x) => a * 60 + +x, 0);
const TG = 'https://t.me/marselcum', MAIL = 'bellatormars@icloud.com';

/* ---------- бобины: у каждого формата своя плёнка ----------
   h: высота кадра, base: тон плёнки (0 чёрная, 1 белая), pr: шаг перфорации, hole: полуширина, полувысота, скругление,
   low: перфорация только снизу, bolts: отверстия в сердечнике */
const LOOKS = {
  best: { h: 1, base: .045, pr: .1, hole: [.022, .03, .008], bolts: 1 },
  podcasts: { h: 1, base: .045, pr: .13, hole: [.033, .025, .01], bolts: 3 },
  longform: { h: 1, base: .045, pr: .078, hole: [.015, .03, .004], bolts: 5 },
  shorts: { h: 1.75, base: .93, pr: .21, hole: [.05, .024, .024], bolts: 1 },
  vlogs: { h: 1, base: .2, pr: .46, hole: [.075, .034, .012], low: 1, bolts: 4 },
  ai: { h: 1.2, base: .5, pr: .11, hole: [.024, .024, .001], bolts: 4 },
  motion: { h: .95, base: .045, pr: .15, hole: [.028, .028, .028], bolts: 6 },
  ads: { h: 1.1, base: .93, pr: .12, hole: [.026, .026, .026], bolts: 3 },
  science: { h: 1.75, base: .045, pr: .13, hole: [.03, .03, .012], bolts: 5 },
  gaming: { h: 1, base: .12, pr: .09, hole: [.018, .03, .008], bolts: 7 },
};
const EMPTY_LOOKS = [
  { h: .95, base: .045, pr: .15, hole: [.028, .028, .028], bolts: 6 },
  { h: 1.2, base: .5, pr: .11, hole: [.024, .024, .001], bolts: 4 },
  { h: 1.6, base: .93, pr: .13, hole: [.026, .026, .026], bolts: 3 },
  { h: .74, base: .045, pr: .06, hole: [.014, .02, .004], bolts: 8 },
];
if (EN) for (const f of FORMATS) { /* английская версия: названия, тексты и просмотры из lang.js */
  [f.name, f.text, f.role] = FORMATS_EN[f.id] || [f.name, f.text, f.role]; f.works = f.works.map(w => [w[0], ...(WORKS_EN[w[0]] || [w[1], w[2]]), w[3], w[4].replace(',', '.').replace(' млн', 'M').replace(' тыс.', 'K')]);
}
const items = [], reels = [];
{ /* бобина «Лучшее»: те же работы, но в общий счёт они не идут */
  const r = { k: 0, name: say(BEST.name), text: say(BEST.text), look: LOOKS.best, from: 0, n: BEST.ids.length, best: 1 }; reels.push(r);
  BEST.ids.forEach((id, i) => { const f = FORMATS.find(f => f.works.some(w => w[0] === id)), w = f.works.find(w => w[0] === id); items.push({ f, w, i, r, dur: secsOf(w[3]), ratio: f.vertical ? 9 / 16 : 16 / 9, group: r.name }); });
}
const addReel = (o, list) => { const r = { k: reels.length, from: items.length, n: list.length, ...o }; reels.push(r); list.forEach(([f, w], i) => items.push({ f, w, i, r, dur: secsOf(w[3]), ratio: f.vertical ? 9 / 16 : 16 / 9, group: r.name })); };
/* формат получает свою бобину с трёх работ, остальные лежат вместе в «Других форматах» */
const own = f => f.works.length > 2, rest = FORMATS.filter(f => !own(f));
for (const f of FORMATS.filter(own)) addReel({ name: f.name, text: f.text, price: f.price, look: LOOKS[f.id] || LOOKS.podcasts }, f.works.map(w => [f, w]));
if (rest.length) addReel({ name: say(OTHER.name), text: say(OTHER.text), look: LOOKS.motion, mixed: 1 }, rest.flatMap(f => f.works.map(w => [f, w])));
/* кто возвращается: каналы, у которых в портфолио три ролика и больше */
const REGULARS = (() => { const m = new Map(); for (const x of items) if (!x.r.best && x.w && !local(x.w[0])) { const n = x.w[2].replace(/ \d+$/, ''); m.set(n, (m.get(n) || 0) + 1); } return [...m].filter(c => c[1] > 2).sort((a, b) => b[1] - a[1]); })();
const DEMO = items.find(x => x.w?.[0] === '2lnO0Llc5eA');
const ALL = items.filter(x => !x.r.best).length, TOTAL = items.reduce((a, x) => a + (x.r.best ? 0 : x.dur), 0), HOURS = Math.floor(TOTAL / 3600);
if (SHOW_EMPTY) EMPTY.forEach((e, i) => { const r = { k: reels.length, name: e.name, text: e.text, look: EMPTY_LOOKS[i % 4], from: items.length, n: 0, empty: 1 }; reels.push(r); items.push({ e, i, r, dur: 0, ratio: e.ratio, group: 'Скоро' }); });
{ let t = 0; for (const x of items) { if (!x.i && x.r.k === 1) t = 0; x.start = t; t += x.dur; } }
const plural = n => EN ? n + (n === 1 ? ' video' : ' videos') : n + (n % 10 === 1 && n % 100 !== 11 ? ' работа' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? ' работы' : ' работ');
const rub = n => n.toLocaleString('ru-RU'), few = r => !r.empty && !r.best && r.n < 3; /* одну-две работы не считаем вслух */
const costOf = r => { const p = PRICES[r.price]; return !p ? say('Прайс-лист') : EN ? `$${p[4]}–${p[5]} ${say(p[1])}` : `${rub(p[2])}–${rub(p[3])} ₽ ${p[1]}`; };

/* ---------- страницы ---------- */
const line = (html, d) => `<span class="m"><span style="--d:${d}">${html}</span></span>`;
const PER = 30; /* сколько прокрутки (в % высоты экрана) на одну работу */
const pagesOf = r => {
  const beat = { id: 'reel' + r.k, r, vh: r.empty ? 100 : 85, beat: 1, empty: r.empty, cls: 'beat', html: `<h2>${line(esc(r.name), 0)}</h2><div class="row"><p>${line(esc(r.text), 1)}</p><div>${line(r.empty ? `<a class="btn" href="#contact">${EN ? 'Discuss a video like this' : 'Обсудить такой ролик'}</a>` : `${few(r) ? '' : `<span class="count">${plural(r.n)}</span>`}<button class="btn line" data-price>${costOf(r)}</button>`, 2)}</div></div>` };
  return r.empty ? [beat] : [beat, { id: 'film' + r.k, r, film: 1, show: r.best, vh: r.n * (r.best ? 60 : PER), cls: 'film', html: `${r.best ? '<div id="show" data-mac data-cut="1"></div>' : ''}<button class="step prev" data-step="-1" aria-label="${say('Предыдущий ролик')}"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><button class="step next" data-step="1" aria-label="${say('Следующий ролик')}"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button><div class="info"></div>` }];
};
const pages = [
  { id: 'top', vh: 105, cls: 'hero', html: `<h1>${line(`${say('Марсель')} <span class="br">${say('Митягин')}</span>`, 0)}</h1><div class="row"><p>${line(EN ? 'Video editor. I cut so that even an hour-long episode is worth finishing.' : 'Видеомонтажёр. Делаю так, чтобы даже часовой выпуск хотелось досмотреть.', 1)}</p><p>${line(EN ? `Podcasts, breakdowns, Shorts, ads and motion since 2019. ${ALL} videos, 49 million views on YouTube.` : `Подкасты, разборы, Shorts, реклама и моушн с 2019 года. ${plural(ALL)}, 49 млн просмотров на YouTube.`, 2)}</p><div class="go">${line(`<button id="hint">${EN ? 'See the best work' : 'Смотреть лучшее'}<svg viewBox="0 0 14 22" aria-hidden="true"><path d="M7 1v19M1.5 14.500 7 20l5.500-5.500"/></svg></button>`, 3)}${line(`<a class="btn" href="#contact">${EN ? 'Discuss a project' : 'Обсудить проект'}</a>`, 3)}</div></div>` },
  { id: 'lap', vh: 130, lap: 1, cls: 'lap', html: `<div class="half"><h2>${line(EN ? 'Look inside' : 'Монтаж', 0)}${line(EN ? 'the edit' : 'изнутри', 1)}</h2><p>${line(EN ? '“The full lore of Ermesovka”: over an hour of video and 1.39M views, taken apart layer by layer: cuts, titles, graphics, sound.' : '«Полный лор „Эрмесовки“»: больше часа видео и 1,39 млн просмотров, разложенные по слоям: склейки, титры, графика, звук.', 2)}</p><button class="btn" data-demo>${EN ? 'Open the timeline' : 'Открыть таймлайн'}</button><p class="sm">${EN ? 'Every video here has a button like this.' : 'Такая кнопка есть у каждого ролика.'}</p></div><div id="demo" data-demo></div>` },
  ...pagesOf(reels[0]),
  { id: 'shelf', vh: 130, cls: 'shelf', html: `<h2>${line(EN ? 'Work by format' : 'Работы по форматам', 0)}</h2><div id="tags">${reels.map(r => `<button data-k="${r.k}"><b>${esc(r.name)}</b><span>${r.empty ? (EN ? 'soon' : 'скоро') : few(r) ? '' : plural(r.n)}</span></button>`).join('')}</div>` },
  ...reels.slice(1).flatMap(pagesOf),
  { id: 'sum', vh: 150, after: 1, cls: 'sum', html: `<div class="half"><h2>${line(EN ? '49 million' : '49 млн', 0)}${line(EN ? 'views' : 'просмотров', 1)}</h2><dl>${(EN ? [[ALL + ' videos', 'in this portfolio'], ['13.4M', 'on a single 40-second Short'], [HOURS + ' hours', 'of finished video on these reels'], ['7 years', 'of editing, since 2019']] : [[plural(ALL), 'в этом портфолио'], ['13,4 млн', 'у одного Short на 40 секунд'], [HOURS + (HOURS % 10 === 1 && HOURS % 100 !== 11 ? ' час' : HOURS % 10 > 1 && HOURS % 10 < 5 && (HOURS % 100 < 10 || HOURS % 100 > 20) ? ' часа' : ' часов'), 'готового видео на этих бобинах'], ['7 лет', 'в монтаже, с 2019 года']]).map(([a, b], i) => `<div><dt>${line(a, 2 + i)}</dt><dd>${line(b, 2 + i)}</dd></div>`).join('')}</dl><p class="sm">${EN ? 'View counts as of December 2026.' : 'Просмотры на декабрь 2026 года.'}</p></div>` },
  { id: 'clients', vh: 130, after: 1, cls: 'sum clients', html: `<div class="half"><h2>${line(EN ? 'Clients' : 'Ко мне', 0)}${line(EN ? 'come back' : 'возвращаются', 1)}</h2><dl>${REGULARS.slice(0, 5).map(([n, c], i) => `<div><dt>${line(EN ? c + ' videos' : c + (c % 10 > 1 && c % 10 < 5 && (c < 10 || c > 20) ? ' ролика' : ' роликов'), 2 + i)}</dt><dd>${line(esc(n), 2 + i)}</dd></div>`).join('')}</dl><p class="sm">${EN ? 'Videos for each channel in this portfolio.' : 'Сколько роликов каждого канала есть в этом портфолио.'}</p></div>` },
  { id: 'process', vh: STAGES.length * 75, after: 1, cls: 'process', html: processHtml },
  { id: 'about', vh: 130, after: 1, cls: 'about', html: `<div class="half"><h2>${line(say('Обо мне'), 0)}</h2><p>${line(EN ? 'I’m Marsel. I trained as a doctor and specialised in cardiology. I taught myself video editing and have been doing it since 2019.' : 'Меня зовут Марсель. По образованию я врач, специализация кардиология. Монтажу научился сам и занимаюсь им с 2019 года.', 1)}</p><p>${line(EN ? 'I take a video through every stage: cut, sound, colour, motion graphics. For the routine I build my own Premiere Pro plugins with AI.' : 'Ролик веду целиком: нарезка, звук, цвет, моушн-графика. Для рутины делаю свои плагины к Premiere Pro с помощью ИИ.', 2)}</p><dl>${(EN ? [['Now', 'Editing Anton Nazarov’s channel, about one video a week'], ['Work in', 'Premiere Pro, After Effects, Photoshop, Audition'], ['Where', 'Remote, UTC+6, I adapt to your hours']] : [['Сейчас', 'Веду канал Антона Назарова, примерно ролик в неделю'], ['Работаю в', 'Premiere Pro, After Effects, Photoshop, Audition'], ['Где', 'Удалённо, UTC+6, подстраиваюсь под ваше время']]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="ways"><button class="btn" data-pdf>${say('Скачать PDF')}</button><button class="btn line" data-cv>${say('Открыть резюме')}</button></div></div><button class="desk" data-cv aria-label="${say('Открыть резюме')}"><img src="img/cv-${EN ? 'en' : 'ru'}.webp" alt="" width="1000" height="1414"></button>` },
  { id: 'contact', vh: 130, dark: 1, after: 1, cls: 'contact', html: `<div class="half"><h2>${line(EN ? 'Tell me about' : 'Напишите', 0)}${line(EN ? 'your project' : 'о своей задаче', 1)}</h2><p>${line(EN ? 'A link to your channel and a few words are enough. I’ll reply and suggest how to do it.' : 'Хватит ссылки на канал и пары слов. Отвечу и предложу, как сделать.', 2)}</p><div class="ways"><a class="btn" href="${TG}" target="_blank" rel="noopener">Telegram: @marselcum</a><a class="btn line" id="copy" href="mailto:${MAIL}?subject=${encodeURIComponent(EN ? 'Video editing' : 'Монтаж видео')}">${MAIL}</a></div><button class="btn line" id="openPrice" data-price>${say('Прайс-лист')}</button><p class="sm"><a href="https://t.me/marsel_editing" target="_blank" rel="noopener">${EN ? 'My Telegram channel about editing, in Russian' : 'Канал о монтаже в Telegram'}</a></p></div>` },
];
$('#track').innerHTML = pages.map(p => `<section id="${p.id}" style="height:${p.vh}vh"></section>`).join('');
$('#panels').innerHTML = pages.map(p => `<div class="panel ${p.cls}">${p.html}</div>`).join('');
const secs = $$('#track section'), panels = $$('.panel'), tags = $$('#tags button');
const pageOf = x => pages.findIndex(p => p.r === x.r && (p.film || p.empty));
/* по клику страница открывается сразу (cut: камера и плёнка тоже встают на место без пробега); плавно едем только к соседнему кадру */
let cut = false;
const jump = (y, smooth = true) => scrollTo({ top: y, behavior: still || !smooth ? 'instant' : 'smooth' }), open = y => { cut = true; jump(y, false); if (!still) $('#gl').animate([{ opacity: 0, offset: 0 }], { duration: 420, easing: 'ease-out' }); };
const goPage = (i, smooth) => (smooth ? jump : open)(secs[i].offsetTop + secs[i].offsetHeight / 2 - innerHeight / 2);
const LAP = pages.findIndex(p => p.lap), laptop = () => page === LAP || !!pages[page].show, demo = () => { clearTimeout(demoT); demoT = setTimeout(() => { if (laptop() && !$('#mac').open) page === LAP ? openMac(DEMO, $('#demo')) : openMac(items[item], $('#show')); }, 260); }, ABOUT = pages.findIndex(p => p.id === 'about'), PROC = pages.findIndex(p => p.id === 'process'), goStage = i => { const s = secs[PROC]; open(s.offsetTop + (i + .5) * s.offsetHeight / STAGES.length - innerHeight / 2); }, proc = initProcess(panels[PROC], goStage);
tags.forEach(b => b.onclick = () => goPage(pages.findIndex(p => p.beat && p.r.k === +b.dataset.k)));

/* ---------- лента внизу: камера (первая страница), полка, дальше плёнка каждого формата со своей бобинкой ----------
   ширина кадра = настоящая длительность ролика */
const groups = [...new Set(items.map(x => x.group))];
const wheel = (x, y, r, n = 5) => `<circle cx="${x}" cy="${y}" r="${r}"/>${Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n - 1.57; return `<circle class="h" cx="${(x + Math.cos(a) * r * .55).toFixed(1)}" cy="${(y + Math.sin(a) * r * .55).toFixed(1)}" r="${(r * .2).toFixed(1)}"/>`; }).join('')}<circle class="h" cx="${x}" cy="${y}" r="${(r * .1).toFixed(1)}"/>`;
const CAM = `<svg viewBox="0 0 56 48">${wheel(17, 12, 11)}${wheel(37, 14, 9)}<path d="M8 24h33a2 2 0 0 1 2 2v3l9-5v18l-9-5v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V26a2 2 0 0 1 2-2zM2 29h4v8H2z"/><path class="h" d="M12 30h12v2H12zM12 35h8v2h-8z"/></svg>`;
/* бобина лежит на диске, плёнка сходит с её бока: правый край мотка ровно по высоте ленты */
const spool = () => `<ellipse class="pl" cx="22" cy="40" rx="23" ry="6.4"/><path class="bd" d="M3 0V38A19 5 0 0 0 41 38V0z"/><path class="fr" d="M3 6.5A19 5 0 0 0 41 6.5V31.500A19 5 0 0 1 3 31.500z"/><path class="ln" d="M8.500 5V38M20 5V43M33 5V42"/><path class="pf" d="M3 3A19 5 0 0 0 41 3M3 35.500A19 5 0 0 0 41 35.500"/><path class="sh" d="M3 0V38A19 5 0 0 0 41 38V0z"/><ellipse class="tp" cx="22" cy="0" rx="19" ry="5"/><ellipse class="rg" cx="22" cy="0" rx="15.500" ry="4"/><ellipse class="rg" cx="22" cy="0" rx="12" ry="3"/><ellipse class="hb" cx="22" cy="0" rx="7.500" ry="2"/><ellipse class="tp" cx="22" cy="0" rx="2.200" ry=".7"/>`;
const LAPTOP = `<svg viewBox="0 0 58 48"><path d="M10 7h38a2.500 2.500 0 0 1 2.500 2.500V35h-43V9.500A2.500 2.500 0 0 1 10 7z"/><path class="h" d="M10.500 10h37v22h-37z"/><path d="M13 13h14v4H13zM29 13h9v4h-9zM17 19h9v4h-9zM28 19h16v4H28zM13 25h20v4H13zM35 25h9v4h-9z"/><path d="M34 11.500h2v19h-2z" fill="url(#gold)" stroke="#dcdddf" stroke-width=".8"/><path d="M1 36.500h56v1.500a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z"/></svg>`, REEL = `<svg viewBox="0 0 44 38" preserveAspectRatio="none">${spool()}</svg>`;
/* на ленте два набора: основные форматы и «Прочее», клик по его бобине меняет один на другой */
const MAIN = 9, setOf = g => groups.indexOf(g) < MAIN ? 0 : 1;
const TOG = s => { const l = items.filter(x => x.w && setOf(x.group) !== s).slice(0, 5), n = say(s ? 'Основные' : 'Прочее'); return `<button class="stop reel" data-set="${s}" data-tog="${n}" aria-label="${EN ? n + ' formats' : n + ' форматы'}">${REEL}</button><button class="strip rest" data-set="${s}" data-tog tabindex="-1" aria-hidden="true">${l.map(x => `<em style="background-image:url(img/${x.w[0]}-1.webp)"></em>`).join('')}</button>`; };
$('#clips').innerHTML = `<button class="stop" data-go="top" aria-label="${EN ? 'Marsel Mityagin, start' : 'Марсель Митягин, начало'}">${CAM}</button><button class="stop lapstop" data-go="lap" aria-label="${say('Монтаж изнутри')}">${LAPTOP}</button>` + TOG(1) + groups.map((g, q) => {
  const l = items.filter(x => x.group === g), sum = l.reduce((a, x) => a + (x.e ? 1500 : x.dur), 0);
  return `${q === MAIN ? TOG(0) : ''}<button class="stop reel" data-set="${setOf(g)}" data-g="${esc(g)}" data-go="${pages.find(p => p.beat && p.r === l[0].r).id}" aria-label="${esc(g)}">${REEL}</button><div class="strip" data-set="${setOf(g)}" style="flex-grow:${sum};--n:${l.length}">${l.map(x => `<i class="${x.e ? 'soon' : ''}" style="flex-grow:${x.e ? 1500 : x.dur}${x.w ? `;background-image:url(img/${x.w[0]}-1.webp)` : ''}"></i>`).join('')}</div>`;
}).join('');
const stops = $$('#clips .stop'); $('#names').innerHTML = stops.map((b, k) => `<button data-set="${b.dataset.set ?? ''}">${[say('Главная'), say('Монтаж изнутри')][k] ?? esc(b.dataset.g || b.dataset.tog)}</button>`).join('');
const clips = $$('#clips i'), names = $$('#names button'), headEl = $('#head'), tc = $('#tc');
let spans = [], stopAt = [], tlW = 1;
function measure() {
  tlW = $('#tl').clientWidth; const x0 = $('#tl').getBoundingClientRect().left; spans = clips.map(c => { const r = c.getBoundingClientRect(); return r.width ? [r.left - x0, r.width] : [-1e6, 0]; }); stopAt = stops.map(c => c.offsetWidth ? [c.offsetLeft, c.offsetWidth] : [-1e6, 0]);
  let edge = tlW; for (let k = names.length - 1; k >= 0; k--) { const n = names[k]; if (n.hidden) continue; const x = Math.min(stopAt[k][0], edge - n.offsetWidth); n.style.left = x + 'px'; edge = x - 14; }
}
let part = -1;
function swap(s, soft) { if (s === part) return; part = s; for (const e of $$('#clips [data-set], #names [data-set]')) e.hidden = e.dataset.set !== '' && +e.dataset.set !== s; measure(); if (soft && !still) for (const e of ['#clips', '#names']) $(e).animate([{ opacity: 0, transform: `translateX(${s ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,0,0,1)' }); }
const yOf = (i, f) => { const x = items[i], s = secs[pageOf(x)], q = x.w ? (x.i + f) / x.r.n : f; return s.offsetTop + clamp(q, .004, .996) * s.offsetHeight - innerHeight / 2; };
const goItem = i => { i = clamp(i, 0, items.length - 1); (pages[page].film && Math.abs(i - item) < 2 && items[i].r === items[item].r ? jump : open)(yOf(i, .5)); };
/* на шаг: внутри бобины к соседнему ролику, с края на соседнюю страницу */
const step = d => { const pg = pages[page], t = item + d, near = pages[page + d]; if (pg.film && items[t]?.r === pg.r) goItem(t); else if (pg.beat && d > 0 && !pg.empty) goItem(pg.r.from); else if (!pg.film && d < 0 && near?.film) goItem(near.r.from + near.r.n - 1); else if (near) goPage(page + d); };
const goStop = k => { if ('tog' in stops[k].dataset) return swap(1 - part, 1); const id = stops[k].dataset.go; id === 'top' ? open(0) : goPage(pages.findIndex(p => p.id === id)); };
names.forEach((n, k) => n.onclick = () => goStop(k)); stops.forEach((b, k) => b.onclick = () => goStop(k));
{
  let drag = false; const tl = $('#tl');
  const seek = e => {
    const x = e.clientX - tl.getBoundingClientRect().left, k = stopAt.findIndex(s => x >= s[0] - 4 && x < s[0] + s[1] + 1);
    if (k === 0 || x < 0) return jump(0, false); if (k > 0) { if (!stops[k].dataset.go) return; const s = $('#' + stops[k].dataset.go); return jump(s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, false); }
    let i = spans.findIndex(s => s[1] && x < s[0] + s[1] + 1); if (i < 0) i = spans.findLastIndex(s => s[1]); jump(yOf(i, clamp((x - spans[i][0]) / spans[i][1], .02, .98)), false);
  };
  tl.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; tl.setPointerCapture(e.pointerId); seek(e); open(scrollY); });
  tl.addEventListener('pointermove', e => { if (drag) seek(e); });
  for (const n of ['pointerup', 'pointercancel']) tl.addEventListener(n, () => drag = false);
}
addEventListener('keydown', e => {
  if ($('#mac').open || $('#price').open || $('#cv').open || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault(); const d = e.key === 'ArrowRight' ? 1 : -1, pg = pages[page];
  if (page === PROC) { const i = proc.stage + d; if (i < 0 || i >= STAGES.length) goPage(page + d); else goStage(i); } else if (pg.id === 'clients' && d > 0) goStage(0); else if (page === ABOUT) d > 0 ? goPage(page + 1) : goStage(STAGES.length - 1); else if (pg.id === 'contact') { if (d < 0) goPage(ABOUT); } else step(d);
});
document.addEventListener('click', e => { const st = e.target.closest('[data-step]'); if (st) step(+st.dataset.step); if (e.target.closest('[data-price]')) price.showModal(); if (e.target.closest('[data-shelf]')) goShelf(); if (e.target.closest('[data-mac]')) openMac(items[item]); if (e.target.closest('[data-demo]')) openMac(DEMO); if (e.target.closest('[data-cv]')) { cv.showModal(); cv.scrollTop = 0; } const pdf = e.target.closest('[data-pdf]'); if (pdf) savePdf(pdf); if (e.target.closest('a[href="#top"]')) { e.preventDefault(); open(0); } if (e.target.closest('a[href="#contact"]')) { e.preventDefault(); goPage(pages.length - 1); } });
const goShelf = () => goPage(pages.findIndex(p => p.id === 'shelf')); $('#openList').onclick = goShelf;
$('#openAbout').onclick = () => goPage(ABOUT); $('#openProc').onclick = () => goStage(0); $('#hint').onclick = () => goPage(pages.findIndex(p => p.beat));
// почта: открывается почтовая программа, адрес на всякий случай ещё и копируется
$('#copy').onclick = e => { const b = e.currentTarget; /* без https буфер закрыт, тогда копируем по-старому */ (navigator.clipboard ? navigator.clipboard.writeText(MAIL) : new Promise((ok, no) => { const t = document.createElement('textarea'); t.value = MAIL; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy') ? ok() : no(); t.remove(); })).then(() => { b.textContent = EN ? 'Address copied' : 'Адрес скопирован'; setTimeout(() => b.textContent = MAIL, 1800); }, () => {}); };
/* ---------- прайс-лист: цены в works.js, PRICES ---------- */
const price = $('#price');
$('#rows').innerHTML = PRICES.map(([n, unit, a, b, ua, ub]) => `<div><dt>${esc(say(n))}<small>${esc(say(unit))}</small></dt><dd>${EN ? (ua && ub ? `$${ua}–${ub}` : ua ? `from $${ua}` : 'on request') : a && b ? `от ${rub(a)} до ${rub(b)} ₽` : a ? `от ${rub(a)} ₽` : 'по запросу'}</dd></div>`).join('');
$('#closePrice').onclick = () => price.close();
price.onclick = e => { if (e.target === price || e.target.closest('a')) price.close(); };

/* ---------- резюме: окно и скачивание. Тексты в cv.js, PDF в папке cv\ ----------
   внутри Claude файл отдаёт его собственная функция (она недоступна гостям по ссылке), на обычном сайте работает простая ссылка */
const cv = $('#cv'), host = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
$('#cvBody').innerHTML = cvHtml(); $('#closeCv').onclick = () => cv.close(); cv.onclick = e => { if (e.target === cv) cv.close(); };
const pdfData = host && host.then(d => d && fetch('cv/' + CV.file).then(r => r.ok ? r.blob() : null)).catch(() => null);
host?.then(d => { if (!d) $$('[data-pdf]').forEach(b => { b.dataset.ask = 1; b.textContent = EN ? 'Ask for the PDF on Telegram' : 'Попросить PDF в Telegram'; }); });
async function savePdf(b) {
  if (b.dataset.ask || !host) { const a = document.createElement('a'); if (b.dataset.ask) { a.href = TG; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = 'cv/' + CV.file; a.download = CV.file; } a.click(); return; }
  try { const d = await host, data = await pdfData; if (!data) throw 0; await d.save({ filename: CV.file, data }); } catch (e) { if (e) return; b.textContent = EN ? 'Could not download' : 'Не получилось скачать'; setTimeout(() => b.textContent = say('Скачать PDF'), 2200); }
}

/* ---------- прокрутка → страница, бобина, работа, кадр ---------- */
let demoT = 0, page = -1, item = -1, sub = 0, prog = 0, tail = 0, since = 0;
/* страница ролика: низ чёрный, за лентой светлый стол. floorY: где начинается чёрное, лента вписывается между меню и этой линией */
let floorY = 0;
function fit() { const b = panels[page]?.querySelector('.info'); if (!b?.firstChild) return; floorY = b.getBoundingClientRect().top - (innerWidth > 860 ? 24 : 16); $('#floor').style.top = floorY + 'px'; $('#show').style.height = floorY - $('#show').offsetTop + 'px'; }
addEventListener('resize', fit); document.fonts.ready.then(() => fit());
function setItem(i) {
  item = i; const x = items[i], pg = pages[page];
  if (pg.film) {
    const box = panels[page].querySelector('.info');
    box.innerHTML = `<div><div class="meta"><b>${esc(x.group)}, ${x.i + 1} ${EN ? 'of' : 'из'} ${x.r.n}</b><span>${x.r.best || x.r.mixed ? esc(x.f.name) + ', ' : ''}${esc(x.w[2])}, ${esc(x.w[3])}</span><button data-shelf>${say('Все работы')}</button></div><h2 class="title">${esc(x.w[1])}</h2><p class="role"><span>${EN ? 'My part:' : 'Сделал:'}</span> ${esc(x.f.role)}</p></div><div class="right">${x.w[4] ? `<strong class="views">${esc(x.w[4])}<small>${EN ? 'views' : 'просмотров'}</small></strong>` : ''}<div class="acts"><button class="btn line" data-mac>${say('Таймлайн')}</button>${local(x.w[0]) ? '' : `<a class="btn" href="${yt(esc(x.w[0]))}">${EN ? 'Watch' : 'Смотреть'}<span> ${EN ? 'on' : 'на'} YouTube</span></a>`}</div></div>`;
    box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); fit();
  }
  swap(setOf(x.group), part >= 0);
  names.forEach((n, k) => { const on = k < 2 ? pg.id === ['top', 'lap'][k] : !!pg.r && stops[k].dataset.g === x.group; n.classList.toggle('on', on); stops[k].classList.toggle('on', on); });
  clips.forEach((c, k) => { c.classList.toggle('done', !!pg.after || !!pg.r && k < i || pg.id === 'shelf' && k < reels[0].n); c.classList.toggle('now', !!(pg.film || pg.empty) && k === i); });
}
function readScroll() {
  const y = scrollY + innerHeight / 2; let p = secs.findIndex(s => y < s.offsetTop + s.offsetHeight); if (p < 0) p = secs.length - 1;
  if (scrollY < 4) p = 0;
  prog = clamp((y - secs[p].offsetTop) / secs[p].offsetHeight, 0, .99999);
  const pg = pages[p], was = page, q = pg.film ? prog * pg.r.n : prog, i = pg.r ? pg.r.from + (pg.film ? Math.floor(q) : 0) : pg.after ? items.length - 1 : 0;
  sub = pg.film ? q - Math.floor(q) : pg.empty ? prog : 0;
  if (p !== page) { page = p; since = clock; panels.forEach((x, k) => { x.classList.toggle('up', k < p); x.classList.toggle('on', k === p); }); document.body.classList.toggle('dark', !!pg.dark); document.body.classList.toggle('hall', !!pg.film); document.body.classList.toggle('proc', p === PROC || p === ABOUT || laptop()); if (!laptop()) closeDemo(); if (p !== PROC) proc.leave(); const at = pg.id === 'top' ? 0 : p === PROC ? 2 : p === ABOUT ? 3 : pg.id === 'contact' ? 5 : pg.id === 'shelf' || pg.r ? 1 : -1; $$('header nav > *').forEach((b, k) => { b.classList.toggle('on', k === at); k === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
  if (i !== item || was !== page) { setItem(i); if (laptop()) demo(); }
  const a = secs[pages.findIndex(p => p.id === 'sum')].offsetTop; tail = clamp((y - a) / (document.body.scrollHeight - a));
}
let headX = 0;
const pad2 = n => String(Math.floor(n)).padStart(2, '0');
function drawHead(dt) {
  if (!spans.length) return;
  const x = items[item], pg = pages[page], mid = k => stopAt[k][0] + stopAt[k][1] / 2, k = pg.id === 'top' ? 0 : pg.lap ? 1 : pg.beat && !pg.empty ? stops.findIndex(b => b.dataset.g === x.group) : -1, away = pg.r && setOf(x.group) !== part;
  const tx = away ? mid(stops.findIndex(b => 'tog' in b.dataset && !b.hidden)) : pg.after ? tlW : k >= 0 ? mid(k) : pg.id === 'shelf' ? spans[reels[0].n - 1][0] + spans[reels[0].n - 1][1] : spans[item][0] + spans[item][1] * sub; headEl.style.opacity = k >= 0 && !away ? 0 : 1; /* на значке игла не нужна, его подсвечивает фонарик */
  headX = cut ? tx : damp(headX, tx, 14, dt); headEl.style.transform = `translateX(${headX.toFixed(1)}px)`; headEl.classList.toggle('flip', headX > tlW - 90);
  const s = pg.after ? TOTAL : pg.r ? x.start + x.dur * sub : pg.id === 'shelf' ? items[reels[0].n - 1].start + items[reels[0].n - 1].dur : 0; tc.textContent = `${pad2(s / 3600)}:${pad2(s / 60 % 60)}:${pad2(s % 60)}`;
}

/* ---------- монтажный стол ---------- */
let scene = null, clock = 0;
const srgb = h => { const n = parseInt(h, 16); return new T.Color((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
function build() {
  const cv = $('#gl'), gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.setClearColor(0, 0); gl.outputColorSpace = T.LinearSRGBColorSpace;
  const world = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .6, 140);
  let small = innerWidth <= 860;
  const LIGHT = srgb('dcdddf'), DARK = srgb('0d0d0e'), bg = { value: LIGHT.clone() }, near = { value: 4 };
  const tune = t => { t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t; };

  /* путь плёнки: прямой участок в окне, одна длинная дуга, намотка на бобину */
  const GAP = .07, M = .125, G = .95, PHI = .75, ARM = 4.27, DD = 0, A = (ARM - G) / PHI, R0 = .72, TH = .085;
  const vs = `attribute vec3 cell;uniform float c,H;uniform vec2 R;varying vec2 vUv;varying vec3 vC,vN,vP;varying float vS,vU,vZ,vY;
void main(){float s=position.x-c,a=abs(s),sg=s<0.?-1.:1.,r=s<0.?R.x:R.y,th=0.;vec2 p=vec2(a,0.);
const float G=${G.toFixed(4)},A=${A.toFixed(4)},F=${PHI.toFixed(4)},D=${DD.toFixed(4)},T=${TH.toFixed(4)};
if(a>G){vec2 p1=vec2(G+A*sin(F),-A*(1.-cos(F)));float q=a-G-A*F;
if(q<0.){th=(a-G)/A;p=vec2(G+A*sin(th),-A*(1.-cos(th)));}
else if(q<D){th=F;p=p1+q*vec2(cos(F),-sin(F));}
else{float w=q-D,k=sqrt(max(r*r-T*w/3.14159265,.01));vec2 o=p1+D*vec2(cos(F),-sin(F))-r*vec2(sin(F),cos(F));th=F+6.2831853*(r-k)/T;p=o+k*vec2(sin(th),cos(th));}}
vec3 n=vec3(sg*sin(th),0.,cos(th)),P=vec3(p.x*sg,position.y,p.y)-n*position.z;
vY=position.y;vUv=vec2(uv.x,position.y/H+.5);vC=cell;vS=s;vU=position.x;vN=cell.y>1.5?vec3(0.,1.,0.):cell.y>.5?-n:n;vec4 W=modelMatrix*vec4(P,1.),w=viewMatrix*W;vZ=-w.z;vP=cameraPosition-W.xyz;gl_Position=projectionMatrix*w;}`;
  const fs = `uniform sampler2D map,hi;uniform float hiN,near,H,base,pr,low;uniform vec2 on,grid;uniform vec3 bg,hole;varying vec2 vUv;varying vec3 vC,vN,vP;varying float vS,vU,vZ,vY;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 n=normalize(vN),v=normalize(vP),c=vec3(base);
if(vC.y>1.5)c=vec3(vC.z)*.9;
else{
 if(vC.y<.5){vec2 q=vUv;
  if(vC.x<-1.5)c=mix(c,vec3(base>.7?.74:base>.3?.32:.17),step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.));
  else if(vC.x<-.5)c=vec3(base>.7?.8:.5);
  vec2 cl=clamp(q,vec2(.004),vec2(.996));float sl=floor(max(vC.x,0.)+.5);
  vec3 t=texture2D(map,vec2((mod(sl,grid.x)+cl.x)/grid.x,(floor(sl/grid.x+.001)+1.-cl.y)/grid.y)).rgb,h=texture2D(hi,q).rgb;
  if(abs(sl-hiN)<.5)t=h;
  float k=step(on.x,vU)*step(vU,on.y);t=mix(vec3(dot(t,vec3(.3,.59,.11))*.86+.03),t,k);
  if(vC.x>-.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=t;}
 else c=vec3(base>.7?.8:base*.6+.07);
 float fw=fwidth(vU),e=H*.5+${(M / 2).toFixed(4)};vec2 d=vec2(mod(vU,pr)-pr*.5,(low>.5?-vY:abs(vY))-e);float ho=1.-smoothstep(-fw*.6,fw*.6,box(d,hole.xy,hole.z)),g=abs(dot(n,v));
 c=mix(c,bg*(base>.7?.55:.84),ho*(1.-smoothstep(pr*.25,pr*.6,fw))*smoothstep(.12,.3,g));c*=smoothstep(.02,.2,g);
 float l=.42+.58*clamp(dot(n,normalize(vec3(.12,.25,1.))),0.,1.),f=1.-smoothstep(.9,2.8,abs(vS));c*=mix(l,1.,f);
 c+=pow(clamp(dot(reflect(-normalize(vec3(.5,.55,.8)),n),v),0.,1.),26.)*.16*(1.-f);c+=pow(clamp(dot(reflect(-normalize(vec3(-.35,.5,.9)),n),v),0.,1.),5.)*.07*(1.-f);
}
c=mix(c,bg,smoothstep(near+6.,near+30.,vZ)*.7);gl_FragColor=vec4(c,1.);}`;
  const lam = hex => new T.ShaderMaterial({ uniforms: { k: { value: srgb(hex) }, bg, near }, vertexShader: 'varying vec3 n,e;varying float z;void main(){n=mat3(modelMatrix)*normal;vec4 q=modelMatrix*vec4(position,1.),w=viewMatrix*q;e=cameraPosition-q.xyz;z=-w.z;gl_Position=projectionMatrix*w;}', fragmentShader: `uniform vec3 k,bg;uniform float near;varying vec3 n,e;varying float z;void main(){vec3 N=normalize(n),V=normalize(e),L=normalize(vec3(-.3,1.,.6));
float d=dot(N,L)*.5+.5,l=.4+.55*d*d+.06*N.y,s=pow(max(dot(N,normalize(L+V)),0.),38.)*.3+pow(1.-max(dot(N,V),0.),4.)*.12;gl_FragColor=vec4(mix(min(k*l*1.06+s*(.35+k),vec3(1.)),bg,smoothstep(near+6.,near+30.,z)*.7),1.);}` });
  const steel = lam('b4b6ba'), black = lam('1c1c1e'), pale = lam('e6e7e9');
  /* золото сердечника: круговая шлифовка, два блика ходят по кругу вслед за камерой и временем */
  const glint = { value: .9 }, gold = new T.ShaderMaterial({ uniforms: { g: glint }, vertexShader: 'varying vec3 n,q,v;void main(){mat3 m=mat3(modelMatrix);n=m*normal;q=m*vec3(position.x,0.,position.z);vec4 w=modelMatrix*vec4(position,1.);v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform float g;varying vec3 n,q,v;
vec3 ramp(float x){vec3 c=mix(vec3(.66,.40,.04),vec3(.91,.64,.11),smoothstep(0.,.38,x));c=mix(c,vec3(1.,.82,.34),smoothstep(.34,.68,x));return mix(c,vec3(1.,.97,.82),smoothstep(.7,1.,x));}
float lit(vec3 t,vec3 e,vec3 l,float p){float h=dot(t,normalize(e+normalize(l)));return pow(max(0.,1.-h*h),p);}
void main(){vec3 N=normalize(n),e=normalize(v),t=normalize(vec3(-q.z,0.,q.x)+1e-5);float r=length(q),top=smoothstep(.55,.95,N.y);
float a=lit(t,e,vec3(cos(g)*1.6,.9,sin(g)*1.6),26.)+.7*lit(t,e,vec3(cos(g+2.2)*1.6,1.1,sin(g+2.2)*1.6),44.);
vec3 R=reflect(-e,N);float side=.3+.45*smoothstep(-.2,.7,R.y)+.6*pow(max(0.,sin(atan(R.z,R.x)*2.+g)),8.);
float ring=.035*sin(r*420.);float x=mix(side,.36+.62*a+ring,top);x+=.45*smoothstep(.25,.6,N.y)*(1.-smoothstep(.7,.95,N.y));
gl_FragColor=vec4(ramp(clamp(x,0.,1.)),1.);}` });
  const knob = (r, h) => new T.Mesh(new T.LatheGeometry([[r, -h / 2], [r, h / 2 - .035], [r - .012, h / 2 - .012], [r - .035, h / 2], [r * .42, h / 2], [r * .38, h / 2 - .03], [.0001, h / 2 - .03]].map(p => new T.Vector2(...p)), 48), gold);
  const shade = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 60, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); })();

  const leader = x => { const H = 720, W = Math.round(H * x.ratio), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#c9cacc'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#121213'; g.lineWidth = 4; const r = Math.min(W * .4, 260); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.fillStyle = '#c9cacc'; for (const k of [1, .88]) { g.beginPath(); g.arc(W / 2, H / 2, r * k, 0, 7); if (k === 1) g.fill(); g.stroke(); } g.fillStyle = '#121213'; g.font = `700 ${r * 1.5}px "Sofia Sans Extra Condensed",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(x.count); g.fillText(x.count, W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return c; };
  let done = 0, count = 0; const jobs = [], later = [], tick = () => { done++; $('#pct').textContent = Math.round(done / count * 100) + ' %'; };
  const fonts = document.fonts.load('700 100px "Sofia Sans Extra Condensed"', '1234').catch(() => {});

  const hits = [];
  const sets = reels.map(r => {
    const L = r.look, H = L.h, HALF = H / 2 + M, cells = [], mine = items.filter(x => x.r === r); let u = 0;
    const add = (w, o) => { const c = { a: u, w, mid: u + w / 2, slot: -1, ...o }; cells.push(c); u += w + GAP; return c; };
    /* заправка: до и после работ плёнка повторяет кадры этого же формата */
    const RW = mine[0].ratio * H, pad = n => { for (let i = 0; i < n; i++) add(RW, { slot: -2, pad: 1 }); };
    pad(Math.ceil(6.6 / (RW + GAP)));
    mine.forEach(x => { x.cells = (x.w ? [1, 2, 3] : [3, 2, 1]).map(n => add(x.ratio * H, { x, n })); });
    if (r.empty) while (u < 34) add(mine[0].ratio * H, { slot: -2 }); /* чистая плёнка: ждёт роликов */
    pad(Math.ceil(4.2 / (RW + GAP)));
    const LEN = u, shots = cells.filter(c => c.x), same = shots.filter(c => c.x.ratio === mine[0].ratio); shots.forEach((c, k) => { c.slot = k; }); if (!r.empty) cells.forEach((c, k) => { if (c.pad) c.slot = same[(k * 3 + 4) % same.length].slot; });

    const COL = Math.min(8, shots.length), ROW = Math.ceil(shots.length / COL), SW = small ? 320 : 512, SH = SW * 9 / 16, atlas = document.createElement('canvas');
    atlas.width = COL * SW; atlas.height = ROW * SH; const ag = atlas.getContext('2d'); ag.fillStyle = '#222'; ag.fillRect(0, 0, atlas.width, atlas.height);
    const tex = tune(new T.CanvasTexture(atlas)); tex.flipY = false;
    /* старт ждёт по одному кадру с ролика (он временно стоит и на месте двух других), остальные кадры догружаются уже при открытом сайте */
    const place = (c, src) => ag.drawImage(src, c.slot % COL * SW, Math.floor(c.slot / COL) * SH, SW, SH), pic = (c, put) => new Promise(ok => { const im = new Image(); im.onload = () => { put(im); ok(); }; im.onerror = () => ok(); im.src = `img/${c.x.w[0]}-${c.n}.webp`; });
    const lead = shots.filter(c => !c.x.w || c.n === 1); count += lead.length;
    jobs.push(Promise.all(lead.map(c => (c.x.w ? pic(c, im => c.x.cells.forEach(k => place(k, im))) : fonts.then(() => { c.art = leader({ ratio: c.x.ratio, count: c.n }); place(c, c.art); })).then(tick))).then(() => { tex.needsUpdate = true; }));
    later.push(() => Promise.all(shots.filter(c => c.x.w && c.n !== 1).map(c => pic(c, im => place(c, im)))).then(() => { tex.needsUpdate = true; }));

    /* лента с толщиной: лицо, изнанка, верхняя кромка */
    const P = [], U = [], C = [], X = [];
    cells.forEach((c, k) => {
      const n = Math.max(5, Math.round((c.w + GAP) / .045)), b0 = L.base, alt = c.x ? c.x.i % 2 : k % 2, tone = c.slot === -1 ? .72 : b0 > .7 ? (alt ? .95 : .7) : b0 > .3 ? (alt ? .62 : .45) : (alt ? .46 : .2);
      for (const face of [0, 1, 2]) for (let j = 0; j < n; j++) {
        const s0 = c.a - GAP / 2 + (c.w + GAP) * j / n, s1 = c.a - GAP / 2 + (c.w + GAP) * (j + 1) / n, o = .045;
        const quad = face === 0 ? [[s0, -HALF, 0], [s1, -HALF, 0], [s1, HALF, 0], [s0, HALF, 0]] : face === 1 ? [[s1, -HALF, o], [s0, -HALF, o], [s0, HALF, o], [s1, HALF, o]] : [[s0, HALF, 0], [s1, HALF, 0], [s1, HALF, o], [s0, HALF, o]];
        const b = P.length / 3; quad.forEach(([s, y, f]) => { P.push(s, y, f); U.push((s - c.a) / c.w, 0); C.push(c.slot, face, tone); }); X.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('cell', new T.Float32BufferAttribute(C, 3)); geo.setIndex(X);
    const uni = { map: { value: tex }, hi: { value: tex }, hiN: { value: -9 }, c: { value: 0 }, R: { value: new T.Vector2(R0, R0) }, H: { value: H }, base: { value: L.base }, pr: { value: L.pr }, low: { value: L.low ? 1 : 0 }, hole: { value: new T.Vector3(...L.hole) }, grid: { value: new T.Vector2(COL, ROW) }, on: { value: new T.Vector2(-99, -99) }, bg, near };
    const root = new T.Group(), film = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: uni, side: T.DoubleSide, vertexShader: vs, fragmentShader: fs })); film.frustumCulled = false; root.add(film); world.add(root);

    const RM = Math.sqrt(R0 * R0 + TH * LEN / Math.PI) + .26, light = L.base > .7;
    const plates = [-1, 1].map(sg => {
      const o = new T.Group(), spin = new T.Group(); o.add(spin); const put = (m, x, y, z) => { m.position.set(x, y, z); spin.add(m); return m; }, cyl = (r, h, m, s = 48, b = Math.min(h * .45, .05)) => { const q = [[1e-4, -h / 2]]; for (const v of [-1, 1]) for (let i = 0; i <= 6; i++) { const a = (v < 0 ? i - 6 : i) * Math.PI / 12; q.push([r - b + b * Math.cos(a), v * (h / 2 - b) + b * Math.sin(a)]); } q.push([1e-4, h / 2]); return new T.Mesh(new T.LatheGeometry(q.map(p => new T.Vector2(...p)), s), m); };
      put(cyl(RM, .11, steel, 128), 0, -HALF - .07, 0); put(cyl(R0 - .06, HALF * 2 - .06, light ? pale : black, 64), 0, 0, 0); put(knob(L.bolts === 1 ? .32 : .19, HALF * 2 + .22), 0, 0, 0);
      const nb = L.bolts; if (nb === 1) put(cyl(.42, .02, black), 0, HALF - .02, 0); else for (let i = 0; i < nb; i++) { const a = i * Math.PI * 2 / nb; put(cyl(Math.min(.14, .8 / nb), .05, light ? black : pale, 40), Math.cos(a) * .43, HALF - .025, Math.sin(a) * .43); }
      if (sg > 0) { const hit = new T.Mesh(new T.CylinderGeometry(RM, RM, HALF * 2 + .1, 24), steel); hit.visible = false; hit.userData.k = r.k; o.add(hit); hits.push(hit); }
      const sh = new T.Mesh(new T.PlaneGeometry(RM * 2.85, RM * 2.85), shade); sh.rotation.x = -Math.PI / 2; sh.position.set(.1, -HALF - .13, .14); o.add(sh); const ao = new T.Mesh(new T.PlaneGeometry(2, 2), shade); ao.rotation.x = -Math.PI / 2; ao.position.y = -HALF - .008; spin.add(ao); root.add(o); return { o, spin, sg, sh, ao };
    });
    const REST = -(ARM + 3.2);
    return { r, H, HALF, LEN, REST, RM, shots, uni, root, plates, c: REST, tau: 0, dock: 0, x: 0, z: 0, first: shots[0] };
  });

  let nameTop = .45; /* где начинается имя на первой странице, доля высоты экрана */
  function wind(s) {
    const len = [Math.max(0, s.c - ARM), Math.max(0, s.LEN - s.c - ARM)], rr = [];
    s.plates.forEach((p, k) => {
      const r = rr[k] = Math.sqrt(R0 * R0 + TH * len[k] / Math.PI), x = G + A * Math.sin(PHI) + DD * Math.cos(PHI) - r * Math.sin(PHI), z = -A * (1 - Math.cos(PHI)) - DD * Math.sin(PHI) - r * Math.cos(PHI);
      p.o.position.set(x * p.sg, 0, z); p.ao.scale.setScalar(Math.min(r * 1.5, s.RM - .04)); p.spin.rotation.y = -(k ? -1 : 1) * 2 * Math.PI * (r - R0) / TH;
      if (k) { s.x = x; s.z = z; } else { const up = (1 - s.dock) ** 3; p.o.visible = s.dock > 0; p.spin.position.y = up * 8; p.sh.scale.setScalar(Math.max(.001, 1 - up)); }
    });
    s.uni.R.value.set(rr[0], rr[1]); s.uni.c.value = s.c;
  }

  /* крупный кадр в окне */
  const loader = new T.TextureLoader(), big = new Map(); let sharpAt = '';
  function sharpen(s, c) {
    const key = n => s.r.k + ':' + n, me = key(c.slot);
    if (me !== sharpAt) { sharpAt = me; for (const n of [c.slot, c.slot + 1, c.slot - 1]) { const q = s.shots[n], id = key(n); if (!q || big.has(id)) continue; const o = { t: null }; big.set(id, o); if (q.art) o.t = tune(new T.CanvasTexture(q.art)); else loader.load(`img/${q.x.w[0]}-${q.n}.webp`, t => { if (big.get(id) === o) o.t = tune(t); else t.dispose(); }); } }
    const o = big.get(me); if (o?.t) { s.uni.hi.value = o.t; s.uni.hiN.value = c.slot; }
    if (big.size > 12) for (const [id, o] of big) { if (o.t && !id.startsWith(s.r.k + ':') || o.t && Math.abs(+id.split(':')[1] - c.slot) > 2) { for (const z of sets) if (z.uni.hi.value === o.t) { z.uni.hi.value = z.uni.map.value; z.uni.hiN.value = -9; } o.t.dispose(); big.delete(id); } }
  }

  /* расстановка на столе: змейкой, чтобы от бобины к бобине камера шла без скачков */
  const place = k => { const cols = small ? 2 : sets.length > 8 ? 5 : 4, row = Math.floor(k / cols), inRow = Math.min(cols, sets.length - row * cols), c = row % 2 ? inRow - 1 - k % cols : k % cols, rows = Math.ceil(sets.length / cols); return [(c - (inRow - 1) / 2) * (small ? 6.4 : 4.7), (row - (rows - 1) / 2) * 5.7]; }, FRONT = () => { const l = sets.map((_, k) => place(k)), z = Math.max(...l.map(p => p[1])); return l.filter(p => p[1] === z).sort((a, b) => a[0] - b[0])[0]; };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, K = Math.tan(15 * Math.PI / 180), V = (x, y, z) => new T.Vector3(x, y, z);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } });
  const BIG = Math.min(2, sets.length - 1);
  /* камера: f - центр стола, sp - насколько раздвинуты бобины */
  function shotFor(asp) {
    const pg = pages[page], wide = asp > 1 ? Math.max(1, 1.5 / asp) : 1;
    if (pg.id === 'top') { /* бобины всегда выше имени: чем ниже экран, тем дальше камера и выше кадр */ const fr = FRONT(), c = small ? fr : [0, fr[1]], m = 1 + clamp(.45 - nameTop, 0, .3) * (small ? 6 : 5), up = Math.max(small ? .15 : .17, .5 + (small ? .1 : .135) / m - nameTop + .015); return small ? { p: V(3.5, 8, 26).multiplyScalar(m), t: V(1.6, 0, 0), f: c, sp: 1, sy: up } : { p: V(-2.6 + mouse.x * .5, 5, 19).multiplyScalar(wide * m), t: V(0, 0, 0), f: c, sp: 1, sy: up }; }
    if (pg.id === 'shelf') return small ? { p: V(0, 51, 19).multiplyScalar(sets.length > 8 ? 1.36 : 1.22), t: V(0, 0, 0), f: [0, 0], sp: 1, sy: innerHeight < 740 ? -.015 : .005 } : { p: V(0, 31, 19.5).multiplyScalar(wide * 1.2), t: V(0, 0, 0), f: [0, 0], sp: 1, sy: .02, fov: 22 };
    if (pg.r) {
      const s = sets[pg.r.k], f = place(pg.r.k), z = s.HALF / .625; /* z: высокая плёнка или обычная */
      if (pg.beat) return small ? { p: V(3.2, 5.2, 12.5).multiplyScalar(1.45), t: V(.2, 0, -2), f, sp: 6.5, sy: .2 } : { p: V(2.4, 4.1, 10.6).multiplyScalar(wide * (.72 + .28 * z) * (innerHeight < 760 ? 1.08 : 1)), t: V(0, 0, -1.7), f, sp: 6.5, sy: .13 + .03 * (z - 1) + (innerHeight < 760 ? .03 : 0) };
      const H = innerHeight, top = small ? 66 : 74, low = (floorY || H * .7) - (small ? 14 : 18), part = Math.min(.55, (low - top) / H * .94), w = items[item].ratio * s.H * 1.1 / asp, h = Math.max(s.HALF * 2 / part, w), d = h / 2 / K; return { p: V(mouse.x * .35, d * .1 - mouse.y * .12, d), t: V(0, 0, 0), f, sp: 6.5, sy: .5 - (top + low) / 2 / H };
    }
    if (pg.id === 'sum') return small ? { p: V(3.4, 5, 15), t: V(0, 0, 0), f: place(BIG), sp: 2.6, sy: .27 } : { p: V(1.5, 2.6, 7.4), t: V(0, 0, 0), f: place(BIG), sp: 2.6, sx: .25, sy: .05 };
    if (pg.id === 'clients') return small ? { p: V(3.4, 5, 15).multiplyScalar(innerHeight < 740 ? 1.3 : 1.12), t: V(0, 0, 0), f: place(BIG + 1), sp: 2.6, sy: .27 } : { p: V(1.5, 2.6, 8.6), t: V(0, 0, 0), f: place(BIG + 1), sp: 2.6, sx: .25, sy: .05 };
    if (pg.lap || pg.id === 'process' || pg.id === 'about') return { p: V(0, small ? 58 : 27, .04), t: V(0, 0, 0), f: place(BIG), sp: 1.6, sx: small ? 0 : .25, sy: small ? .28 : .05, fov: 10 };
    return small ? { p: V(-5, 7, 21), t: V(0, 0, 0), f: FRONT(), sp: 2.6, sy: .23 } : { p: V(-4.6, 4.6, 11.6), t: V(.6, 0, 0), f: FRONT(), sp: 1, sx: .2, sy: .05 };
  }
  /* чёткость под силу видеокарты: если кадры выходят дольше 1/45 секунды, картинка рисуется мельче, пока не станет плавно */
  let ease = 1, slow = 0, seen = 0; const sharp = () => gl.setPixelRatio(Math.max(.8, (small ? Math.min(devicePixelRatio, 1.75) : clamp(devicePixelRatio, 1.5, 2)) * ease));
  function pace(ms) { if (ms > 250 || document.hidden) return; seen++; if (ms > 22) slow++; if (seen < 50) return; if (slow > 25 && ease > .5) { ease *= .82; sharp(); } seen = slow = 0; }
  function size() {
    const w = innerWidth, h = innerHeight; small = w <= 860; sharp(); gl.setSize(w, h, false); cam.aspect = w / h; measure(); nameTop = $('.hero h1').getBoundingClientRect().top / h;
  }
  addEventListener('resize', size); size(); document.fonts.ready.then(size);
  /* бобина под указателем: приподнимается, подписывается, по нажатию открывает свой формат */
  const ray = new T.Raycaster(), at2 = new T.Vector2(), tip = $('#tip'); let over = -1, ptr = null;
  const find = e => { const pg = pages[page]; if (pg.r || pg.lap || pg.id === 'process' || pg.id === 'about') return -1; at2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(at2, cam); const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.k : -1; };
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ptr = e; }); cv.addEventListener('pointerleave', () => { ptr = null; });
  cv.addEventListener('click', e => { const k = find(e); if (k >= 0) return goPage(pages.findIndex(p => p.beat && p.r.k === k)); if (!pages[page].film) return; const x = (e.clientX - innerWidth / 2) / innerWidth; if (Math.abs(x) < .27) (panels[page].querySelector('.info a') || panels[page].querySelector('[data-mac]')).click(); else step(Math.sign(x)); });

  const now = { p: V(-3, 6, 22), t: V(0, 0, 0), sx: 0, sy: 0, fov: 30, fx: 0, fz: 0, sp: 1, base: -.625 }, tmp = V(0, 0, 0); let first = true;
  function render(t, dt) {
    mouse.x = damp(mouse.x, mouse.tx, 4, dt); mouse.y = damp(mouse.y, mouse.ty, 4, dt);
    const pg = pages[page], cur = pg.r ? sets[pg.r.k] : null, x = items[item];
    over = ptr ? find(ptr) : -1; cv.style.cursor = pg.film || over >= 0 ? 'pointer' : ''; const tag = over >= 0 && pg.id !== 'shelf'; tip.classList.toggle('on', tag); if (tag) { const n = reels[over].name; if (tip.textContent !== n) tip.textContent = n; tip.style.transform = `translate(${ptr.clientX + 14}px,${ptr.clientY - 40}px)`; }
    const s = shotFor(cam.aspect), q = first || still || cut ? 1 : 1 - Math.exp(-(pg.film ? 4.2 : 3) * dt);
    now.p.lerp(s.p, q); now.t.lerp(s.t, q); now.sx = mix(now.sx, s.sx || 0, q); now.sy = mix(now.sy, s.sy, q); now.fov = mix(now.fov, s.fov || 30, q);
    now.fx = mix(now.fx, s.f[0], q); now.fz = mix(now.fz, s.f[1], q); now.sp = mix(now.sp, s.sp, q); now.base = mix(now.base, cur ? -cur.HALF : -.625, q);
    for (const z of sets) {
      const on = z === cur; z.tau = cut ? +on : damp(z.tau, on ? 1 : 0, 3.2, dt); if (cut) { z.dock = +on; if (!on) z.c = z.REST - tail * 4; z.uni.on.value.set(-99, -99); } if (!on && z.tau < .001) z.tau = 0;
      /* левую катушку ставят на стол до того, как до неё дойдёт плёнка, и убирают, когда плёнка с неё сошла */
      if (on) z.dock = still ? 1 : Math.min(1, z.dock + dt / .7); else if (z.c < ARM - .1) z.dock = still ? 0 : Math.max(0, z.dock - dt / .5);
      if (on) {
        /* плёнка идёт рывками, кадр за кадром, как в проекторе */
        const cell = pg.film ? x.cells[Math.min(2, Math.floor(sub * 3))] : pg.empty ? z.shots[Math.min(2, Math.floor(prog * 3))] : z.shots[still ? 0 : Math.floor(Math.max(0, t - since - .6) / 1.5) % Math.min(12, z.shots.length)];
        const tall = pg.film && x.ratio < 1, a = tall ? x.cells[0] : cell, b = tall ? x.cells[2] : cell, far = Math.abs(z.uni.on.value.x) > 90;
        z.c = cut ? cell.mid : damp(z.c, z.dock < 1 ? Math.min(cell.mid, ARM - .2) : cell.mid, 8 * mix(.35, 1, z.tau), dt); if (Math.abs(z.c - cell.mid) < .0004) z.c = cell.mid;
        z.uni.on.value.set(far ? a.a : damp(z.uni.on.value.x, a.a, 10, dt), far ? b.a + b.w : damp(z.uni.on.value.y, b.a + b.w, 10, dt)); sharpen(z, cell);
      } else { z.c = damp(z.c, z.REST - tail * 4, 3, dt); if (z.tau < .3) z.uni.on.value.set(-99, -99); }
      wind(z); z.up = damp(z.up || 0, z.r.k === over ? 1 : 0, 9, dt);
      const [gx, gz] = place(z.r.k); z.root.position.set((gx - now.fx) * now.sp - z.x * (1 - z.tau), now.base + z.HALF + z.up * .16, (gz - now.fz) * now.sp - z.z * (1 - z.tau));
    }
    const skip = cut; first = cut = false;
    cam.fov = now.fov; cam.position.copy(now.p); cam.lookAt(now.t); near.value = now.p.distanceTo(now.t);
    const w = innerWidth, h = innerHeight; cam.setViewOffset(w, h, -now.sx * w, now.sy * h, w, h); cam.updateMatrixWorld();
    const fade = still || skip ? 1 : 1 - Math.exp(-4.5 * dt); bg.value.lerp(pg.dark ? DARK : LIGHT, fade);
    if (pg.id === 'shelf') tags.forEach((b, k) => { const z = sets[k], [gx, gz] = place(k); tmp.set((gx - now.fx) * now.sp, now.base, (gz - now.fz) * now.sp + z.RM + .1).project(cam); b.style.transform = `translate(${((tmp.x + 1) / 2 * w).toFixed(1)}px,${((1 - tmp.y) / 2 * h).toFixed(1)}px) translateX(-50%)`; });
    glint.value = still ? .9 : t * .55 + now.p.x * .25; gl.render(world, cam);
  }
  return { render, pace, ready: Promise.all(jobs), rest: async () => { for (const f of later) await f(); } };
}

try { scene = build(); } catch (e) { console.error(e); document.body.classList.add('nogl'); addEventListener('resize', measure); }
document.fonts.ready.then(measure); measure(); $('#mac').addEventListener('close', demo); readScroll();
let was = 0;
function loop(n) { const ms = n - was, dt = Math.min(ms / 1000, .05); was = n; clock += dt; readScroll(); drawHead(dt); if (page === PROC) proc.draw(prog, dt); if (!document.querySelector('dialog[open]') && !(laptop() && clock - since > .7 && !cut)) { scene?.pace(ms); scene?.render(clock, dt); } requestAnimationFrame(loop); }
Promise.race([scene?.ready ?? 0, new Promise(r => setTimeout(r, 12000))]).then(() => { setTimeout(() => scene?.rest(), 600); requestAnimationFrame(n => { was = n; loop(n); $('#load').classList.add('done'); }); });
