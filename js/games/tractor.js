import { AssemblyGame } from "./assembly.js";
import { tractorWork } from "./tractorWork.js";

const blue = "#1888ef", navy = "#115cba", gold = "#ffc73a", steel = "#607894";

function wheel(x, y, radius, count, rim = gold) {
  const ring = (r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const around = (n, shape) => Array.from({ length: n }, (_, i) =>
    `<g transform="translate(${x} ${y}) rotate(${360 * i / n})">${shape}</g>`).join("");
  return ring(radius, "#34425b") +
    around(count, `<path d="M-9 ${-radius+8}l18 13" stroke="#71819c" fill="none" stroke-width="8"/>`) +
    ring(radius * .69, "#182843") + ring(radius * .6, rim) +
    ring(radius * .37, "#ff9934") + ring(radius * .21, "#fff1ab") +
    around(radius > 100 ? 6 : 4, `<circle cy="${-radius*.48}" r="${radius*.048}" fill="#fff5c3" stroke-width="3"/>`);
}

// The blueprint, tray and moving part are all drawn from these same shapes.
const parts = [
  ["Кабина", `
    <path d="M143 68H378L414 262H352A165 165 0 0 0 143 183Z" fill="${navy}"/>
    <path fill="#90e4ff" d="M164 90H235V151Q195 145 164 155Z"/>
    <path fill="#a2edff" d="M257 90H358L386 233H360Q322 178 257 158Z"/>
    <path d="M277 137L306 108M304 144L337 111M181 126L199 108" stroke="#f4ffff" fill="none" stroke-width="10"/>
    <path d="M355 221l18-38m-19-9 30 14" stroke-width="9" fill="none"/>`],
  ["Крыша", `
    <path d="M112 68Q97 66 103 47L118 25Q124 17 149 17H370Q398 17 420 47Q433 68 412 68Z" fill="${blue}"/>
    <path d="M151 34H342" stroke="#84d9ff" stroke-width="9" fill="none"/>`],
  ["Заднее крыло", `
    <path d="M40 336A165 165 0 0 1 370 336H341A136 136 0 0 0 69 336Z" fill="${blue}"/>
    <path d="M80 252Q121 190 195 186" stroke="#82dcff" fill="none"/>`],
  ["Капот", `
    <path d="M395.5 162H645Q684 162 690 183V291H364L352 262H414Z" fill="${blue}"/>
    <path d="M429 181H627" fill="none" stroke="#91deff" stroke-width="10"/>
    <path d="M445 214l-9 34m38-34-9 34m38-34-9 34" stroke-width="10"/>
    <rect x="548" y="215" width="70" height="23" rx="11" fill="${gold}"/>`],
  ["Выхлопная труба", `
    <path d="M490 162V89H502V50Q502 24 526 24H563V51H537V89H549V162Z" fill="${steel}"/>
    <path d="M490 89H549M506 109V142" fill="none"/>`],
  ["Решётка с фарой", `
    <path d="M690 183H724Q755 183 755 218V291H690Z" fill="${steel}"/>
    <rect x="701" y="197" width="40" height="32" rx="12" fill="${gold}"/>
    <path d="M706 248H739M706 271H739" fill="none" stroke-width="8"/>`],
  ["Подножка", `
    <path d="M364 291H564V374H516V419H390V376H370V336Z" fill="${steel}"/>
    <path d="M390 376H516V343H405M411 397H486" fill="none" stroke-width="8"/>
    <rect x="388" y="306" width="150" height="19" rx="9" fill="${gold}"/>`],
  ["Бампер", `
    <path d="M755 252H786V286H815Q829 286 829 300V342Q829 355 816 355H748V291H755Z" fill="#ff7340"/>
    <path d="M773 309H805M773 332H805" fill="none"/>`],
  ["Большое колесо", wheel(205,336,136,18)],
  ["Маленькое колесо", wheel(654,382,90,13,"#ff8341"), "front-wheel"],
];

export const TractorGame = new AssemblyGame({
  id: "tractor", name: "Синий трактор", parts, viewBox: "0 0 850 490",
  instruction: "Собери трактор", ready: "Трактор готов!",
  intro: "Собери синий трактор! Перетащи детали снизу на свои места.",
  success: "Ура! Синий трактор готов!",
  afterAssembly: tractorWork,
});
