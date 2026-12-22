const ink = "#553e50",
  cream = "#fff6d8",
  pink = "#ff907c",
  mint = "#55c6ac",
  gold = "#ffd46c",
  purple = "#b19aee";
const C = (x, y, r, f, s = 3, ry = r) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  r +
  '" ry="' +
  ry +
  '" fill="' +
  f +
  '" stroke-width="' +
  s +
  '"/>';
const P = (d, f = "none", s = 3) =>
  '<path d="' + d + '" fill="' + f + '" stroke-width="' + s + '"/>';
const G = (x, y, s, a) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") scale(" +
  s +
  ')">' +
  a +
  "</g>";
const svg = (body, v = "0 0 100 100") =>
  '<svg aria-hidden="true" viewBox="' +
  v +
  '" fill="none" stroke="' +
  ink +
  '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
  body +
  "</svg>";
const face =
  C(35, 52, 3, ink, 1, 4) +
  C(65, 52, 3, ink, 1, 4) +
  C(26, 60, 6, "#ff9b96", 0, 3) +
  C(74, 60, 6, "#ff9b96", 0, 3) +
  P("M45 59q5 7 10 0");
export const bunny = svg(
  P(
    "M18 45Q-2 -3 20 3Q32 5 38 31Q46 27 58 30Q71 -5 85 5Q97 12 78 40Q107 84 54 87Q-6 89 18 45Z",
    cream,
  ) +
    P("M19 14l7 16M78 15l-8 15", "none", 6).replace(
      "path",
      'path stroke="#ffa595"',
    ) +
    G(0, 6, 1, face) +
    P("M50 84q-29 -12 -18 11l18 -6q26 15 18 -13Z", mint) +
    C(50, 86, 5, gold),
);
const hairColours = [
  "#895445",
  "#49374a",
  "#e79750",
  "#f8ca75",
  "#302c35",
  "#bb5439",
  "#efe2ba",
  "#f187af",
  "#659edc",
  "#8d6dd0",
];
const shirts = [
  mint,
  pink,
  purple,
  gold,
  "#4485dc",
  "#dc4855",
  "#449360",
  "#f48d40",
  "#374564",
  "#fff4db",
];
const bottoms = ["#637fc2", ...shirts];
export const lookCounts = [4, 9, shirts.length, 8, hairColours.length, 2, bottoms.length];
export function lookValue(v, i) {
  // Early saves used the hairstyle as the colour and always wore blue pants.
  return v[i] ?? (i === 4 ? v[1] : 0);
}
const skinTone = (v) => ["#ffdbb3", "#e6a87c", "#a76952", "#ffd0b6"][v[0]];
const legColour = (v) => v[5] ? skinTone(v) : bottoms[lookValue(v, 6)];
function skirt(v) {
  return v[5]
    ? P("M33 87H67L75 100Q50 108 25 100Z", bottoms[v[6]], 2.6) +
        P("M41 94L39 102M59 94L61 102", "none", 1.8)
    : "";
}
export function changeLook(v, i, step) {
  const next = lookCounts.map((_, index) => lookValue(v, index));
  next[i] = (next[i] + step + lookCounts[i]) % lookCounts[i];
  return next;
}
export const avatar = (v) => svg(avatarBody(v));
function avatarBody(v, sleeping = false) {
  const [, hair, dress, hat, colour = hair] = v,
    h = hairColours[colour];
  const back =
    hair < 4
      ? C(50, 51, 43, h)
      : hair === 7
        ? P("M6 88Q12 72 9 44Q6 6 50 6T91 44Q88 72 94 88Q50 102 6 88Z", h)
        : hair === 8
          ? C(18, 34, 16, h) + C(82, 34, 16, h) + C(50, 39, 39, h)
          : C(50, 38, 40, h, 3, 31);
  return (
    back +
    P("M21 98Q22 73 50 73T79 98Z", shirts[dress]) +
    C(50, 50, 37, skinTone(v), 3, 34) +
    P(
      [
        "M12 46Q13 7 50 8T88 44Q68 46 53 24Q35 45 12 46Z",
        "M12 46Q1 23 22 17Q32 -1 51 9Q75 1 80 20Q99 26 87 45Q78 48 70 35Q63 43 48 34Q30 46 27 34Z",
        "M11 45Q11 6 50 8Q90 9 89 46L55 39L52 28L46 40Z",
        "M11 45Q15 6 54 9Q87 12 87 48Q71 29 44 31Z",
        "M11 49Q8 14 35 13L28 4L51 11L67 3L65 12Q94 11 89 49L79 33L60 37L66 25L40 34L43 25L21 33Z",
        "M12 50Q6 12 41 10Q86 1 89 52L80 31Q58 21 21 32Z",
        "M12 48Q0 38 12 28Q5 16 24 16Q26 3 42 9Q52 -2 65 9Q82 5 82 20Q99 22 88 47Q80 48 78 35Q63 43 58 31Q44 43 37 31Q25 41 22 33Z",
        "M11 62Q3 5 50 8Q97 5 89 62Q74 37 48 25Q32 47 17 45Z",
        "M11 48Q11 4 50 8Q88 5 89 48Q57 44 50 21Q43 44 11 48Z",
      ][hair],
      h,
    ) +
    (sleeping
      ? P("M27 50Q35 59 43 50M57 50Q65 59 73 50M46 63Q50 66 54 63", "none", 3) +
        C(24, 60, 6, pink, 0, 3) +
        C(76, 60, 6, pink, 0, 3)
      : face) +
    [
      "",
      P("M9 34Q12 2 50 3T91 34Z", pink) + P("M8 34H92", ink, 5),
      P("M29 30L22 7L42 18L50 2L58 18L78 7L71 30Z", gold),
      P("M34 22Q1 -10 6 33Q11 45 34 27Q59 41 59 20Q54 0 34 22Z", purple) +
        C(34, 24, 7, pink),
      P("M9 34Q13 4 49 4Q86 3 90 34Z", "#468be0") +
        P("M37 33Q91 26 98 37Q64 46 37 33Z", "#74c4f6") +
        C(50, 17, 6, gold),
      C(50, 9, 8, cream) +
        P("M12 34Q16 12 50 13T88 34Z", mint) +
        P("M9 27H91V38H9Z", "#328980"),
      P("M21 35L29 6L50 12L71 6L79 35Z", "#da9156") +
        P("M4 23Q50 43 96 23Q90 50 50 40Q10 50 4 23Z", gold),
      P("M9 42Q8 5 50 5T91 42", "none", 7) +
        C(11, 51, 9, "#4789cc", 3, 16) +
        C(89, 51, 9, "#4789cc", 3, 16),
    ][hat]
  );
}
// A full-body version of the saved avatar, anchored at the soles.
export function walkingAvatar(v) {
  const skin = skinTone(v);
  const leg = (x) =>
    P("M" + x + " 92v18", "none", 13) +
    P("M" + x + " 92v18", "none", 8).replace("path", 'path stroke="' + legColour(v) + '"') +
    C(x, 111, 10, cream, 2.7, 6);
  const arm = (x) =>
    P("M" + x + " 70v15", "none", 12) +
    P("M" + x + " 70v15", "none", 7).replace(
      "path",
      'path stroke="' + shirts[v[2]] + '"',
    ) +
    C(x, 86, 6, skin, 2.4);
  return svg(
    C(50, 115, 32, "#49263844", 0, 5) +
      group("leg-left", leg(39)) +
      group("leg-right", leg(61)) +
      group(
        "stride-body",
        G(
          0,
          0,
          1,
          group("arm-left", arm(28)) +
            group("arm-right", arm(72)) +
            skirt(v) +
            P("M31 92L33 69Q50 55 67 69L69 92Q50 98 31 92Z", shirts[v[2]], 3) +
            G(8, -2, 0.84, avatarBody(v)),
        ),
      ),
    "0 -5 100 125",
  );
}

const tree = (color = "#71c887") =>
  C(50, 87, 31, "#59877138", 0, 9) +
  P("M44 86V43H56V86Q50 91 44 86Z", "#b57a55") +
  P("M49 4Q68 3 75 29Q105 67 59 72Q7 80 16 42Q22 5 49 4Z", color) +
  P("M28 34Q31 22 43 19", "none", 6).replace(
    "path",
    'path stroke="#ffffff85"',
  ) +
  P("M50 82V56M50 70l12 -10");
const rock =
  P("M10 72L25 33L52 20L82 33L95 73L65 86L29 85Z", "#acaaca") +
  P("M10 72L38 53L67 54L82 33L52 20L25 33Z", "#d4d7ed") +
  P("M67 54L65 86M38 53L29 85");
const gem =
  P("M16 38L39 7L75 13L90 42L51 94Z", "#c091f7") +
  P("M16 38L39 7L75 13L90 42L58 36Z", "#f3d9ff") +
  P("M51 94L34 38L55 10M51 94L64 37L75 13");
const log =
  P("M13 48L62 13Q94 5 94 49L45 88Z", "#be7449") +
  C(30, 67, 22, "#ffcb83", 3, 24) +
  C(30, 67, 12, "none", 3, 14) +
  P("M39 37L64 20M57 64L85 43");
const flower =
  P(
    "M50 90V42M50 80Q12 83 11 57Q45 57 50 80M50 74Q88 73 89 49Q56 51 50 74",
    mint,
  ) +
  [0, 1, 2, 3, 4]
    .map((i) =>
      C(
        50 + 22 * Math.sin(i * 1.257),
        37 - 21 * Math.cos(i * 1.257),
        15,
        "#ffafcb",
      ),
    )
    .join("") +
  C(50, 38, 12, gold);
const water = "#86dfe7",
  clay = "#c87751",
  leaf = "#68bf79",
  oak = "#efa963";
const shadow = C(50, 84, 43, "#48715438", 0, 10);
const star = P(
  "M50 4L64 34L97 39L73 62L79 95L50 79L21 95L27 62L3 39L36 34Z",
  gold,
  6,
);
const apple = C(0, 0, 7, pink, 2) + P("M0 -4l3 -7", "none", 2);
const sunflower =
  Array.from({ length: 10 }, (_, i) =>
    C(
      50 + 22 * Math.sin((i * Math.PI) / 5),
      38 - 22 * Math.cos((i * Math.PI) / 5),
      11,
      gold,
      2,
    ),
  ).join("") +
  C(50, 38, 16, clay) +
  C(45, 34, 4, cream, 0);
const pond =
  P(
    "M9 49Q32 29 59 38Q96 33 97 60Q99 85 60 88Q24 96 10 77Q-3 65 9 49Z",
    "#a7abc8",
  ) +
  P("M12 56Q24 40 56 46Q90 41 90 61Q91 77 57 80Q7 89 12 56Z", water) +
  P("M24 64h12M65 70h10", "none", 3).replace("path", 'path stroke="white"');
const fence =
  P("M5 38L95 28V40L5 50ZM5 68L95 58V70L5 80Z", oak) +
  [11, 39, 67]
    .map((x, i) => G(x, 18 - i * 3, 1, P("M0 10L10 0L20 10V72H0Z", cream)))
    .join("");
const birdhouse =
  P("M45 87V43H55V87Z", clay) +
  P("M20 31L50 8L80 31V63H20Z", gold) +
  P("M10 33L50 2L90 33L83 40L50 16L17 40Z", pink) +
  C(50, 39, 10, ink) +
  P("M46 55h15", "none", 5);
const bench =
  P("M13 57V85H22V56M71 57V86H80V51M16 65V19M76 65V13", clay, 5) +
  P(
    "M7 21L83 12V28L7 37ZM7 40L83 31V47L7 56ZM7 60L83 51L96 67L20 78L7 72Z",
    oak,
  ) +
  P("M20 78V70L96 60M7 60L20 70");
const duck =
  P("M22 51Q12 48 6 39Q4 76 41 82Q82 91 86 55L77 46L59 41Q45 57 22 51Z", gold) +
  C(64, 34, 23, gold) +
  C(72, 29, 3, ink) +
  P("M80 36L98 42L80 48Z", pink) +
  P("M51 62Q41 75 23 58Q34 49 51 62", cream);
const fountain =
  C(50, 73, 43, "#b7b3d4", 3, 18) +
  C(50, 67, 43, water, 3, 15) +
  P("M38 68L45 40H55L62 68Z", cream) +
  P("M24 33Q50 73 76 33Z", purple) +
  C(50, 33, 26, water, 3, 8) +
  P("M50 29Q31 -9 19 21M50 29Q69 -9 81 21M50 29V6", "none", 5).replace(
    "path",
    'path stroke="#439fdb"',
  ) +
  C(19, 27, 4, water, 1) +
  C(81, 27, 4, water, 1);
const garden = [
  shadow +
    P("M34 50Q11 97 50 91Q88 95 67 46Z", cream) +
    P("M5 51Q13 8 50 8Q87 8 95 51Q57 67 5 51Z", pink) +
    C(31, 34, 9, cream, 0) +
    C(57, 21, 6, cream, 0) +
    C(70, 42, 8, cream, 0) +
    P("M41 70v4M58 70v4"),
  shadow +
    P(
      "M50 89V45M50 88Q20 91 14 67Q41 65 50 88M50 80Q86 82 90 60Q57 58 50 80Z",
      leaf,
    ) +
    sunflower,
  tree() + G(32, 42, 1, apple) + G(57, 25, 1, apple) + G(73, 51, 1, apple),
  shadow +
    P("M6 80L12 61L86 52L97 73Q62 90 6 80Z", leaf) +
    [0, 1, 2]
      .map((i) => G(i * 28 + 1, 19 - (i % 2) * 13, 0.46, flower))
      .join(""),
  shadow + bench,
  shadow + fence,
  shadow + birdhouse,
  shadow +
    P("M5 85L20 14L37 85M63 85L80 14L95 85", "none", 7) +
    P("M9 14H91", "none", 10).replace("path", 'path stroke="#d7814c"') +
    P("M34 17V65M66 17V65") +
    P("M28 64H71V74H28Z", pink),
  pond +
    P("M45 61A18 10 0 1 1 42 70L28 63Z", leaf, 2) +
    G(44, 17, 0.47, flower),
  shadow + fountain,
  pond +
    P("M3 62Q50 18 97 62V74Q50 30 3 74Z", oak) +
    P("M9 58V30M50 43V15M91 58V30M9 37Q50 4 91 37", "none", 5),
  pond + G(15, 4, 0.72, duck),
];
export const icons = [
  log,
  rock,
  gem,
  flower,
  tree(),
  tree("#ffa9b3"),
  P("M49 89V21", ink, 7) +
    P("M24 24L49 3L76 24L68 58H32Z", gold) +
    P("M24 24H76M36 24L41 58M64 24L59 58"),
  C(50, 55, 34, gold) + face,
  ...garden,
].map((x) => svg(x));
// Fixed 100-unit footprints keep every upgrade on the same plot.
const glass = "#9ce6ec";
const highlight = (d) =>
  P(d, "none", 3).replace("path", 'path stroke="#ffffff99"');
const door = (x, y, color = clay) =>
  G(x, y, 1, P("M0 26V9Q9 -5 18 9V26Z", color, 2) + C(13, 17, 1.8, gold, 1));
const windowPane = (x, y) =>
  G(x, y, 1, P("M0 0H15V16H0Z", glass, 2) + P("M7 0V16M0 8H15", "none", 1.5));
const roundWindow = (x, y) =>
  C(x, y, 9, cream, 2) +
  C(x, y, 6, glass, 2) +
  P(`M${x - 6} ${y}h12m-6 -6v12`, "none", 1.5);
const flag = (x, y) => G(x, y, 1, P("M0 19V0L17 5L0 10", pink, 2));
const base = C(50, 83, 49, "#65876d4d", 0, 12);
const blooms = [0, 1, 2].map((i) => G(i * 10, 0, 0.2, flower)).join("");
const chimney = P("M68 35V9H81V41Z", clay) + P("M65 7H84V14H65Z", oak);
function cottage(n) {
  return (
    base +
    (n >= 3 ? G(0, -17, 1, chimney) : "") +
    P("M10 47V78L47 94L91 75V41L37 21Z", cream) +
    P("M47 94V48L91 36V75Z", "#ffd39c") +
    P("M3 52L24 15L65 4L98 43L49 62Z", pink) +
    P("M4 52L24 15L49 62L44 65L24 34L10 55Z", cream) +
    P("M17 81V63Q26 48 36 66V89Z", clay) +
    C(30, 74, 2, gold, 1) +
    P("M57 66L80 57V71L57 80Z", glass) +
    P("M68 62V75M57 73L80 64") +
    highlight("M40 23L61 16M58 44L85 35") +
    (n >= 2
      ? G(55, 63, 0.9, blooms) + P("M55 80L83 69V77L55 87Z", clay, 2)
      : "") +
    (n >= 3
      ? P("M43 32V13L54 1L67 14V32Z", cream) +
        P("M38 15L54 -3L72 15Z", pink) +
        roundWindow(55, 20)
      : "") +
    (n >= 4
      ? flag(54, -21) + G(0, 54, 0.43, fence) + G(76, 51, 0.24, flower)
      : "")
  );
}
const loaf =
  P("M0 12Q-2 0 17 0Q35 0 34 12Q34 19 17 19Q0 19 0 12Z", oak, 2) +
  P("M8 2l4 6M16 1l4 6M24 2l4 6", "none", 2);
function bakery(n) {
  return (
    base +
    (n >= 3 ? G(1, -19, 1, chimney) : "") +
    P("M10 36H89V82L70 90H10Z", cream) +
    P("M70 45L89 36V82L70 90Z", "#efb486") +
    P("M4 37L21 9H79L96 37L73 46H4Z", mint) +
    highlight("M24 16H56") +
    door(15, 62) +
    P("M39 59H65V78H39Z", glass) +
    G(41, 63, 0.64, loaf) +
    (n >= 2
      ? Array.from({ length: 6 }, (_, i) =>
          G(
            5 + 11.5 * i,
            37,
            1,
            P("M2 0H12L11 12Q6 21 0 12Z", i % 2 ? mint : cream, 1.8),
          ),
        ).join("")
      : "") +
    (n >= 3
      ? G(24, 0, 1.35, loaf) +
        G(69, 59, 0.8, loaf) +
        P("M68 70H97L93 86H72Z", oak)
      : "") +
    (n >= 4
      ? P("M24 7V-7Q46 -23 68 -7V7Z", cream) +
        C(46, -8, 6, pink) +
        G(15, 80, 0.72, blooms) +
        G(60, 77, 0.72, blooms)
      : "")
  );
}
const cog =
  Array.from(
    { length: 8 },
    (_, i) =>
      `<g transform="rotate(${i * 45})">` +
      P("M-3 -17H3V-10H-3Z", gold, 2) +
      "</g>",
  ).join("") +
  C(0, 0, 12, gold, 2) +
  C(0, 0, 5, clay, 2);
function workshop(n) {
  return (
    base +
    chimney +
    (n >= 3 ? G(-17, -18, 1, chimney) : "") +
    P("M11 39L47 19L90 34V81L65 91H11Z", oak) +
    P("M65 91V41L90 34V81Z", clay) +
    P("M3 46L36 10L63 4L98 35L67 48L36 23L10 52Z", purple) +
    P("M16 88V57H57V88ZM16 57L57 88M57 57L16 88M36 57V88", cream, 2) +
    windowPane(70, 53) +
    (n >= 2 ? G(36, 39, 0.85, cog) : roundWindow(36, 40)) +
    (n >= 3 ? G(66, 72, 0.72, cog) + G(84, 79, 0.6, cog) : "") +
    (n >= 4
      ? P("M21 21V-7H50V22Z", cream) +
        P("M15 -6L35 -20L56 -6Z", purple) +
        C(35, 5, 10, gold, 2) +
        P("M35 -1V6L41 8", "none", 2)
      : "")
  );
}
function windmill(n) {
  const blades = [0, 90, 180, 270]
    .map(
      (a) =>
        `<g transform="rotate(${a} 49 29)">` +
        P("M49 29V-13", "none", 4) +
        P("M49 13L36 9V-13H49Z", n >= 3 ? gold : cream, 2) +
        P("M37 -5H49M37 3H49", "none", 1.5) +
        "</g>",
    )
    .join("");
  return (
    base +
    P("M15 82L29 21H69L84 82Q54 101 15 82Z", cream) +
    P("M57 91L57 21H69L84 82Q71 90 57 91Z", "#f8c58b", 2) +
    P("M18 29Q24 8 49 -5Q74 8 80 29Z", pink) +
    door(40, 64) +
    (n >= 2
      ? P("M15 56Q50 69 84 56V65Q50 78 15 65Z", oak, 2) +
        P("M22 50v13M76 50v13M50 56v12M22 50Q50 62 76 50", "none", 2)
      : "") +
    (n >= 3 ? G(0, 57, 0.36, sunflower) + G(64, 57, 0.36, sunflower) : "") +
    (n >= 4
      ? flag(49, -22) + G(12, 75, 0.7, blooms) + G(62, 75, 0.7, blooms)
      : "") +
    '<g class="sails">' +
    blades +
    "</g>" +
    C(49, 29, 7, clay) +
    C(49, 29, 3, gold, 1)
  );
}
function greenhouse(n) {
  return (
    base +
    P("M6 44L34 11L67 4L95 33V78L62 91H6Z", glass) +
    P("M6 44H62L95 33M34 11L62 44V91M49 8L79 39V85M6 61H62L95 50", "none", 2) +
    highlight("M14 40L32 19M50 17L63 30M67 52L73 45") +
    P("M6 78H62L95 66V78L62 91H6Z", clay) +
    door(25, 63, mint) +
    G(43, 53, 0.28, flower) +
    G(3, 53, 0.28, flower) +
    (n >= 2 ? G(58, 31, 0.38, sunflower) + G(69, 43, 0.32, sunflower) : "") +
    (n >= 3
      ? P("M36 13V-1Q48 -22 60 -1V13Z", glass) +
        P("M31 13H65M48 -9V13") +
        C(48, -12, 4, gold)
      : "") +
    (n >= 4
      ? G(0, 25, 0.61, tree("#ffa9b3")) +
        G(57, 20, 0.46, tree()) +
        G(62, 68, 0.88, blooms)
      : "")
  );
}
function observatory(n) {
  return (
    base +
    P("M14 38V79Q50 103 86 79V38Z", cream) +
    P("M63 90Q78 87 86 79V38H63Z", "#cabcee", 2) +
    P("M10 39Q12 2 50 2Q88 2 90 39Q50 57 10 39Z", "#8582da") +
    P("M29 45Q28 4 50 2Q71 4 70 45", "none", 2) +
    highlight("M24 24L30 15") +
    door(40, 64, purple) +
    roundWindow(26, 63) +
    roundWindow(73, 63) +
    (n >= 2
      ? P("M45 24L81 -4L91 10L53 34Z", gold) +
        P("M70 0L83 -9L97 10L84 18Z", mint)
      : "") +
    (n >= 3
      ? P("M6 35Q50 54 94 35V45Q50 64 6 45Z", gold) + G(9, 8, 0.27, star)
      : "") +
    (n >= 4
      ? G(30, -20, 0.32, star) + G(1, 62, 0.32, gem) + G(67, 63, 0.32, gem)
      : "")
  );
}
const buildings = [
  cottage,
  bakery,
  workshop,
  windmill,
  greenhouse,
  observatory,
];
export const building = (i, n = 1) => svg(buildings[i](n), "-4 -24 108 124");
// Map positions are percentages of a 1000 × 550 island. Measure distances
// in units of map width so a step has the same size in both directions.
export const plots = [
  [32, 56],
  [50, 44],
  [68, 56],
];
export const residents = [
  [21.3, 52.5],
  [39.5, 78],
  [58.5, 64],
];
const islandTrees = [
  [70, 185, 0.88],
  [107, 149, 1.1],
  [206, 105, 0.93, 1],
  [259, 71, 1.1],
  [322, 102, 0.8],
  [342, 84, 0.88, 1],
  [620, 70, 1.2],
  [684, 99, 0.82],
  [869, 151, 0.72, 1],
  [879, 190, 0.94],
  [95, 290, 1.25, 1],
  [143, 325, 0.91],
  [739, 315, 1.1],
  [830, 294, 0.97],
  [274, 405, 0.7, 1],
  [648, 404, 0.75],
  [407, 366, 0.69],
];
export const onGrass = (x, y) =>
  ((x - 50) / 43) ** 2 + ((y - 54) / 33) ** 2 <= 1;
const distance = (x, y, a, b) => Math.hypot(x - a, (y - b) * 0.55);
// Half-width, half-height and vertical offset of the visible animals, in
// map-width units. The marmot sits low and the bat spreads its wings.
const silhouettes = [
  [3.1, 3.25, 0.3],
  [2.05, 2.85, 0.75],
  [3.65, 2.35, 0],
];
function overlapsAnimal(x, y) {
  return residents.some(([cx, cy], i) => {
    const [w, h, dy] = silhouettes[i];
    // Most decorations paint about 80% of their 6-unit SVG.
    return (
      ((x - cx) / (w + 2.4)) ** 2 + (((y - cy) * 0.55 - dy) / (h + 2.4)) ** 2 <
      1
    );
  });
}

export function decorationSpot(x, y, items, moving = -1) {
  if (!overlapsAnimal(x, y)) return { x, y };
  // Search from the tap. Scenery can break ties, but must never send a
  // near-miss all the way across the animal to a clearer patch of grass.
  let best,
    cost = Infinity;
  for (let radius = 0.25; radius <= 9 && radius < cost; radius += 0.25) {
    for (let i = 0; i < 48; i++) {
      const angle = (i * Math.PI) / 24;
      const a = x - radius * Math.cos(angle);
      const b = y + (radius * Math.sin(angle)) / 0.55;
      if (!onGrass(a, b) || overlapsAnimal(a, b)) continue;
      const occupied =
        distance(a, b, 50, 65) < 6 ||
        plots.some(
          ([px, py]) => Math.abs(a - px) < 8 && b > py - 22 && b < py + 9,
        ) ||
        islandTrees.some(
          ([tx, ty, scale]) =>
            distance(a, b, (tx + 50 * scale) / 10, (ty + 45 * scale) / 5.5) <
            2.4 + 3.5 * scale,
        ) ||
        (b < 44 && (a < 29 || a > 71));
      const crowded = items.some(
        (d, j) => j !== moving && !d.stored && distance(a, b, d.x, d.y) < 5,
      );
      const score = radius + (occupied ? 1 : 0) + (crowded ? 1.5 : 0);
      if (score < cost) {
        best = { x: a, y: b };
        cost = score;
      }
    }
  }
  return best;
}

// The snow line ties the three overlapping ridges together.
function highlands() {
  const peak = (sun, shade) =>
    P("M0 113L55 10Q62 -2 70 10L132 113Q69 127 0 113Z", sun) +
    P("M62 7L76 49L69 65L91 114L130 112L69 10Z", shade, 0) +
    P("M34 49L55 10Q62 -2 70 10L95 51L77 43L68 58L54 40L42 52Z", "#fffdf2") +
    P("M77 43L68 56L64 36L69 11L92 48Z", "#c0ebff", 0) +
    P("M19 97L37 65M45 75L51 62", "none", 5).replace(
      "path",
      'path stroke="#fff9"',
    );
  return (
    C(498, 125, 133, "#50797940", 0, 15) +
    G(374, 34, 0.81, peak("#a0b7d6", "#7485b4")) +
    G(493, 19, 0.94, peak("#91abc8", "#706faa")) +
    G(415, 7, 1.06, peak("#b4b1d6", "#827fb3")) +
    G(377, 95, 0.5, pine("#419880")) +
    G(399, 110, 0.39, pine("#58bc92")) +
    G(565, 100, 0.46, pine("#419880")) +
    G(588, 80, 0.62, pine("#53b195")) +
    G(416, 124, 0.28, rock)
  );
}

function crystalCave() {
  return (
    C(812, 217, 77, "#50797940", 0, 13) +
    P(
      "M742 211L749 160Q751 148 764 139L790 117Q796 112 807 114L841 121Q857 124 864 143L881 197Q888 218 866 218L755 217Q739 218 742 211Z",
      "#9a8ebd",
    ) +
    P(
      "M811 116L841 123Q855 125 862 144L879 198Q886 216 865 216H844L849 164Z",
      "#72669c",
      0,
    ) +
    P(
      "M742 201L763 181L772 151L804 136L843 141L859 165L852 194M763 181L774 185M843 141L854 134",
      "none",
      2.5,
    ) +
    P("M770 216L776 178Q784 148 811 148Q836 148 846 178L854 216Z", "#5f5088") +
    P(
      "M780 216L787 185Q794 161 814 163Q833 165 840 190L844 216Z",
      "#382e59",
      0,
    ) +
    P("M776 216Q811 203 846 216L828 222L801 226Z", "#ffe2a6", 0) +
    P("M789 158L799 172L806 149M819 150L826 164L831 155", "#a49bc7", 2) +
    G(737, 172, 0.52, gems(false)) +
    G(835, 184, 0.42, gems(true)) +
    G(788, 185, 0.65, glint) +
    G(823, 193, 0.8, glint) +
    G(748, 162, 0.95, glint) +
    G(858, 188, 0.86, glint) +
    G(860, 193, 0.36, rock)
  );
}

// Each quadratic runs from the previous end point to the next cliff bend.
// Sample the same outline we draw so a tap on the sea never starts a walk.
const coast = [
  [11, 215, 147, 187],
  [146, 91, 291, 116],
  [396, 41, 516, 110],
  [627, 53, 748, 120],
  [880, 95, 886, 188],
  [1021, 247, 933, 309],
  [997, 388, 837, 414],
  [755, 513, 588, 469],
  [484, 543, 337, 473],
  [198, 497, 167, 417],
  [-12, 383, 55, 279],
];
const shore = "M55 279" + coast.map((q) => "Q" + q.join(" ")).join("") + "Z";
const edge = coast.flatMap(([cx, cy, x, y], i) => {
  const [, , sx, sy] = coast[(i + coast.length - 1) % coast.length];
  return Array.from({ length: 10 }, (_, j) => {
    const t = j / 10,
      u = 1 - t;
    return {
      x: u * u * sx + 2 * u * t * cx + t * t * x,
      y: u * u * sy + 2 * u * t * cy + t * t * y,
    };
  });
});
export function onIsland({ x, y }) {
  let land = false,
    prev = edge.at(-1);
  for (const point of edge) {
    if (
      prev.y > y !== point.y > y &&
      x < ((prev.x - point.x) * (y - point.y)) / (prev.y - point.y) + point.x
    )
      land = !land;
    prev = point;
  }
  return land;
}

// Feet stop near each entrance, leaving the animal or doorway visible.
export const villageStops = {
  plot: [
    { x: 370, y: 375 },
    { x: 449, y: 313 },
    { x: 721, y: 374 },
  ],
  friend: [
    { x: 149, y: 311 },
    { x: 342, y: 449 },
    { x: 520, y: 397 },
  ],
  area: [
    { x: 271, y: 236 },
    { x: 406, y: 179 },
    { x: 809, y: 254 },
  ],
};
const baseBox = (x, y, w, h) => ({
  left: x - w,
  right: x + w,
  top: y - h,
  bottom: y + h,
});
export const villageBases = [
  ...plots.map(([x, y]) => baseBox(x * 10, y * 5.5 - 11, 68, 57)),
  ...residents.map(([x, y]) => baseBox(x * 10, y * 5.5 + 18, 33, 22)),
  ...islandTrees.map(([x, y, s]) =>
    baseBox(x + 50 * s, y + 83 * s, 19 * s, 11 * s),
  ),
  baseBox(494, 112, 112, 33),
  baseBox(812, 177, 71, 44),
];

// Flowers and bridges can be crossed. Give tall decorations and water space.
export function decorationBases(items) {
  return items
    .filter(
      (d) =>
        !d.stored && [4, 5, 6, 10, 12, 13, 14, 15, 16, 17].includes(d.kind),
    )
    .map((d) => baseBox(d.x * 10, d.y * 5.5 + 13, 22, 14));
}

export function island() {
  let scene =
    '<defs><linearGradient id="land" x2="0" y2="1"><stop stop-color="#dbf29c"/><stop offset="1" stop-color="#91dca2"/></linearGradient></defs>';
  scene +=
    G(0, 35, 1, P(shore, "#62b9c9", 0)) +
    G(0, 20, 1, P(shore, "#f5ba7a", 4)) +
    G(0, 10, 1, P(shore, "#ffe7a4")) +
    P(shore, "url(#land)", 4);
  for (let i = 0; i < 97; i++)
    scene += G(
      500 + Math.sin(i * 12.23) * ((i % 8) * 44 + 75),
      299 + Math.cos(i * 4.22) * ((i % 6) * 21 + 48),
      0.7,
      P("M-3 -4l3 4 4 -5").replace("path", 'path stroke="#6abc82"'),
    );
  scene += P(
    "M186 221Q330 260 500 318Q655 267 818 220M495 174L500 318L491 459M261 367L500 318L733 364",
    "none",
    30,
  ).replace("path", 'path stroke="#ffe2a6"');
  scene +=
    '<g data-area="1">' +
    highlands() +
    '</g><g data-area="2">' +
    crystalCave() +
    "</g>";
  for (const [x, y, z, c] of islandTrees) {
    const drawing = G(x, y, z, tree(c ? "#ffb3c2" : undefined));
    scene +=
      x < 360 && y < 200 ? '<g data-area="0">' + drawing + "</g>" : drawing;
  }
  // Keep the fixed flowers on grass outside both the empty plot outlines
  // and the larger building silhouettes, including their ground shadows.
  for (const [x, y, scale] of [
    [169, 261, 0.18],
    [333, 378, 0.24],
    [403, 235, 0.3],
    [648, 376, 0.18],
    [797, 277, 0.24],
    [291, 376, 0.3],
    [439, 300, 0.18],
    [605, 377, 0.24],
    [762, 280, 0.3],
    [256, 377, 0.18],
    [401, 275, 0.24],
    [574, 229, 0.3],
    [698, 380, 0.18],
    [221, 388, 0.24],
  ])
    scene += G(x, y, scale, flower);
  scene +=
    G(551, 387, 0.45, flower) +
    G(276, 156, 0.4, rock) +
    G(588, 161, 0.36, rock);
  return svg(scene, "0 0 1000 550");
}

// Gathering places share the same landscape on the map, in the picker and at the finish.
const group = (name, body) => '<g class="' + name + '">' + body + "</g>";
const pine = (color) =>
  P("M45 95V68H55V95Z", clay) +
  P("M50 2L22 40H34L12 65H27L5 86Q50 96 95 86L73 65H88L66 40H78Z", color) +
  highlight("M48 18L38 32M36 50L29 58");
const summit =
  P("M1 88L41 13Q49 1 57 13L99 88Z", "#a7a4c9") +
  P("M49 10L64 88H99L57 13Q53 6 49 10Z", "#837fae", 0) +
  P("M25 43L41 13Q49 1 57 13L74 43L58 35L47 50L38 37Z", "#fffefa");
const shard = (color) =>
  P("M37 89L19 37L43 4L73 28L63 89Z", color) +
  P("M19 37L43 4L73 28L46 37Z", "#ffffffbd", 2) +
  P("M46 37L52 89M19 37L46 37L73 28", "none", 2);
const glint = P("M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9Z", "#fffeda", 0);
const gems = (on) =>
  G(1, 37, 0.62, shard(on ? mint : purple)) +
  G(45, 28, 0.72, shard(on ? pink : "#9584d4")) +
  G(18, 16, 0.85, shard(on ? "#69fafa" : "#c89cfb"));
export const landmarks = [
  G(-2, -2, 0.93, pine("#50b781")) +
    G(38, 23, 0.68, tree()) +
    group("landmark", G(6, 43, 0.62, log)),
  G(0, -7, 1, summit) +
    G(38, 36, 0.66, rock) +
    group("landmark", G(0, 51, 0.5, pine(mint))),
  P("M3 86Q1 15 44 12Q90 2 97 86Z", "#8376b1") +
    P("M23 86Q28 29 54 34Q79 38 79 86Z", "#524379") +
    G(35, 32, 0.73, gem) +
    group("landmark", G(19, 26, 1.9, starSpark())),
].map((body) => svg(body));
function starSpark() {
  return P("M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z", gold, 1.5);
}
const clouds = group(
  "clouds",
  [
    [45, 25, 0.75],
    [320, 40, 0.5],
    [424, 14, 0.91],
  ]
    .map(([x, y, s]) =>
      G(
        x,
        y,
        s,
        P(
          "M0 24Q-2 8 19 10Q32 -13 53 7Q76 1 82 20Q62 28 0 24Z",
          "#ffffffce",
          0,
        ),
      ),
    )
    .join(""),
);
const grass = (color) =>
  P("M-5 129Q124 96 266 125Q403 96 545 121V215H-5Z", color, 0) +
  Array.from({ length: 29 }, (_, i) =>
    G(
      13 + i * 19,
      132 + ((i * 29) % 72),
      0.9,
      P("M-4 -5L0 0L5 -6", "none", 2).replace(
        "path",
        'path stroke="#48896b88"',
      ),
    ),
  ).join("");
const forestScene =
  C(270, 32, 31, "#fff5b4", 0) +
  clouds +
  P(
    "M0 95Q30 41 83 65Q133 18 204 75Q260 41 305 88Q370 24 419 63Q497 9 540 63V140H0Z",
    "#78c69a",
    0,
  ) +
  [0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) =>
      G(
        i * 75 - 30,
        31 + ((i * 23) % 40),
        1.2,
        pine(i % 2 ? "#439c7b" : "#5bb590"),
      ),
    )
    .join("") +
  grass("#afe288") +
  G(-64, -14, 1.9, tree()) +
  G(422, -29, 2.1, tree("#92d774")) +
  G(4, 120, 0.58, log) +
  G(455, 142, 0.61, log) +
  G(13, 157, 0.4, flower) +
  G(490, 146, 0.49, flower) +
  group(
    "floaters",
    [
      [79, 49],
      [193, 95],
      [353, 55],
      [462, 77],
      [142, 25],
      [269, 100],
    ]
      .map(([x, y]) =>
        G(x, y, 1, P("M0 0Q15 -4 13 -15Q-2 -12 0 0Z", gold, 1.5)),
      )
      .join(""),
  );
const alpineScene =
  C(402, 40, 26, "#ffef9d", 0) +
  clouds +
  G(-49, -10, 1.9, summit) +
  G(94, 25, 1.28, summit) +
  G(156, -18, 2.25, summit) +
  G(308, 15, 1.5, summit) +
  G(401, -10, 1.83, summit) +
  P("M0 117Q129 69 276 120Q437 64 540 108V152H0Z", "#6facab", 0) +
  grass("#bada9a") +
  G(-30, 20, 1.35, pine("#479984")) +
  G(451, 43, 1.21, pine("#4fa58a")) +
  G(-33, 121, 1, rock) +
  G(469, 124, 0.95, rock) +
  G(32, 151, 0.37, flower) +
  G(457, 162, 0.35, flower) +
  group(
    "floaters",
    Array.from({ length: 17 }, (_, j) =>
      C(15 + j * 31, 12 + ((j * 53) % 94), 2 + (j % 3), "white", 0),
    ).join(""),
  );
const caveScene =
  P("M0 0H540V180H0Z", "#564780", 0) +
  P("M21 168Q76 8 139 60Q253 -20 328 57Q436 -12 511 162Z", "#393463", 0) +
  P(
    "M0 0H540V81L495 42L457 97L446 32L374 26L345 57L332 19L260 30L210 17L184 54L161 22L81 35L58 95L38 47L0 85Z",
    "#7662a0",
  ) +
  P("M0 133Q100 105 251 140Q437 101 540 129V210H0Z", "#8276b1", 0) +
  C(264, 183, 295, "#625995", 0, 23) +
  G(-46, 47, 1.52, gems(true)) +
  G(431, 43, 1.59, gems(true)) +
  group(
    "twinkles",
    Array.from({ length: 21 }, (_, j) =>
      G(13 + j * 25, 12 + ((j * 37) % 120), 0.55 + (j % 3) * 0.28, glint),
    ).join(""),
  );
export const landscapes = [forestScene, alpineScene, caveScene].map((body) =>
  svg(body, "0 0 540 206"),
);

const eyes =
  C(39, 44, 2.4, ink, 1, 3) +
  C(61, 44, 2.4, ink, 1, 3) +
  C(32, 49, 4, pink, 0, 2) +
  C(68, 49, 4, pink, 0, 2);
const snout =
  C(50, 49, 3, ink, 1, 2) + P("M44 53Q47 57 50 53Q53 57 56 53", "none", 1.6);
const fox =
  P(
    "M27 37L22 13Q20 5 41 23Q50 20 59 23Q80 5 78 13L73 37Q100 59 50 65Q0 59 27 37Z",
    "#f48d4e",
    2.4,
  ) +
  P("M26 18L35 25L28 30ZM74 18L65 25L72 30Z", "#ad5758", 0) +
  P("M24 43Q38 42 50 53Q62 42 76 43Q88 59 50 64Q12 59 24 43Z", cream, 0) +
  eyes +
  snout;
const bush = (color) =>
  P(
    "M9 85Q-1 70 19 66Q16 49 37 58Q50 45 63 58Q84 49 81 66Q101 70 91 85Q50 100 9 85Z",
    color,
    2.5,
  ) +
  highlight("M26 64L31 62M16 74L19 73") +
  P("M45 82l4 -4 4 3M66 70l3 -4 4 3", "none", 2) +
  C(30, 75, 4, pink, 1.5) +
  C(37, 71, 3.8, pink, 1.5) +
  C(70, 80, 4, pink, 1.5);
const marmot = (awake) =>
  C(50, 62, 24, "#ae7055", 2, 27) +
  C(50, 66, 15, cream, 1, 16) +
  C(31, 28, 8, oak, 2) +
  C(69, 28, 8, oak, 2) +
  C(50, 44, 26, "#c98759", 2.5, 23) +
  C(50, 53, 14, cream, 0, 10) +
  (awake ? eyes : P("M33 44q5 5 10 0M57 44q5 5 10 0", "none", 2)) +
  snout +
  P("M47 55V60H53V55", "white", 1.4);
const bat =
  group(
    "wings",
    P(
      "M33 43Q12 23 3 39Q13 42 10 51Q21 48 24 59L41 53M67 43Q88 23 97 39Q87 42 90 51Q79 48 76 59L59 53",
      "#a792df",
      2,
    ),
  ) +
  P(
    "M32 37Q20 4 41 25Q50 22 59 25Q80 4 68 37Q81 61 50 61Q19 61 32 37Z",
    "#ceafff",
    2,
  ) +
  eyes +
  P("M45 50L48 55L50 51L53 55L55 50Z", "white", 1.5);
const delight = group(
  "delight",
  P("M50 13Q33 4 42 0Q47 -2 50 3Q53 -2 58 0Q67 4 50 13Z", pink, 1.5),
);
export function discovery(area, i, found) {
  const animal = group("peek", [fox, marmot(true), bat][area] + delight);
  const body = [
    (found ? animal : group("twinkles", G(49, 37, 1, starSpark()))) +
      bush(["#67be65", "#70ce90", "#9bce51"][i]),
    (found
      ? animal
      : G(0, 10, 1, marmot(false)) +
        group("nap", P("M66 24h9l-9 9h9M78 8h13l-13 13h13", "none", 2.5))) +
      G(9, 53, 0.54, rock) +
      G(45, 61, 0.38, rock),
    (found ? C(50, 69, 44, "#86f9ff40", 0) + G(0, -6, 1, animal) : "") +
      G(18, 38, 0.68, gems(found)) +
      group("twinkles", G(24, 62, 0.85, glint) + G(72, 40, 1, glint)),
  ][area];
  return svg(C(50, 90, 45, "#2537443d", 0, 7) + body, "0 -10 100 110");
}

// Village neighbours share faces with the animals at the gathering sites.
const paws = (color) => C(39, 87, 9, color, 2, 6) + C(61, 87, 9, color, 2, 6);
const cub =
  group(
    "tail",
    P("M56 77Q76 73 78 46Q98 52 95 70Q92 90 60 88Z", "#f48d4e", 2.5) +
      P("M78 46Q98 52 95 68L88 65L86 70L82 63L75 65Z", cream, 2),
  ) +
  C(50, 70, 20, "#f48d4e", 2.5, 20) +
  C(50, 72, 11, cream, 0, 15) +
  paws("#9d543a") +
  G(-7, -8, 1.14, fox);
const groundhog =
  marmot(true) + paws(clay) + C(32, 71, 6, oak, 2, 8) + C(68, 71, 6, oak, 2, 8);
const flier =
  C(50, 61, 14, "#9575c9", 2.5, 16) + C(50, 65, 8, "#f6d2fb", 0, 10) + bat;
const accessories = [
  "",
  P("M32 62Q50 68 68 62L66 70L58 71L65 82L55 84L49 72L33 69Z", "#33c8bd", 2),
  P("M50 68Q22 48 32 77Q39 78 50 71Q77 88 68 61Q60 60 50 68Z", pink, 2) +
    C(50, 69, 5, gold, 2),
  P("M34 22L30 6L43 14L50 2L58 14L70 6L66 22Z", gold, 2) +
    C(50, 15, 3, pink, 1),
];
export function neighbour(i, wear = 0, happy = false) {
  const body = [cub, groundhog, flier][i] + accessories[wear];
  const hearts = G(-5, 18, 0.47, delight) + G(62, 1, 0.48, delight);
  return svg(
    C(50, 91, 36, "#394a5938", 0, 6) +
      group(
        i === 2 ? "hover-bat" : "resident",
        group(happy ? "bounce" : "idle", body + (happy ? hearts : "")),
      ),
    "0 -7 100 107",
  );
}
export const snacks = [
  P("M49 32Q8 10 13 55Q22 99 50 87Q80 98 88 54Q90 12 49 32Z", "#ff7267", 4) +
    P("M49 36L47 10M48 27Q52 0 78 9Q73 29 48 27Z", leaf, 4) +
    highlight("M24 52Q25 41 34 41"),
  P("M30 37Q-1 10 23 5L41 25Q49 -7 63 12L55 32Z", leaf, 4) +
    P("M21 43Q47 11 67 34Q82 51 84 93Q29 73 21 43Z", oak, 4) +
    P("M38 61L49 51M69 44L60 51M56 78L61 71"),
  P("M36 68H72M54 57Q42 18 24 11M52 39Q68 1 86 13Q85 38 52 39Z", leaf, 4) +
    C(34, 63, 22, "#8a90eb", 4) +
    C(66, 63, 22, "#9984ed", 4) +
    C(49, 43, 21, "#a1a5ff", 4) +
    highlight("M40 40l6 -5"),
].map((s) => svg(s));
export const ball = svg(
  C(50, 50, 43, pink, 5) +
    P("M9 40Q41 52 51 7Q80 10 90 36Q52 25 36 90Q2 76 9 40Z", gold, 4) +
    highlight("M28 34Q35 23 43 23"),
);

// Dollhouse interiors use the same 100-unit drawings for the shop and the floor.
export const fabrics = ["#f88c83", "#4bc9b2", "#ae93ee", "#ffcc65", "#78bff2"];
const timber = "#bc7852",
  honey = "#f6bd79",
  linen = "#fff4dd";
const legs = P("M16 73H25V92H16ZM75 73H84V92H75Z", timber, 2.4);
const drawer = (y, color) =>
  G(0, y, 1, P("M15 0H85V17H15Z", color, 2) + C(50, 9, 3, gold, 1.5));
const frame = (color) =>
  P("M10 15L17 7H83L90 15V90H10Z", honey) +
  P("M10 15H90M17 20H83V82H17Z", color, 2);
function seated(v) {
  return (
    C(50, 65, 27, "#49263840", 0, 6) +
    P("M33 59L44 59V76H33ZM56 59H67V76H56Z", legColour(v), 2) +
    C(37, 76, 8, cream, 2, 5) +
    C(63, 76, 8, cream, 2, 5) +
    G(0, -31, 1, skirt(v)) +
    P("M28 58Q30 34 50 34Q70 34 72 58Q50 68 28 58Z", shirts[v[2]], 2) +
    G(17, -4, 0.66, avatarBody(v))
  );
}
function furnitureEffect(kind) {
  const steam = group(
    "steam",
    P("M40 22q-5 -5 0 -11t0 -10M53 19q-4 -5 1 -11t1 -10", "none", 3).replace(
      "path",
      'path stroke="#fff9e9"',
    ),
  );
  const chick =
    C(50, 60, 21, gold, 2) +
    C(50, 41, 20, "#ffdf79", 2) +
    C(43, 39, 2, ink, 1) +
    C(57, 39, 2, ink, 1) +
    P("M44 46L50 51L56 46Z", pink, 1.5) +
    P("M49 21l-4 -7m4 7 6 -6", "none", 2.5);
  const butterfly =
    P(
      "M0 0C-25 -37 -39 3 -18 3Q-24 23 0 7Q24 23 18 3C39 3 25 -37 0 0Z",
      purple,
      2.5,
    ) + C(0, 2, 3, ink, 1, 7);
  switch (kind) {
    case 2:
      return (
        C(50, 39, 23, linen, 2, 6) +
        C(66, 29, 8, cream, 2) +
        P("M31 21H65Q64 41 48 41Q32 41 31 21Z", mint, 2) +
        C(48, 21, 17, timber, 2, 4) +
        steam
      );
    case 3:
      return (
        P(
          "M9 49Q30 42 50 57Q70 42 91 49V86Q70 80 50 93Q30 80 9 86Z",
          linen,
          2.5,
        ) +
        P("M50 57V92M18 61L39 66M18 69L32 72M18 76L36 80", "none", 2) +
        G(58, 53, 0.25, star)
      );
    case 6:
      return (
        G(0, 1, 0.41, flower) +
        G(50, -6, 0.43, flower) +
        G(55, 23, 0.39, flower)
      );
    case 7:
      return G(23, 9, 0.5, gems(true)) + G(58, 17, 1.1, glint);
    case 9:
      return G(0, 2, 1, steam);
    case 10:
      return (
        P("M24 39H70V58H24ZM52 39V22H72V39Z", pink, 2) +
        P("M31 39V26H40V39Z", mint, 2) +
        C(34, 58, 8, ink, 1) +
        C(62, 58, 8, ink, 1) +
        C(34, 58, 3, gold, 0) +
        C(62, 58, 3, gold, 0)
      );
    case 11:
      return G(-8, 34, 0.76, chick) + G(39, 44, 0.64, chick);
    case 12:
      return group(
        "fluttering",
        G(19, 5, 0.65, butterfly) + G(75, -4, 0.79, butterfly),
      );
    case 13:
      return group(
        "twinkles",
        G(70, 0, 0.78, starSpark()) +
          G(96, -8, 1.2, starSpark()) +
          G(100, 18, 0.55, starSpark()),
      );
    default:
      return "";
  }
}

function furnishingBody(kind, c, active = kind === 8, player) {
  switch (kind) {
    case 0:
    case 1: {
      const sofa = kind === 1;
      return G(
        sofa ? 0 : 8,
        sofa ? 1 : 6,
        sofa ? 1 : 0.84,
        legs +
          P("M12 61V31Q12 13 30 13H70Q88 13 88 31V61Z", c) +
          (sofa ? P("M50 14V54", "none", 2) : C(50, 33, 3, cream, 2)) +
          P("M12 61L23 49H77L88 61V79H12Z", c) +
          P("M16 66Q50 70 84 66", "none", 2) +
          [3, 78]
            .map((x) =>
              G(x, 45, 1, P("M0 29V9Q0 -5 19 3V35Q0 39 0 29Z", c, 2.5)),
            )
            .join("") +
          (active
            ? seated(player)
            : P("M25 29L45 25L49 45L29 49Z", linen, 2) + G(31, 30, 0.12, star)),
      );
    }
    case 2:
      return (
        legs +
        P("M11 45H89V65H11Z", timber) +
        P("M5 46L18 24H82L95 46V54H5Z", honey) +
        P("M5 46H95M25 24L18 46M75 24L82 46", "none", 2) +
        P("M36 24H64L70 63H30Z", c, 2) +
        P("M35 55H65", "none", 2)
      );
    case 3:
      return (
        frame("#865743") +
        [0, 1]
          .map((r) =>
            G(
              20,
              25 + r * 30,
              1,
              [c, cream, mint, pink, gold]
                .map((v, j) =>
                  G(
                    j * 12,
                    0,
                    1,
                    P(`M0 23V${j % 2 ? 4 : 0}H10V23Z`, v, 1.7) +
                      P("M2 17h6", "none", 1.3),
                  ),
                )
                .join(""),
            ),
          )
          .join("") +
        P("M14 48H86V54H14Z", honey, 2)
      );
    case 4:
      return (
        P("M10 49V23Q10 10 26 10H74Q90 10 90 23V49Z", timber) +
        P("M10 33H90L97 75V88H3V75Z", linen) +
        P("M25 41L28 25Q50 20 72 25L75 41Z", cream, 2) +
        (active
          ? G(21, -3, 0.58, avatarBody(player, true)) +
            group("snooze", P("M73 19h8l-8 9h8M82 1h12L82 14h12", "none", 3))
          : "") +
        P("M8 45H92L97 75H3Z", c) +
        P("M4 75H96V88H4Z", honey) +
        G(39, 48, 0.22, star)
      );
    case 5:
      return (
        C(50, 86, 24, timber, 2.5, 7) +
        P("M46 30H54V86H46Z", honey) +
        P("M14 51L30 9H70L86 51Z", active ? "#fff3a1" : c) +
        (active
          ? C(50, 62, 7, "#ffdc62", 1.5) +
            P("M7 39L0 43M22 8L16 0M79 8L85 0M93 39L100 43", gold, 3)
          : "") +
        P("M14 51H86V58H14Z", cream, 2) +
        P("M70 58V70", "none", 2) +
        C(70, 71, 3, gold, 1) +
        G(39, 21, 0.22, star)
      );
    case 6:
      return (
        P(
          "M50 64V19M50 56Q4 57 8 25Q44 23 50 56M50 42Q48 6 80 7Q85 35 50 42M51 61Q65 33 94 40Q83 68 51 61Z",
          leaf,
        ) +
        P("M25 61H75L68 91H32Z", c) +
        P("M21 57H79V67H21Z", c) +
        C(50, 77, 5, cream, 1)
      );
    case 7:
      return (
        (active
          ? P("M8 54V13Q8 4 20 4H80Q92 4 92 13V54Z", c) +
            P("M15 49V13H85V49Z", ink, 2)
          : P("M8 50Q8 25 29 25H71Q92 25 92 50V85H8Z", c)) +
        P("M8 55H92V85H8Z", honey) +
        P(
          active ? "M19 55V85M81 55V85M8 51H92" : "M19 28V85M81 28V85M8 51H92",
          "none",
          4,
        ) +
        P("M42 49H58V67H42Z", gold, 2) +
        C(50, 58, 2, ink)
      );
    case 8:
      return (
        P("M12 90V23H88V90Z", "#dd856b") +
        P("M12 39H88M12 56H88M12 73H88M26 23V39M74 23V39") +
        P("M27 88V61Q50 20 73 61V88Z", ink) +
        (active
          ? group(
              "flame",
              P("M43 84Q26 74 42 57L48 68L56 52Q74 79 58 84Z", "#ff934a", 2) +
                P("M44 84Q40 77 51 68Q60 78 54 84Z", gold, 0),
            )
          : G(33, 67, 0.36, log)) +
        P("M5 16H95V28H5ZM6 85H94V94H6Z", c) +
        C(49, 9, 7, gold, 2)
      );
    case 9:
      return (
        P("M7 68Q5 10 50 10Q95 10 93 68Z", c) +
        P("M23 63Q18 28 50 28Q81 28 77 63Z", active ? "#ffb854" : ink) +
        (active ? G(27, 39, 1.28, loaf) : "") +
        P("M5 63H95V90H5Z", honey) +
        drawer(69, cream)
      );
    case 10:
      return (
        legs +
        P("M13 57V10H87V57Z", honey) +
        G(36, 32, 0.81, cog) +
        P("M62 50L72 23M62 18L84 26", "none", 7) +
        P("M5 55H95V80H5Z", c) +
        drawer(59, honey)
      );
    case 11:
      return [
        G(25, 2, 0.9, sack(c)),
        G(0, 32, 0.65, sack(cream)),
        G(50, 37, 0.62, sack(c)),
      ].join("");
    case 12:
      return (
        legs +
        G(0, 12, 0.54, flower) +
        G(39, 2, 0.64, sunflower) +
        P("M12 49H88L80 75H20Z", c) +
        P("M7 44H93V55H7Z", honey)
      );
    case 13:
      return (
        P("M48 43L20 90M50 43V91M51 43L81 90", "none", 6) +
        P("M10 49L76 9L90 34L22 66Z", c) +
        P("M61 14L80 3L97 33L78 43ZM6 50L17 44L28 65L17 70Z", gold) +
        C(49, 45, 8, cream, 2)
      );
  }
}
function sack(c) {
  return (
    P("M26 10L63 9L55 24Q96 95 43 94Q-4 94 34 24Z", c) +
    P("M28 25H61M44 76V39M44 54L32 44M44 65L58 53")
  );
}
export const furnishing = (
  kind,
  color = 0,
  active = kind === 8,
  player = [0, 0, 0, 0],
) =>
  svg(
    C(50, 89, 47, "#6e3a4936", 0, 10) +
      furnishingBody(kind, fabrics[color], active, player) +
      (active ? furnitureEffect(kind) : ""),
  );
const roomThemes = [
  ["#ffdeb9", "#fff1d2", "#f4b77a", "#d56758"],
  ["#c2efdf", "#effadb", "#dfb684", "#358e80"],
  ["#cfcbff", "#eee6ff", "#cb98a0", "#755bac"],
  ["#c7e9fc", "#f5faff", "#eebc8d", "#468fc2"],
];
function roomWindow(night, trim, right) {
  return (
    P("M0 146V67C0 -20 156 -20 156 67V146Z", night ? "#45427e" : "#97dfef", 5) +
    (night
      ? (right
          ? G(48, 38, 1.4, glint) + G(88, 118, 1.2, glint)
          : C(49, 51, 25, cream, 0) + C(60, 43, 23, "#45427e", 0)) +
        G(115, 40, 1.3, glint) +
        G(31, 95, 0.9, glint)
      : (right
          ? C(110, 52, 22, "#fff1a7", 0)
          : P("M24 49Q17 30 36 31Q59 7 70 42L71 49Z", cream, 0)) +
        P("M3 121Q39 77 84 114Q131 71 153 94V144H3Z", "#88c782", 0) +
        (right ? G(90, 83, 0.58, tree()) : G(13, 72, 0.72, pine("#54b78e")))) +
    P("M78 4V146M1 76H155", "none", 6) +
    P("M-12 140H168V153H-12Z", trim, 4)
  );
}
function wallArt(type, right) {
  const picture = [
    right ? G(5, 2, 0.9, birdhouse) : flower,
    right
      ? G(-1, 23, 3, loaf)
      : P("M15 37Q8 9 30 25Q49 -7 67 22Q89 11 86 41L76 46H24Z", cream) +
        P("M19 48H81L72 88H28Z", pink) +
        P("M37 55L40 81M51 55V82M65 55L62 81") +
        C(50, 13, 9, pink),
    right ? G(51, 48, 2.4, cog) : G(0, 0, 1, furnishingBody(10, mint)),
    right ? sunflower : pine(leaf),
    right ? tree("#ffa5ac") : G(0, 0, 1, furnishingBody(6, pink)),
    right ? G(9, 8, 0.82, star) : G(4, 4, 0.9, gem),
  ][type];
  return (
    P("M5 5H95V98H5Z", timber, 4) +
    P("M12 12H88V90H12Z", type === 5 ? "#4c4886" : cream, 2) +
    G(17, 17, 0.66, picture)
  );
}
export function interior(type, theme = 0, night = false) {
  const [wall, light, floor, trim] = roomThemes[theme];
  const feature = [
    flower,
    G(-1, 23, 3, loaf),
    G(50, 50, 2.5, cog),
    windmill(2),
    tree(),
    star,
  ][type];
  const side = P("M0 0L130 29V245L0 510Z", wall, 4);
  const plank =
    P("M0 243H900V515H0Z", floor, 0) +
    Array.from({ length: 6 }, (_, i) =>
      P(`M${145 + 122 * i} 245L${4 + i * 178} 515`, "none", 2),
    ).join("") +
    P("M0 312H900M0 395H900M0 495H900", "none", 2);
  const plaque =
    C(0, 0, 50, trim, 4) + C(0, 0, 42, light, 2) + G(-30, -28, 0.6, feature);
  const curtain =
    P("M-10 0H33Q36 58 5 89L19 142H-16Z", trim) + P("M-11 84H10V95H-11Z", gold);
  const window = (right) =>
    roomWindow(night || type === 5, honey, right) +
    curtain +
    '<g transform="translate(156 0) scale(-1 1)">' +
    curtain +
    "</g>";
  return svg(
    P("M0 0H900V250H0Z", light, 0) +
      Array.from({ length: 19 }, (_, i) =>
        P(`M${145 + 34 * i} 30v206`, "none", 1).replace(
          "path",
          'path stroke="#74504120"',
        ),
      ).join("") +
      P("M0 0H900V31H0Z", timber, 4) +
      P("M95 211H805V245H95Z", wall, 4) +
      G(206, 46, 1, window(false)) +
      G(538, 46, 1, window(true)) +
      P("M450 31V78", "none", 5) +
      G(450, 125, 1, plaque) +
      plank +
      side +
      '<g transform="translate(900 0) scale(-1 1)">' +
      side +
      "</g>" +
      P("M0 0L130 29V245L0 510M900 0L770 29V245L900 510", "none", 10).replace(
        "path",
        'path stroke="#996046"',
      ) +
      P("M0 0L130 29H770L900 0", "none", 5) +
      G(19, 80, 0.92, wallArt(type, false)) +
      G(789, 80, 0.92, wallArt(type, true)) +
      C(450, 372, 208, trim, 4, 92) +
      C(450, 372, 193, light, 3, 82) +
      C(450, 372, 177, wall, 2, 73) +
      G(295, 351, 0.42, star) +
      G(563, 351, 0.42, star),
    "0 0 900 512",
  );
}
