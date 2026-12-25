/* Английская версия. Язык: кнопка RU / EN в шапке, прямая ссылка на английскую: адрес сайта + #en, на русскую: #ru.
   Все переводы здесь. Добавил ролик в works.js: допиши его в WORKS_EN, новый формат: в FORMATS_EN. Чего нет в словаре, остаётся по-русски. */
const EN = (() => { const h = location.hash; if (h === '#en' || h === '#ru') { try { localStorage.setItem('lang', h.slice(1)); } catch {} return h === '#en'; } try { return localStorage.getItem('lang') === 'en'; } catch { return false; } })();

const FORMATS_EN = {
  podcasts: ['Podcasts', 'Ninety-minute episodes with scientists and guests: multicam editing, graphics, sound.', 'multicam editing, graphics, sound'],
  longform: ['Breakdowns and reactions', 'Talk-based YouTube that keeps people watching for an hour: memes, diagrams and titles that land on the word. I edit Anton Nazarov’s channel on an ongoing basis, about one video a week.', 'cutting, graphics, titles, sound'],
  shorts: ['Shorts and Reels', 'Short videos made from scratch, and cutdowns of long episodes for Shorts, Reels and TikTok.', 'cutting, titles, sound'],
  vlogs: ['Vlogs and travel', 'Building sites, country life, cities and their history: I turn days of footage into a story.', 'story, cutting, sound'],
  ai: ['AI video', 'Scenes, characters and inserts are AI-generated. The edit turns them into a story.', 'editing, graphics, sound'],
  motion: ['Motion graphics', 'A whole video built on animation: interfaces, numbers and diagrams move with the voice.', 'animation, editing, sound'],
  science: ['Science and 3D', 'Science reels: proteins and cells in 3D, animated to follow the speaker word by word.', '3D animation, editing, sound'],
  ads: ['Ads and promo', 'Videos for brands and launches: show, story and product in one edit.', 'editing, graphics, sound'],
  gaming: ['Gaming', 'Gaming experiments and shows: gameplay, webcams and memes keep the pace for over an hour.', 'editing, graphics, sound'],
};
const WORKS_EN = {
  R0iV1DzvNm8: ['Surdin and Semikhatov hunt for dark matter', 'Nezemnoy Podcast'],
  N2eHUNl0DmM: ['Vladimir Surdin: a knife made from a meteorite', 'Kuji Podcast 164'],
  'e23-UfPd7H4': ['Alexey Semikhatov: breathe in and hold it', 'Kuji Podcast 166'],
  UlGjhOZXXbc: ['Lisevsky and Medvedev: real feelings', 'Kuji Podcast 200'],
  csCCKSFQj8o: ['Immortality for the chosen few? Konstantin Severinov', 'Vlad Aganov'],
  ofno9XsLAqA: ['Maxim Vinarsky: the laws of death', 'Kuji Podcast 207'],
  '2lnO0Llc5eA': ['The full lore of “Ermesovka”', 'Makashenets'],
  _HhssqkqVNU: ['Streamers: how they became the new stars', 'Makashenets'],
  zeiywBa4AYE: ['Hard skills didn’t pay off', 'Anton Nazarov'],
  J9zNT0xgRpc: ['Hiring exposed, or how to land an interview', 'Anton Nazarov'],
  fsD5DPwa1PI: ['How to get into IT: lessons from recruiters', 'Anton Nazarov'],
  't_Z-KkJamSg': ['How AI scams the whole world', 'Anton Nazarov'],
  PZsV6MPLiSI: ['A 530,000 ₽ offer for System Design', 'Oleg Kozyrev'],
  ytCoB20a4BQ: ['Postgres instead of Redis, Kafka and Elasticsearch', 'Oleg Kozyrev'],
  '1RuWJjzT9Fo': ['How to optimise your CV', 'Anton Nazarov'],
  EKwfsTEkPG8: ['The Le Nazaroff estate, part 2', 'Anton Nazarov'],
  '2YNuCl1Zzpc': ['Why your SaaS will die', 'Anton Nazarov'],
  e8rNre8yJUI: ['Tech conferences exposed', 'Anton Nazarov'],
  MQR6X9v6f2o: ['How does marketing work?', 'Anton Nazarov'],
  UJgrF3n8bjo: ['How a junior can actually find a job', 'Anton Nazarov'],
  sCmwwnW2da8: ['Reacting to a system design interview', 'Oleg Kozyrev'],
  FFd56Gj458o: ['A job interview with an AI: what went wrong?', 'Oleg Kozyrev'],
  NpVGtKuYE3Y: ['Don’t come to work for us in December', 'Marmeladych'],
  wFPO1UtTglc: ['People hate this gummy!', 'Marmeladych'],
  cWczzRD9FFA: ['Chupa Chups, sorry for the nerve', 'Marmeladych'],
  xOq5nE588jU: ['Where did Earth’s water come from?', 'Solomin | Clips'],
  'RKdsLi-hhdU': ['A diabetic’s fatal mistake', 'Maxim Kuznetsov'],
  u9gGAVmCmoI: ['Roughing it in Norway', 'Varlamov Travel'],
  W4iZaaIvBS8: ['The most beautiful ceilings in the world', 'Ziskind Village'],
  g6LpytLxwag: ['A frame house to rent out, built by other hands', 'Ziskind Village'],
  'h_3z0ulCu-w': ['We couldn’t get out of the house', 'Ziskind Village'],
  'jrw49f-UMUQ': ['Wrocław: beauty and decay in Poland', 'Live Priyut Adekvatnosti'],
  GOspjAn8R_E: ['23 strange facts about Poland and the Poles', 'Live Priyut Adekvatnosti'],
  PsWniXXzBrg: ['A VPN that works during shutdowns', 'FINLAYER'],
  UPtPd0FzW7w: ['How to buy a Claude subscription in Russia', 'FINLAYER'],
  '3xYdLg8TYRY': ['How to buy GTA 6 in Russia', 'Daria'],
  'local-etc01': ['How a cell gets its energy', 'Science reel'],
  'local-por01': ['Nuclear pores: the most complex gates in the cell', 'Science reel'],
  'local-gly01': ['P-glycoprotein: the pump that throws drugs out', 'Science reel'],
  g8IWAn1CVV8: ['Half a million dollars for three pros and a rookie', 'IQCapital'],
  AlJtjJXOfQA: ['Five players believed they had won The International', 'Azazin Kreet'],
};
/* этапы процесса: название, текст, «От вас», «Результат» */
const STAGES_EN = [
  ['First talk', 'We start with a chat or a call. I find out what the channel is about, who watches it and what this video is for. We go through examples you like: pace, graphics, mood.', 'A link to the channel, examples, deadline and budget', 'A clear task that we both read the same way'],
  ['Footage', 'I download the material from your cloud and check straight away that everything opens. I sort it into folders and sync the cameras with the sound. If something is missing, I tell you before the edit starts.', 'Video from every camera, sound, logo', 'An organised project with nothing lost'],
  ['Cutting', 'I watch everything through and pick the best takes. Repeats, slips and dead pauses go, then I switch cameras with the speech. This is the stage that decides whether people watch to the end: a strong opening, the order of ideas, the pace.', 'Moments that must stay in', 'The story without the extra'],
  ['Sound', 'I clean noise from the voice and even out the speakers. I choose music for the mood and lower it under speech. Effects go on what happens in the frame, not into the background.', 'Music wishes, if you have any', 'A video that sounds good in headphones and on a phone'],
  ['Motion graphics', 'Titles, diagrams, numbers and maps in your channel’s style. Graphics appear where they explain a thought or hold attention. Every element sits on its own layer, so it is easy to change.', 'Logo, fonts and channel colours', 'Complex things that make sense at a glance'],
  ['Draft', 'I put the whole video together, with sound and graphics, and watch it myself as a viewer. Then I send you a link. You see an almost finished video, not a rough cut full of notes.', 'An unhurried watch', 'The full video, from start to finish'],
  ['Revisions', 'You send your notes with timecodes, in one list. I go through each one and tick it off. If a change would hurt the video, I explain why and suggest another way.', 'A list of notes with timecodes', 'A new version with every point closed'],
  ['Delivery', 'You get the master file in full quality. If we agreed on it, I add vertical cutdowns and the layered Premiere project, so you can return to it without me.', 'The final yes', 'Finished files, ready to publish'],
];

/* словарь: русский = английский, по одному в строке */
const DICT = Object.fromEntries((EN ? `
Марсель = Marsel
Митягин = Mityagin
Все работы = All work
Процесс работы = How I work
Обо мне = About me
Главная = Home
Процесс = How I work
работы = 
Скачать PDF = Download PDF
Открыть резюме = Open CV
Написать = Contact
Заряжаю плёнку = Loading the film
Прайс-лист = Price list
Пак роликов = Video pack
Цена ниже, чем за один ролик. Чем больше пак, тем дешевле каждый. = Costs less than single videos. The bigger the pack, the cheaper each one.
Постоянная работа = Ongoing work
Рассматриваю работу в команде за ставку. = I’m open to joining a team for a fixed rate.
Минуты считаются по готовому ролику. Есть договорные тарифы, точную сумму назову до начала. = Minutes are counted in the finished video. Custom rates are available, and you’ll know the exact price before we start.
Узнать цену в Telegram = Get a quote on Telegram
Закрыть = Close
Подкаст = Podcast
Разбор или реакция = Breakdown or reaction
Влог, тревел = Vlog, travel
Реклама и промо = Ads and promo
AI-видео = AI video
Моушн-графика = Motion graphics
Наука и 3D = Science and 3D
Shorts и Reels = Shorts and Reels
за минуту = per minute
за ролик = per video
по запросу = on request
Цены = Prices
Лучшее = Best work
Шесть работ, с которых стоит начать: разные форматы, один монтажёр. = Six videos to start with: different formats, one editor.
Другие форматы = Other formats
Монтаж изнутри = Inside the edit
Реклама, моушн-графика, AI-видео и гейминг: по одной-две показательные работы. = Ads, motion graphics, AI video and gaming: one or two strong pieces of each.
Предыдущий ролик = Previous video
Следующий ролик = Next video
Основные = Main
Прочее = More
Таймлайн проекта: = Project timeline:
Включить звук = Sound on
Выключить звук = Sound off
Весь проект = Whole project
Крупно = Close-up
Файл = File
Правка = Edit
Клип = Clip
Эпизод = Sequence
Маркеры = Markers
Графика = Graphics
Вид = View
Окно = Window
Справка = Help
Проект = Project
Эффекты = Effects
История = History
01 Исходники = 01 Footage
02 Голос = 02 Voice
03 Графика = 03 Graphics
04 Титры = 04 Titles
06 Музыка = 06 Music
07 Вложенные эпизоды = 07 Nested sequences
08 Экспорт = 08 Export
Элементы управления эффектами = Effect Controls
Микшер аудиоклипов = Audio Clip Mixer
Движение = Motion
Положение = Position
Масштаб = Scale
Поворот = Rotation
Непрозрачность = Opacity
Контраст = Contrast
Насыщенность = Saturation
960,0   540,0 = 960.0   540.0
108,0 = 108.0
0,0° = 0.0°
100,0 % = 100.0 %
14,0 = 14.0
106,0 = 106.0
Программа = Program
Программа: = Program:
Таймлайн = Timeline
Сборка = Assembly
Звук = Audio
Живой момент = Live moment
Корректирующий слой = Adjustment layer
Коррекция = Adjustment
Титры = Titles
Перебивки = B-roll
Общий план = Wide shot
Гость = Guest
Ведущий = Host
Голос = Voice
Фон = Background
Музыка = Music
Акценты = Accents
Текст графики = GFX text
Фон графики = GFX background
Мемы = Memes
Экран = Screen
Спикер = Speaker
Звук вставок = Insert audio
Субтитры = Subtitles
Вспышки = Flashes
Стикеры = Stickers
Вставки = Inserts
Атмосфера = Ambience
Счётчики = Counters
Подписи = Labels
Плашки = Plates
3D-сцены = 3D scenes
Архив = Archive
Дрон = Drone
Планы = Shots
Камера = Camera
Петличка = Lav mic
Интершум = Nat sound
Стримы = Streams
Видеоряд = Visuals
Сайты = Websites
Чипы = Chips
Камеры = Cameras
Терминал = Terminal
Геймплей = Gameplay
Дискорд = Discord
Сурдин = Surdin
Семихатов = Semikhatov
Северинов = Severinov
Винарский = Vinarsky
Вакансии = Job ads
Сайты курсов = Course sites
Новости = News
Схемы = Diagrams
Код и схемы = Code, diagrams
Резюме = CV
Конференции = Conferences
Интервью = Interview
Созвон = Call
Нейронка = AI voice
Плашка канала = Channel plate
План дома = House plan
Город = City
Номера фактов = Fact numbers
Вебкамеры = Webcams
Персонаж = Character
Сообщения = Messages
Клиент = Client
К = C
М = M
Скинул исходники = Sent the footage
в сети = online
Привет! Нужен монтаж выпуска для YouTube = Hi! I need a YouTube episode edited
Здравствуйте! О чём канал и кто его смотрит? = Hello! What is the channel about and who watches it?
Подкаст о науке. Сняли час на три камеры = A science podcast. We shot an hour on three cameras
Есть ролик, на который хочется ориентироваться? = Is there a video you’d like it to feel like?
Вот такой = This one
Нравится темп = I like the pace
Понял. Быстрые склейки, схемы поверх речи = Got it. Fast cuts, diagrams over the speech
Да! Скидываю исходники = Yes! Sending the footage
Загрузки = Downloads
Камера 1.mp4 = Camera 1.mp4
Логотип.svg = Logo.svg
Звук.wav = Sound.wav
48 ГБ = 48 GB
46 ГБ = 46 GB
47 ГБ = 47 GB
1,2 ГБ = 1.2 GB
24 КБ = 24 KB
Проект, выпуск = Project, episode
01 Видео = 01 Video
02 Звук = 02 Audio
04 Музыка = 04 Music
Синхронизация по звуку = Syncing by sound
Дубли = Takes
Дубль = Take
берём = keep
оговорка = slip
Длина = Length
Монтаж = Edit
Эквалайзер голоса = Voice equalizer
Уровни = Levels
Голос, с шумом = Voice, noisy
Голос, чистый = Voice, clean
Гость выпуска = Episode guest
о чём говорим сегодня = what we talk about today
Кривая движения = Motion curve
Процент = Percent
График = Chart
Подпись = Caption
Плашка = Plate
Видео = Video
Экспорт = Export
Собираю ролик целиком = Rendering the full video
Черновик готов = Draft ready
Черновик.mp4 = Draft.mp4
весь ролик = the full video
Черновик готов: целиком, со звуком и графикой = The draft is ready: full length, with sound and graphics
Ого, быстро. Сажусь смотреть! = Wow, that was fast. Watching now!
Начало огонь = The opening is fire
Просмотр = Review
Правки = Notes
Убрать паузу = Cut the pause
Логотип крупнее = Bigger logo
Музыку тише = Music quieter
Готово 3 из 3 = Done 3 of 3
Готово = Done
Мастер.mp4 = Master.mp4
полное качество = full quality
Вертикальные нарезки = Vertical cutdowns
Проект Premiere = Premiere project
по слоям = in layers
Всё супер, забираем! = Love it, we’re taking it!
Когда возьмёмся за следующий? = When do we start the next one?
Таблица обязанностей = Table of duties
Книга «Словарь волка» = Book: Wolf’s Dictionary
Шаг 4. Изучите терминологию = Step 4. Learn the terms
Шаг 5. Составьте собственный «словарь» = Step 5. Build your own glossary
МЕНЕДЖЕР ПРОДУКТА = PRODUCT MANAGER
Человек-паук = Spider-Man
Сайт: спикеры = Site: speakers
Билеты = Tickets
Фото: сцена = Photo: stage
Фото: команда = Photo: team
Фото: армрестлинг = Photo: arm wrestling
Фото: бокалы = Photo: glasses
Фото: участники = Photo: attendees
Фото: настолки = Photo: board games
Фото: за столом = Photo: at the table
Глитч = Glitch
Стрелка = Arrow
Иконка: общение = Icon: chat
QR-код = QR code
Иконка: сообщество = Icon: community
Частицы = Particles
ССЫЛКА В ОПИСАНИИ = LINK IN DESCRIPTION
Три мушкетёра = Three Musketeers
Обложка = Cover
Слёзы = Tears
Наполеон = Napoleon
На троне = On the throne
Старые фото = Old photos
Трио = Trio
Старый выпуск = Old episode
Интервью: покупки = Interview: shopping
Интервью за столом = Table interview
Блогер, истеричка, артист = Blogger, drama queen, artist
Ч/б эффект = B/W effect
Светлый фон = Light background
Тёмный фон = Dark background
Карточка: 2 990 ₽ = Card: 2,990 ₽
Карта Wayment = Wayment card
Промокод FIN300 = Promo code FIN300
Цифры 1–13 = Numbers 1–13
Номер раздела: 4 = Section number: 4
Расчёт: 96 $ = Total: $96
переплата небольшая = small markup
я — фанатка своей карты = I’m a fan of my card
но проверим и другие способы = but let’s check other ways too
а может, есть проще и надёжнее? = maybe there’s a simpler, safer way?
маркетплейсы = marketplaces
готовые предзаказы GTA 6 = ready GTA 6 pre-orders
предложений много = lots of offers
Сайт магазина = Store website
Вебкамера крупно = Webcam close-up
Сценарий провален = Scenario failed
Геймплей крупно = Gameplay close-up
Киношный бой = Cinematic fight
Взрыв = Explosion
Сценарий пройден = Scenario passed
Затемнение = Fade to black
Игрок и тренер = Player and coach
ПОПЫТКА: = ATTEMPT:
Неоновая надпись = Neon sign
Трещина на экране = Screen crack
Фильм: свиток = Film: scroll
Фрай с деньгами = Fry with money
Лупа и смета = Magnifier, estimate
Завышенные цены в смете = Inflated prices in the estimate
Счётчик 0 → 20 % = Counter 0 → 20%
Эффект: снег = Effect: snow
АЛЛОКАЦИЯ = ALLOCATION
AI ассистент = AI assistant
Заставка «Подкаст» = “Podcast” intro
Девушка за ПК = Girl at a PC
Отклик на hh = Job application on hh
Эффект: воспоминание = Effect: flashback
Человечек = Little man
Заставка раздела = Section intro
Белый квадрат = White square
Логотип из кубиков = Logo made of cubes
Шампанское = Champagne
digital-галера = digital sweatshop
ЦЕНА МАРКЕТИНГА = COST OF MARKETING
Шторка = Wipe
Цех: фон = Factory: background
Фасовщица = Packer
Конвейер, таймлапс = Conveyor, timelapse
Мармелад = Gummies
Склад = Warehouse
Цех: экран = Factory: screen
Весы = Scales
Автокресло = Car seat
Антон с куклами = Anton with dolls
Весы и коробка = Scales and box
Коробка = Box
Сборка набора = Packing a set
Лакрица = Liquorice
Мармелад крупно = Gummies close-up
Антон на складе = Anton in the warehouse
Конверт = Envelope
Портрет = Portrait
Осьминог = Octopus
Снежинки, мармеладки = Snowflakes, gummies
Экран с лицом = Screen with a face
Силуэт = Silhouette
Лица работников = Workers’ faces
Салют = Fireworks
по 7 дней в неделю = 7 days a week
кто за этим стоит? = who is behind this?
кто 11 месяцев = who spends 11 months
откладывает = putting it off
чтобы в декабре = so that in December
сделать из нас = to make us
сладких деньков = sweet days
С новым = Happy New Year
Телефон, акции = Phone, stocks
График биржи = Stock chart
Телефон, биржа = Phone, exchange
Превью ролика = Video thumbnail
Сайт NordVPN = NordVPN site
Сайт ExpressVPN = ExpressVPN site
Тарифы NordVPN = NordVPN plans
Тарифы ExpressVPN = ExpressVPN plans
Сайт Red Shield = Red Shield site
Отзывы = Reviews
Прищур в лесу = Squint in the woods
Аниме: взгляд = Anime: stare
Гости студии = Studio guests
На скамейке = On the bench
Персонаж думает = Character thinking
Укол в живот = Belly injection
Глюкометр = Glucose meter
Глюкометр 5,7 = Glucose meter 5.7
Сосуды = Blood vessels
Эритроциты = Red blood cells
Боль в животе = Stomach pain
Сердце = Heart
Клетки = Cells
Обморок = Fainting
Рука = Hand
Бокалы = Glasses
Головокружение = Dizziness
Шприц = Syringe
Инсулин, яд = Insulin, poison
Пьёт воду = Drinking water
Укол = Injection
Жажда = Thirst
Реанимация = Intensive care
Сосуды мозга = Brain vessels
Усталость = Fatigue
Боль в ноге = Leg pain
Капля крови = Drop of blood
Диаграмма: первая работа = Chart: first job
Диаграмма: занятость = Chart: employment
Диаграмма: опыт = Chart: experience
Логотипы Upwork и Fiverr = Upwork and Fiverr logos
Вырезка спикера = Speaker cutout
Аниме: карта = Anime: map
Ночной бар = Night bar
Крис = Chris
Крис на вышке = Chris on the tower
Двое у стены = Two by the wall
Чилл-гай = Chill guy
Аниме: глаза = Anime: eyes
Аниме = Anime
Панда = Panda
Карта Сингапура = Map of Singapore
Оплата картой = Card payment
Claude, вход = Claude, login
Claude, блокировка = Claude, block
Список серверов = Server list
VPN-приложение = VPN app
Флаг Германии = German flag
Флаг США = US flag
Письмо о блокировке = Ban email
Персонаж разводит руками = Character shrugs
Гвоздезабивной пистолет = Nail gun
Первая доска = First board
Стремянка = Stepladder
Потолок, таймлапс = Ceiling, timelapse
Сверление = Drilling
Отверстие = Hole
Доска с отверстиями = Board with holes
Другой угол, таймлапс = Other angle, timelapse
Компрессор = Compressor
Задержание = Arrest
Фото у посольства = Photo at the embassy
Съезд партии = Party congress
Съезд, выступление = Congress, speech
Стрим с чатом = Stream with chat
Цех, общий = Factory, wide
На коленях = On his knees
Цех, со спины = Factory, from behind
Стул, упаковки = Chair, packs
Плакат = Poster
Карта России = Map of Russia
Ленточка = Ribbon
Ленточки, макро = Ribbons, macro
Срез, макро = Cut, macro
Ленточка в руке = Ribbon in hand
Стул, макро = Chair, macro
Медсестра = Nurse
Смирительная рубашка = Straitjacket
Логотип Chupa Chups = Chupa Chups logo
Упаковки = Packs
Упаковка, стрелки = Pack, arrows
Упаковки вокруг = Packs all around
Рисованные бойцы = Drawn fighters
Фото полки = Photo of the shelf
через 2–3 недели = in 2–3 weeks
в 2 раза кислее = twice as sour
с редкой начинкой = with a rare filling
Метки Пятёрочек = Store map pins
Заставка KUJI = KUJI intro
Зал конференции = Conference hall
Капкейки = Cupcakes
Монтаж стенда = Building the stand
Стройка = Construction
Канапе = Canapés
Таймер на сцене = Stage timer
Гостья = Female guest
Команда = Team
Селфи с залом = Selfie with the audience
Проезд по городу = Drive through the city
Вывеска Frontend Conf = Frontend Conf sign
Фасад = Façade
Купол, инверсия = Dome, inverted
Купол = Dome
Манекены = Mannequins
Ночной клуб = Night club
Торонто = Toronto
Банка в тоннеле = Can in a tunnel
Гость с камерой = Guest with a camera
Участник = Attendee
Собака = Dog
Сотрудница = Staff member
Прогуляемся? = Shall we walk?
Ножницы = Scissors
Хищник = Predator
Хищник: рукопожатие = Predator: handshake
Офис с котами = Office with cats
Стэнли = Stanley
Слайд доклада = Talk slide
1200 участников = 1,200 attendees
152 заявки на CFP = 152 CFP entries
Засветка = Light leak
Банка «Онтико» = Ontico can
Обводка = Outline
Дед у компьютера = Grandpa at a computer
Голлум = Gollum
Голлум, картинка = Gollum, picture
Да я с ОМ с самого начала = I’ve been with OM from day one
Мерзкие маленькие фродеры = Nasty little fraudsters
Фон: C BLOCK = Background: C BLOCK
Дверь, таймлапс = Door, timelapse
Распил доски = Sawing a board
Торцовка = Mitre saw
Обшивка дома = House cladding
Леса, таймлапс = Scaffolding, timelapse
Гвоздезабивка = Nailing
Угольник = Set square
Дом, общий план = House, wide shot
Фронтон = Gable
Крыша = Roof
189 000 р = 189,000 ₽
25 000 р = 25,000 ₽
Трейдер и камеры = Trader and cameras
Сплит с графиком = Split with chart
Плашка: Andrea Cimi = Plate: Andrea Cimi
Плашка: Imre Gans = Plate: Imre Gans
Кофе = Coffee
Чашка = Cup
Кофемашина = Coffee machine
Ведущая = Female host
Столб фундамента = Foundation post
Двор = Yard
Настил, таймлапс = Decking, timelapse
Настил = Decking
Плашка соцсетей = Social media plate
Колонна войск = Troop column
Бреслау, собор = Breslau, cathedral
Трамвай = Tram
Велосипедист = Cyclist
Кинотеатр = Cinema
Кабриолет = Convertible
Офицеры = Officers
Дальномер = Rangefinder
Рукопожатие = Handshake
Табличка Breslau = Breslau sign
Патруль = Patrol
Горожане = Townspeople
Баррикады = Barricades
Балки = Beams
Завал = Rubble
Горящий дом = Burning house
Фон: металл = Background: metal
Комплекс I = Complex I
Мембрана, протоны = Membrane, protons
АТФ-синтаза = ATP synthase
Четыре комплекса = Four complexes
Мембрана = Membrane
Митохондрия, макро = Mitochondrion, macro
Митохондрия = Mitochondrion
Митохондрия в разрезе = Mitochondrion, cutaway
Электрон-транспортная цепь = Electron transport chain
4 молекулярные машины = 4 molecular machines
МНОГО H⁺ = HIGH H⁺
73 субъединицы = 73 subunits
≈20 000 аминокислот = ≈20,000 amino acids
Список лекарств = List of drugs
Клеточная мембрана = Cell membrane
Домены крупно = Domains close-up
Сближение доменов = Domains closing
P-гликопротеин, вход = P-glycoprotein, entry
P-гликопротеин, АТФ = P-glycoprotein, ATP
P-гликопротеин, выброс = P-glycoprotein, release
ЦИКЛ РАБОТЫ = WORK CYCLE
Молекула входит в камеру = Molecule enters the chamber
АТФ и «мощные руки» = ATP and “powerful arms”
Изменение формы белка = Protein changes shape
ШАГ = STEP
Сборка, макро = Assembly, macro
Ядро клетки = Cell nucleus
Пора сверху = Pore from above
Готовая пора, разрез = Finished pore, cutaway
Сито из белков = Protein sieve
Белок с меткой = Tagged protein
Контроль доступа = Access control
ГОТОВАЯ ПОРА = FINISHED PORE
СИТО ИЗ БЕЛКОВ = PROTEIN SIEVE
Карта: middle → senior = Map: middle → senior
Воронка = Funnel
Сайт курса = Course site
Код = Code
Переговоры = Negotiation
Беседа = Conversation
Стол сверху = Table from above
Деньги = Money
Газеты = Newspapers
Фото Эйнштейна = Photo of Einstein
Статья: Минфин = Article: Finance Ministry
Фон OM = OM background
Плашка источника = Source plate
Улица = Street
Переулок = Alley
Диваны с коврами = Sofas with rugs
Монастырь = Monastery
Белые скалы = White cliffs
Гора, дрон = Mountain, drone
Кот = Cat
Флаги = Flags
Деревня, дрон = Village, drone
Лес, дрон = Forest, drone
Дорога, дрон = Road, drone
Вершина = Summit
Муфлон = Mouflon
Черепашонок = Baby turtle
Пляж = Beach
Верхом = On horseback
Закат, дрон = Sunset, drone
Монах = Monk
Стол, набор = Table, set
Антон в студии = Anton in the studio
Фон: размытие = Background: blur
Стол, кучки = Table, piles
Фон: отзывы = Background: reviews
Стол, поштучно = Table, one by one
Антон, тёмный фон = Anton, dark background
Суп = Soup
Антон крупно = Anton close-up
Урна = Bin
Лакрица в урне = Liquorice in the bin
Набор сверху = Set from above
Антон с набором = Anton with a set
30% мармелада = 30% of gummies
в нашем наборе = in our set
ТЕКСТ и стрелка = TEXT and arrow
всегда разные = always different
либо обожаешь = you either love it
Карточки отзывов = Review cards
Отзывы и фото = Reviews and photos
Вырезка Антона = Anton cutout
Плашки «топ», «не топ» = Plates: top, not top
Океан = Ocean
Комета = Comet
Озеро, стакан = Lake, glass
Под водой = Underwater
Солнечная система = Solar System
Метеорит = Meteorite
Водопад = Waterfall
Вулкан, схема = Volcano, diagram
Логотип = Logo
Код на экране = Code on screen
Серверы = Servers
Мониторы с кодом = Monitors with code
Окно с SQL = SQL window
Иконки: обмен = Icons: exchange
Логотип MongoDB = MongoDB logo
` : '').split('\n').filter(Boolean).map(l => { const i = l.indexOf(' = '); return [l.slice(0, i), l.slice(i + 3)]; }));

/* перевод одной надписи: «Кофе 2», «Голос 1.wav», «Хищник, звук», «ТЕКСТ: …» собираются из частей */
const said = new Map();
function say(s) {
  if (!EN || typeof s !== 'string') return s; if (said.has(s)) return said.get(s);
  let m, r = s; const k = s.trim();
  if (k in DICT) r = s.replace(k, () => DICT[k]);
  else if (m = k.match(/^(.+)(\.wav|\.mp4)$/)) r = say(m[1]) + m[2];
  else if (m = k.match(/^(.+), звук$/)) r = say(m[1]) + ', sound';
  else if (m = k.match(/^ТЕКСТ: (.+)$/)) r = 'TEXT: ' + say(m[1]);
  else if (m = k.match(/^(.+) (\d+)$/)) r = say(m[1]) + ' ' + m[2];
  if (said.size < 5000) said.set(s, r); return r;
}
if (EN) {
  document.documentElement.lang = 'en'; document.title = 'Marsel Mityagin, video editor';
  document.querySelector('meta[name=description]').content = 'Editing for long YouTube videos, podcasts and Shorts. 41 videos in the portfolio, 49 million views on YouTube.';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) w.currentNode.data = say(w.currentNode.data);
}
{ const b = document.getElementById('lang'); b.innerHTML = EN ? '<b>EN</b><i>/</i><span lang="ru">RU</span>' : '<b>RU</b><i>/</i><span lang="en">EN</span>'; b.setAttribute('aria-label', EN ? 'Русская версия' : 'English version');
  b.onclick = () => { const l = EN ? 'ru' : 'en'; try { localStorage.setItem('lang', l); } catch {} location.hash = l; location.reload(); }; }
