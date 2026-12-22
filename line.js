const jumps = [1, 5, 10];

function position(q) {
  const distance = (q.hops || []).reduce((a, b) => a + b, 0);
  return q.op === "+" ? q.a + distance : q.a - distance;
}

function numberLine(q, t) {
  const here = position(q);
  const ahead = q.op === "+";
  // A sliding span keeps individual units readable even on small screens.
  const start = Math.max(0, Math.floor(here / 5) * 5 - 10);
  const ticks = Array.from(
    { length: 21 },
    (_, i) => "<i>" + (i % 5 ? "" : "<b>" + (start + i) + "</b>") + "</i>",
  ).join("");
  let prev = here;
  const arcs = (q.hops || [])
    .slice()
    .reverse()
    .map((hop) => {
      const end = prev;
      prev += ahead ? -hop : hop;
      const left = Math.min(end, prev);
      return left < start || left + hop > start + 20
        ? ""
        : '<span style="left:' +
            (left - start) * 5 +
            "%;width:" +
            hop * 5 +
            "%;height:" +
            (6 + hop * 2) +
            'px"></span>';
    })
    .join("");
  const controls = jumps
    .map(
      (n) =>
        '<button data-a="game:' +
        n +
        '"' +
        ((!ahead && here < n) || (ahead && here + n > q.a + q.b + 10)
          ? " disabled"
          : "") +
        ">" +
        q.op +
        n +
        "</button>",
    )
    .join("");
  return `<div class="hop-game">
    <div class="equation">${q.a} ${q.op} ${q.b} = <span>${q.entry || "?"}</span></div>
    <p>${t("Jump with Pip or type the answer.", "Skacz z Pipi lub wpisz wynik.")}</p>
    <div class="hop-track">
      ${ticks}${arcs}
      <strong style="left:${(here - start) * 5}%" aria-live="polite">
        <img src="./pipi.svg" alt="">${here}
      </strong>
    </div>
    <div class="hop-controls">${controls}
      <button data-a="game:undo"${q.hops?.length ? "" : " disabled"}>↶ ${t("Undo", "Cofnij")}</button>
    </div>
  </div>`;
}

function pyramid(q, t) {
  const center = Math.floor(Math.min(q.a, q.b) / 2);
  const base = [q.a - center, center, q.b - center];
  const blocks = [q.a, q.b]
    .map(
      (n, i) =>
        '<button data-a="game:brick' +
        i +
        '" aria-pressed="' +
        (i === q.brick) +
        '">' +
        n +
        "</button>",
    )
    .join("");
  const bottom = base
    .map(
      (n, i) =>
        "<b" +
        (i === q.brick || i - 1 === q.brick ? ' class="lit"' : "") +
        ">" +
        n +
        "</b>",
    )
    .join("");
  const i = q.brick;
  return `<div class="sum-tower">
    <p>${t("Add the two blocks below each block. What goes on top?", "Każdy klocek to suma dwóch pod nim. Co wpiszesz na górze?")}</p>
    <div><b aria-live="polite">${q.entry || "?"}</b></div>
    <div>${blocks}</div>
    <div>${bottom}</div>
    <p aria-live="polite">${
      i === 0 || i === 1
        ? base[i] + " + " + base[i + 1] + " = " + [q.a, q.b][i]
        : t(
            "Tap a middle block to see its sum.",
            "Dotknij środkowego piętra, by zobaczyć dodawanie.",
          )
    }</p>
  </div>`;
}

export function view(q, t) {
  return q.format === "line" ? numberLine(q, t) : pyramid(q, t);
}

export function act(q, v) {
  if (q.format === "pyramid") {
    if (v !== "brick0" && v !== "brick1") return;
    const i = Number(v.at(-1));
    q.brick = q.brick === i ? null : i;
    return;
  }
  const n = Number(v);
  if (v === "undo") {
    if (!q.hops?.length) return;
    q.hops.pop();
  } else {
    if (!jumps.includes(n)) return;
    const here = position(q);
    if (q.op === "+" ? here + n > q.a + q.b + 10 : here < n) return;
    (q.hops ||= []).push(n);
    // Keep the strongest counting assistance even after undo.
    q.mode = 1;
    q.step = Math.max(q.step || 0, position(q) === q.ans ? 2 : 1);
  }
  q.entry = q.hops.length ? String(position(q)) : "";
}
