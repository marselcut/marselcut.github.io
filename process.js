/* «Процесс работы»: ноутбук, на экране которого по этапам разыгрывается заказ. Экран рисуется на canvas 960×600 */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const STAGES = [
  { t: 'Разговор', p: 'Начинаем с переписки или созвона. Выясняю, о чём канал, кто его смотрит и зачем нужен этот ролик. Разбираем примеры, которые вам нравятся: темп, графика, настроение.', a: 'Ссылка на канал, примеры, срок и бюджет', b: 'Понятная задача, одинаковая для обоих', len: 9 },
  { t: 'Исходники', p: 'Скачиваю материал из вашего облака и сразу проверяю, что всё открывается. Раскладываю по папкам, синхронизирую камеры со звуком. Если чего-то не хватает, говорю до начала монтажа.', a: 'Видео со всех камер, звук, логотип', b: 'Собранный проект, в котором ничего не потеряно', len: 8 },
  { t: 'Нарезка', p: 'Отсматриваю всё целиком и выбираю лучшие дубли. Убираю повторы, оговорки и пустые паузы, потом переключаю камеры по речи. На этом этапе решается, досмотрят ли ролик: сильное начало, порядок мыслей, темп.', a: 'Моменты, которые точно должны остаться', b: 'История без лишнего', len: 8.5 },
  { t: 'Звук', p: 'Чищу голос от шума, выравниваю громкость между спикерами. Подбираю музыку под настроение и приглушаю её под речью. Эффекты ставлю на действие в кадре, а не для фона.', a: 'Пожелания по музыке, если они есть', b: 'Ролик, который удобно слушать и в наушниках, и с телефона', len: 8 },
  { t: 'Моушн-графика', p: 'Титры, схемы, цифры и карты в стиле вашего канала. Графика появляется там, где она объясняет мысль или держит внимание. Каждый элемент лежит на своём слое, поэтому его легко поправить.', a: 'Логотип, шрифты и цвета канала', b: 'Сложное видно с первого взгляда', len: 8 },
  { t: 'Черновик', p: 'Собираю ролик целиком, со звуком и графикой, и пересматриваю его сам как зритель. Потом присылаю ссылку. Вы видите почти готовый ролик, а не заготовку с пометками.', a: 'Просмотр без спешки', b: 'Ролик целиком, от начала до конца', len: 8 },
  { t: 'Правки', p: 'Вы пишете замечания с таймкодами, одним списком. Прохожу по каждому и отмечаю сделанное. Если правка вредит ролику, объясню почему и предложу другой вариант.', a: 'Список замечаний по таймкодам', b: 'Новая версия, где закрыт каждый пункт', len: 8 },
  { t: 'Сдача', p: 'Отдаю мастер-файл в полном качестве. Если договорились, добавляю вертикальные нарезки и проект Premiere по слоям, чтобы вы могли вернуться к нему без меня.', a: 'Последнее «да»', b: 'Готовые файлы, которые можно публиковать', len: 7.5 },
];
if (EN) STAGES_EN.forEach(([t, p, a, b], i) => Object.assign(STAGES[i], { t, p, a, b }));
const N = STAGES.length, GOLD = '#eab02c', LIGHT = '#fff0b8', UI = '"Sofia Sans",Arial,sans-serif', BIG = '"Sofia Sans Extra Condensed","Arial Narrow",sans-serif';
const CAM = ['#7480bd', '#5f8fae', '#8a78b8'], pics = ['N2eHUNl0DmM-1', 'N2eHUNl0DmM-2', 'e23-UfPd7H4-3'].map(n => { const i = new Image(); i.src = `img/${n}.webp`; return i; });

export const processHtml = `<div class="steps"><p class="ptop">${say('Процесс работы')}</p><div class="bars">${STAGES.map((s, i) => `<button data-s="${i}" aria-label="${s.t}"><i></i></button>`).join('')}</div><div class="stage" aria-live="polite"></div><p class="sm">${EN ? 'The chat and the project on screen are examples.' : 'Переписка и проект на экране показаны для примера.'}</p></div>
<div class="fly" aria-hidden="true"><div class="persp"><div class="turn"><div class="floor"></div><div class="deck"><i class="bot"></i><b class="plate"><canvas></canvas><i class="glow"></i></b><i class="hinge"></i><i class="lip"></i><i class="side l"></i><i class="side r"></i></div><div class="lid"><div class="back"></div><i class="edge l"></i><i class="edge r"></i><i class="edge t"></i><div class="front"><div class="scr"><canvas class="ui"></canvas><i class="glare"></i><b class="notch"></b></div></div></div></div></div></div>`;

/* ---------- рисование ---------- */
let g;
const cl = x => Math.min(1, Math.max(0, x)), out = x => 1 - (1 - cl(x)) ** 3, io = x => { x = cl(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const seg = (t, a, d = .45) => out((t - a) / d), mv = (t, a, d = .7) => io((t - a) / d), mix = (a, b, k) => a + (b - a) * k;
const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); if (c) { g.fillStyle = c; g.fill(); } };
const tx = (s, x, y, c = '#d8d8da', z = 18, w = 400, al = 'left', f = UI) => { s = say(s); if (EN && typeof s === 'string') s = s.replace(/ %$/, '%'); g.font = `${w} ${z}px ${f}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const wrap = (s, w, z) => { s = say(s); g.font = `400 ${z}px ${UI}`; const L = ['']; for (const p of s.split(' ')) { const n = L.at(-1) ? L.at(-1) + ' ' + p : p; if (g.measureText(n).width > w && L.at(-1)) L.push(p); else L[L.length - 1] = n; } return L; };
const pic = (k, x, y, w, h, r = 0, z = 1) => { const i = pics[k % 3]; g.save(); rr(x, y, w, h, r, '#26272a'); g.clip(); if (i.complete && i.naturalWidth) { const s = Math.max(w / i.naturalWidth, h / i.naturalHeight) * z, a = i.naturalWidth * s, b = i.naturalHeight * s; g.drawImage(i, x + (w - a) / 2, y + (h - b) / 2, a, b); } g.restore(); };
const win = (title, x, y, w, h, k, body) => {
  if (k <= 0) return; g.save(); g.globalAlpha *= k; const s = .93 + .07 * k; g.translate(x + w / 2, y + h / 2 + (1 - k) * 18); g.scale(s, s); g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14; rr(0, 0, w, h, 12, '#1f2023'); g.shadowColor = 'transparent'; rr(0, 0, w, h, 12); g.clip();
  g.fillStyle = '#2a2b2f'; g.fillRect(0, 0, w, 34); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(18 + i * 18, 17, 5, 0, 7); g.fillStyle = '#5b5c61'; g.fill(); } tx(title, w / 2, 18, '#c9c9cc', 15, 600, 'center'); body(w, h); g.restore();
};
const tick = (x, y, k, r = 11) => { if (k <= 0) return; g.save(); g.globalAlpha *= cl(k * 2); g.beginPath(); g.arc(x, y, r * (.6 + .4 * k), 0, 7); g.fillStyle = GOLD; g.fill(); g.strokeStyle = '#17171a'; g.lineWidth = r * .22; g.lineCap = g.lineJoin = 'round'; g.setLineDash([r * 2 * k, 99]); g.beginPath(); g.moveTo(x - r * .42, y + r * .04); g.lineTo(x - r * .08, y + r * .38); g.lineTo(x + r * .48, y - r * .34); g.stroke(); g.restore(); };
const pointer = (x, y, down = 0) => { g.save(); g.translate(x, y); g.scale(1 - down * .15, 1 - down * .15); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 19); g.lineTo(4.6, 14.8); g.lineTo(8, 22); g.lineTo(11.4, 20.4); g.lineTo(8, 13.4); g.lineTo(14, 13.2); g.closePath(); g.fillStyle = '#0c0c0d'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.fill(); g.stroke(); g.restore(); };
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const wave = (x, y, w, h, c, sd, amp) => { g.fillStyle = c; for (let i = 0; i < w; i += 3) { const a = Math.max(1, amp(i / w, rnd(sd + i), i) * h); g.fillRect(x + i, y - a / 2, 2, a); } };
const speech = (u, r, i) => (.12 + .88 * Math.abs(Math.sin(i * .043) * Math.sin(i * .0131 + 1))) * (.45 + .55 * r);
const head = (x, h, c = GOLD) => { g.fillStyle = c; g.fillRect(x - 1, h[0], 2, h[1]); g.beginPath(); g.moveTo(x - 7, h[0] - 4); g.lineTo(x + 7, h[0] - 4); g.lineTo(x + 7, h[0] + 4); g.lineTo(x, h[0] + 12); g.lineTo(x - 7, h[0] + 4); g.fill(); };
const panel = (x, y, w, h, s) => { rr(x, y, w, h, 6, '#1c1d20'); tx(s, x + 14, y + 17, '#a5a6aa', 15, 600); };
const bg = (app = 'Finder') => { const l = g.createLinearGradient(0, 0, 960, 600); l.addColorStop(0, '#3a3b3f'); l.addColorStop(1, '#131315'); g.fillStyle = l; g.fillRect(0, 0, 960, 600); g.fillStyle = 'rgba(12,12,13,.72)'; g.fillRect(0, 0, 960, 24); tx(app, 16, 13, '#f0f0f1', 14, 600); tx('12:40', 944, 13, '#f0f0f1', 14, 400, 'right'); };
const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* переписка: [мой ли, текст или карточка, когда] */
function chat(list, t, w, h, x0 = 0) {
  g.save(); g.beginPath(); g.rect(x0, 34, w - x0, h - 34); g.clip();
  const M = list.map(([me, s, at]) => { const card = typeof s !== 'string', L = card ? [] : wrap(s, 330, 19), H = card ? 96 : L.length * 25 + 18, W = card ? 300 : Math.max(...L.map(l => g.measureText(l).width)) + 30; return { me, s, at, L, H, W, card, k: seg(t, at, .4) }; });
  const total = M.reduce((a, m) => a + (m.H + 12) * m.k, 0), typing = M.find(m => t < m.at && t > m.at - .65); let y = 52 - Math.max(0, total + (typing ? 44 : 0) - (h - 78));
  for (const m of M) {
    if (m.k <= 0) continue; const x = m.me ? w - 20 - m.W : x0 + 20; g.save(); g.globalAlpha *= m.k; g.translate(0, (1 - m.k) * 16);
    rr(x, y, m.W, m.H, 14, m.me ? '#e9e9eb' : '#34353a');
    if (m.card) { pic(m.s.pic, x + 8, y + 8, 128, 80, 8); tx(m.s.a, x + 150, y + 36, m.me ? '#141416' : '#f1f1f2', 18, 600); tx(m.s.b, x + 150, y + 60, m.me ? '#5b5c61' : '#a5a6aa', 16); g.beginPath(); g.moveTo(x + 64, y + 36); g.lineTo(x + 82, y + 48); g.lineTo(x + 64, y + 60); g.fillStyle = GOLD; g.fill(); }
    else m.L.forEach((l, i) => tx(l, x + 15, y + 22 + i * 25, m.me ? '#141416' : '#f1f1f2', 19));
    g.restore(); y += (m.H + 12) * m.k;
  }
  if (typing) { const x = typing.me ? w - 86 : x0 + 20; rr(x, y, 66, 34, 14, typing.me ? '#e9e9eb' : '#34353a'); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 19 + i * 14, y + 17 - 3 * Math.max(0, Math.sin(t * 9 - i * .9)), 3.6, 0, 7); g.fillStyle = typing.me ? '#5b5c61' : '#b9babd'; g.fill(); } }
  g.restore();
}

const CUT = [[74, 0], [20, -1], [92, 1], [30, -1], [66, 0], [18, -1], [112, 2], [26, -1], [84, 1], [34, -1], [96, 0], [22, -1], [78, 2], [28, -1], [80, 1]];
const FILES = [['Камера 1.mp4', '48 ГБ', .3, 2.6], ['Камера 2.mp4', '46 ГБ', .5, 3.1], ['Камера 3.mp4', '47 ГБ', .7, 3.3], ['Звук.wav', '1,2 ГБ', .9, 1.4], ['Логотип.svg', '24 КБ', 1.1, .7]];
const NOTES = [['02:14', 'Убрать паузу', 1], ['05:40', 'Логотип крупнее', 0], ['11:08', 'Музыку тише', 2]];

const SCENES = [
  t => {
    bg('Сообщения');
    win('Клиент', 110, 44, 740, 536, seg(t, 0), (w, h) => {
      g.fillStyle = '#18191b'; g.fillRect(0, 34, 200, h); rr(8, 44, 184, 60, 10, '#34353a');
      for (let i = 0; i < 6; i++) { const y = 74 + i * 68; g.beginPath(); g.arc(38, y, 19, 0, 7); g.fillStyle = i ? '#2c2d31' : GOLD; g.fill(); if (i) { rr(68, y - 12, 82 + rnd(i) * 26, 8, 4, '#36373b'); rr(68, y + 5, 60 + rnd(i + 9) * 50, 7, 4, '#2a2b2e'); } else { tx('К', 38, y + 1, '#17171a', 19, 600, 'center'); tx('Клиент', 68, y - 9, '#fff', 17, 600); tx(t > 7.7 ? 'Скинул исходники' : 'в сети', 68, y + 12, '#a5a6aa', 14); } }
      chat([[0, 'Привет! Нужен монтаж выпуска для YouTube', .7], [1, 'Здравствуйте! О чём канал и кто его смотрит?', 1.9], [0, 'Подкаст о науке. Сняли час на три камеры', 3.1], [1, 'Есть ролик, на который хочется ориентироваться?', 4.3], [0, { pic: 1, a: 'Вот такой', b: 'Нравится темп' }, 5.4], [1, 'Понял. Быстрые склейки, схемы поверх речи', 6.6], [0, 'Да! Скидываю исходники', 7.7]], t, w, h, 200);
    });
  },
  t => {
    bg('Загрузки'); const done = FILES.map(f => cl((t - f[2]) / f[3]));
    win('Загрузки', 40, 50, 460, 400, seg(t, 0), () => FILES.forEach(([n, s], i) => {
      const y = 68 + i * 66, k = done[i]; rr(18, y - 18, 36, 42, 5, '#3a3b40'); g.fillStyle = i < 3 ? CAM[i] : i === 3 ? '#4c9264' : '#b3679f'; g.fillRect(24, y + 10, 24, 5);
      tx(n, 68, y - 8, '#f1f1f2', 19, 600); tx(k < 1 ? `${Math.round(k * 100)} %` : s, 408, y - 8, '#a5a6aa', 16, 400, 'right'); rr(68, y + 12, 340, 6, 3, '#34353a'); rr(68, y + 12, 340 * k, 6, 3, k < 1 ? '#d5d5d8' : GOLD); tick(434, y + 1, seg(t, FILES[i][2] + FILES[i][3], .4));
    }));
    win('Проект, выпуск', 440, 190, 480, 380, seg(t, 3.6), w => {
      [['01 Видео', done.slice(0, 3)], ['02 Звук', [done[3]]], ['03 Графика', [done[4]]], ['04 Музыка', []]].forEach(([n, a], i) => { const x = 34 + i * 112, k = seg(t, 3.9 + i * .12); g.save(); g.globalAlpha *= k; rr(x, 62, 40, 14, 5, '#77797e'); rr(x, 68, 82, 56, 7, '#8d8f94'); rr(x, 76, 82, 48, 7, '#a7a9ae'); const c = a.filter((d, j) => d >= 1 && t > 4.5 + j * .2).length; if (c) { g.beginPath(); g.arc(x + 78, 68, 13, 0, 7); g.fillStyle = GOLD; g.fill(); tx(c, x + 78, 69, '#17171a', 16, 600, 'center'); } tx(n, x + 41, 142, '#d8d8da', 15, 400, 'center'); g.restore(); });
      const k = seg(t, 5), a = mv(t, 5.5, 1.1); g.save(); g.globalAlpha *= k; tx('Синхронизация по звуку', 34, 188, '#f1f1f2', 18, 600);
      [0, 38, -26].forEach((o, i) => { const y = 226 + i * 44; rr(34, y - 17, w - 68, 34, 5, '#17181a'); g.save(); rr(34, y - 17, w - 68, 34, 5); g.clip(); wave(34 + o * (1 - a) - 40, y, w + 40, 28, CAM[i], 3, (u, r, j) => speech(u, r, j) * (Math.abs(j - 216) < 5 ? 1.7 : .8)); g.restore(); });
      g.fillStyle = GOLD; g.globalAlpha *= seg(t, 6.4); g.fillRect(34 + 216 - 38, 206, 2, 126); g.restore(); tick(w - 46, 188, seg(t, 6.6));
    });
  },
  t => {
    bg('Premiere Pro'); const u = mv(t, .5, 2.2), red = seg(t, 2.8, .4), sum = CUT.reduce((a, c) => a + c[0], 0), run = cl((t - 5.6) / 2.9), S = 1.02; let x = 58, acc = 0; const pos = CUT.map(([w, c], i) => { const gone = c < 0 ? mv(t, 3.4 + i * .055, .5) : 0, r = { x, w: w * S * (1 - gone), c, at: acc, gone }; acc += w; x += r.w + (c < 0 ? 0 : 0); return r; }), end = x;
    const px = t < 2.9 ? 58 + u * sum * S : 58 + run * (end - 58), cur = pos.find(p => p.c >= 0 && px <= p.x + p.w) || pos.at(-1);
    panel(8, 32, 400, 306, 'Дубли'); [['Дубль 1', 0], ['Дубль 2', 1], ['Дубль 3', 0], ['Дубль 4', 1]].forEach(([n, ok], i) => { const y = 88 + i * 62; pic(1, 22, y - 24, 86, 48, 4, 1 + i * .12); tx(n, 122, y - 8, '#f1f1f2', 18, 600); const k = seg(t, .8 + i * .45); g.save(); g.globalAlpha *= k; tx(ok ? 'берём' : 'оговорка', 122, y + 14, ok ? GOLD : '#8b8c91', 16); g.restore(); if (ok) tick(380, y, k); });
    panel(416, 32, 536, 306, 'Программа'); pic(cur.c, 446, 62, 476, 246, 4, 1 + run * .04);
    rr(8, 346, 944, 248, 6, '#1c1d20'); const len = mix(58 * 60 + 40, 31 * 60 + 5, mv(t, 3.4, 1.3)); tx(say('Длина ') + clock(len), 936, 364, t > 3.4 ? GOLD : '#a5a6aa', 18, 600, 'right'); tx('Монтаж', 20, 364, '#a5a6aa', 15, 600);
    const tr = i => 552 - i * 50; ['V1', 'V2', 'V3'].forEach((s, i) => { g.fillStyle = '#232428'; g.fillRect(50, tr(i) - 44, 894, 44); tx(s, 30, tr(i) - 22, '#a5a6aa', 15, 600, 'center'); }); const lift = mv(t, 4.7, .7);
    for (const p of pos) { if (p.w < .5) continue; const cutAt = u * sum > p.at, y = tr(0) - 44 - (p.c > 0 ? p.c * 50 * lift : 0); rr(p.x + (cutAt ? 1 : 0), y, p.w - (cutAt ? 2 : 0), 44, 3, p.c < 0 ? '#7480bd' : lift > .5 ? CAM[p.c] : '#7480bd'); g.save(); g.clip(); wave(p.x, y + 28, p.w, 22, 'rgba(255,255,255,.35)', p.at, (a, r, j) => p.c < 0 ? .08 : speech(a, r, j + p.at)); g.restore(); if (p.c < 0) { g.save(); g.globalAlpha *= red; rr(p.x + 1, y, p.w - 2, 44, 3, '#a8483c'); g.restore(); } }
    head(px, [380, 178]);
  },
  t => {
    bg('Premiere Pro'); const clean = cl((t - 1) / 1.5), px = 58 + ((t * 95) % 860);
    panel(8, 32, 430, 270, 'Эквалайзер голоса'); g.strokeStyle = '#2b2c30'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(24, 74 + i * 40); g.lineTo(422, 74 + i * 40); g.stroke(); }
    const eq = seg(t, .4, 1.2); g.beginPath(); for (let i = 0; i <= 398; i += 4) { const u = i / 398, y = -86 * Math.exp(-((u / .1) ** 2)) + 34 * Math.exp(-(((u - .62) / .13) ** 2)) - 26 * Math.exp(-(((u - .3) / .07) ** 2)); g[i ? 'lineTo' : 'moveTo'](24 + i, 174 - y * eq); } g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
    panel(446, 32, 400, 270, 'Программа'); pic(Math.floor(t / 2.2), 464, 66, 364, 214, 4); panel(854, 32, 98, 270, 'Уровни'); [0, 1].forEach(i => { const v = .55 + .3 * Math.abs(Math.sin(t * 7.3 + i)) * Math.abs(Math.sin(t * 2.1)); rr(876 + i * 30, 70, 20, 214, 3, '#121214'); const l = g.createLinearGradient(0, 284, 0, 70); l.addColorStop(0, '#3f9c5c'); l.addColorStop(.75, GOLD); l.addColorStop(1, '#c24a3e'); g.fillStyle = l; g.fillRect(876 + i * 30, 284 - 214 * v, 20, 214 * v); });
    rr(8, 310, 944, 284, 6, '#1c1d20'); const row = (i, h, s) => { const y = 352 + i; g.fillStyle = '#232428'; g.fillRect(50, y, 894, h); tx(s, 29, y + h / 2, '#a5a6aa', 14, 600, 'center'); return y; };
    let y = row(0, 84, 'A1'); rr(54, y + 2, 886, 80, 4, '#2f5c40'); wave(58, y + 48, 878, 62, '#8fd6a5', 5, (u, r, i) => { const s = speech(u, r, i) * (Math.sin(i * .021) > -.55 ? 1 : 0); return u < clean ? s * .92 : s * .8 + .2 + r * .16; }); tx(clean < 1 ? 'Голос, с шумом' : 'Голос, чистый', 64, y + 14, '#e8f5ec', 15, 600); if (clean > 0 && clean < 1) { g.fillStyle = LIGHT; g.fillRect(58 + 878 * clean, y, 2, 84); }
    y = row(92, 46, 'A2'); [110, 238, 330, 486, 604, 742, 850].forEach((x, i) => { const k = seg(t, 2.8 + i * .16, .3); if (!k) return; g.save(); g.translate(x + 26, y + 23); g.scale(k, k); rr(-26, -20, 52, 40, 4, '#2f6262'); wave(-22, 0, 44, 32, '#a4dede', i * 7, (u, r) => Math.exp(-u * 3) * (.5 + r * .5)); g.restore(); }); if (t < 2.8) tx('Эффекты', 64, y + 24, '#5f6066', 15, 600);
    y = row(146, 84, 'A3'); const m = mv(t, 4, .9); if (m > 0) { g.save(); g.beginPath(); g.rect(50, y, 894, 84); g.clip(); g.translate((1 - m) * 900, 0); rr(54, y + 2, 886, 80, 4, '#2b4a69'); const duck = i => 1 - .58 * mv(t, 5, 1) * (Math.sin(i * .021) > -.55 ? 1 : 0); wave(58, y + 48, 878, 62, '#9cc4ea', 11, (u, r, i) => (.55 + .45 * r) * duck(i)); tx('Музыка', 64, y + 14, '#e4eff9', 15, 600); g.globalAlpha *= seg(t, 5); g.beginPath(); for (let i = 0; i < 878; i += 6) g[i ? 'lineTo' : 'moveTo'](58 + i, y + 20 + (1 - duck(i)) * 74); g.strokeStyle = GOLD; g.lineWidth = 2.5; g.stroke(); g.restore(); }
    head(px, [336, 252]);
  },
  t => {
    bg('After Effects'); const lt = seg(t, .7, .8), l2 = seg(t, 1, .8), ch = seg(t, 2.6, .7), X = 14, Y = 38, W = 610, H = 343; pic(1, X, Y, W, H, 4, 1.04); g.save(); rr(X, Y, W, H, 4); g.clip(); g.fillStyle = `rgba(8,8,9,${.18 + .34 * ch})`; g.fillRect(X, Y, W, H);
    g.save(); g.beginPath(); g.rect(X + 26, Y + 246, 330 * lt, 74); g.clip(); g.fillStyle = '#f1f1f2'; g.fillRect(X + 26, Y + 246, 330, 44); tx('Гость выпуска', X + 42, Y + 270, '#111113', 30, 700, 'left', BIG); g.restore(); g.fillStyle = GOLD; g.fillRect(X + 20, Y + 246, 6, 74 * lt); g.save(); g.globalAlpha *= l2; tx('о чём говорим сегодня', X + 42 + (1 - l2) * 24, Y + 307, '#fff', 19); g.restore();
    if (ch > 0) { g.save(); g.globalAlpha *= ch; g.translate((1 - ch) * 60, 0); rr(X + 366, Y + 26, 220, 200, 10, 'rgba(16,16,18,.92)'); tx(Math.round(73 * mv(t, 2.9, 1.4)) + ' %', X + 384, Y + 60, GOLD, 50, 700, 'left', BIG); [.3, .44, .38, .62, .8, 1].forEach((v, i) => { const k = seg(t, 3 + i * .13, .8); rr(X + 384 + i * 32, Y + 206 - 100 * v * k, 22, 100 * v * k, 3, i === 5 ? GOLD : '#c9cacd'); }); g.restore(); } g.restore();
    if (t > .5) { const k = seg(t, .5); g.save(); g.globalAlpha *= k * .9; g.strokeStyle = GOLD; g.lineWidth = 1.5; const b = t < 2.6 ? [X + 18, Y + 242, 342, 82] : [X + 362, Y + 22, 228, 208]; g.strokeRect(...b); for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = '#fff'; g.fillRect(b[0] + a * b[2] - 4, b[1] + c * b[3] - 4, 8, 8); } g.restore(); }
    panel(634, 32, 318, 349, 'Кривая движения'); g.strokeStyle = '#2b2c30'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(656, 90 + i * 50); g.lineTo(930, 90 + i * 50); g.moveTo(656 + i * 54.8, 90); g.lineTo(656 + i * 54.8, 340); g.stroke(); }
    const bend = mv(t, 1.2, 1.2), cy = u => mix(u, io(u), bend), q = (t * .55) % 1; g.beginPath(); for (let i = 0; i <= 50; i++) g[i ? 'lineTo' : 'moveTo'](656 + 274 * i / 50, 340 - 250 * cy(i / 50)); g.strokeStyle = '#e4e4e6'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(656 + 274 * q, 340 - 250 * cy(q), 8, 0, 7); g.fillStyle = GOLD; g.fill();
    rr(8, 389, 944, 205, 6, '#1c1d20'); [['Процент', '#a9a355', 2.9, 5.4], ['График', '#b3679f', 2.6, 7.2], ['Подпись', '#c4924a', 1, 7.2], ['Плашка', '#c4924a', .7, 7.2], ['Видео', '#7480bd', 0, 8]].forEach(([n, c, a, b], i) => { const y = 400 + i * 38, k = seg(t, .2 + (4 - i) * .3), s = 88; tx(n, 26, y + 17, '#d8d8da', 17); g.fillStyle = '#232428'; g.fillRect(160, y, 780, 33); rr(160 + a * s, y + 3, Math.min(780 - a * s, (b - a) * s) * k, 27, 4, c); if (i < 4) [a + .1, a + .9].forEach((v, j) => { const d = seg(t, a + j * .45, .3), x = 160 + v * s; g.save(); g.translate(x, y + 17); g.rotate(Math.PI / 4); g.scale(d, d); g.fillStyle = '#fff'; g.fillRect(-6, -6, 12, 12); g.restore(); }); });
    head(160 + cl(t / 8) * 704, [396, 192]);
  },
  t => {
    bg('Premiere Pro'); const e = mv(t, .5, 2.6), away = mv(t, 3.5, .7);
    g.save(); g.translate(-away * 170, 0); g.globalAlpha *= 1 - away * .45; win('Экспорт', 220, 90, 520, 400, seg(t, 0), w => { pic(Math.floor(t * 2.2), 24, 56, w - 48, 236, 6); tx(e < 1 ? 'Собираю ролик целиком' : 'Черновик готов', 24, 322, '#f1f1f2', 20, 600); tx(Math.round(e * 100) + ' %', w - 24, 322, GOLD, 20, 600, 'right'); rr(24, 346, w - 48, 10, 5, '#34353a'); rr(24, 346, (w - 48) * e, 10, 5, GOLD); }); g.restore();
    win('Клиент', 400, 56, 520, 500, seg(t, 3.7), (w, h) => chat([[1, { pic: 0, a: 'Черновик.mp4', b: 'весь ролик' }, 4.2], [1, 'Черновик готов: целиком, со звуком и графикой', 4.8], [0, 'Ого, быстро. Сажусь смотреть!', 6.2], [0, 'Начало огонь', 7.3]], t, w, h));
  },
  t => {
    bg('Просмотр'); const at = NOTES.map((n, i) => 2.5 + i * 1.6), k = at.filter(a => t > a - .8).length, cur = k ? k - 1 : 0, P = [134, 340, 668].map(v => v / 816), go = k ? mix(P[Math.max(0, cur - 1)], P[cur], mv(t, at[cur] - .8, .5)) : .04 + t * .06;
    win('Черновик.mp4', 24, 46, 580, 470, seg(t, 0), w => {
      pic(NOTES[cur][2], 16, 48, w - 32, 308, 6); const z = mix(38, 70, cur > 1 ? 1 : cur === 1 ? mv(t, at[1], .6) : 0); g.save(); g.globalAlpha *= .95; rr(w - 40 - z, 66, z, z, z / 2, '#f1f1f2'); tx('М', w - 40 - z / 2, 67 + z / 2, '#111113', z * .6, 700, 'center', BIG); g.restore();
      rr(16, 392, w - 32, 34, 5, '#17181a'); const lo = i => i > (w - 32) * .74 ? 1 - .5 * mv(t, at[2], .6) : 1; wave(18, 409, w - 36, 26, '#77797e', 2, (u, r, i) => (.4 + .6 * r) * lo(i)); NOTES.forEach((n, i) => { const x = 16 + (w - 32) * P[i], a = seg(t, .5 + i * .4); g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, 382, 7, 0, 7); g.fillStyle = t > at[i] ? GOLD : '#f1f1f2'; g.fill(); g.restore(); }); head(16 + (w - 32) * go, [390, 40]); tx(clock(go * 13.6 * 60), 16, 448, '#a5a6aa', 16);
    });
    win('Правки', 560, 110, 376, 400, seg(t, .3), w => { NOTES.forEach(([c, s], i) => { const y = 54 + i * 88, a = seg(t, .5 + i * .4), d = seg(t, at[i]); g.save(); g.globalAlpha *= a; g.translate((1 - a) * 30, 0); rr(16, y, w - 32, 74, 10, k && cur === i && d < 1 ? '#3b3c41' : '#2a2b2f'); tx(c, 32, y + 24, GOLD, 17, 600); tx(s, 32, y + 50, d > .5 ? '#8b8c91' : '#f1f1f2', 20); const m = g.measureText(say(s)).width; g.fillStyle = '#8b8c91'; g.fillRect(32, y + 50, m * d, 1.5); g.beginPath(); g.arc(w - 46, y + 37, 13, 0, 7); g.strokeStyle = '#6b6c71'; g.lineWidth = 1.5; g.stroke(); tick(w - 46, y + 37, d, 14); g.restore(); }); const a = seg(t, 6.2); g.save(); g.globalAlpha *= a; tx('Готово 3 из 3', 32, 344, GOLD, 22, 600); g.restore(); });
    const a = NOTES.reduce((p, n, i) => mix(p, 160 + i * 88 + 44, mv(t, at[i] - .6, .5)), 470), c = at.some(v => Math.abs(t - v) < .1) ? 1 : 0; pointer(888, a, c);
  },
  t => {
    bg('Finder');
    win('Готово', 90, 50, 640, 420, seg(t, 0), w => [['Мастер.mp4', 'полное качество'], ['Вертикальные нарезки', 'Shorts и Reels'], ['Проект Premiere', 'по слоям']].forEach(([n, s], i) => { const y = 60 + i * 112, k = seg(t, .5 + i * .45); g.save(); g.globalAlpha *= k; g.translate(0, (1 - k) * 24); rr(20, y, w - 40, 98, 10, '#2a2b2f'); if (i === 0) pic(0, 34, y + 13, 124, 72, 6); else if (i === 1) [0, 1, 2].forEach(j => pic(j, 38 + j * 42, y + 13, 36, 72, 5)); else for (let j = 0; j < 5; j++) rr(34 + rnd(j + 3) * 30, y + 15 + j * 14, 60 + rnd(j) * 34, 10, 2, ['#b3679f', '#c4924a', '#7480bd', '#4c9264', '#4f7fb0'][j]); tx(n, 180, y + 37, '#f1f1f2', 23, 600); tx(s, 180, y + 65, '#a5a6aa', 18); tick(w - 56, y + 49, seg(t, 1.1 + i * .45), 16); g.restore(); }));
    win('Клиент', 470, 340, 440, 220, seg(t, 3), (w, h) => chat([[0, 'Всё супер, забираем!', 3.6], [0, 'Когда возьмёмся за следующий?', 4.8]], t, w, h));
    const k = seg(t, 5.6, .7); if (k > 0) { g.save(); g.translate(820, 170); g.scale(1.7 - .7 * k, 1.7 - .7 * k); g.globalAlpha *= k; g.shadowColor = 'rgba(234,176,44,.55)'; g.shadowBlur = 50; tick(0, 0, k, 66); g.restore(); }
  },
];
/* телефон: экран показываем крупнее, взгляд едет за действием: [когда, центр x, центр y] */
const LOOK = [[[0, 600, 300]], [[0, 300, 250], [3.5, 660, 390]], [[0, 400, 370], [5.6, 560, 370]], [[0, 300, 330], [4, 520, 420]], [[0, 384, 240], [4.6, 384, 330]], [[0, 480, 290], [3.5, 660, 280]], [[0, 330, 280], [1.5, 660, 290]], [[0, 390, 250], [3, 640, 380]]];

/* ---------- подключение к странице ---------- */
export function initProcess(root, go) {
  const q = s => root.querySelector(s), ui = q('.ui'), keys = q('.plate canvas'), turn = q('.turn'), stage = q('.stage'), bars = [...root.querySelectorAll('.bars button')], small = () => innerWidth <= 860;
  bars.forEach((b, i) => b.onclick = () => go(i)); let at = -1, t = 0, L = {}, mx = 0, my = 0, rx = 0, ry = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
  function layout() {
    const vw = innerWidth, vh = innerHeight, s = small(), W = Math.round(s ? Math.min(vw * .96, vh * .43) : Math.min(vw * .53, (vh - 230) / .8)), b = W * .011, sw = W - b * 2, sh = sw / 1.6, H = sh + b * 2.3, k = sw / 960;
    const X = s ? (vw - W) / 2 : vw * .97 - W - vw * .02, Y = s ? 78 : Math.max(84, (vh - 110 - W * .8) / 2 + 10), dpr = Math.min(2, devicePixelRatio || 1); L = { k: k * dpr };
    for (const [a, v] of Object.entries({ W, H, b, X, Y, k })) root.style.setProperty('--' + a, a === 'k' ? v : v + 'px');
    ui.width = Math.round(sw * dpr); ui.height = Math.round(sh * dpr); ui.style.width = sw + 'px'; ui.style.height = sh + 'px'; root.style.setProperty('--top', Y + W * .8 + 'px');
    /* клавиатура и тачпад */
    const w = keys.width = Math.round(W * dpr), h = keys.height = Math.round(W * .67 * dpr), c = keys.getContext('2d'), kw = w * .8, x0 = w * .1, y0 = h * .07, kh = h * .46; c.fillStyle = '#101012'; c.beginPath(); c.roundRect(x0, y0, kw, kh, w * .008); c.fill();
    [14, 14, 14, 13, 12, 9].forEach((n, r) => { const rh = kh / 6, y = y0 + r * rh; for (let i = 0; i < n; i++) { const big = r === 5 && i === 4, un = kw / (r === 5 ? n + 4 : n), x = x0 + (r === 5 && i > 4 ? i + 4 : i) * un; c.fillStyle = '#26272a'; c.beginPath(); c.roundRect(x + w * .002, y + w * .002, un * (big ? 5 : 1) - w * .004, rh - w * .004, w * .004); c.fill(); } });
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = Math.max(1, dpr); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.roundRect(w * .31, h * .59, w * .38, h * .36, w * .01); c.fill(); c.stroke();
  }
  addEventListener('resize', layout); layout();
  function text(i) { const s = STAGES[i]; stage.innerHTML = `<h2>${s.t}</h2><p>${s.p}</p><dl><div><dt>${EN ? 'From you' : 'От вас'}</dt><dd>${s.a}</dd></div><div><dt>${EN ? 'Result' : 'Результат'}</dt><dd>${s.b}</dd></div></dl>${i === N - 1 ? `<a class="btn" href="#contact">${EN ? 'Discuss a project' : 'Обсудить проект'}</a>` : ''}`; stage.classList.remove('swap'); void stage.offsetWidth; stage.classList.add('swap'); bars.forEach((b, j) => { b.classList.toggle('past', j < i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  return {
    draw(prog, dt) {
      const i = Math.min(N - 1, Math.floor(prog * N)); if (i !== at) { at = i; t = still ? 99 : 0; text(i); } else t += dt;
      const len = STAGES[i].len; bars.forEach((b, j) => b.firstChild.style.transform = `scaleX(${j < i ? 1 : j > i ? 0 : cl(t / len)})`);
      const s = small(); g = ui.getContext('2d'); g.setTransform(L.k, 0, 0, L.k, 0, 0); g.globalAlpha = 1;
      if (s) { const z = i === 2 || i === 4 ? 1.25 : 1.55, look = LOOK[i]; let [, x, y] = look[0]; for (const [a, x1, y1] of look.slice(1)) { const m = mv(t, a, .9); x = mix(x, x1, m); y = mix(y, y1, m); } x = Math.min(960 - 480 / z, Math.max(480 / z, x)); y = Math.min(600 - 300 / z, Math.max(300 / z, y)); g.translate(480, 300); g.scale(z, z); g.translate(-x, -y); }
      g.save(); SCENES[i](Math.min(t, len)); g.restore();
      const f = 1 - seg(t, 0, .35); if (f > 0) { g.setTransform(L.k, 0, 0, L.k, 0, 0); g.fillStyle = `rgba(10,10,11,${f})`; g.fillRect(0, 0, 960, 600); }
      if (!still) { rx += (mx - rx) * (1 - Math.exp(-4 * dt)); ry += (my - ry) * (1 - Math.exp(-4 * dt)); } turn.style.transform = `rotateX(${(-2.6 - ry * 1.4).toFixed(3)}deg) rotateY(${((s ? -7 : -14) + rx * 3).toFixed(3)}deg)`;
    },
    get stage() { return Math.max(0, at); }, leave() { at = -1; },
  };
}
