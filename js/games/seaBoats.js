import { SeaChoices, shuffle } from "./seaChoices.js";

const COLORS = [
  { name: "красный", hex: "#e74c3c" },
  { name: "жёлтый", hex: "#ffda21" },
  { name: "зелёный", hex: "#27ae60" },
  { name: "синий", hex: "#2374df" },
  { name: "оранжевый", hex: "#e67e22" },
  { name: "фиолетовый", hex: "#8e44ad" },
  { name: "розовый", hex: "#ff6b9d" },
];

/** "с N якорями/якорем" */
const WITH_ANCHORS = {
  1: "с одним якорем",
  2: "с двумя якорями",
  3: "с тремя якорями",
  4: "с четырьмя якорями",
  5: "с пятью якорями",
};

const WHITE = { name: "белый", hex: "#fffefa" };

function makeRound(color, anchors, sail) {
  const others = shuffle(COLORS.filter(c => c !== color && c !== sail));
  if (!anchors) {
    return [color, ...others.slice(0, 3)].map(c => ({ color: c, anchors: 0, sail: WHITE }));
  }

  const pool = sail === WHITE ? [1, 2, 3] : [1, 2, 3, 4, 5];
  const otherCount = shuffle(pool.filter(n => n !== anchors))[0];
  const [other, otherSail] = others;
  const target = { color, anchors, sail };
  // Each new clue must matter, even after the child has matched all other clues.
  return [
    target,
    { ...target, color: other },
    { ...target, anchors: otherCount },
    sail === WHITE ? { ...target, color: other, anchors: otherCount } : { ...target, sail: otherSail },
  ];
}

function describe({color, anchors, sail}) {
  const count = anchors ? " " + WITH_ANCHORS[anchors] : "";
  const sailColor = sail.name.replace(/ый$/, "ым").replace(/ий$/, "им");
  const detail = sail === WHITE ? "" : ` и ${sailColor} парусом`;
  return [`Найди ${color.name} кораблик${count}${detail}!`];
}

function boatSvg({color, anchors, sail}) {
  const cargo = Array.from({length: anchors}, (_, i) => `
    <g transform="translate(${110 + (i - (anchors - 1) / 2) * 39} 183)" fill="none" stroke="#163d60" stroke-width="3.8">
      <circle cy="-12" r="4"/>
      <path d="M0-8V14M-7-4H7M-14 3Q-12 12 0 14Q12 12 14 3M-14 3l-1 6m1-6 6 3M14 3l1 6m-1-6-6 3"/>
    </g>`).join("");
  return `<svg class="sea-boat__svg" viewBox="0 0 220 ${anchors ? 207 : 159}" aria-hidden="true"
      stroke="#193957" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
    <ellipse cx="110" cy="145" rx="90" ry="9" stroke="none" fill="#85cee7"/>
    <path d="M73 109V11" stroke-width="8"/>
    <path d="M72 12L37 19 72 29Z" fill="#ffb940" stroke-width="3"/>
    <path d="M83 11Q148 37 189 95H83Z" fill="${sail.hex}"/>
    <path d="M94 29Q129 45 150 68" stroke="white" opacity=".42" stroke-width="7" fill="none"/>
    <path d="M64 43L22 95H64Z" fill="${sail.hex}"/>
    <path d="M9 105H211L183 143H37Z" fill="${color.hex}"/>
    <path d="M32 113H185" stroke="white" opacity=".42" stroke-width="5"/>
    <path d="M19 143q15 11 30 0t30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#248ebf" stroke-width="5"/>
    ${cargo}
  </svg>`;
}

export const SeaBoatsGame = new SeaChoices({
  icon: "⛵",
  buttonClass: "sea-boat",
  milestones: [3, 6],
  describe,
  draw: boatSvg,
  rounds() {
    const colors = shuffle(COLORS);
    colors.push(...shuffle(colors.slice(0, 6)).slice(0, 2));
    const counts = [0, 0, 0, ...shuffle([1, 2, 3]), ...shuffle([3, 4, 5])];
    const sails = shuffle(COLORS.filter(c => !colors.slice(6).includes(c)));
    return colors.map((color, i) => makeRound(color, counts[i], i < 6 ? WHITE : sails[i - 6]));
  },
});
