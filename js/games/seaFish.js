import { SeaChoices, shuffle } from "./seaChoices.js";

/** 20 colors — feminine accusative for «рыбку» */
const COLORS = [
  { id: "red", name: "красный", fem: "красную", hex: "#e74c3c" },
  { id: "orange", name: "оранжевый", fem: "оранжевую", hex: "#e67e22" },
  { id: "yellow", name: "жёлтый", fem: "жёлтую", hex: "#f1c40f" },
  { id: "green", name: "зелёный", fem: "зелёную", hex: "#27ae60" },
  { id: "cyan", name: "голубой", fem: "голубую", hex: "#3498db" },
  { id: "blue", name: "синий", fem: "синюю", hex: "#1f5fbf" },
  { id: "purple", name: "фиолетовый", fem: "фиолетовую", hex: "#8e44ad" },
  { id: "pink", name: "розовый", fem: "розовую", hex: "#ff6b9d" },
  { id: "brown", name: "коричневый", fem: "коричневую", hex: "#8B4513" },
  { id: "white", name: "белый", fem: "белую", hex: "#f7f7f7" },
  { id: "black", name: "чёрный", fem: "чёрную", hex: "#2c2c2c" },
  { id: "gray", name: "серый", fem: "серую", hex: "#95a5a6" },
  { id: "teal", name: "бирюзовый", fem: "бирюзовую", hex: "#1abc9c" },
  { id: "lime", name: "салатовый", fem: "салатовую", hex: "#a8e063" },
  { id: "beige", name: "бежевый", fem: "бежевую", hex: "#e8d5b7" },
  { id: "burgundy", name: "бордовый", fem: "бордовую", hex: "#800020" },
  { id: "gold", name: "золотой", fem: "золотую", hex: "#d4a017" },
  { id: "coral", name: "коралловый", fem: "коралловую", hex: "#ff7f50" },
  { id: "lilac", name: "сиреневый", fem: "сиреневую", hex: "#c8a2c8" },
  { id: "peach", name: "персиковый", fem: "персиковую", hex: "#ffcba4" },
];

const tailColors = COLORS.filter(c => ["red", "orange", "yellow", "green", "blue", "purple", "pink"].includes(c.id));

// Keep similar shades out of the same set of options.
function distinct(a, b) {
  const rgb = c => c.hex.slice(1).match(/../g).map(hex => parseInt(hex, 16));
  const other = rgb(b);
  return Math.hypot(...rgb(a).map((value, i) => value - other[i])) > 105;
}

function makeRound(color, tail) {
  const candidates = shuffle(COLORS.filter(c => distinct(c, color)));
  if (!tail) {
    const bodies = [color];
    for (const c of candidates) {
      if (bodies.every(body => distinct(body, c))) bodies.push(c);
      if (bodies.length === 4) break;
    }
    return bodies.map(body => ({ body, tail: body }));
  }

  const otherTail = shuffle(tailColors).find(c => distinct(c, tail) && distinct(c, color));
  const otherBody = candidates.find(c => distinct(c, tail) && distinct(c, otherTail));
  return [
    { body: color, tail },
    { body: color, tail: otherTail },
    { body: otherBody, tail },
    { body: otherBody, tail: otherTail },
  ];
}

export function fishSvg({body, tail}) {
  return `<svg class="sea-fish__svg" viewBox="0 0 220 160" aria-hidden="true"
    fill="${body.hex}" stroke="#183452" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <g class="fish-tail" fill="${tail.hex}">
      <path d="M132 80C148 56 186 20 206 30Q219 38 199 80Q219 122 206 130C186 140 148 104 132 80Z"/>
      <path d="M166 70L194 48M166 90L194 112" fill="none" stroke="#fff" opacity=".38" stroke-width="6"/>
    </g>
    <path d="M61 42Q80 2 122 13Q106 35 123 55M66 119Q91 154 121 142L115 108"/>
    <path class="fish-body" d="M8 80C8 28 92 2 150 80C92 158 8 132 8 80Z"/>
    <path d="M33 53Q56 35 84 47" fill="none" stroke="white" opacity=".46" stroke-width="7"/>
    <path class="fish-fin" d="M82 82Q99 65 119 79Q111 106 82 90" stroke-opacity=".45" fill="#ffffff38"/>
    <circle cx="45" cy="72" r="15" fill="white"/>
    <circle cx="42" cy="73" r="8" fill="#183452" stroke="none"/>
    <circle cx="45" cy="70" r="3" fill="white" stroke="none"/>
    <path d="M17 90Q29 104 41 94" fill="none"/>
    <ellipse cx="57" cy="95" rx="9" ry="5" fill="#ff9b88" stroke="none"/>
  </svg>`;
}

export const SeaFishGame = new SeaChoices({
  icon: "🐠",
  buttonClass: "sea-fish-btn",
  milestones: [4],
  draw: fishSvg,
  describe({body, tail}) {
    const parts = [`Найди ${body.fem} рыбку!`];
    if (body !== tail) parts.push(`У неё ${tail.name} хвост!`);
    return parts;
  },
  rounds() {
    const bodies = shuffle(COLORS);
    const rounds = bodies.splice(0, 4).map(color => makeRound(color));
    for (const tail of shuffle(tailColors).slice(0, 6)) {
      const index = bodies.findIndex(color => distinct(color, tail));
      rounds.push(makeRound(bodies.splice(index, 1)[0], tail));
    }
    return rounds;
  },
});
