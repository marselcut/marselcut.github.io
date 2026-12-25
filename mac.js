/* Ноутбук с проектом Premiere: открывается кнопкой «Таймлайн» у каждой работы.
   Длительность, склейки и живой момент настоящие (vid/<id>.json и vid/<id>-m.mp4, их делают tools/proxies.py и tools/moments.py),
   в живом моменте слои разложены по самому ролику (поле w, его делает tools/layers.py), остальные рисуются схемой: общая под формат в PLAN, отличия роликов в MIX. */
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, FPS = 25;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

/* ---------- дорожки ----------
   cam: план спикера (0, 1) или общий (2), all: каждая склейка, over: вставки (шанс на склейку, длина от и до), with: слой к вставке с этой дорожки,
   adj: длинный слой, subs: слова, voice: голос, amb: фон, sfx: звук к вставкам, music: музыка (насколько плотно) */
const C = { cam: '#7480bd', cam2: '#8a78b8', cam3: '#5f8fae', br: '#4a948a', gfx: '#b3679f', tit: '#c4924a', adj: '#7a5fae', meme: '#bd7058', sub: '#a9a355', voice: '#4c9264', voice2: '#6b9a4e', sfx: '#549b9b', amb: '#6f8a7c', music: '#4f7fb0' };
const PLAN = {
  /* подкаст: в основном камеры и голоса */
  podcasts: { cut: [3, 16], v: [['Коррекция', 'adj', C.adj], ['Титры', 'over', C.tit, .04, 3, 6], ['Графика', 'over', C.gfx, .05, 5, 14], ['Перебивки', 'over', C.br, .06, 4, 10], ['Общий план', 'cam', C.cam3, 2], ['Гость', 'cam', C.cam2, 1], ['Ведущий', 'cam', C.cam, 0]],
    a: [['Голос 1', 'voice', C.voice, 0], ['Голос 2', 'voice', C.voice2, 1], ['Фон', 'amb', C.amb], ['SFX', 'sfx', C.sfx], ['Музыка', 'music', C.music, .25]] },
  /* разбор: графика стопками, мемы, экран, много SFX */
  longform: { cut: [.8, 5.5], v: [['Коррекция', 'adj', C.adj], ['Титры', 'over', C.tit, .28, 1, 3.5], ['Акценты', 'over', C.sub, .24, .5, 1.8], ['Текст графики', 'with', C.tit, 'Графика', .8], ['Графика', 'over', C.gfx, .24, 2, 7], ['Фон графики', 'with', C.adj, 'Графика', .65], ['Мемы', 'over', C.meme, .2, 1, 4], ['Экран', 'over', C.cam3, .16, 3, 14], ['Перебивки', 'over', C.br, .26, 1.5, 5], ['Спикер', 'all', C.cam]],
    a: [['Голос', 'voice', C.voice], ['Звук вставок', 'over', C.voice2, .14, 1, 4], ['SFX 1', 'sfx', C.sfx], ['SFX 2', 'sfx', C.sfx], ['SFX 3', 'sfx', C.sfx], ['Музыка 1', 'music', C.music, .92], ['Музыка 2', 'music', C.music, .92]] },
  shorts: { cut: [.5, 2.2], v: [['Коррекция', 'adj', C.adj], ['Субтитры', 'subs', C.tit], ['Вспышки', 'over', C.sub, .3, .12, .35], ['Стикеры', 'over', C.meme, .4, .5, 1.4], ['Графика', 'over', C.gfx, .4, .7, 2.2], ['Вставки', 'over', C.br, .42, .6, 1.8], ['Спикер', 'all', C.cam]],
    a: [['Голос', 'voice', C.voice], ['SFX 1', 'sfx', C.sfx], ['SFX 2', 'sfx', C.sfx], ['SFX 3', 'sfx', C.sfx], ['Атмосфера', 'amb', C.amb], ['Музыка', 'music', C.music, 1]] },
  science: { cut: [2, 8], v: [['Коррекция', 'adj', C.adj], ['Субтитры', 'subs', C.tit], ['Счётчики', 'over', C.sub, .08, 2, 4], ['Подписи', 'over', C.sub, .3, 2, 6], ['Плашки', 'over', C.gfx, .4, 3, 9], ['3D-сцены', 'over', C.br, .6, 3, 10], ['Вставки', 'over', C.cam3, .2, 2, 5], ['Спикер', 'all', C.cam]],
    a: [['Голос', 'voice', C.voice], ['SFX 1', 'sfx', C.sfx], ['SFX 2', 'sfx', C.sfx]] },
  vlogs: { cut: [1, 7], v: [['Коррекция', 'adj', C.adj], ['Титры', 'over', C.tit, .1, 2, 5], ['Графика', 'over', C.gfx, .07, 2, 6], ['Архив', 'over', C.meme, .06, 2, 6], ['Дрон', 'over', C.cam3, .08, 3, 8], ['Планы', 'over', C.br, .36, 1.5, 5], ['Камера', 'all', C.cam]],
    a: [['Петличка', 'voice', C.voice], ['Интершум', 'over', C.voice2, .32, 1.5, 5], ['Атмосфера', 'amb', C.amb], ['SFX', 'sfx', C.sfx], ['Музыка 1', 'music', C.music, .85], ['Музыка 2', 'music', C.music, .85]] },
};
/* у каждого ролика свой проект. d: плотность вставок, off: каких дорожек нет, name: как названы, set: [шанс, длина от, до], cut: темп склеек, plan: чужой формат за основу */
const MIX = {
  '2lnO0Llc5eA': { d: 1.1, name: { 'Перебивки': 'Архив' }, cut: [.7, 4.5] },
  _HhssqkqVNU: { d: 1.25, name: { 'Экран': 'Стримы', 'Перебивки': 'Архив' }, cut: [.6, 4] },
  u9gGAVmCmoI: { d: 1.1, off: ['Архив'] },
  PsWniXXzBrg: { d: 1.4, off: ['Текст графики'], name: { 'Спикер': 'Видеоряд', 'Экран': 'Сайты' } },
  UPtPd0FzW7w: { d: 1.3, off: ['Текст графики'], name: { 'Спикер': 'Видеоряд', 'Экран': 'Сайты' } },
  '3xYdLg8TYRY': { d: 1.5, off: ['Мемы', 'Перебивки', 'Звук вставок', 'Музыка 2'], name: { 'Спикер': 'Фон', 'Акценты': 'Чипы', 'Экран': 'Сайты', 'Фон графики': 'Графика 2', 'Музыка 1': 'Музыка' } },
  g8IWAn1CVV8: { d: .8, off: ['Мемы', 'Текст графики', 'SFX 3'], name: { 'Спикер': 'Камеры', 'Экран': 'Терминал' } },
  AlJtjJXOfQA: { d: 1.2, name: { 'Спикер': 'Геймплей', 'Экран': 'Дискорд' } },
  R0iV1DzvNm8: { d: 1.4, name: { 'Ведущий': 'Гость 1', 'Гость': 'Гость 2' }, set: { 'Графика': [.13, 5, 16] } },
  N2eHUNl0DmM: { off: ['Коррекция', 'Графика', 'SFX'], name: { 'Гость': 'Сурдин', 'Голос 2': 'Сурдин' }, cut: [4, 20] },
  'e23-UfPd7H4': { off: ['Коррекция', 'Перебивки'], name: { 'Гость': 'Семихатов', 'Голос 2': 'Семихатов' }, cut: [3, 18] },
  UlGjhOZXXbc: { off: ['Графика', 'Перебивки', 'SFX', 'Музыка'], name: { 'Ведущий': 'Камера 1', 'Гость': 'Камера 2' }, cut: [2.5, 13] },
  csCCKSFQj8o: { d: 1.6, off: ['Общий план'], name: { 'Гость': 'Северинов', 'Голос 2': 'Северинов' }, set: { 'Перебивки': [.12, 4, 12] }, cut: [3.5, 17] },
  ofno9XsLAqA: { off: ['Титры', 'Перебивки', 'SFX'], name: { 'Гость': 'Винарский', 'Голос 2': 'Винарский' }, cut: [4, 22] },
  zeiywBa4AYE: { d: 1.1 },
  J9zNT0xgRpc: { d: 1.35, name: { 'Экран': 'Вакансии' }, cut: [.7, 4.5] },
  fsD5DPwa1PI: { d: 1.05, off: ['Акценты'], name: { 'Экран': 'Сайты курсов' }, set: { 'Экран': [.24, 4, 16] } },
  't_Z-KkJamSg': { d: 1.3, name: { 'Экран': 'Новости', 'Перебивки': 'Архив' }, cut: [.7, 4.5] },
  PZsV6MPLiSI: { d: .65, off: ['Мемы', 'Акценты', 'Фон графики', 'SFX 3', 'Музыка 2'], name: { 'Экран': 'Схемы', 'Музыка 1': 'Музыка' }, set: { 'Экран': [.42, 8, 34] }, cut: [1.6, 11] },
  ytCoB20a4BQ: { d: .85, off: ['Акценты', 'SFX 3', 'Музыка 2'], name: { 'Экран': 'Код и схемы', 'Музыка 1': 'Музыка' }, set: { 'Экран': [.48, 6, 26] }, cut: [1.3, 9] },
  '1RuWJjzT9Fo': { d: .95, off: ['Фон графики'], name: { 'Экран': 'Резюме' }, set: { 'Экран': [.4, 5, 20] } },
  EKwfsTEkPG8: { plan: 'vlogs', d: 1.1, off: ['Архив', 'Дрон'], name: { 'Петличка': 'Голос' } },
  '2YNuCl1Zzpc': { d: 1.1, off: ['Экран'], cut: [1, 7] },
  e8rNre8yJUI: { d: 1.5, name: { 'Экран': 'Конференции' }, cut: [.6, 3.6] },
  MQR6X9v6f2o: { d: .9, off: ['Текст графики', 'SFX 3'], cut: [1, 7] },
  UJgrF3n8bjo: { d: .9, off: ['Фон графики', 'Акценты', 'Музыка 2'], name: { 'Музыка 1': 'Музыка' } },
  sCmwwnW2da8: { d: .55, off: ['Мемы', 'Акценты', 'Фон графики', 'Перебивки', 'SFX 2', 'SFX 3', 'Музыка 2'], name: { 'Экран': 'Интервью', 'Звук вставок': 'Интервью', 'Музыка 1': 'Музыка' }, set: { 'Экран': [.6, 14, 70], 'Звук вставок': [.6, 14, 70] }, cut: [2, 15] },
  FFd56Gj458o: { d: .7, off: ['Акценты', 'Фон графики', 'Перебивки', 'SFX 3', 'Музыка 2'], name: { 'Экран': 'Созвон', 'Звук вставок': 'Нейронка', 'Музыка 1': 'Музыка' }, set: { 'Экран': [.5, 10, 45], 'Звук вставок': [.35, 3, 14] }, cut: [1.8, 12] },
  NpVGtKuYE3Y: { d: 1.25, cut: [.4, 1.7] },
  xOq5nE588jU: { off: ['Вспышки', 'Стикеры', 'Графика', 'Вставки', 'SFX 1', 'SFX 2', 'SFX 3', 'Атмосфера'], name: { 'Коррекция': 'Плашка канала' }, cut: [1.4, 5] },
  'RKdsLi-hhdU': { d: .95, off: ['Вспышки', 'SFX 3', 'Атмосфера'], cut: [.7, 3] },
  W4iZaaIvBS8: { d: 1.15, off: ['Архив'] },
  g6LpytLxwag: { d: .95, off: ['Архив', 'Музыка 2'], name: { 'Графика': 'План дома', 'Музыка 1': 'Музыка' }, set: { 'Графика': [.16, 3, 9] } },
  'h_3z0ulCu-w': { d: .75, off: ['Архив', 'Дрон', 'Графика', 'Музыка 2'], name: { 'Музыка 1': 'Музыка' }, cut: [1.5, 9] },
  'jrw49f-UMUQ': { d: 1.05, set: { 'Архив': [.2, 3, 8] }, name: { 'Планы': 'Город' } },
  GOspjAn8R_E: { d: 1.1, off: ['Дрон'], name: { 'Титры': 'Номера фактов', 'Планы': 'Город' }, set: { 'Титры': [.2, 1.5, 4], 'Архив': [.16, 2, 6] } },
};
const FX = ['whoosh', 'pop', 'click', 'hit', 'riser', 'tick', 'swish', 'impact'], p2 = n => String(Math.floor(n)).padStart(2, '0'), p3 = n => String(n).padStart(3, '0');
const code = t => `${p2(t / 3600)}:${p2(t / 60 % 60)}:${p2(t % 60)}:${p2(t % 1 * FPS)}`;

export function project(id, fmt, D, real) {
  let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, R = (a, b) => a + (b - a) * rnd();
  const mx = MIX[id] || { d: R(.7, 1.25) }, plan = PLAN[mx.plan || fmt] || PLAN.longform, base = { ...plan, v: [...plan.v], a: [...plan.a] }, d = mx.d || 1, cut = mx.cut || base.cut;
  /* W: слои живого момента по самому ролику, под своими дорожками */
  const W = {}, all = [...base.v, ...base.a], first = (...f) => all.find(t => f.some(x => x === t[1] || x === t[0]))?.[0]; for (const [k, l] of Object.entries(real?.w || {})) { const key = { MAIN: first('all'), VOICE: first('voice'), OWN: first('Звук вставок', 'Интершум'), MUSIC: first('music'), SFX: first('sfx') }[k] ?? (k in { MAIN: 1, VOICE: 1, OWN: 1, MUSIC: 1, SFX: 1 } ? null : k), near = { 'Перебивки': first('Перебивки', 'Вставки', 'Планы') }[key] || key;
    if (near && all.some(t => t[0] === near)) W[near] = l; else { /* в плане формата такой дорожки нет: добавляется своя */ const snd = k === 'OWN', name = snd ? 'Звук вставок' : near || k; W[name] = l; (snd ? base.a : base.v).splice(1, 0, [name, 'over', snd ? C.voice2 : { 'Экран': C.cam3, 'Мемы': C.meme, 'Акценты': C.sub }[name] || C.br, 0, 1, 2]); } }
  const pick = l => l.filter(t => W[t[0]] || !mx.off?.includes(t[0])).map(t => { const q = [...t], o = mx.set?.[t[0]]; if (o) q.splice(3, 3, ...o); else if (q[1] === 'over') q[3] = Math.min(.8, q[3] * d); q.key = t[0]; q[0] = mx.name?.[t[0]] || t[0]; return q; });
  const P = { v: pick(base.v), a: pick(base.a) }, two = P.v.some(t => t[1] === 'cam'), wide = P.v.some(t => t[1] === 'cam' && t[3] === 2), cuts = [], hits = [], made = {};
  /* ролик живёт кусками: плотное начало, дальше спокойные и насыщенные места */
  const parts = [{ a: 0, e: 1.6 }]; for (let t = Math.min(D * .05, 90); t < D;) { parts.push({ a: t, e: rnd() < .3 ? R(.15, .5) : R(.7, 1.6) }); t += R(D > 200 ? 35 : 5, D > 200 ? 200 : 14); }
  let pi = 0; const energy = t => { if (parts[pi].a > t) pi = 0; while (parts[pi + 1]?.a <= t) pi++; return parts[pi].e; };
  let who = 0, turn = R(20, 50);
  /* склейки из самого ролика; k: номер похожего плана, 0 самый частый */
  let seen = 0; if (real) real.c.forEach((t, i) => { const k = real.k[i], cam = !two ? 0 : k === 0 ? 1 : k === 1 ? 0 : wide && real.s[k] > .04 ? 2 : k % 2; if (cam < 2) seen = cam; cuts.push({ a: t, b: real.c[i + 1] ?? D, cam, who: seen, k: i, look: k, rare: real.s[k] < .07 }); });
  for (let t = 0; !real && t < D;) {
    if (t > turn) { who = 1 - who; turn = t + (who ? R(15, 110) : R(4, 28)); } const r = rnd(), cam = !two ? 0 : wide && r < .2 ? 2 : r < .34 ? 1 - who : who;
    let w = cut[0] + (cut[1] - cut[0]) * rnd() ** 2.1 * (two ? 1 : mix(1.35, .75, clamp(energy(t) / 1.6))); if (D - t - w < cut[0]) w = D - t; cuts.push({ a: t, b: t + w, cam, who, k: cuts.length }); t += w;
  }
  const inserts = P.v.filter(t => ['Мемы', 'Экран', 'Перебивки', 'Вставки', 'Планы', 'Дрон', 'Архив'].includes(t.key)).map(t => t[0]);
  const make = (def, audio) => { const [name, kind, color, x, lo, hi] = def, K = def.key;
    const out = []; let end = 0;
    const put = (a, b, n, o) => { a = Math.max(a, end); b = Math.min(b, D); if (b - a > .06) { out.push({ a, b, n, ...o }); end = b; } };
    if (kind === 'all' || kind === 'cam') for (const c of cuts) (kind === 'all' || c.cam === x) && put(c.a, c.b, `${kind === 'all' ? 'A' : 'CAM' + (x + 1)}_${p3(c.k % 400 + 1)}.mp4`, { fx: rnd() < .4, still: 1 });
    const own = real && !audio && !two && lo < 9 && inserts.indexOf(name); if (own > -1 && own !== false) { for (const c of cuts) if (c.rare && c.look % inserts.length === own) { put(c.a, c.b, `${name} ${p3(out.length + 1)}`, { fx: rnd() < .6, tr: rnd() < .2, still: 1 }); hits.push(c.a); } }
    else if (kind === 'over') for (const c of cuts) if (rnd() < x * (x > .35 && lo > 4 ? 1 : energy(c.a))) { const a = c.a + (rnd() < .6 ? 0 : R(0, c.b - c.a)); if (a >= end) { put(a, a + R(lo, hi), `${name} ${p3(out.length + 1)}`, { fx: !audio && rnd() < .7, tr: rnd() < .3 }); if (!audio) hits.push(a); } }
    if (kind === 'adj') for (let t = 0; t < D;) { const w = Math.min(D * .4, R(40, 260)); put(t, t + w, name === 'Коррекция' ? 'Корректирующий слой' : name, { fx: 1 }); t += w; }
    if (kind === 'subs') for (let t = .1; t < D;) { const w = R(.18, .5); put(t, t + w, ['ну', 'вот', 'это', 'слово', 'и', 'так'][Math.floor(rnd() * 6)], {}); t += w + (rnd() < .12 ? R(.2, .5) : 0); }
    if (kind === 'voice') { if (x === undefined) for (const c of cuts) put(c.a, c.b, `${name}.wav`, { fx: rnd() < .3 }); else for (let i = 0; i < cuts.length;) { let j = i; while (j < cuts.length && cuts[j].who === x) j++; if (j > i) { for (let t = cuts[i].a, e = cuts[j - 1].b; t < e;) { const w = Math.min(e - t, R(4, 26)); put(t, t + w - (rnd() < .3 ? .15 : 0), `${name}.wav`, { fx: rnd() < .5 }); t += w; } i = j; } else { if (rnd() < .05) put(cuts[i].a, cuts[i].a + R(.4, 1.6), `${name}.wav`, {}); i++; } } }
    if (kind === 'with') for (const c of made[x] || []) if (rnd() < lo) put(c.a + R(0, .3), c.b - R(0, .3), `${name} ${p3(out.length + 1)}`, { fx: rnd() < .6 });
    if (kind === 'amb') for (let t = 0; t < D;) { const w = R(Math.min(8, D / 4), Math.min(120, D / 2)); if (rnd() < .8) put(t, t + w, 'room-tone.wav', {}); t += w; }
    return { name, key: K, kind, color, audio, clips: out, x };
  };
  const tracks = l => { const out = []; for (const w of [0, 1]) l.forEach((t, i) => { if ((t[1] === 'with') === !!w) { out[i] = make(t, l === P.a); made[t.key] = out[i].clips; } }); return out; }, v = tracks(P.v), a = tracks(P.a); hits.sort((p, q) => p - q);
  const sfx = a.filter(t => t.kind === 'sfx'), ends = sfx.map(() => 0);
  hits.forEach((t, i) => { for (let n = rnd() < .35 ? 2 : 1, k = 0; k < sfx.length && n; k++) if (ends[k] <= t) { const w = R(.25, 1.5); sfx[k].clips.push({ a: t, b: Math.min(D, t + w), n: `${FX[Math.floor(rnd() * 8)]}-${p2(i % 24 + 1)}.wav` }); ends[k] = t + w; n--; } });
  const mus = a.filter(t => t.kind === 'music'); let k = 0; for (let t = 0; mus.length && t < D;) { const w = Math.min(R(45, 210), D > 200 ? 999 : D), q = mus[k % mus.length]; if (rnd() < q.x) q.clips.push({ a: t, b: Math.min(D, t + w + (mus.length > 1 ? 4 : 0)), n: `track-${p2(k + 1)}.wav`, tr: 1 }); t += w; k++; }
  if (real?.w) { const [m0, m1] = real.m, sfxs = a.filter(t => t.kind === 'sfx'), ends = sfxs.map(() => 0);
    for (const t of [...v, ...a]) { if (t.kind === 'adj' || t.kind === 'amb') continue; t.clips = t.clips.flatMap(c => c.b <= m0 || c.a >= m1 ? [c] : [c.a < m0 && { ...c, b: m0 }, c.b > m1 && { ...c, a: m1 }].filter(c => c && c.b - c.a > .06));
      if (t.kind !== 'sfx') for (const [p, q, n] of W[t.key] || []) t.clips.push({ a: p, b: q, n, still: !t.audio && t.kind !== 'subs' && !['Титры', 'Акценты', 'Фон графики', 'Вспышки'].includes(t.key) ? 1 : 0, live: 1 }); }
    for (const [p, q, n] of W[sfxs[0]?.key] || []) { let k = ends.findIndex(e => e <= p); if (k < 0) k = 0; sfxs[k].clips.push({ a: p, b: q, n: n + '.wav', live: 1 }); ends[k] = q; }
    for (const t of [...v, ...a]) { t.clips.sort((p, q) => p.a - q.a); t.clips.forEach((c, i) => { const p = t.clips[i - 1]; if (p && c.live && p.b > c.a) p.b = Math.max(p.a + .04, c.a); }); } }
  const full = t => t.clips.length > 0, env = real?.e && { v: real.e.v, r: real.e.r, m: real.m };
  const marks = []; for (let t = R(.02, .06) * D; t < D; t += R(.05, .13) * D) marks.push(t);
  return { D, cuts, v: v.filter(full), a: a.filter(full), marks, env, m: real?.m || [D * .3, Math.min(D, D * .3 + 40)] };
}

/* ---------- разметка окна ---------- */
const dlg = document.createElement('dialog'); dlg.id = 'mac'; dlg.setAttribute('aria-labelledby', 'macTitle');
dlg.innerHTML = `<div class="mtop"><div><h2 id="macTitle"></h2><p id="macNote"></p></div><div class="mbtn"><button class="btn line" id="macSound">${say('Включить звук')}</button><button class="btn line" id="macZoom">${say('Весь проект')}</button><button class="btn" id="macClose">${say('Закрыть')}</button></div></div>
<div class="fly"><div class="persp"><div class="turn"><div class="floor"></div><div class="deck"><i class="bot"></i><b class="plate"><canvas></canvas><i class="glow"></i></b><i class="hinge"></i><i class="lip"></i><i class="side l"></i><i class="side r"></i></div><div class="lid"><div class="back"></div><i class="edge l"></i><i class="edge r"></i><i class="edge t"></i><div class="front"><div class="scr"><canvas class="ui"></canvas><div class="mon"></div><span class="tcm"></span><span class="tct"></span><div class="lane"><canvas></canvas><i class="ph"></i><u></u><u></u><u></u><u></u></div><div class="vu"><i></i><i></i></div><i class="glare"></i><b class="notch"></b></div></div></div></div></div></div>`;
document.body.append(dlg);
/* ноутбук живёт в окне; на странице «Монтаж изнутри» он же переезжает в её блок (inline) и играет без звука */
const root = dlg.querySelector('.fly'), q = s => s === '.fly' ? root : dlg.querySelector(s) || root.querySelector(s); let inline = null, run = 0; const active = () => dlg.open || inline;
const ui = q('.ui'), scr = q('.scr'), lane = q('.lane'), cv = lane.firstChild, ph = q('.ph'), mon = q('.mon'), vu = [...q('.vu').children], turn = q('.turn'), pins = [...lane.querySelectorAll('u')];
let snd = false, pr = null, L = null, S = null, raf = 0, sheet = null, vid = null, peek = null, blobUrl = '', cellAt = -1;

function layout() {
  const box = inline?.getBoundingClientRect(), vw = box ? box.width : innerWidth, vh = box ? box.height : innerHeight, small = !box && vw <= 860, top = box ? 0 : q('.mtop').offsetHeight;
  const W = Math.round(box ? (inline.dataset.cut ? Math.min(vw * .86, vh / .74) : Math.min(vw * .84, vh / .86)) : small ? Math.max(vw * 1.9, 680) : Math.min(vw * .74, (vh - top - 24) / .8)), b = W * .011, sw = W - b * 2, sh = sw / 1.6, H = sh + b * 2.3;
  const free = vh - top, X = small ? 6 : (vw - W) / 2 - W * .025, Y = box ? (inline.dataset.cut ? Math.max(6, (vh - W * .82) / 2) : (vh - W * .84) / 2) : top + (small ? Math.max(24, (free - W * .8) * .4) : Math.max(8, (free - W * .8) * .4));
  const DW = small ? 860 : 1440, k = sw / DW, DH = DW / 1.6, n = pr.v.length + pr.a.length;
  const hx = small ? 92 : 168, ty = small ? 196 : 338, ly = ty + 26, lh = DH - ly - 6, rul = 34, th = (lh - rul - 18) / (n + .35), lw = DW - hx - (small ? 8 : 40);
  L = { W, H, sw, sh, b, X, Y, k, DW, DH, small, hx, ty, ly, lh, rul, th, lw, dpr: Math.min(2, devicePixelRatio || 1) * (small ? 1.2 : 1), vis: small ? Math.min(lw, (vw - X - b) / k - hx) : lw, vw, vh };
  const st = (inline || dlg).style; for (const [a, v] of Object.entries({ W, H, b, X, Y, k })) st.setProperty('--' + a, a === 'k' ? v : v + 'px');
  const M = L.mon = small ? { x: 6, y: 52, w: (vw - X - b) / k - 12, h: ty - 60 } : { x: 960, y: 62, w: 470, h: ty - 98 };
  const r = pr.ratio, mh = Math.min(M.h, M.w / r), mw = mh * r; Object.assign(mon.style, { left: (M.x + (M.w - mw) / 2) * k + 'px', top: (M.y + (M.h - mh) / 2) * k + 'px', width: mw * k + 'px', height: mh * k + 'px' });
  Object.assign(lane.style, { left: hx * k + 'px', top: ly * k + 'px', width: lw * k + 'px', height: lh * k + 'px' });
  for (const [c, w, h] of [[ui, DW, DH], [cv, lw, lh]]) { c.width = Math.round(w * k * L.dpr); c.height = Math.round(h * k * L.dpr); c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; }
  drawUI(); drawKeys(); S.dirty = 1;
}

const FONT = '"Sofia Sans",Arial,sans-serif';
function drawUI() {
  const g = ui.getContext('2d'), { DW, DH, small, hx, ty, ly, rul, th } = L; g.setTransform(L.k * L.dpr, 0, 0, L.k * L.dpr, 0, 0);
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, txt = (s, x, y, c = '#a9a9ab', z = 12, w = 400, m) => { s = say(s); g.fillStyle = c; g.font = `${w} ${z}px ${FONT}`; g.fillText(s, x, y, m); };
  g.textBaseline = 'middle'; box(0, 0, DW, DH, '#101011');
  box(0, 0, DW, 24, '#1c1c1e'); let x = 16; (small ? ['Premiere Pro', 'Файл', 'Правка'] : ['Premiere Pro', 'Файл', 'Правка', 'Клип', 'Эпизод', 'Маркеры', 'Графика', 'Вид', 'Окно', 'Справка']).map(say).forEach((s, i) => { txt(s, x, 12.5, '#e4e4e6', 12, i ? 400 : 600); x += g.measureText(s).width + 18; });
  if (!small) { txt('100 %', DW - 150, 12.5, '#e4e4e6'); txt('12:40', DW - 50, 12.5, '#e4e4e6'); }
  const panel = (x, y, w, h, tabs) => { box(x, y, w, h, '#1f1f21'); box(x, y, w, 24, '#19191b'); let tx = x + 12; tabs.map(say).forEach((t, i) => { txt(t, tx, y + 12.5, i ? '#8b8b8e' : '#f0f0f1', 12, i ? 400 : 600); const m = g.measureText(t).width; if (!i) box(tx, y + 22, m, 1.5, '#4b9cf5'); tx += m + 20; }); };
  if (small) panel(2, 26, DW - 4, ty - 30, ['Программа']);
  else {
    panel(4, 28, 420, ty - 32, ['Проект', 'Эффекты', 'История']); const bins = ['01 Исходники', '02 Голос', '03 Графика', '04 Титры', '05 SFX', '06 Музыка', '07 Вложенные эпизоды', '08 Экспорт'];
    txt(pr.file + '.prproj', 16, 66, '#8b8b8e', 12, 400, 390); box(16, 80, 396, 1, '#333336');
    [pr.title, ...bins].forEach((s, i) => { const y = 95 + i * 25; if (!i) box(6, y - 12, 416, 24, '#31353c'); g.fillStyle = i ? ['#c4924a', '#4c9264', '#b3679f', '#c4924a', '#549b9b', '#4f7fb0', '#7a5fae', '#77777a'][i - 1] : '#7480bd'; g.fillRect(16, y - 5, 10, 10); if (i) { g.fillStyle = '#c8c8ca'; g.beginPath(); g.moveTo(36, y - 4); g.lineTo(42, y); g.lineTo(36, y + 4); g.fill(); } txt(s, i ? 52 : 36, y, i ? '#cfcfd1' : '#fff', 13, 400, 290); if (!i) txt(code(pr.D), 330, y, '#cfcfd1', 12); });
    panel(428, 28, 520, ty - 32, ['Элементы управления эффектами', 'Микшер аудиоклипов', 'Lumetri']);
    [['Движение', 1], ['Положение', '960,0   540,0'], ['Масштаб', '108,0'], ['Поворот', '0,0°'], ['Непрозрачность', 1], ['Непрозрачность', '100,0 %'], ['Lumetri Color', 1], ['Контраст', '14,0'], ['Насыщенность', '106,0'], ['Transform', 1]].forEach(([s, v], i) => { const y = 66 + i * 25, head = v === 1; if (head) txt('fx', 442, y, '#c8c8ca', 11, 600); txt(s, head ? 462 : 478, y, head ? '#e4e4e6' : '#a9a9ab', 13); if (!head) txt(v, 610, y, '#5aa5f7', 13); if (!head) { box(720, y - .5, 216, 1, '#2d2d30'); g.fillStyle = '#b9b9bc'; for (let j = 0; j < (i % 3) + 2; j++) { const kx = 740 + (i * 37 + j * 61) % 190; g.beginPath(); g.moveTo(kx, y - 5); g.lineTo(kx + 5, y); g.lineTo(kx, y + 5); g.lineTo(kx - 5, y); g.fill(); } } }); box(716, 54, 1, ty - 62, '#37373a'); box(812, 54, 1, ty - 62, '#4b9cf5');
    panel(952, 28, DW - 956, ty - 32, [say('Программа: ') + (pr.title.length > 44 ? pr.title.slice(0, 43) + '…' : pr.title)]); txt(code(pr.D), DW - 92, ty - 20, '#a9a9ab', 13);
    g.fillStyle = '#c8c8ca'; const cx = 1195, cy = ty - 20; g.beginPath(); g.moveTo(cx - 4, cy - 6); g.lineTo(cx + 7, cy); g.lineTo(cx - 4, cy + 6); g.fill(); for (const d of [-1, 1]) { box(cx + d * 34 - 1, cy - 5, 2, 10, '#c8c8ca'); g.fillStyle = '#c8c8ca'; g.beginPath(); g.moveTo(cx + d * 27, cy - 5); g.lineTo(cx + d * 27 + d * 6, cy); g.lineTo(cx + d * 27, cy + 5); g.fill(); }
  }
  panel(2, ty, DW - 4, DH - ty - 2, [small ? 'Таймлайн' : pr.title, ...(small ? [] : ['Сборка', 'Звук'])]); box(2, ly, hx - 2, DH - ly - 4, '#1b1b1d');
  if (!small) { box(2, ly, 32, DH - ly - 4, '#232325'); g.strokeStyle = '#b9b9bc'; g.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const y = ly + 22 + i * 32; if (!i) box(5, y - 13, 26, 26, '#3c4654'); g.beginPath(); if (i === 0) { g.moveTo(14, y - 7); g.lineTo(23, y + 1); g.lineTo(18, y + 2); g.lineTo(14, y + 7); g.closePath(); } else if (i === 1) { g.moveTo(11, y); g.lineTo(25, y); g.moveTo(20, y - 5); g.lineTo(25, y); g.lineTo(20, y + 5); } else if (i === 2) { g.rect(12, y - 5, 5, 10); g.rect(19, y - 5, 5, 10); } else if (i === 3) { g.moveTo(12, y + 6); g.lineTo(24, y - 6); g.moveTo(12, y - 6); g.lineTo(24, y + 6); } else if (i === 4) { g.moveTo(11, y - 5); g.lineTo(11, y + 5); g.moveTo(25, y - 5); g.lineTo(25, y + 5); g.moveTo(11, y); g.lineTo(25, y); } else if (i === 5) { g.moveTo(13, y + 7); g.lineTo(18, y - 7); g.lineTo(23, y + 7); } else if (i === 6) g.rect(12, y - 6, 12, 12); else { g.moveTo(12, y - 6); g.lineTo(24, y - 6); g.moveTo(18, y - 6); g.lineTo(18, y + 7); } g.stroke(); } }
  const X0 = small ? 4 : 38; rows((t, y, id) => { box(X0, y, hx - X0, th - 1, '#252527'); box(X0 + 3, y + th / 2 - 8, 24, 16, id === 'V1' || id === 'A1' ? '#3d6ea8' : '#333336'); txt(id, X0 + 7, y + th / 2 + .5, '#e4e4e6', 11, 600); txt(t.name, X0 + 33, y + th / 2 + .5, '#b9b9bc', 11.5, 400, hx - X0 - (small ? 36 : 62)); if (!small) { g.strokeStyle = '#8b8b8e'; g.lineWidth = 1; g.beginPath(); if (t.audio) { txt('M', hx - 25, y + th / 2 + .5, '#8b8b8e', 11, 600); txt('S', hx - 12, y + th / 2 + .5, '#8b8b8e', 11, 600); } else { g.ellipse(hx - 14, y + th / 2, 6, 3.6, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(hx - 14, y + th / 2, 1.6, 0, 7); g.stroke(); } } });
  if (!small) { const mx = DW - 34; box(DW - 40, ly, 36, DH - ly - 4, '#1b1b1d'); for (let i = 0; i < 10; i++) txt(String(-i * 6), mx + 15, ly + 14 + i * (DH - ly - 34) / 10, '#77777a', 9); Object.assign(q('.vu').style, { left: (mx - 1) * L.k + 'px', top: (ly + 8) * L.k + 'px', width: 12 * L.k + 'px', height: (DH - ly - 22) * L.k + 'px' }); }
  q('.vu').hidden = small;
}
const rows = f => { let y = L.ly + L.rul; pr.v.forEach((t, i) => { f(t, y, 'V' + (pr.v.length - i)); y += L.th; }); y += L.th * .35; pr.a.forEach((t, i) => { f(t, y, 'A' + (i + 1)); y += L.th; }); };

/* громкость: у голоса слова и паузы, у музыки ровный бит, у эффекта удар и хвост */
const noise = n => { n = Math.imul(n ^ n >>> 13, 1540483477); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
const real1 = (kind, t) => { const E = pr.env; if (!E || t < E.m[0] || t >= E.m[1]) return -1; const x = parseInt((kind === 'voice' || kind === 'over' ? E.v : E.r)[Math.floor((t - E.m[0]) * 25)] || '0', 36) / 35; return x * x; };
const amp = (kind, t, c, per) => { if (c.live) { const r = real1(kind, t); if (r >= 0) return kind === 'music' ? Math.min(1, r * 1.6 + .06) : r; } const z = noise(Math.floor(t / per) * 31 + 7); if (kind === 'sfx') return (1 - (t - c.a) / (c.b - c.a)) ** 1.6 * (.5 + z * .5); if (kind === 'music') return .45 + .3 * z + (per < .3 ? .25 * (1 - t * 2 % 1) : .15); if (kind === 'amb') return .1 + z * .1; return (noise(Math.floor(t * 3.1)) > .2 || per > .4 ? 1 : .12) * (.25 + .7 * z); };

function drawLane() {
  const g = cv.getContext('2d'), { lw, lh, rul, th, ly } = L, s = L.vis / S.w, X = t => (t - S.a) * s, t1 = S.a + lw / s;
  g.setTransform(L.k * L.dpr, 0, 0, L.k * L.dpr, 0, 0); g.textBaseline = 'middle'; g.fillStyle = '#161617'; g.fillRect(0, 0, lw, lh); g.fillStyle = '#1f1f21'; g.fillRect(0, 0, lw, rul);
  const step = [.2, .5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800].find(v => v * s > 96) || 1800; g.font = `400 11px ${FONT}`;
  for (let t = Math.floor(S.a / step) * step; t < t1; t += step) { g.fillStyle = '#8f8f92'; g.fillRect(X(t), 14, 1, 14); g.fillText(code(t + .001), X(t) + 4, 10); g.fillStyle = '#55555a'; for (let i = 1; i < 10; i++) g.fillRect(X(t + step * i / 10), i === 5 ? 19 : 23, 1, i === 5 ? 9 : 5); }
  const xe = Math.min(lw, X(pr.D)); g.fillStyle = '#b9a336'; g.fillRect(0, rul - 5, xe, 2.5); g.fillStyle = '#b5493f'; for (const c of pr.v[Math.min(2, pr.v.length - 1)].clips) if (c.b > S.a && c.a < t1) g.fillRect(X(c.a), rul - 5, Math.max(1, (c.b - c.a) * s), 2.5);
  g.fillStyle = '#5fae7c'; for (const m of pr.marks) if (m > S.a && m < t1) { const x = X(m); g.beginPath(); g.moveTo(x - 5, 15); g.lineTo(x + 5, 15); g.lineTo(x + 5, 21); g.lineTo(x, 27); g.lineTo(x - 5, 21); g.fill(); }
  const ma = X(pr.m[0]), mb = X(pr.m[1]);
  rows((t, y0) => {
    const y = y0 - ly, h = th - 2; g.fillStyle = '#1d1d1f'; g.fillRect(0, y, lw, th - 1);
    const wave = new Path2D(), names = [], dark = []; let lo = 0, hi = t.clips.length; while (lo < hi) { const m = lo + hi >> 1; t.clips[m].b < S.a ? lo = m + 1 : hi = m; }
    g.fillStyle = t.color;
    for (let i = lo; i < t.clips.length; i++) {
      const c = t.clips[i]; if (c.a > t1) break; const x = X(c.a), w = (c.b - c.a) * s, a = Math.max(0, x), e = Math.min(lw, x + w); g.globalAlpha = w < 1 ? .55 + .45 * w : 1; g.fillRect(x, y, Math.max(.7, w - (w > 2.5 ? 1 : 0)), h); g.globalAlpha = 1;
      if (t.audio) { const px = 1.6, per = px / s, mid = y + h * .56, H = h * .4; if (w > 1) for (let u = Math.floor(a / px) * px; u < e - 1; u += px) { const q0 = S.a + u / s; if (q0 < c.a) continue; const v = Math.max(.5, amp(t.kind, q0, c, per) * H); wave.rect(u, mid - v, 1.1, v * 2); } }
      if (w > 30) { names.push([c, x, w]); } if (w > 5) dark.push([x, w, c]);
    }
    if (t.audio) { g.fillStyle = 'rgba(8,20,16,.62)'; g.fill(wave); }
    for (const [x, w, c] of dark) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, y, w - 1, 1); if (c.tr && w > 14) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.lineTo(x + Math.min(12, w / 3), y + h); g.fill(); } }
    for (const [c, x, w] of names) {
      let tx = Math.max(2, x + 5), end = x + w - 4; const im = c.still && c.b > pr.m[0] && c.a < pr.m[1] && sheet;
      if (im?.naturalWidth && w > h * 2.4) { const iw = h * pr.ratio, cw = im.naturalWidth / 10, ch = im.naturalHeight / 12, cell = (t, dx) => { const q = clamp(Math.floor((t - pr.m[0]) / (pr.m[1] - pr.m[0]) * 120), 0, 119); g.drawImage(im, q % 10 * cw, Math.floor(q / 10) * ch, cw, ch, dx, y + 1, iw, h - 2); }; cell(c.a + .15, x + 1); tx = Math.max(2, x + iw + 6); if (w > iw * 2 + 90) { cell(c.b - .25, x + w - iw - 2); end -= iw; } }
      if (c.fx && end - tx > 20) { g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(tx, y + h / 2 - 5, 13, 10); g.fillStyle = '#3a3357'; g.font = `600 9px ${FONT}`; g.fillText('fx', tx + 2.5, y + h / 2); tx += 17; }
      const m = Math.floor((end - tx) / 5.6); if (m > 2) { g.font = `400 11px ${FONT}`; g.fillStyle = '#fff'; g.fillText(say(c.n).slice(0, m), tx, t.audio ? y + 7 : y + h / 2 + .5); }
    }
  });
  if (pr.m[1] - pr.m[0] < pr.D * .95) {
    g.fillStyle = 'rgba(12,12,13,.26)'; g.fillRect(0, rul, Math.max(0, ma), lh); g.fillRect(mb, rul, Math.max(0, lw - mb), lh);
    g.fillStyle = 'rgba(75,156,245,.3)'; g.fillRect(ma, 0, mb - ma, rul - 5); g.fillStyle = '#4b9cf5'; g.fillRect(ma - 1, 0, 2, lh); g.fillRect(mb - 1, 0, 2, lh);
    if (mb - ma > 150) { g.font = `600 11px ${FONT}`; const tx = Math.max(4, ma + 6), tw = g.measureText(say('Живой момент')).width; g.fillStyle = '#4b9cf5'; g.fillRect(tx - 4, 1, tw + 10, 15); g.fillStyle = '#fff'; g.fillText(say('Живой момент'), tx + 1, 9); }
  }
  g.fillStyle = '#29292b'; g.fillRect(0, lh - 12, lw, 9); g.fillStyle = '#77777a'; const bx = S.a / pr.D * L.vis, bw = Math.max(18, S.w / pr.D * L.vis); g.beginPath(); g.roundRect(bx, lh - 11, Math.min(bw, L.vis - bx), 7, 4); g.fill();
}

function drawKeys() {
  const c = q('.deck canvas'), w = 1100, h = 760, g = c.getContext('2d'); c.width = w; c.height = h; g.clearRect(0, 0, w, h); g.fillStyle = '#0c0c0d'; g.beginPath(); g.roundRect(120, 46, 860, 340, 12); g.fill();
  for (let r = 0; r < 6; r++) { const n = [14, 14, 14, 13, 12, 10][r], y = 54 + r * 55, H = r ? 49 : 42; let x = 128; const u = 844 / n; for (let i = 0; i < n; i++) { let kw = u; if (r === 5) { kw = i === 4 ? 844 * .36 : 844 * .64 / 9; } g.fillStyle = '#222225'; g.beginPath(); g.roundRect(x + 2, y, kw - 4, H, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; if (!(r === 5 && i === 4)) g.fillRect(x + kw / 2 - 5, y + H / 2 - 4, 10, 8); x += kw; } }
  g.fillStyle = 'rgba(0,0,0,.28)'; for (const X of [40, 1000]) for (let i = 0; i < 6; i++) for (let j = 0; j < 40; j++) g.fillRect(X + i * 11, 56 + j * 8, 3, 3);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(330, 420, 440, 300, 14); g.fill(); g.stroke();
}

/* ---------- движение ---------- */
const clampA = (a, w) => clamp(a, 0, Math.max(0, pr.D - w));
function zoomTo(w, dur, hold = 0) { S.free = 0; S.z = { from: S.w, to: clamp(w, 6, pr.D * 1.04), t: -hold, dur, a0: S.a, a1: w >= pr.D ? 0 : clampA(pr.m[0] - w * .05, w) }; }
const close1 = () => Math.min(pr.D, (pr.m[1] - pr.m[0]) * 1.12), whole = () => (S.z ? S.z.to : S.w) > pr.D * .9;
function label() { const w = say(whole() ? 'Крупно' : 'Весь проект'); if ($('#macZoom').textContent !== w) $('#macZoom').textContent = w; }
function tick(n) {
  if (!active()) return; raf = requestAnimationFrame(tick); const dt = Math.min(.05, (n - S.was) / 1000 || 0); S.was = n; S.time += dt;
  if (S.auto === 1 && S.time > 3.4) { S.auto = 2; zoomTo(pr.D * 1.04, 2.6); } else if (S.auto === 2 && S.time > 8.6) { S.auto = 0; zoomTo(close1(), 2.4); }
  if (peek?.width && sheet?.naturalWidth && !vid?.classList.contains('on')) { const q = clamp(Math.floor((S.t - pr.m[0]) / (pr.m[1] - pr.m[0]) * 120), 0, 119); if (q !== cellAt) { cellAt = q; const w = sheet.naturalWidth / 10, h = sheet.naturalHeight / 12; peek.getContext('2d').drawImage(sheet, q % 10 * w, Math.floor(q / 10) * h, w, h, 0, 0, peek.width, peek.height); } }
  const [m0, m1] = pr.m, ready = vid?.readyState >= 2, hand = S.hover !== null;
  if (hand) S.t = clamp(S.a + clamp(S.hover) * S.w, m0, m1 - .05);
  if (vid) {
    if (hand || still) { if (!vid.paused) vid.pause(); const want = S.t - m0; if (vid.readyState && !vid.seeking && Math.abs(vid.currentTime - want) > .02) vid.currentTime = want; }
    else if (S.time > 1.5) { if (vid.paused && !S.asked) { S.asked = 1; vid.play().catch(() => { if (vid && !vid.muted) sound(false); }).finally(() => S.asked = 0); } if (ready) S.t = clamp(m0 + vid.currentTime, m0, m1 - .02); }
  }
  if (!still) { S.rx = mix(S.rx, S.drag || hand ? S.rx : S.mx, 1 - Math.exp(-4 * dt)); S.ry = mix(S.ry, S.drag || hand ? S.ry : S.my, 1 - Math.exp(-4 * dt)); turn.style.transform = `rotateX(${(-2.6 - S.ry * 1.4).toFixed(3)}deg) rotateY(${((L.small ? 9 : 15) + S.rx * 3).toFixed(3)}deg)`; }
  if (S.z) { const z = S.z; z.t += dt; const e = ease(clamp(z.t / z.dur)); { const w = Math.exp(mix(Math.log(z.from), Math.log(z.to), e)), p = Math.abs(z.to - z.from) < .01 ? e : (w - z.from) / (z.to - z.from); S.w = w; S.a = clampA(mix(z.a0, z.a1, p), w); S.dirty = 1; } if (z.t >= z.dur) S.z = null; }
  else if (!S.drag && !hand && !S.free && (S.t > S.a + S.w * .96 || S.t < S.a) && S.w < pr.D) { S.a = clampA(S.t - S.w * .06, S.w); S.dirty = 1; }
  if (S.dirty) { S.dirty = 0; drawLane(); }
  ph.style.transform = `translateX(${((S.t - S.a) / S.w * L.vis * L.k).toFixed(2)}px)`; const tcs = code(S.t); q('.tcm').textContent = tcs; q('.tct').textContent = tcs;
  const moved = Math.abs(S.t - S.last) > .001; S.last = S.t;
  vu.forEach((e, i) => { const v = moved ? Math.max(real1('voice', S.t), real1('music', S.t)) * (i ? .97 : 1) : 0; S.vu[i] = v > S.vu[i] ? v : Math.max(0, S.vu[i] - dt * 1.1); e.style.transform = `scaleY(${S.vu[i].toFixed(3)})`; });
  label();
}

let load = null; /* недокачанный отрывок бросаем, когда ушли с работы */
const cache = {}, data = id => cache[id] ??= fetch(`vid/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
export async function openMac(x, host) {
  if (!host) closeDemo(); const me = ++run, [id, title, , dur] = x.w, real = await data(id); if (dlg.open || me !== run) return; const fresh = !host || inline !== host, old = !fresh && S; if (host) { if (inline) stop(); inline = host; if (fresh) host.append(root); }
  pr = Object.assign(project(id, x.f.id, real?.d || x.dur, real), { title, ratio: x.ratio, file: title.replace(/[?:/\\|"]/g, '') });
  S = { t: pr.m[0], a: 0, w: 1, hover: null, free: 0, asked: 0, last: 0, mx: 0, my: 0, rx: 0, ry: 0, was: 0, time: 0, auto: still ? 0 : 1, vu: [0, 0], z: null, dirty: 1 };
  $('#macTitle').innerHTML = `<span>${say('Таймлайн проекта:')}</span> `; $('#macTitle').append(title); const whole = pr.m[1] - pr.m[0] > pr.D * .95;
  const touch = matchMedia('(pointer:coarse)').matches; if (EN) $('#macNote').textContent = `${dur}. ${whole ? 'The layers follow the actual video.' : 'The live moment follows the actual video, the rest is schematic.'} Drag the playhead ${touch ? 'with a finger' : 'with the mouse'} and the video follows.`; else { const way = touch ? 'Веди иглу пальцем' : 'Тяни иглу мышью'; $('#macNote').textContent = whole ? `${dur}. Слои разложены по самому ролику. ${way}, видео пойдёт за ней.` : `${dur}. Живой момент разложен по самому ролику, остальное схема. ${way}, видео пойдёт за ней.`; }
  mon.innerHTML = ''; const im = new Image(); im.alt = ''; im.className = 'on'; im.src = `img/${id}-1.webp`; mon.append(im); peek = document.createElement('canvas'); mon.append(peek);
  sheet = new Image(); const mine = sheet; sheet.onload = () => { if (mine !== sheet) return; S.dirty = 1; peek.width = mine.naturalWidth / 10; peek.height = mine.naturalHeight / 12; peek.classList.add('on'); }; sheet.src = `vid/${id}-m.webp`;
  vid = null; if (real?.m) { vid = Object.assign(document.createElement('video'), { muted: !!host || !snd, loop: true, playsInline: true, preload: 'auto' }); vid.volume = .6; const el = vid, url = `vid/${id}-m.mp4`; load?.abort(); /* обычный хостинг отдаёт видео частями, играем сразу; на claude и localhost перемотка работает только из памяти */ if (!/claude|localhost|127\.0/.test(location.hostname)) el.src = url; else { load = new AbortController(); fetch(url, { signal: load.signal }).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (vid !== el) return; el.onerror = () => { el.onerror = null; el.src = url; }; el.src = blobUrl = URL.createObjectURL(b); }).catch(() => { if (vid === el) el.src = url; }); } vid.addEventListener('loadeddata', e => e.target.classList.add('on')); mon.append(vid); }
  if (old) { S.rx = old.rx; S.ry = old.ry; } if (!host) dlg.showModal(); layout(); if (host) { ro.disconnect(); ro.observe(host); } S.w = still ? pr.D * 1.04 : close1(); S.a = S.w >= pr.D ? 0 : clampA(pr.m[0] - S.w * .05, S.w); if (!host) $('#macClose').focus({ preventScroll: true });
  cancelAnimationFrame(raf); raf = requestAnimationFrame(n => { S.was = n; tick(n); });
  if (still) return;
  const s0 = L.small ? .5 : .74, out = 'cubic-bezier(.3,0,.1,1)';
  if (!host) q('.fly').animate([{ transform: `translate(${L.vw / 2 - s0 * L.W / 2 - L.X}px,${L.vh * .5 - s0 * L.H * .7 - L.Y + 60}px) scale(${s0})` }, { transform: `translate(${L.vw / 2 - s0 * L.W / 2 - L.X}px,${L.vh * .5 - s0 * L.H * .6 - L.Y}px) scale(${s0})`, offset: .4 }, { transform: 'none' }], { duration: 2000, easing: out });
  if (fresh) q('.lid').animate([{ transform: 'rotateX(-89.5deg)' }, { transform: 'rotateX(7deg)' }], { duration: 1150, delay: 200, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'backwards' });
  q('.scr').animate([{ filter: 'brightness(0)' }, { filter: 'brightness(1)' }], { duration: 500, delay: fresh ? 900 : 0, fill: 'backwards' });
}

/* звук включается только кнопкой и запоминается до ухода со страницы */
function sound(on) { snd = on; if (vid) vid.muted = !on; $('#macSound').textContent = say(on ? 'Выключить звук' : 'Включить звук'); }
$('#macSound').onclick = () => sound(!snd);
$('#macClose').onclick = () => dlg.close();
$('#macZoom').onclick = () => { S.auto = 0; const w = whole(); S.hover = null; if (still) { S.w = w ? close1() : pr.D * 1.04; S.a = w ? clampA(pr.m[0] - S.w * .05, S.w) : 0; S.dirty = 1; } else zoomTo(w ? close1() : pr.D * 1.04, 1.8); };
const stop = () => { load?.abort(); cancelAnimationFrame(raf); vid?.pause(); vid?.removeAttribute('src'); vid?.load(); vid = null; if (blobUrl) URL.revokeObjectURL(blobUrl); blobUrl = ''; cellAt = -1; mon.innerHTML = ''; };
dlg.addEventListener('close', () => { if (!dlg.open) stop(); });
const ro = new ResizeObserver(() => { if (inline && S) layout(); });
export function closeDemo() { run++; if (!inline) return; ro.disconnect(); stop(); inline = null; dlg.append(root); }
addEventListener('resize', () => { if (dlg.open) layout(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); S.auto = 0; if (vid?.readyState) vid.currentTime = clamp(vid.currentTime + (e.key === 'ArrowRight' ? 1 : -1), 0, pr.m[1] - pr.m[0] - .1); } });
/* экран стоит под углом: место указателя на таймлайне считается по четырём его углам */
function spot(e) {
  const [a, b, c, d] = pins.map(p => { const r = p.getBoundingClientRect(); return [r.left, r.top]; }), dx1 = b[0] - c[0], dy1 = b[1] - c[1], dx2 = d[0] - c[0], dy2 = d[1] - c[1], sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den, A = b[0] - a[0] + g * b[0], B = d[0] - a[0] + h * d[0], D = b[1] - a[1] + g * b[1], E = d[1] - a[1] + h * d[1], x = e.clientX - a[0], y = e.clientY - a[1];
  const m1 = A - g * e.clientX, m2 = B - h * e.clientX, m3 = D - g * e.clientY, m4 = E - h * e.clientY, det = m1 * m4 - m2 * m3;
  return { f: (x * m4 - m2 * y) / det * L.lw / L.vis, v: (m1 * y - x * m3) / det };
}
/* колесо: масштаб у курсора; вести по дорожкам: игла; полоса внизу: сдвиг */
dlg.addEventListener('wheel', e => { e.preventDefault(); if (!e.target.closest('.lane')) return; S.auto = 0; S.z = null; const f = clamp(spot(e).f), t = S.a + f * S.w; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) S.a = clampA(S.a + e.deltaX / 900 * S.w, S.w); else { S.w = clamp(S.w * Math.exp(clamp(e.deltaY, -120, 120) * .0022), Math.min(6, pr.D), pr.D * 1.04); S.a = clampA(t - f * S.w, S.w); } S.free = 1; S.dirty = 1; }, { passive: false });
const pull = e => { const p = spot(e), d = S.drag; if (d?.bar) { S.a = clampA(d.a + (p.f - d.f0) * pr.D, S.w); S.free = 1; S.dirty = 1; } else S.hover = p.f; };
lane.addEventListener('pointerdown', e => { S.auto = 0; const p = spot(e); S.drag = { f0: p.f, a: S.a, bar: p.v > 1 - 16 / L.lh }; S.z = null; pull(e); lane.setPointerCapture(e.pointerId); });
lane.addEventListener('pointermove', e => { if (S?.drag) pull(e);   /* как в Premiere: наведение ничего не двигает, иглу ведут зажав кнопку */ });
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) lane.addEventListener(n, e => { if (!S) return; if (n !== 'pointerleave') S.drag = null; if (!S.drag) S.hover = null; });
addEventListener('pointermove', e => { if (S && active() && e.pointerType === 'mouse') { S.mx = e.clientX / innerWidth * 2 - 1; S.my = e.clientY / innerHeight * 2 - 1; } });
