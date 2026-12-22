// The same first step must survive retries, a language switch and a reload.
function lesson({ a, b, op, ans }) {
  const sign = op === "+" ? 1 : -1;
  let first = Math.round(b / 10) * 10;
  if (!first || (sign < 0 && first > a) || (sign > 0 && a + first > 100))
    first = Math.ceil(b / 2);
  const mid = a + sign * first;
  const delta = ans - mid;
  const distance = Math.abs(delta) || 1;
  // Offer a second forward jump if going backwards would cross zero.
  const moves = [0, distance, mid >= distance ? -distance : distance + 1];
  return { first, mid, delta, moves };
}

function instruction(n, t) {
  if (!n) return t("Stop here", "To już wynik");
  return n > 0
    ? t("Add ", "Dodaj ") + n
    : t("Take away ", "Odejmij ") + Math.abs(n);
}

export function tips(q, t) {
  const { a, b, op, ans } = q;
  if (q.format === "missing") {
    const gap = op === "+" ? ans + " − " + a : a + " − " + ans;
    return [
      t(
        "How far apart are the two numbers?",
        "Jaka jest różnica między tymi liczbami?",
      ),
      gap + " = ?",
      gap + " = " + b,
      t(
        "Count up from the smaller number.",
        "Policz w górę od mniejszej liczby.",
      ),
    ];
  }
  const { first, mid, delta } = lesson(q);
  return [
    t(
      `Compare my step of ${first} with the ${b} I need.`,
      `Porównaj mój krok (${first}) z potrzebnym krokiem (${b}).`,
    ),
    instruction(delta, t) +
      " · " +
      mid +
      (delta ? (delta > 0 ? " + " : " − ") + Math.abs(delta) : "") +
      " = " +
      ans,
    op === "+" ? ans + " − " + b + " = " + a : ans + " + " + b + " = " + a,
    t(
      "Did Pip move too far, just enough or too little?",
      "Czy skok Pipi był za długi, w sam raz czy za krótki?",
    ),
  ];
}

export function view(q, t) {
  const { a, op, b, ans } = q;
  if (q.format === "missing") {
    const entry = String(q.entry || "")
      .replace(/\D/g, "")
      .slice(0, 4);
    return `<div class="missing-sum" dir="ltr">${a} ${op} <span aria-live="polite">${entry || "?"}</span> = ${ans}</div>
      <p>${t("Fill in the missing number.", "Wpisz brakującą liczbę.")}</p>`;
  }
  const { first, mid, moves } = lesson(q);
  return `<div class="pip-lesson">
    <strong>${a} ${op} ${b} = ?</strong>
    <div class="pip-step">
      <img src="./pipi.svg" alt="">
      <div>${t("My first step", "Mój pierwszy krok")}
        <b>${a} ${op} ${first} = ${mid}</b>
      </div>
    </div>
    <p>${t("What should I do next?", "Co mam teraz zrobić?")}</p>
    <div class="pip-replies">${moves
      .map((n) => `<button data-a="game:${n}">${instruction(n, t)}</button>`)
      .join("")}</div>
  </div>`;
}

export function act(q, v) {
  if (q.format !== "teach") return;
  const { delta, moves } = lesson(q);
  if (moves.some((n) => String(n) === v)) return +v === delta ? q.ans : -1;
}
