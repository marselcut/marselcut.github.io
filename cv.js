/* Резюме: один текст для окна на сайте и для PDF. После правки пересобрать PDF: python ..\tools\cv_pdf.py
   works: id роликов из works.js, названия и просмотры подставятся сами */
const CV = EN ? {
  file: 'Marsel_Mityagin_CV_EN.pdf', name: 'Marsel Mityagin', role: 'Video editor: podcasts, breakdowns, vlogs, ads and motion graphics', where: 'Remote, UTC+6',
  nums: [['7 years', 'of editing, since 2019'], ['49 million', 'views across 38 videos'], ['13.4M', 'on a single Short']],
  about: 'I edit long YouTube videos from start to finish: podcasts, breakdowns, vlogs and documentary stories of an hour and more. I make Shorts, Reels and TikToks from the same material. I handle the cut, sound, colour and motion graphics, and I check every title and number on screen.',
  jobsT: 'Experience', jobs: [
    ['Anton Nazarov, YouTube channel', 'ongoing, past year', 'Long videos and breakdowns of up to an hour and a half, graphics, vertical cutdowns. About one video a week.', ['zeiywBa4AYE', 'J9zNT0xgRpc', 'fsD5DPwa1PI']],
    ['Kuji Podcast', 'single episodes', 'Ninety-minute episodes with scientists and guests: multicam editing, graphics, sound.', ['N2eHUNl0DmM', 'e23-UfPd7H4', 'UlGjhOZXXbc']],
    ['Science podcasts', 'single episodes', '', ['R0iV1DzvNm8', 'csCCKSFQj8o']],
    ['Ziskind Village', '2024–2025', 'Documentary vlogs about building and country life.', ['W4iZaaIvBS8', 'g6LpytLxwag']],
    ['Live Priyut Adekvatnosti', 'every video on the channel', 'Travel and life abroad: Polish cities and their history.', ['jrw49f-UMUQ']],
    ['Oleg Kozyrev', '2026', 'Talk-based videos about IT: reactions, interview breakdowns, graphics over the screen.', ['PZsV6MPLiSI']],
    ['Shorts, Reels, TikTok', '', '', ['NpVGtKuYE3Y', 'wFPO1UtTglc', 'xOq5nE588jU']],
    ['International clients on Fiverr', '15+ videos', 'Videos about construction projects in Bali: story, graphics, briefs in English.', []],
    ['MarselNoah, my own channel', '', 'Full cycle: script, voiceover, editing, motion graphics, thumbnails, analytics.', []],
  ],
  side: [
    ['Software', ['<b>Premiere Pro</b>: editing, colour, sound', '<b>After Effects</b>: motion graphics, tracking', '<b>Photoshop</b>: titles, thumbnails', '<b>Audition</b>: clean-up and mix']],
    ['Working with AI', ['<b>Images and video</b>: Higgsfield, Flow, Artlist', '<b>Voiceover</b>: ElevenLabs', '<b>Transcripts, subtitles</b>: Whisper', '<b>Object cutouts</b>: SAM', '<b>Animation in code</b>: HyperFrames', '<b>Scripts, texts, code</b>: Claude, ChatGPT', '<b>YouTube analytics</b>: vidIQ']],
    ['My own plugins', ['I build Premiere Pro plugins with AI: project sorting, a sound effects panel, video downloads, a button bar']],
    ['Hardware', ['RTX 4070, 64 GB RAM: 4K editing', '9 TB for footage, 600 Mbps internet']],
    ['Education', ['Medical degree, specialised in cardiology', 'Self-taught in video editing']],
    ['Languages', ['Russian: fluent', 'English: A2–B1']],
  ], note: 'View counts as of December 2026.', views: 'views',
} : {
  file: 'Marsel_Mityagin_CV_RU.pdf', name: 'Марсель Митягин', role: 'Видеомонтажёр: подкасты, разборы, влоги, реклама и моушн-графика', where: 'Удалённо, UTC+6',
  nums: [['7 лет', 'в монтаже, с 2019 года'], ['49 млн', 'просмотров у 38 роликов'], ['13,4 млн', 'у одного Short']],
  about: 'Монтирую длинные ролики для YouTube под ключ: подкасты, разборы, влоги, документальные истории на час и больше. Из этих же выпусков делаю Shorts, Reels и TikTok. На мне нарезка, звук, цвет и моушн-графика. Титры и цифры на экране проверяю отдельно.',
  jobsT: 'Опыт', jobs: [
    ['Антон Назаров, YouTube-канал', 'постоянно, последний год', 'Длинные ролики и разборы до полутора часов, графика, вертикальные нарезки. Примерно ролик в неделю.', ['zeiywBa4AYE', 'J9zNT0xgRpc', 'fsD5DPwa1PI']],
    ['Kuji Podcast', 'отдельные выпуски', 'Полуторачасовые выпуски с учёными и гостями: многокамерная склейка, графика, звук.', ['N2eHUNl0DmM', 'e23-UfPd7H4', 'UlGjhOZXXbc']],
    ['Научные подкасты', 'отдельные выпуски', '', ['R0iV1DzvNm8', 'csCCKSFQj8o']],
    ['Ziskind Village', '2024–2025', 'Документальные влоги о стройке и загородной жизни.', ['W4iZaaIvBS8', 'g6LpytLxwag']],
    ['Live Приют Адекватности', 'все ролики канала', 'Тревел и жизнь в эмиграции: города Польши и их история.', ['jrw49f-UMUQ']],
    ['Олег Козырев', '2026', 'Разговорные ролики про IT: реакции, разборы собеседований, графика поверх экрана.', ['PZsV6MPLiSI']],
    ['Shorts, Reels, TikTok', '', '', ['NpVGtKuYE3Y', 'wFPO1UtTglc', 'xOq5nE588jU']],
    ['Зарубежные клиенты на Fiverr', '15+ роликов', 'Ролики о строительных проектах на Бали: сюжет, графика, задания на английском.', []],
    ['MarselNoah, свой канал', '', 'Полный цикл: сценарий, озвучка, монтаж, моушн-графика, превью, аналитика.', []],
  ],
  side: [
    ['Программы', ['<b>Premiere Pro</b>: монтаж, цвет, звук', '<b>After Effects</b>: моушн, трекинг', '<b>Photoshop</b>: плашки, превью', '<b>Audition</b>: чистка и сведение']],
    ['Работа с ИИ', ['<b>Картинки и видео</b>: Higgsfield, Flow, Artlist', '<b>Озвучка</b>: ElevenLabs', '<b>Расшифровка, субтитры</b>: Whisper', '<b>Вырезка объектов</b>: SAM', '<b>Анимация кодом</b>: HyperFrames', '<b>Сценарии, тексты, код</b>: Claude, ChatGPT', '<b>Аналитика YouTube</b>: vidIQ']],
    ['Свои плагины', ['Делаю плагины для Premiere Pro с помощью ИИ: сортировка проекта, панель звуков, загрузка видео, панель кнопок']],
    ['Техника', ['RTX 4070, 64 ГБ памяти: монтаж в 4K', '9 ТБ под исходники, интернет 600 Мбит/с']],
    ['Образование', ['Высшее медицинское, специализация кардиология', 'Монтажу научился сам']],
    ['Языки', ['Русский: свободно', 'Английский: A2–B1']],
  ], note: 'Просмотры на декабрь 2026 года.', views: 'просмотров',
};
function cvHtml() {
  const all = new Map(FORMATS.flatMap(f => f.works).map(w => [w[0], w])), row = id => { const w = all.get(id), v = EN ? w[4].replace(',', '.').replace(' млн', 'M').replace(' тыс.', 'K') : w[4]; return `<li><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${EN ? WORKS_EN[id][0] : w[1]}</a><span>${v}</span></li>`; };
  return `<div class="cvhead"><div><h2 id="cvT">${CV.name}</h2><p>${CV.role}</p></div><p class="cvto"><a href="https://t.me/marselcum" target="_blank" rel="noopener">Telegram: @marselcum</a><a href="mailto:bellatormars@icloud.com">bellatormars@icloud.com</a><span>${CV.where}</span></p></div>
<div class="cvnums">${CV.nums.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div>
<div class="cvcols"><div><p class="cvabout">${CV.about}</p><h3>${CV.jobsT}</h3>${CV.jobs.map(([n, m, d, w]) => `<section><h4>${n}<small>${m}</small></h4>${d ? `<p>${d}</p>` : ''}${w.length ? `<ul>${w.map(row).join('')}</ul>` : ''}</section>`).join('')}</div>
<aside>${CV.side.map(([t, l]) => `<h3>${t}</h3>${l.map(x => `<p>${x}</p>`).join('')}`).join('')}<p class="cvnote">${CV.note}</p></aside></div>`;
}
