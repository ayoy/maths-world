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

export function practice(format, level) {
  const cap = [10, 20, 50, 100][level];
  let a = rand(2, cap - 2),
    b = rand(2, cap - a),
    op = "+",
    ans = a + b;
  if (format === "garden") {
    const max = [3, 5, 10, 12][level];
    a = rand(2, max);
    b = rand(2, max);
    op = "×";
    ans = a * b;
  } else if (format !== "pyramid" && pick([true, false])) {
    op = "−";
    [a, ans] = [ans, a];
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
