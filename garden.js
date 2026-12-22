const money = [1, 2, 5, 10, 20];
const button = (action, label, cls = "") =>
  `<button class="${cls}" data-a="game:${action}">${label}</button>`;

const entry = (q) => (q.entry === "" || q.entry == null ? "?" : +q.entry);

export function act(q, v) {
  if (q.format === "garden") {
    if (v === "plant" && q.step < q.a) {
      // Planting a row reveals a group, just like opening a counting tile.
      q.mode = 1;
      q.step++;
    }
    if (v === "turn" && q.step === q.a) q.turned = !q.turned;
  } else if (q.format === "shop") {
    if (v === "clear") q.entry = "";
    if (money.includes(+v) && +q.entry + +v <= 9999)
      q.entry = String(+q.entry + +v);
  }
}

function flower(x, y, colour) {
  return `<g transform="translate(${x} ${y})">
    <path d="M0 5Q-8 6 -8 0Q-3 -1 0 3Q3 -1 8 0Q8 6 0 5" fill="#87dd89" stroke="#356644"/>
    <path d="M-3 -5C-3 -10 3 -10 3 -5C9 -6 9 2 4 1C6 6 -1 6 0 2C-2 7 -8 4 -5 0C-10 0 -8 -7 -3 -5Z" fill="${colour}" stroke="#663d48"/>
    <circle cy="-2" r="2.6" fill="#ffd34c" stroke="#ad653f"/>
  </g>`;
}

function garden(q, t) {
  const turn = q.turned && q.step === q.a;
  const [rows, cols] = turn ? [q.b, q.a] : [q.a, q.b];
  const beds = Array.from({ length: rows }, (_, r) => {
    const blooms =
      turn || r < q.step
        ? Array.from({ length: cols }, (_, c) =>
            flower(
              11 + c * 20,
              10 + r * 18,
              (turn ? c : r) % 2 ? "#ff96ae" : "#fff8e6",
            ),
          ).join("")
        : "";
    return `<rect y="${18 * r}" width="${cols * 20 + 2}" height="16" rx="8" fill="#90604b"/>${blooms}`;
  }).join("");
  const control =
    q.step < q.a
      ? button("plant", t("Plant a row", "Posadź rząd"), "lit")
      : button("turn", t("Turn the garden", "Obróć ogródek"), "yellow");
  return `<p>${t("How many flowers will fill the garden?", "Ile kwiatów zmieści się w ogródku?")}</p>
    <div class="rudi-beds">
      <svg role="img" aria-label="${t("Rows planted", "Obsadzone rzędy")}: ${turn ? rows : q.step} / ${rows}"
        viewBox="0 0 ${cols * 20 + 2} ${rows * 18}" style="width:${cols * 2 + 1}rem">${beds}</svg>
      <div>${t("Rows", "Rzędy")}: ${rows}<br>${t("Flowers per row", "W każdym rzędzie")}: ${cols}
      <br>${control}</div>
    </div>
    <div class="garden-sum">${rows} × ${cols} = <span>${entry(q)}</span></div>`;
}

function apples(t) {
  return `<svg role="img" aria-label="${t("Basket of apples", "Koszyk jabłek")}" viewBox="0 0 64 48">
    <g stroke="#633947" stroke-width="2">
      <path d="M10 28C12 -6 52 -6 54 28" fill="none" stroke="#99624a" stroke-width="5"/>
      <circle cx="32" cy="16" r="10" fill="#ffb143"/>
      <circle cx="18" cy="22" r="10" fill="#ff6862"/>
      <circle cx="45" cy="22" r="10" fill="#cfeb76"/>
      <path d="M30 7Q28 -2 20 3Q22 10 30 7M44 13Q45 4 54 7Q51 15 44 13" fill="#80c279"/>
      <path d="M5 25H59L52 44Q32 48 12 44Z" fill="#e69a4e"/>
      <rect x="3" y="24" width="58" height="6" rx="3" fill="#ffcd75"/>
      <path d="M20 31L22 44M32 31V45M44 31L42 44" stroke="#b65c39"/>
    </g>
  </svg>`;
}

function shop(q, t) {
  const buy = q.op === "+";
  const prompt = buy
    ? t("How much for both?", "Ile zapłacisz za oba zakupy?")
    : t("How much change will Mela give you?", "Ile reszty wyda ci Mela?");
  const first = buy
    ? `<svg aria-label="${t("Bouquet", "Bukiet")}" role="img" viewBox="0 0 64 48">
      <path d="M14 16L32 46L50 16Z" fill="#96d97a" stroke="#356644" stroke-width="2"/>
      <path d="M31 34Q14 23 22 39L32 35Q45 44 41 30Z" fill="#ff997e" stroke="#974748"/>
      ${flower(32, 10, "#fff8e6")}${flower(15, 18, "#ff96ae")}${flower(49, 18, "#ff96ae")}${flower(32, 23, "#ffbb6c")}
    </svg>`
    : t("You pay", "Płacisz");
  return `<p>${prompt}</p>
    <div class="mela-counter">
      <div>${first}<b>${+q.a} zł</b></div>
      <div>${apples(t)}<b>${+q.b} zł</b></div>
    </div>
    <div class="garden-sum">${buy ? t("Total", "Razem") : t("Change", "Reszta")} <span>${entry(q)} zł</span></div>
    <p>${t("Tap money or type the amount.", "Dotykaj monet i banknotów lub wpisz kwotę.")}</p>
    <div class="mela-cash">${money.map((n) => button(n, n + " zł", n < 10 ? "yellow" : "lit")).join("")}
      ${button("clear", t("Clear", "Wyczyść"))}</div>`;
}

export function view(q, t) {
  return q.format === "garden" ? garden(q, t) : shop(q, t);
}
