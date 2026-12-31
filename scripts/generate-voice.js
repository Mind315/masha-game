/**
 * Generates neural Russian voice clips via Microsoft Edge TTS.
 * Run: npm run voice
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { EdgeTTS } = require("node-edge-tts");

const OUT_DIR = path.join(__dirname, "..", "assets", "voice");
const MANIFEST = path.join(OUT_DIR, "manifest.json");

const VOICE = "ru-RU-SvetlanaNeural";
const LANG = "ru-RU";

function keyFor(text) {
  return crypto.createHash("sha1").update(text.trim().toLowerCase()).digest("hex");
}

function pluralize(n, forms) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

const NUM_WORDS = {
  masc: ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать"],
  fem: ["", "одну", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать"],
  neuter: ["", "одно", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать"],
};

function buildPhrases() {
  const set = new Set();
  set.add("Смотри, низкие скалы! Под ними иди шагом. Через провалы прыгай!");
  set.add("Прыгай через лаву! На пружинке ты взлетишь ещё выше!");
  set.add("Последняя вершина! Чередуй шаги и прыжки.");
  set.add("Это птеродактиль! Выбери цвет его крыльев.");
  set.add("Расправь крылья! Давай полетаем, покружимся и потанцуем!");
  set.add("Доброе утро! Взлетаем!");
  set.add("Собирай звёздочки! Нажимай на тучки и воздушные шары, чтобы их облететь.");
  set.add("Второй уровень! Собери двадцать звёздочек.");
  set.add("Третий уровень! Собери тридцать звёздочек.");
  set.add("Плыви за рыбкой! Выбирай стрелку вверх, вниз или прямо.");
  set.add("Лети за звёздочкой! Выбирай стрелку вверх, вниз или прямо.");
  set.add("Ищи следующую рыбку между кораллами!");
  set.add("Пролетай между скалами и собирай звёздочки!");
  set.add("Осторожно! Обходи препятствия и ищи светящиеся колечки.");
  set.add("Голубая стрелка поможет проскочить сразу два ряда!");
  set.add("Ура! Мы нашли подводные сокровища!");
  set.add("Ура! Мы долетели до радуги!");
  set.add("Нажми стрелку вправо, чтобы шагнуть. Стрелка вверх поможет запрыгнуть на уступ!");
  set.add("Пятый уровень! Перепрыгивай через пропасти и собирай мясо!");
  set.add("Шестой уровень! Прыгай с вершины на вершину!");
  set.add("Ура! Рекс покорил все горы!");
  set.add("Второй уровень! Собери двадцать кусочков мяса.");
  set.add("Третий уровень! Собери тридцать кусочков мяса.");
  set.add("Второй уровень! Поймай двадцать рыбок.");
  set.add("Третий уровень! Поймай тридцать рыбок.");
  set.add("Ура! Все три уровня пройдены!");
  set.add("Это маленький плезиозавр! Какого он будет цвета?");
  set.add("Малыш хочет кушать. Дай ему пять рыбок!");
  set.add("Давай нырять, плавать и танцевать!");
  set.add("Солнышко встало! Поплыли за рыбками!");
  set.add("Нажимай на рыбок, чтобы их поймать. Нажми на препятствие или на свободную дорожку, чтобы его обойти!");
  set.add("Ура! Мы поймали десять рыбок!");
  set.add("Постучи по яйцу десять раз. Кто там спрятался?");
  set.add("Это маленький тираннозавр! Выбери для него цвет.");
  set.add("Малыш проголодался! Дай ему пять кусочков мяса.");
  set.add("Теперь напои малыша. Дай ему ведёрко воды.");
  set.add("Пора на зарядку! Давай попрыгаем, побегаем и потанцуем!");
  set.add("Малыш устал. Нажми на луну, чтобы уложить его спать.");
  set.add("Спокойной ночи, малыш!");
  set.add("Солнышко встало! Пора на прогулку!");
  set.add("Нажимай на мясо, чтобы его собрать. Нажимай на камни, яблоки и лужи, чтобы их перепрыгнуть!");
  set.add("Ура! Мы собрали десять кусочков мяса!");
  const add = (t) => {
    if (t && String(t).trim()) set.add(String(t).trim());
  };

  // Underwater nursery
  [
    "Укрась морское дно! Перенеси картинки на их места.",
    "Покорми шесть рыбок! Перетащи корм из баночки в воду.",
    "Лопай цветные пузырьки! У каждой рыбки их пять.",
    "Постучи по каждой икринке пять раз. Внутри прячется малёк!",
    "Помоги малышам найти своих мам! Перенеси каждого малька к рыбке такого же цвета.",
    "Молодец, Машенька! Все малыши нашли своих мам!",
  ].forEach(add);

  // Chicken yard
  [
    "Покорми курочек! Перетащи зёрнышки из мешка на травку.",
    "Напои курочек! Перетащи ведёрко с водой на травку.",
    "Курочки снесли яички! Перетащи их в корзинку.",
    "Постучи по каждому яичку шесть раз!",
    "Смотри! Вылупились шесть цыплят!",
  ].forEach(add);

  // UI / navigation
  [
    "Привет! Давай исследуем остров!",
    "Лес! Давай пойдём исследовать лес!",
    "Выбери игру на карте леса!",
    "Море! Давай пойдём исследовать море!",
    "Выбери игру на карте моря!",
    "Назад",
    "Возвращаемся на остров!",
    "Возвращаемся в море!",
    "Ура! Ты выполнил задание! Получай звёздочку!",
    "Ты выполнил задание! Получай звёздочку!",
    "Снова получилось! Ты молодец!",
    "Эта игра скоро появится!",
    "Эта игра скоро откроется!",
    "Прогресс сброшен.",
    "Скоро здесь будет ферма!",
    "Скоро здесь будет город!",
    "Скоро здесь будет море!",
    "Скоро здесь будет космос!",
    "Правильно! Молодец!",
    "У тебя получилось!",
    "Попробуй ещё раз.",
    "Хм... Давай посмотрим внимательно.",
    "Сколько драконов?",
    "Космос! Давай искать буквы среди звёзд!",
  ].forEach(add);

  // Space letters. Use spoken letter names so TTS does not read isolated symbols oddly.
  const spaceLetters = [
    { letter: "А", voice: "а" },
    { letter: "О", voice: "о" },
    { letter: "У", voice: "у" },
    { letter: "И", voice: "и" },
    { letter: "М", voice: "эм" },
    { letter: "С", voice: "эс" },
    { letter: "К", voice: "ка" },
    { letter: "Т", voice: "тэ" },
    { letter: "П", voice: "пэ" },
    { letter: "Р", voice: "эр" },
    { letter: "Л", voice: "эль" },
    { letter: "В", voice: "вэ" },
    { letter: "Д", voice: "дэ" },
    { letter: "Я", voice: "я" },
  ];
  const letterVoice = Object.fromEntries(spaceLetters.map((item) => [item.letter, item.voice]));
  add("Найди букву жэ!");
  add("Найди букву эн!");
  add("Буква эн! Ракета взлетает!");
  spaceLetters.forEach(({ voice }) => {
    add(`Найди букву ${voice}!`);
    add(`Найди такую же букву ${voice}!`);
    add(`Попробуй ещё раз. Найди букву ${voice}.`);
    add(`Буква ${voice}! Ракета взлетает!`);
    add(`Сейчас нужна буква ${voice}.`);
    add(`Такая же буква ${voice}!`);
  });

  for (const word of ["кот", "дом", "сок", "мак", "рак", "кит", "луна", "лиса", "рука"]) {
    add(`С какой буквы начинается слово «${word}»?`);
    add(`Запусти ракеты по порядку. Собери слово «${word}»!`);
    add(`Получилось слово «${word}»!`);
  }
  add("Соедини звёзды по порядку. Начни с единицы!");
  add("Соедини звёзды по алфавиту. Начни с буквы А!");
  for (const name of ["домик", "рыбка", "корона", "сердечко", "ракета", "бабочка"]) {
    add(`Смотри, это ${name}!`);
  }
  const constellationRounds = ["МА", "АМ", "СО", "ОС", "РА", "УР"];
  constellationRounds.forEach((word) => {
    const letters = word.split("");
    const spoken = letters.map((letter) => letterVoice[letter]).join(", ");
    add(`Собери ${word}. Нажми ${spoken}.`);
    add(`Получилось ${word}!`);
    add(`Буква ${letterVoice[letters[0]]}. Теперь ${letterVoice[letters[1]]}.`);
  });
  add("Найди такую же букву!");

  const spaceWords = [
    { letter: "М", name: "машина" },
    { letter: "М", name: "мяч" },
    { letter: "К", name: "кот" },
    { letter: "К", name: "кукла" },
    { letter: "Д", name: "дом" },
    { letter: "Д", name: "дерево" },
    { letter: "С", name: "солнце" },
    { letter: "С", name: "сок" },
    { letter: "Р", name: "рыба" },
    { letter: "Р", name: "ракета" },
    { letter: "Я", name: "яблоко" },
    { letter: "У", name: "утка" },
  ];
  [...new Set(spaceWords.map((word) => word.letter))].forEach((letter) => {
    add(`Что начинается на букву ${letterVoice[letter]}?`);
    add(`Попробуй ещё раз. Что начинается на букву ${letterVoice[letter]}?`);
  });
  spaceWords.forEach((word) => {
    add(`${word.name}. Начинается на букву ${letterVoice[word.letter]}!`);
  });

  // Space counting 10-20
  add("Ферма! Давай поиграем в паровозик!");
  add("Ферма! Выбери игру!");
  add("Собери синий трактор! Перетащи детали снизу на свои места.");
  add("Собери ракету! Перетащи детали снизу на свои места.");
  add("Ракета готова! Поехали!");
  for (const vessel of ["корабль", "лодку", "подводную лодку"]) {
    add(`Собери ${vessel}! Перетащи детали снизу на свои места.`);
  }
  add("Корабль готов! Полный вперёд!");
  add("Лодка готова! Поплыли!");
  add("Подводная лодка готова! Погружаемся!");
  add("Возьми деталь внизу и перетащи её на такой же контур.");
  add("Попробуй ещё раз. Найди, куда подходит эта деталь.");
  add("Ура! Синий трактор готов!");
  for (const [name, object, location] of [
    ["Кошка", "кошку", "кошке"],
    ["Курочка", "курочку", "курочке"],
    ["Рыбка", "рыбку", "рыбке"],
  ]) {
    add(`Собери ${object}! Нажми на белый кусочек.`);
    add(`Сначала выбери белый кусочек на ${location}.`);
    add(`${name} готова! Теперь выбери краску и раскрась картинку.`);
  }
  [
    "Собери коровку! Нажми на белый кусочек.",
    "А теперь найди такой же цветной кусочек!",
    "Сначала выбери белый кусочек на коровке.",
    "Поищи ещё. У кусочка должна быть такая же форма.",
    "Коровка готова! Теперь выбери краску и раскрась картинку.",
    "Выбери краску и нажми туда, где хочешь раскрасить.",
    "Когда закончишь, нажми на галочку!",
  ].forEach(add);
  add("Соедини точки по порядку. Начни с единицы!");
  add("Получился диплодок!");
  add("Выбери яйцо и соедини точки!");
  for (const color of ["чёрный", "синий", "зелёный", "жёлтый", "красный", "фиолетовый"]) {
    add(`Получился ${color} дракон!`);
  }
  for (const tens of ["двадцать", "тридцать"]) {
    for (const unit of NUM_WORDS.masc.slice(1, 10)) add(`Найди число ${tens} ${unit}!`);
  }
  add("Найди число тридцать!");
  add("Найди число сорок!");
  for (const name of [
    "стегозавр", "трицератопс", "тираннозавр", "анкилозавр", "паразауролоф",
    "спинозавр", "пахицефалозавр", "брахиозавр",
  ]) {
    add(`Получился ${name}!`);
  }
  ["а", "бэ", "вэ", "гэ", "дэ", "е"].forEach((voice) => add(`Найди букву ${voice}!`));
  ["ноль", ...NUM_WORDS.masc.slice(1, 10)].forEach((word) => add(`Найди число ${word}!`));
  const spaceNumberWords = {
    10: "десять",
    11: "одиннадцать",
    12: "двенадцать",
    13: "тринадцать",
    14: "четырнадцать",
    15: "пятнадцать",
    16: "шестнадцать",
    17: "семнадцать",
    18: "восемнадцать",
    19: "девятнадцать",
    20: "двадцать",
  };
  add("Сколько звёзд в созвездии?");
  add("Попробуй ещё раз. Сколько звёзд?");
  Object.entries(spaceNumberWords).forEach(([num, word]) => {
    add(`${word} звёзд! Правильно!`);
    add(`Найди число ${word}!`);
    add(`Найди число ${word}.`);
    add(`Попробуй ещё раз. Найди число ${word}.`);
    add(`Число ${word}! Правильно!`);
  });

  // Sea boats — hull, anchors, then sail
  const boatColors = [
    { name: "красный", plural: "красные" },
    { name: "жёлтый", plural: "жёлтые" },
    { name: "зелёный", plural: "зелёные" },
    { name: "синий", plural: "синие" },
    { name: "оранжевый", plural: "оранжевые" },
    { name: "фиолетовый", plural: "фиолетовые" },
    { name: "розовый", plural: "розовые" },
  ];
  const withAnchors = {
    1: "с одним якорем",
    2: "с двумя якорями",
    3: "с тремя якорями",
    4: "с четырьмя якорями",
    5: "с пятью якорями",
  };
  boatColors.forEach((c) => {
    for (const sail of boatColors) {
      if (sail === c) continue;
      const shade = sail.name.replace(/ый$/, "ым").replace(/ий$/, "им");
      for (const n of [3, 4, 5]) {
        add(`Найди ${c.name} кораблик ${withAnchors[n]} и ${shade} парусом!`);
      }
    }
    add(`У неё ${c.name} хвост!`);
    add(`Найди ${c.name} кораблик!`);
    add(`Собери все ${c.plural} кораблики!`);
    for (let n = 1; n <= 5; n++) {
      add(`Найди ${c.name} кораблик ${withAnchors[n]}!`);
    }
  });

  // Sea fish — 20 colors
  const fishColors = [
    { name: "красный", fem: "красную" },
    { name: "оранжевый", fem: "оранжевую" },
    { name: "жёлтый", fem: "жёлтую" },
    { name: "зелёный", fem: "зелёную" },
    { name: "голубой", fem: "голубую" },
    { name: "синий", fem: "синюю" },
    { name: "фиолетовый", fem: "фиолетовую" },
    { name: "розовый", fem: "розовую" },
    { name: "коричневый", fem: "коричневую" },
    { name: "белый", fem: "белую" },
    { name: "чёрный", fem: "чёрную" },
    { name: "серый", fem: "серую" },
    { name: "бирюзовый", fem: "бирюзовую" },
    { name: "салатовый", fem: "салатовую" },
    { name: "бежевый", fem: "бежевую" },
    { name: "бордовый", fem: "бордовую" },
    { name: "золотой", fem: "золотую" },
    { name: "коралловый", fem: "коралловую" },
    { name: "сиреневый", fem: "сиреневую" },
    { name: "персиковый", fem: "персиковую" },
  ];
  fishColors.forEach((c) => {
    const cap = c.name[0].toUpperCase() + c.name.slice(1);
    add(`Найди ${c.fem} рыбку!`);
    add(`Найди ${c.fem} рыбку.`);
    add(`Попробуй ещё раз. Найди ${c.fem} рыбку.`);
    add(`${cap}! Молодец!`);
  });

  // Numbers
  const numbers = [
    "",
    "Один",
    "Два",
    "Три",
    "Четыре",
    "Пять",
    "Шесть",
    "Семь",
    "Восемь",
    "Девять",
    "Десять",
    "Одиннадцать",
    "Двенадцать",
    "Тринадцать",
    "Четырнадцать",
    "Пятнадцать",
    "Шестнадцать",
    "Семнадцать",
    "Восемнадцать",
    "Девятнадцать",
    "Двадцать",
  ];
  numbers.filter(Boolean).forEach(add);

  // Dragon basket (count to 20)
  const basketNums = [
    "",
    "одного",
    "два",
    "три",
    "четыре",
    "пять",
    "шесть",
    "семь",
    "восемь",
    "девять",
    "десять",
    "одиннадцать",
    "двенадцать",
    "тринадцать",
    "четырнадцать",
    "пятнадцать",
    "шестнадцать",
    "семнадцать",
    "восемнадцать",
    "девятнадцать",
    "двадцать",
  ];
  for (let n = 1; n <= 20; n++) {
    const form = n === 1 || (n >= 2 && n <= 4) ? "дракона" : "драконов";
    add(`Положи в корзину ${basketNums[n]} ${form}!`);
  }

  // Objects: [singular, gen-sg for 2-4, gen-pl for 5+, title, gender]
  const objects = [
    { forms: ["яблоко", "яблока", "яблок", "Яблоко"], gender: "neuter" },
    { forms: ["гриб", "гриба", "грибов", "Гриб"], gender: "masc" },
    { forms: ["жёлудь", "жёлудя", "желудей", "Жёлудь"], gender: "masc" },
    { forms: ["цветок", "цветка", "цветков", "Цветок"], gender: "masc" },
    { forms: ["ягодку", "ягодки", "ягодок", "Ягодка"], gender: "fem" },
  ];
  objects.forEach((o) => o.forms.forEach(add));

  // Counting instructions — number as words (correct grammar for TTS)
  for (let n = 1; n <= 15; n++) {
    for (const obj of objects) {
      const num = NUM_WORDS[obj.gender][n];
      add(`Помоги собрать ${num} ${pluralize(n, obj.forms)}!`);
    }
  }

  // Shapes
  const shapes = [
    "круг",
    "квадрат",
    "треугольник",
    "прямоугольник",
    "ромб",
    "звезда",
    "овал",
    "шестиугольник",
  ];
  shapes.forEach((s) => {
    for (const color of ["красный", "синий", "жёлтый", "зелёный", "фиолетовый", "оранжевый"]) {
      const feminine = color === "синий" ? "синюю" : color.slice(0, -2) + "ую";
      const target = s === "звезда" ? feminine + " звезду" : color + " " + s;
      add(`Найди ${target}!`);
    }
    const titled = s[0].toUpperCase() + s.slice(1);
    add(s);
    add(titled);
    add(`Найди ${s}!`);
    add(`Найди ${s}.`);
    add(`Посмотри! Где спрятался ${s}?`);
    add(`${titled}! Правильно!`);
    add(`Попробуй найти ${s}.`);
  });

  // Colors
  const colors = [
    "красный",
    "оранжевый",
    "жёлтый",
    "зелёный",
    "голубой",
    "синий",
    "фиолетовый",
    "розовый",
    "коричневый",
    "белый",
    "чёрный",
    "серый",
    "бирюзовый",
    "салатовый",
    "бежевый",
  ];
  colors.forEach((c) => {
    const titled = c[0].toUpperCase() + c.slice(1);
    add(c);
    add(titled);
    add(`Найди ${c} цвет!`);
    add(`Найди ${c} цвет.`);
    add(`${titled}! Молодец!`);
    add(`Попробуй ещё раз. Найди ${c}.`);
  });

  // Forest instructions and feedback
  add("Выбери место и нажми на деталь. Или перетащи её пальчиком!");
  add("Нажимай на кучки песка. Под ними спрятались яйца!");
  add("Постучи по каждому яйцу несколько раз. Помоги малышам вылупиться!");
  add("Посмотри, кто что хочет съесть. Дай каждому малышу его угощение!");
  add("Перетащи дождевую тучку к каждому динозаврику. Смоем грязь!");
  add("Найди каждому динозаврику похожую на него маму. Перетащи малыша к маме!");
  add("Подари каждому яйцу кристалл такого же цвета!");
  add("Нажимай на сияющие звёздочки. Научим драконят летать!");
  add("Нажми на каждого дракончика. Пусть он зажжёт свой фонарик!");
  [
    "Ура! Получай звёздочку!", "Все пары найдены!", "Найди звезду!",
    "Найди двух одинаковых животных.", "Какой картинки не хватает в конце?",
    "Найди фигуру другого цвета.", "Выбери картинку!", "Нажми на кусочек картинки.",
    "Теперь найди такой же кусочек.", "Ура! Картинка собрана!",
    "Динозавры", "Драконы", "Рыбки", "Зверята", "Цветочки", "Машинки", "Планеты",
    "Солнце", "Меркурий", "Венера", "Земля", "Марс", "Юпитер", "Сатурн", "Уран", "Нептун",
  ].forEach(add);
  ["котиков", "собачек", "лисичек", "львов", "тигров", "мишек", "слонов", "жирафов",
    "обезьянок", "лошадок", "овечек", "поросят", "пингвинов"].forEach(pair => add(`Пара ${pair}!`));
  colors.forEach(c => add(`Найди ${c.replace(/ий$/, "его").replace(/ый$|ой$/, "ого")} дракона.`));

  // Memory
  [
    "Запомни картинки!",
    "Найди одинаковые картинки!",
    "Найди две одинаковые картинки.",
    "Ура! Ты всё нашёл!",
  ].forEach(add);

  // Search objects (accusative forms used in game)
  add("Найди все картинки, которые показаны наверху!");
  ["лисичку", "медвежонка", "лягушку", "улитку", "сову", "мышку", "божью коровку", "цыплёнка", "рыбку", "черепашку", "котёнка", "щенка", "звезду", "дерево", "ёлочку", "листочек", "вишенки", "морковку", "клубничку", "грушу", "виноград", "солнышко"]
    .forEach(name => add(`Найди ${name}!`));
  const searchNames = [
    "гриб",
    "яблоко",
    "белку",
    "цветок",
    "ёжика",
    "птичку",
    "бабочку",
    "жёлудь",
    "пчёлку",
    "зайчика",
  ];
  searchNames.forEach((name) => {
    add(`Найди ${name}!`);
    add(`Найди ${name}.`);
    add(`Вот ${name}! Ты нашёл!`);
  });
  for (let i = 0; i < searchNames.length; i++) {
    for (let j = i + 1; j < searchNames.length; j++) {
      add(`Найди ${searchNames[i]} и ${searchNames[j]}!`);
      add(`Найди ${searchNames[i]} и ${searchNames[j]}.`);
    }
  }

  return [...set];
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const phrases = buildPhrases();
  console.log(`Phrases to generate: ${phrases.length}`);

  const tts = new EdgeTTS({
    voice: VOICE,
    lang: LANG,
    outputFormat: "audio-24khz-96kbitrate-mono-mp3",
    rate: "-5%",
    pitch: "+5%",
    timeout: 30000,
  });

  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
  let done = 0;
  let skipped = 0;
  let failed = 0;

  for (const text of phrases) {
    const key = keyFor(text);
    const file = `${key}.mp3`;
    const full = path.join(OUT_DIR, file);

    if (fs.existsSync(full) && fs.statSync(full).size > 500) {
      manifest[text] = `assets/voice/${file}`;
      skipped++;
      continue;
    }

    try {
      await tts.ttsPromise(text, full);
      // remove subtitle json if created
      const sub = full.replace(/\.mp3$/, ".json");
      if (fs.existsSync(sub)) fs.unlinkSync(sub);

      if (!fs.existsSync(full) || fs.statSync(full).size < 200) {
        throw new Error("empty audio");
      }
      manifest[text] = `assets/voice/${file}`;
      done++;
      process.stdout.write(`✓ ${done}/${phrases.length}: ${text.slice(0, 40)}\n`);
    } catch (err) {
      failed++;
      console.error(`✗ "${text.slice(0, 50)}": ${err.message}`);
      // small delay and retry once
      try {
        await new Promise((r) => setTimeout(r, 800));
        await tts.ttsPromise(text, full);
        const sub = full.replace(/\.mp3$/, ".json");
        if (fs.existsSync(sub)) fs.unlinkSync(sub);
        if (fs.existsSync(full) && fs.statSync(full).size > 200) {
          manifest[text] = `assets/voice/${file}`;
          done++;
          failed--;
          process.stdout.write(`✓ retry: ${text.slice(0, 40)}\n`);
        }
      } catch (e2) {
        console.error(`  retry failed: ${e2.message}`);
      }
    }

    // be polite to the service
    await new Promise((r) => setTimeout(r, 120));
  }

  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2), "utf8");
  console.log(`\nDone. new=${done} skipped=${skipped} failed=${failed}`);
  console.log(`Manifest: ${MANIFEST} (${Object.keys(manifest).length} entries)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
