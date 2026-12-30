export const familiar = [
  { id: "mushroom", emoji: "🍄", name: "гриб" },
  { id: "apple", emoji: "🍎", name: "яблоко" },
  { id: "squirrel", emoji: "🐿️", name: "белку" },
  { id: "flower", emoji: "🌸", name: "цветок" },
  { id: "hedgehog", emoji: "🦔", name: "ёжика" },
  { id: "bird", emoji: "🐦", name: "птичку" },
  { id: "butterfly", emoji: "🦋", name: "бабочку" },
  { id: "acorn", emoji: '<svg aria-hidden="true"><use href="assets/forest-icons.svg#acorn"/></svg>', name: "жёлудь" },
  { id: "bee", emoji: "🐝", name: "пчёлку" },
  { id: "bunny", emoji: "🐰", name: "зайчика" },
];

export const objects = [
  ...familiar,
  { id: "fox", emoji: "🦊", name: "лисичку" },
  { id: "bear", emoji: "🐻", name: "медвежонка" },
  { id: "frog", emoji: "🐸", name: "лягушку" },
  { id: "snail", emoji: "🐌", name: "улитку" },
  { id: "owl", emoji: "🦉", name: "сову" },
  { id: "mouse", emoji: "🐭", name: "мышку" },
  { id: "ladybug", emoji: "🐞", name: "божью коровку" },
  { id: "chick", emoji: "🐥", name: "цыплёнка" },
  { id: "fish", emoji: "🐠", name: "рыбку" },
  { id: "turtle", emoji: "🐢", name: "черепашку" },
  { id: "cat", emoji: "🐱", name: "котёнка" },
  { id: "dog", emoji: "🐶", name: "щенка" },
  { id: "star", emoji: "⭐", name: "звезду" },
  { id: "tree", emoji: "🌳", name: "дерево" },
  { id: "fir", emoji: "🌲", name: "ёлочку" },
  { id: "leaf", emoji: "🍁", name: "листочек" },
  { id: "cherries", emoji: "🍒", name: "вишенки" },
  { id: "carrot", emoji: "🥕", name: "морковку" },
  { id: "strawberry", emoji: "🍓", name: "клубничку" },
  { id: "pear", emoji: "🍐", name: "грушу" },
  { id: "grapes", emoji: "🍇", name: "виноград" },
  { id: "sun", emoji: "☀️", name: "солнышко" },
];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
