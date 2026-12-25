import { AssemblyGame } from "./assembly.js";

const red = "#ff5357", yellow = "#ffce43", blue = "#429afa", silver = "#deebff";
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, stroke = "#1a304a") => `<path d="${d}" stroke="${stroke}" stroke-width="9" fill="none"/>`;
const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

// Side view keeps all three engines visible and gives each component its own drop area.
const parts = [
  ["Нос ракеты", path("M933 165Q1010 183 1077 233Q1091 245 1077 257Q1010 307 933 325Q980 245 933 165Z",red)
    + line("M979 202L1038 233","#ffaaa3")],
  ["Носовой отсек", path("M840 144Q891 152 933 165Q980 245 933 325Q891 338 840 346Q872 245 840 144Z",yellow)
    + circle(899,245,18,"#fff9c4")],
  ["Иллюминатор", path("M635 139Q750 127 840 144Q872 245 840 346Q750 363 635 351Z",silver)
    + circle(739,245,82,blue) + circle(739,245,62,"#6fe8ff")
    + line("M703 240L735 208M722 266L770 218","white")],
  ["Звёздный отсек", path("M471 139H635V351H471Q431 245 471 139Z",blue)
    + path("M549 173L569 220L620 226L582 262L592 313L549 286L504 313L515 262L475 226L528 220Z",yellow)],
  ["Красный пояс", path("M400 139H471Q431 245 471 351H400Z",red)
    + circle(428,173,10,silver) + circle(428,317,10,silver)],
  ["Моторный отсек", path("M315 166L400 139V351L315 324Z",silver)
    + line("M339 210H375M339 245H375M339 280H375")],
  ["Верхнее крыло", path("M314 70H496L635 139H400L315 166L280 139Z",red)
    + line("M387 105H483","#ffa29c")],
  ["Верхушка крыла", path("M314 70L273 32Q262 17 294 17H378Q400 17 496 70Z",yellow)],
  ["Нижнее крыло", path("M280 351L315 324L400 351H635L496 420H314Z",red)
    + path("M370 385H475L441 402H355Z",silver)],
  ["Нижний кончик крыла", path("M314 420H496Q420 473 359 473H277Q268 473 276 460Z",blue)
    + circle(343,446,12,yellow)],
  ["Верхний ускоритель", path("M218 80H309L314 70L280 139L315 166H218Z",blue)
    + line("M234 103H279M234 130H258","white")],
  ["Нижний ускоритель", path("M218 324H315L280 351L314 420H245Q218 420 218 395Z",silver)
    + circle(251,368,17,red)],
  ["Верхнее сопло", path("M146 70L218 91V155L146 176Z","#6780ab")
    + line("M169 101V146")],
  ["Нижнее сопло", path("M147 318L218 342V395L147 421Z","#667aa5")
    + path("M162 345H180V393H162Z",yellow)],
  ["Верхнее пламя", path("M146 83Q95 74 53 89L81 110L20 137Q78 179 146 159Z","#ff9227")
    + path("M146 108L89 135L146 140Z",yellow)],
  ["Нижнее пламя", path("M147 336Q98 312 19 356L71 371L39 407Q100 421 147 401Z",red)
    + path("M147 355L85 362L147 383Z",yellow)],
  ["Кольцо двигателя", path("M256 166H315V324H256Q236 245 256 166Z",yellow)
    + line("M272 200V290","#fff5b2")],
  ["Главное сопло", path("M168 194L251 190Q241 245 251 300L168 296Z","#657da2")
    + line("M191 214V277M219 214V277")],
  ["Сердцевина пламени", path("M168 203Q119 192 88 221L111 245L88 269Q119 298 168 287Z",yellow)
    + path("M168 227L130 245L168 263Z","#fff7c0")],
  ["Хвост пламени", path("M88 221L111 245L88 269L12 245Z","#ff8934")],
];

export const RocketAssemblyGame = new AssemblyGame({
  id: "rocketAssembly", name: "Ракета", parts, viewBox: "0 0 1100 490",
  instruction: "Собери ракету", ready: "Ракета готова!",
  intro: "Собери ракету! Перетащи детали снизу на свои места.",
  success: "Ракета готова! Поехали!",
});
