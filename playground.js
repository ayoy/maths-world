import { pick, rand } from "./learn.js";
import * as teach from "./teach.js";
import * as line from "./line.js";
import * as garden from "./garden.js";

export const games = {
  missing: [teach, "Missing number", "Brakująca liczba", "7 + ? = 12"],
  line: [line, "Rabbit jumps", "Skoki króliczka", "2 ⤴ 7 ⤴ 12"],
  teach: [teach, "Teach Pip", "Naucz Pipi", "9 + 8 = ?"],
  pyramid: [line, "Number pyramids", "Piramidy liczbowe", "3 ＋ 4"],
  garden: [garden, "Rudi’s garden", "Ogródek Rudiego", "3 × 4"],
  shop: [garden, "Mela’s shop", "Sklepik Meli", "20 − 7 zł"],
};
export function gameTitle(format, t) {
  const [, en, pl] = games[format];
  return t(en, pl);
}
export function missionFormat(q, n, done) {
  if (!done || ![2, 5, 7].includes(n)) return;
  if (q.op === "×")
    return n !== 7 && q.a >= 1 && q.a <= 12 && q.b <= 12 ? "garden" : undefined;
  if (Math.max(q.a, q.ans) > 100) return;
  const options = ["line", "missing", "teach", "shop"];
  if (q.op === "+" && Math.min(q.a, q.b) >= 2) options.push("pyramid");
  return options[(done + [2, 5, 7].indexOf(n)) % options.length];
}

export function practice(format, level, previous) {
  const cap = [10, 20, 50, 100][level];
  let a, b, op, ans;
  if (format === "garden") {
    const max = [3, 5, 10, 12][level];
    // Turning a bed swaps its dimensions, so skip both orientations.
    const options = [];
    for (let rows = level === 0 ? 1 : 2; rows <= max; rows++) {
      for (let cols = level === 0 && rows > 1 ? 1 : 2; cols <= max; cols++) {
        if (
          previous?.op === "×" &&
          ((previous.a === rows && previous.b === cols) ||
            (previous.a === cols && previous.b === rows))
        )
          continue;
        options.push([rows, cols]);
      }
    }
    [a, b] = pick(options);
    op = "×";
    ans = a * b;
  } else {
    op = format !== "pyramid" && pick([true, false]) ? "−" : "+";
    a = rand(2, cap - 2);
    b = rand(2, cap - a);
    if (
      previous?.op === op &&
      previous.b === b &&
      previous.a === (op === "+" ? a : a + b)
    ) {
      // Change one part without exceeding the level's cap, even at the boundary.
      if (a > 2) a--;
      else if (b > 2) b--;
      else a++;
    }
    ans = a + b;
    if (op === "−") [a, ans] = [ans, a];
  }
  return {
    format,
    a,
    b,
    op,
    ans,
    mode: 0,
    entry: "",
    step: 0,
    hint: 0,
    errors: 0,
    help: false,
  };
}
