import { AssemblyGame } from "./assembly.js";

const red = "#fa5353", gold = "#ffcc38", orange = "#ff8c35", blue = "#2689ed";
const navy = "#39548d", mint = "#2ac8b5", ice = "#dff6ff", glass = "#72deff";
const path = (d, color) => `<path d="${d}" fill="${color}"/>`;
const line = (d, color = "#1a304a") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="8"/>`;
const circle = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const port = (x,y,r) => circle(x,y,r,ice) + circle(x,y,r*.75,glass)
  + line(`M${x-r*.34} ${y}l${r*.34} ${-r*.34}`, "white");

const ship = [
  ["Корма", path("M40 305H225L249 422H115Q62 383 40 305Z",blue) + port(153,361,34)],
  ["Борт с двумя окнами", path("M225 305H445V422H249Z",blue) + port(295,363,33) + port(389,363,33)],
  ["Борт с якорем", path("M445 305H656L630 422H445Z",navy)
    + circle(548,331,11,gold) + line("M548 344V401M517 356H579M504 375Q548 427 592 375",gold)],
  ["Нос корабля", path("M656 305L863 258Q824 365 728 422H630Z",blue)
    + circle(731,345,20,gold) + line("M692 318L802 295",ice)],
  ["Днище", path("M115 422H728L658 471H190Z",red) + line("M237 447H493","#ffb5a0")],
  ["Задняя палуба", path("M109 305V243Q109 225 128 225H281V305Z",ice) + line("M135 265H254",blue)],
  ["Спасательный круг", path("M281 225H393V305H281Z",ice) + circle(337,265,36,red)
    + circle(337,265,16,ice)],
  ["Каюты", path("M393 225H642V305H393Z",ice)
    + path("M416 245H474V284H416ZM494 245H551V284H494ZM571 245H620V284H571Z",glass)],
  ["Носовая палуба", path("M642 305V225H704L766 280L656 305Z",gold) + line("M664 246H697")],
  ["Капитанская рубка", path("M448 225V133H682L704 225Z",ice)
    + path("M471 155H544V202H471ZM564 155H660L672 202H564Z",glass)],
  ["Крыша рубки", path("M419 133L442 89H688Q713 89 722 133Z",red) + line("M465 111H590","#ffb5a0")],
  ["Флаг", path("M555 89V17L692 44L578 71V89Z",gold)],
  ["Первая труба", path("M185 225L155 100H251L281 225Z",red)
    + path("M155 100L147 68H243L251 100Z",navy)],
  ["Вторая труба", path("M323 225L291 84H389L421 225Z",orange)
    + path("M291 84L281 43H379L389 84Z",navy) + line("M326 122H376",ice)],
  ["Кормовой флажок", path("M109 243V179L25 148L127 120V225Q109 225 109 243Z",mint)],
];

const boat = [
  ["Флаг", path("M412 80V14L251 43Z",red) + circle(377,46,12,gold)],
  ["Верх мачты", path("M412 14H448V177H412Z",orange) + line("M430 37V106",gold)],
  ["Основание мачты", path("M412 177H448V341H412Z",navy) + line("M430 233V302",glass)],
  ["Верх левого паруса", path("M412 80L272 175H393Z",gold)],
  ["Полоса левого паруса", path("M272 175H393L381 247H183Z",red) + line("M267 212H343",ice)],
  ["Низ левого паруса", path("M183 247H381L370 319H87Z",gold) + circle(311,283,20,ice)],
  ["Верх правого паруса", path("M448 35Q569 66 646 147L485 175Z",mint)],
  ["Парус со звездой", path("M485 175L646 147Q687 186 714 230L510 271Z",ice)
    + path("M596 165L610 193L643 195L618 217L628 244L597 229L570 246L574 218L551 201L582 195Z",red)],
  ["Большой парус", path("M510 271L714 230L780 319H523Z",blue)
    + line("M585 292L700 269",glass)],
  ["Гик", path("M448 319H797L774 341H448Z",orange)],
  ["Планка кормы", path("M66 319H412V341H87Z",navy)],
  ["Корма лодки", path("M87 341H269L294 428H168Z",red) + line("M169 380H229",gold)],
  ["Борт с кругом", path("M269 341H502V428H294Z",blue) + circle(387,385,38,ice)
    + circle(387,385,19,red)],
  ["Нос лодки", path("M502 341H774L863 303Q812 394 705 428H502Z",red)
    + line("M560 375H722",ice)],
  ["Киль", path("M168 428H705Q665 477 521 477H299Q222 477 168 428Z",navy)],
];

const submarine = [
  ["Нос подлодки", path("M708 179C903 199 910 399 708 429Z",gold)
    + line("M750 367Q799 369 816 323") + circle(778,277,19,navy) + circle(784,271,6,ice)],
  ["Передний отсек", path("M569 178H708V429H569Z",orange) + port(639,293,56)],
  ["Средний отсек", path("M407 178H569V429H407Z",gold) + port(488,293,63)
    + line("M455 390H523")],
  ["Задний отсек", path("M264 192Q308 178 407 178V429Q325 429 264 415Z",gold) + port(337,293,49)],
  ["Хвост подлодки", path("M159 254Q204 208 264 192V415Q201 398 159 354Z",orange)
    + line("M194 273V339M224 248V360")],
  ["Верхний руль", path("M159 254L121 124Q217 121 264 192Q204 208 159 254Z",red)],
  ["Нижний руль", path("M159 354Q201 398 264 415Q200 483 118 479Z",blue)],
  ["Вал винта", path("M74 277H159V331H74Q40 308 74 277Z",navy) + circle(99,304,16,ice)],
  ["Верхняя лопасть", path("M74 277C-31 152 108 129 112 277Z",mint)],
  ["Нижняя лопасть", path("M74 331H112C98 486-23 396 74 331Z",mint) + circle(62,382,11,gold)],
  ["Рубка", path("M390 178L408 98H585L623 178Z",orange)
    + path("M437 121H491V154H437ZM509 121H565L578 154H509Z",glass)],
  ["Люк", path("M392 98L405 69H587L605 98Z",red)],
  ["Перископ", path("M485 69V46Q485 14 519 14H590V53H532V69Z",navy)],
  ["Линза перископа", path("M590 53V14Q650 1 650 34Q650 69 590 53Z",glass)],
  ["Нижний плавник", path("M390 429H552L517 479H334Z",blue) + line("M423 452H495",ice)],
];

function vessel(id, name, object, ready, action, parts) {
  const instruction = `Собери ${object}`;
  return new AssemblyGame({
    id, name, parts, ready, instruction, viewBox: "0 0 900 500",
    intro: `${instruction}! Перетащи детали снизу на свои места.`,
    success: `${ready} ${action}!`,
  });
}

export const seaAssembly = {
  seaShip: vessel("seaShip", "Корабль", "корабль", "Корабль готов!", "Полный вперёд", ship),
  seaSailboat: vessel("seaSailboat", "Лодка", "лодку", "Лодка готова!", "Поплыли", boat),
  seaSubmarine: vessel("seaSubmarine", "Подводная лодка", "подводную лодку", "Подводная лодка готова!", "Погружаемся", submarine),
};
