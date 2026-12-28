function svg(body) {
  return `<svg viewBox="0 0 120 120" stroke="#154463" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export const scenery = [
  ["Водоросли", svg(`
    <g fill="#46d894">
      <path d="M56 107C9 88 41 70 12 38Q55 47 56 107"/>
      <path d="M55 108C24 53 73 43 48 7C98 35 50 58 66 108"/>
      <path d="M65 107C95 76 63 58 106 29C92 57 123 75 65 107"/>
    </g>
    <path d="M21 110C18 92 43 82 57 97Q82 82 99 110Z" fill="#6ba6b7"/>
    <path d="M29 103l12-6m25 2h12" stroke="#c1eef0"/>`)],
  ["Коралл", svg(`
    <path d="M46 109L47 81Q15 79 16 58L8 46Q5 32 19 39L25 47 29 36Q39 29 42 41L36 59Q36 66 49 67L51 48Q24 27 47 23L55 31 58 14Q70 5 73 18L68 38Q78 32 79 24Q96 17 92 35Q86 48 66 53V76Q81 76 84 62L81 53Q90 41 97 55L102 47Q117 48 110 63L99 73Q94 91 69 92L76 109Z" fill="#ff655e"/>
    <path d="M58 93V65M27 60q2 10 10 11M63 40l3-17m14 58 8-7" stroke="#ffb797" stroke-width="5"/>`)],
  ["Ракушка", svg(`
    <path d="M40 95C15 86-6 55 18 44Q14 19 41 26Q57 3 77 25Q103 19 101 43Q128 59 81 95L89 106H32Z" fill="#ffb9cf"/>
    <path d="M18 44L49 91M41 26L56 90M77 25L65 90M101 43L74 91" stroke="#bb568c" stroke-width="5"/>
    <ellipse cx="60" cy="93" rx="23" ry="12" fill="#eb7eae"/>
    <circle cx="60" cy="80" r="15" fill="#fff5dd"/><circle cx="55" cy="75" r="5" stroke="none" fill="white"/>`)],
  ["Замок", svg(`
    <path fill="#f3a965" d="M39 87V34H81V87Z"/>
    <path fill="#ee5e79" d="M30 35L60 5 90 35Z"/>
    <path fill="#ffdb8d" d="M14 109V61L9 58V42H21V50H31V42H43V61H38V75H82V61H77V42H89V50H99V42H111V58L106 61V109Z"/>
    <path fill="#314c75" d="M48 109V97A12 12 0 0 1 72 97V109ZM55 59V49Q60 40 65 49V59Z"/>
    <path stroke="#b37a48" d="M24 73h6m-9 12h6m64-9h9m-17 19h8"/>`)],
  ["Сундук", svg(`
    <g class="reef-lid">
      <path d="M9 58V42Q10 19 36 19H84Q110 19 111 42V58Z" fill="#c36b3c"/>
      <path d="M27 51V32H93V51Z" fill="#92472e"/>
      <path d="M17 56V39Q17 27 28 24M103 56V39Q103 27 92 24" fill="none" stroke="#ffd04d" stroke-width="9"/>
    </g>
    <path d="M12 53H108V104H12Z" fill="#c16a35"/>
    <path d="M14 78H106M14 94H106" stroke="#8e4524"/>
    <path fill="#ffc638" d="M7 51H113V65H105V105H92V65H28V105H15V65H7Z"/>
    <rect x="46" y="52" width="28" height="31" rx="7" fill="#ffdf72"/>
    <path d="M60 63v9" stroke-width="7"/>`)],
  ["Морская звезда", svg(`
    <path fill="#ff923b" d="M53 15Q60 0 67 15L80 43 109 46Q122 49 109 60L86 79 92 106Q92 116 79 109L60 94 35 110Q21 116 27 100L34 77 9 57Q-1 44 14 44L43 41Z"/>
    <path d="M45 60v5m30-5v5" stroke-width="7"/>
    <path d="M51 74Q60 83 69 74" fill="none"/>
    <path d="M60 29v5M25 53l5 1m61-1h5M39 94l3-4m37 0 3 4" stroke="#ffdf77" stroke-width="7"/>`)],
];

export const jar = svg(`
  <path d="M33 26H87V34L98 44V99Q98 111 86 111H34Q22 111 22 99V44L33 34Z" fill="#e1fffd"/>
  <rect x="26" y="9" width="68" height="20" rx="6" fill="#f86656"/>
  <path d="M31 55Q44 46 62 54T89 49V101H31Z" fill="#ffbf3e" stroke="none"/>
  <path d="M39 64l4-1m30 7 6 3M41 89l4 4m30-4 5-5" stroke="#da6e28" stroke-width="6"/>
  <circle cx="60" cy="73" r="21" fill="#fffade"/>
  <path d="M44 74Q52 58 66 71L75 65V82L66 77Q54 89 44 74Z" fill="#ff754d"/>
  <path d="M53 73h1"/>`);

export const flakes = svg(`<g fill="#ffd151" stroke="#ad5220">
  <ellipse cx="29" cy="43" rx="14" ry="9"/><circle cx="63" cy="27" r="10"/>
  <ellipse cx="89" cy="55" rx="14" ry="9"/><circle cx="52" cy="68" r="12"/>
  <ellipse cx="77" cy="92" rx="12" ry="9"/></g>`);
