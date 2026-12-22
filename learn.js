export const skills = [];
for (const op of ["+", "−", "×"]) {
  for (const k of op === "×"
    ? [2, 5, 10, 0, 1, 3, 4, 6, 7, 8, 9, 11, 12, "big"]
    : ["basic", 9, 11, 8, 12, 10, "cross", "split", "round"]) {
    const times = op === "×";
    const min = times
      ? 1
      : typeof k === "number"
        ? k + 1
        : k === "round"
          ? 21
          : k === "split"
            ? 24
            : k === "cross"
              ? 12
              : 5;
    skills.push({ op, k, min, max: times ? 12 : k === "basic" ? 20 : 1000 });
  }
}
// Skill IDs index saved settings, history and missions. Reserve the old ×0
// slot so all later tables keep their IDs, including in exported backups.
const zeroTable = skills.findIndex((s) => s.op === "×" && s.k === 0);
export const activeSkills = skills.map((_, i) => i).filter((i) => i !== zeroTable);

export function retireZeroTable(p) {
  p.settings[zeroTable].priority = 0;
  p.follow = p.follow.filter((i) => i !== zeroTable);
  if (!available(p).length) p.settings[index("×", 2)].priority = 1;
  const m = p.mission;
  if (m?.focus === zeroTable) {
    const replacement = available(p, "×")[0];
    m.focus = replacement ?? recommend(p);
    if (replacement === undefined) {
      m.manual = false;
      m.op = "";
    }
  }
  if (m?.q?.i === zeroTable) m.q = nextExercise(p, choose(p, m), 0);
}

export const label = (i, t) => {
  const { op, k } = skills[i];
  return (
    op +
    " " +
    (typeof k === "number"
      ? k
      : {
          basic: t("Within 20", "Do 20"),
          cross: t("Cross tens", "Próg dziesiątkowy"),
          split: t("Split numbers", "Rozkład liczb"),
          round: t("Round and adjust", "Zaokrąglanie"),
          big: t("Larger numbers", "Większe liczby"),
        }[k])
  );
};
export const defaults = [2, 3, 4, 8];
export const initial = () => ({
  stock: [0, 0, 0],
  avatar: [0, 0, 0, 0],
  plots: [null, null, null],
  items: [],
  done: 0,
  mission: null,
  settings: skills.map(({ max }, i) => ({ max, priority: i === zeroTable ? 0 : 1 })),
  history: skills.map(() => []),
  limits: [...defaults],
  easy: skills.map(() => false),
  shift: skills.map(() => 0),
  follow: [],
});
export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[rand(0, a.length - 1)];
export const tileCount = (q) => (q.op === "×" ? q.a : 2);

// Keep the existing -1 struggle marker distinct from neutral results.
// Use the strongest assistance seen, without stacking penalties.
export function evidence(q) {
  if (q.help || q.errors >= 2 || q.hint >= 2) return -1;
  if (q.hint || (q.mode === 1 && q.step >= tileCount(q))) return 0.3;
  if (q.errors || (q.mode === 1 && q.step > 0)) return 0.7;
  return 1;
}

// Sum in tenths so a threshold is exact even with several partial credits.
export function mastery(history) {
  return (
    history.reduce((sum, { v }) => sum + Math.round(10 * Math.max(0, v)), 0) /
    10
  );
}

export function nextExercise(p, i, mode) {
  const followUp = p.follow.includes(i);
  if (followUp) p.follow = p.follow.filter((v) => v !== i);
  return generate(p, i, followUp ? 0 : mode);
}

export function record(p, i, score, rounded = false) {
  let h = p.history[i],
    [simple, down, up, advance] = p.limits;
  h.push({ v: score, m: p.done, ...(rounded ? { rounded } : {}) });
  if (h.length > 30) h.shift();
  const last = h.slice(-5);
  if (score === -1 && last.filter((x) => x.v === -1).length >= down)
    p.easy[i] = true;
  if (score === 1 && mastery(last) >= up) p.easy[i] = false;
  if (h.length >= simple && h.slice(-simple).every((x) => x.v === -1))
    p.shift[i] = Math.max(-2, p.shift[i] - 1);
  const ten = h.slice(-10);
  if (
    ten.length === 10 &&
    ten[0].m !== p.done &&
    mastery(ten) >= advance &&
    score === 1
  )
    p.shift[i] = Math.min(6, p.shift[i] + 1);
  if (score < 1 && !p.follow.includes(i)) p.follow.push(i);
}
export function available(p, op = "") {
  return activeSkills.filter((i) => p.settings[i].priority && (!op || skills[i].op === op));
}
// Each row links a warm-up, an objective and an optional transfer.
const routes = [];
const index = (op, k) => skills.findIndex((s) => s.op === op && s.k === k);
function route(op, warm, focus, stretch) {
  routes.push({
    warm: index(op, warm),
    focus: index(op, focus),
    stretch: index(op, stretch),
  });
}
for (const op of ["+", "−"]) {
  route(op, 10, 9, "round");
  route(op, 10, 11, 12);
  route(op, 9, 8);
  route(op, 11, 12);
  route(op, 9, "round");
  route(op, "basic", "cross", "split");
  route(op, "cross", "split");
  route(op, "basic", 10, 9);
}
route("×", 2, 4, 8);
route("×", 4, 8);
route("×", 5, 10, 11);
route("×", 10, 9);
route("×", 10, 11, 12);
route("×", 2, 3, 6);
route("×", 3, 6);
route("×", 5, 7);
route("×", 11, 12, "big");
route("×", 12, "big");

const familiar = (p, i) => mastery(p.history[i].slice(-5)) >= 3;
export function recommend(p) {
  const all = available(p);
  const preferred = all.filter((i) => p.settings[i].priority === 2);
  const pool = preferred.some(
    (i) => !familiar(p, i) || reviewAt(p.history[i]) <= p.done,
  )
    ? preferred
    : all;
  const ready = (i) => {
    const path = routes.find((r) => r.focus === i);
    return (
      !path ||
      !all.includes(path.warm) ||
      familiar(p, path.warm) ||
      (skills[i].k === 9 && skills[i].op !== "×")
    );
  };
  // Teach the core strategies before isolated facts. A paused or
  // lower-priority prerequisite never prevents choosing a mission.
  const order = [
    ...new Set([
      index("+", 9),
      index("−", 9),
      index("×", 2),
      index("×", 4),
      ...routes.map((r) => r.focus),
      ...all,
    ]),
  ].filter((i) => pool.includes(i));
  const learning = order.filter((i) => !familiar(p, i));
  const assisted = p.follow.find((i) => pool.includes(i) && p.easy[i]);
  if (assisted !== undefined) return assisted;
  return (
    learning.find(ready) ??
    learning[0] ??
    dueReview(p, pool) ??
    pool.sort((a, b) => p.history[a].at(-1).m - p.history[b].at(-1).m)[0]
  );
}

// Count independent missions, not multiple answers on the same trip.
export function reviewAt(history) {
  if (!history.length) return Infinity;
  const successes = new Set();
  for (let j = history.length - 1; j >= 0; j--) {
    if (history[j].v !== 1) break;
    successes.add(history[j].m);
  }
  return history.at(-1).m + [1, 2, 4, 8][Math.min(3, successes.size)];
}
function dueReview(p, pool) {
  const due = (i) => reviewAt(p.history[i]);
  return pool
    .filter((i) => due(i) <= p.done)
    .sort((a, b) => due(a) - due(b))[0];
}

function guided(p, m, all) {
  const { focus, n } = m;
  const path = routes.find((r) => r.focus === focus);
  const warm = all.includes(path?.warm) ? path.warm : focus;
  const recent = p.history[focus].filter((x) => x.m === p.done);
  const gentle = p.easy[focus] || recent.slice(-2).some((x) => x.v === -1);
  // Introduce two-step adjustments with the actual target operand.
  // Keep the related one-step adjustment for the fourth question.
  if (n === 0 && skills[focus].op !== "×" && [8, 12].includes(skills[focus].k))
    return focus;
  if (n === 0 || n === 3 || (gentle && n === 6)) return warm;
  if (n === 2 || n === 5) {
    const others = all.filter((i) => i !== focus && i !== m.prev);
    const retry = p.follow.find((i) => others.includes(i));
    if (retry !== undefined) return retry;
    if (gentle) return n === 2 ? warm : focus;
    return dueReview(p, others) ?? focus;
  }
  if (
    (n === 7 || (n === 6 && !p.history[path?.stretch]?.length)) &&
    !gentle &&
    all.includes(path?.stretch) &&
    !p.follow.includes(path.stretch) &&
    !p.easy[path.stretch] &&
    recent.length >= 2 &&
    recent.slice(-2).every((x) => x.v === 1)
  )
    return path.stretch;
  return focus;
}

export function objective(i, t) {
  const { op, k } = skills[i];
  if (k === "round")
    return t(
      "Round to a ten, then adjust by one.",
      "Zaokrąglij do dziesiątki i popraw wynik o jeden.",
    );
  if (k === "split")
    return t(
      "Try tens first, then ones.",
      "Najpierw dziesiątki, potem jedności.",
    );
  if (k === "cross")
    return t(
      "Stop at a ten on the way.",
      "Zatrzymaj się po drodze na pełnej dziesiątce.",
    );
  if (op === "×" && [2, 4, 8].includes(k))
    return t(
      `Use doubling to multiply by ${k}.`,
      `Podwajaj, by mnożyć przez ${k}.`,
    );
  if (op !== "×" && [8, 9, 11, 12].includes(k)) {
    const b = k;
    const base = 10;
    const adjustDown = op === "+" ? b < base : b > base;
    const sign = adjustDown ? "−" : "+";
    return (
      t(`Try ${op} ${b} in two steps`, `Spróbuj ${op} ${b} w dwóch krokach`) +
      `  ·  ${op} ${base}  ${sign} ${Math.abs(b - base)}`
    );
  }
  return t("Let’s practise ", "Poćwiczmy ") + label(i, t);
}

export function checkMistake(p, q, answer) {
  const { op, a, b, i } = q;
  if (op === "×" || (![8, 9, 11, 12].includes(b) && b % 10 !== 9)) return;
  const mid = a + (op === "+" ? 1 : -1) * Math.round(b / 10) * 10;
  if (answer !== mid) return;
  q.rounded = true;
  // Repeated taps on the same question count only once.
  q.reminder = p.history[i].slice(-4).some((x) => x.rounded);
}

export function choose(p, m) {
  const all = available(p, m.op),
    focus = m.focus;
  if (!all.length) return null;
  if (!p.done) {
    const struggle = (i) => p.history[i].at(-1)?.v === -1;
    const seq = [
      0,
      9,
      struggle(0) ? 0 : 1,
      struggle(1) ? 0 : 6,
      18,
      struggle(9) ? 9 : 10,
      struggle(6) ? 1 : 7,
      struggle(18) ? 18 : 19,
    ];
    if (all.includes(seq[m.n])) return seq[m.n];
  }
  if (all.includes(focus)) return m.manual ? focus : guided(p, m, all);
  return all[0];
}
export function generate(p, i, mode = 0) {
  const { op, k, min } = skills[i],
    h = p.history[i],
    times = op === "×";
  const m = p.mission;
  const path = routes.find((r) => r.focus === m?.focus);
  const previous = m?.q;
  // Keep the number steady when moving from 34 + 10 to 34 + 9,
  // or from 2 × 3 to 4 × 3, if the second skill's limits allow it.
  const paired =
    p.done &&
    m &&
    !m.manual &&
    m.n === 1 &&
    i === m.focus &&
    previous &&
    previous.i === path?.warm;
  const gentleWarmup =
    p.done &&
    m &&
    !m.manual &&
    i === path?.warm &&
    (p.easy[m.focus] ||
      p.history[m.focus].slice(-2).some((x) => x.m === p.done && x.v === -1));
  const level = gentleWarmup
    ? 0
    : Math.max(
        0,
        Math.min(
          7,
          (p.easy[i] ? 0 : 1) +
            p.shift[i] +
            (mastery(h.slice(-3)) >= 2 ? 1 : 0),
        ),
      );
  const cap = Math.min(
    p.settings[i].max,
    Math.max(
      min,
      (times
        ? [3, 5, 8, 10, 12, 12, 12, 12]
        : [20, 40, 70, 100, 150, 250, 500, 1000])[level],
    ),
  );
  let a, b, ans;
  if (times) {
    a = k === "big" ? rand(11, 10 + Math.min(89, 4 + level * 9)) : k;
    b = paired && previous.b <= cap ? previous.b : rand(1, cap);
    // A parent may restrict a table to a single possible question.
    if (
      cap > 1 &&
      previous?.op === "×" &&
      previous.a === a &&
      previous.b === b
    ) {
      b = 1 + ((b - 1 + rand(1, cap - 1)) % cap);
    }
    ans = a * b;
  } else {
    b =
      typeof k === "number"
        ? k
        : k === "round"
          ? skills[m?.focus]?.k === 9 && m.n >= 6
            ? 19
            : rand(2, Math.floor(cap / 10)) * 10 - 1
          : k === "split"
            ? rand(11, Math.floor(cap * 0.6))
            : rand(2, Math.min(9, cap - 1));
    let x = rand(1, cap - b);
    if (paired && typeof k === "number") {
      const start = op === "+" ? previous.a : previous.a - b;
      if (start >= 1 && start + b <= cap) x = start;
    }
    if (k === "cross") {
      b = rand(2, 9);
      const tens = rand(0, Math.floor((cap - 11) / 10)) * 10;
      x = tens + rand(11 - b, Math.min(9, cap - tens - b));
    }
    if (op === "+") {
      a = x;
      ans = x + b;
    } else {
      a = x + b;
      ans = x;
    }
  }
  const q = {
    i,
    a,
    b,
    ans,
    op,
    mode,
    hint: 0,
    errors: 0,
    help: false,
    entry: "",
    step: 0,
  };
  if (mode === 1 && !times && b === 1) q.mode = 0;
  if (mode === 1 && times && (a > 12 || a === 0)) q.mode = 3;
  const choices = new Set([ans]);
  while (choices.size < 4)
    choices.add(Math.max(0, ans + pick([-10, -2, -1, 1, 2, 5, 10])));
  q.choices = [...choices].sort(() => Math.random() - 0.5);
  return q;
}
export function explain(q, t) {
  const { a, b, op, ans } = q;
  if (op === "×") {
    let hint, working;
    if (a === 0) {
      hint = t(
        "Zero groups means nothing to count.",
        "Nie ma żadnej grupy, więc nie ma czego liczyć.",
      );
      working = `0 × ${b} = 0`;
    } else if (a === 1) {
      hint = t(
        `You have just one group of ${b}.`,
        `Mnożenie przez 1 nie zmienia liczby ${b}.`,
      );
      working = `1 × ${b} = ${b}`;
    } else if ([2, 4, 8].includes(a)) {
      const half = a / 2;
      hint =
        a === 2
          ? t(`Double ${b}.`, `Podwój ${b}.`)
          : t(
              `Work out ${half} × ${b}, then double it.`,
              `Oblicz ${half} × ${b}, potem podwój wynik.`,
            );
      working = `${half} × ${b} = ${ans / 2} → ${ans / 2} + ${ans / 2}`;
    } else if (a <= 5) {
      hint = t(
        `Start at zero. Add ${b} exactly ${a} times.`,
        `Zacznij od zera. Dodaj ${b} dokładnie ${a} razy.`,
      );
      working = Array(a).fill(b).join(" + ");
    } else if (a === 10) {
      hint = t(
        `Write ${b} and put a zero after it.`,
        `Napisz ${b} i dopisz zero po prawej stronie.`,
      );
      working = `10 × ${b} = ${b}0`;
    } else {
      const base = a >= 20 ? Math.floor(a / 10) * 10 : a >= 8 ? 10 : 5;
      const diff = a - base;
      if (!diff) {
        hint = t(
          `Work out ${a / 10} × ${b}, then put a zero at the end.`,
          `Oblicz ${a / 10} × ${b}, potem dopisz zero na końcu.`,
        );
        working = `${a / 10} × ${b} × 10 = ${ans / 10} × 10`;
      } else {
        const first = `${base} × ${b}`;
        const extra = `${Math.abs(diff)} × ${b}`;
        const amount = Math.abs(diff) === 1 ? b : extra;
        hint =
          diff > 0
            ? t(
                `Work out ${first}, then add ${amount}.`,
                `Oblicz ${first}, potem dodaj jeszcze ${amount}.`,
              )
            : t(
                `Work out ${first}, then subtract ${amount}.`,
                `Oblicz ${first}, potem odejmij ${amount}.`,
              );
        const sign = diff > 0 ? "+" : "−";
        working = `${first} ${sign} ${extra} = ${base * b} ${sign} ${Math.abs(diff) * b}`;
      }
    }
    return [
      hint,
      working,
      b + " × " + a + " = " + ans,
      t("How many are in each group?", "Ile jest w każdej grupie?"),
    ];
  }
  const round =
      (b % 10 >= 8 || b === 11 || b === 12) &&
      (op === "+" || Math.round(b / 10) * 10 <= a),
    base = round
      ? Math.round(b / 10) * 10
      : b >= 10
        ? Math.floor(b / 10) * 10
        : Math.min(b, op === "+" ? 10 - (a % 10) : a % 10 || b);
  const delta = (b - base) * (op === "+" ? 1 : -1),
    mid = op === "+" ? a + base : a - base;
  return [
    q.reminder
      ? `${a} ${op} ${base} = ${mid}. ` +
        (delta < 0
          ? t("How much should you take away?", "Ile trzeba odjąć?")
          : t("How much should you add?", "Ile trzeba dodać?"))
      : t("Try starting with", "Zacznij od") + " " + a + " " + op + " " + base,
    a +
      " " +
      op +
      " " +
      base +
      " = " +
      mid +
      (delta
        ? "   →   " + mid + (delta < 0 ? " − " : " + ") + Math.abs(delta)
        : ""),
    op === "+" ? ans + " − " + b + " = " + a : ans + " + " + b + " = " + a,
    t(
      "How can you check with the opposite operation?",
      "Jak sprawdzić wynik działaniem odwrotnym?",
    ),
  ];
}
