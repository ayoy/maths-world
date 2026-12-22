const jumps = [1, 5, 10];

function position(q) {
  const distance = (q.hops || []).reduce((a, b) => a + b, 0);
  return q.op === "+" ? q.a + distance : q.a - distance;
}

function numberLine(q, t) {
  const here = position(q);
  const ahead = q.op === "+";
  // The largest permitted move is ten beyond an answer of 100.
  const limit = 110;
  const ticks = Array.from(
    { length: limit + 1 },
    (_, i) => "<i>" + (i % 5 ? "" : "<b>" + i + "</b>") + "</i>",
  ).join("");
  let prev = q.a;
  const arcs = (q.hops || [])
    .map((hop) => {
      const start = prev;
      const end = prev + (ahead ? hop : -hop);
      const left = Math.min(end, prev);
      prev = end;
      return `<span style="left:${(left * 100) / limit}%;width:${(hop * 100) / limit}%;height:${6 + hop * 2}px" aria-label="${start} ${q.op} ${hop} = ${end}"><em>${q.op}${hop}</em></span>`;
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
    <div class="hop-window">
    <div class="hop-scroll" tabindex="0" role="region" aria-label="${t("Scrollable number line", "Przewijana oś liczbowa")}" data-position="${here}" data-sum="${q.a}${q.op}${q.b}">
    <div class="hop-track" style="width:${limit * 1.6}em">
      ${ticks}${arcs}
      ${arcs ? `<small style="left:${(q.a * 100) / limit}%">${q.a}</small>` : ""}
      <strong style="left:${(here * 100) / limit}%" aria-live="polite">
        <img src="./pipi.svg" alt="">${here}
      </strong>
    </div>
    </div>
    <button class="hop-return yellow" hidden>${t("Back to Pip", "Wróć do Pipi")}</button>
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

// Keep viewport state outside player saves. Capture it before app.js replaces the DOM.
let observer;
export function captureLine(root) {
  observer?.disconnect();
  const el = root.querySelector(".hop-scroll");
  if (el)
    return {
      sum: el.dataset.sum,
      position: el.dataset.position,
      left: el.scrollLeft,
    };
}

export function mountLine(root, previous) {
  const el = root.querySelector(".hop-scroll");
  if (!el) return;
  const marker = el.querySelector("strong");
  const button = root.querySelector(".hop-return");
  function update() {
    const view = el.getBoundingClientRect(),
      pip = marker.getBoundingClientRect();
    const left = pip.left < view.left - 1;
    button.hidden = !left && pip.right <= view.right + 1;
    button.classList.toggle("to-left", left);
  }
  function center() {
    const pip = marker.getBoundingClientRect(),
      view = el.getBoundingClientRect();
    el.scrollLeft += (pip.left + pip.right - view.left - view.right) / 2;
    update();
  }
  const same = previous?.sum === el.dataset.sum;
  if (same) el.scrollLeft = previous.left;
  update();
  if (!same || (previous.position !== el.dataset.position && !button.hidden))
    center();
  button.onclick = () => {
    center();
    el.focus({ preventScroll: true });
  };
  el.addEventListener("scroll", update, { passive: true });
  // Touch and trackpad scrolling are native. Mouse users can drag the ruler.
  let drag;
  el.onpointerdown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = e.clientX + el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = (e) => {
    if (drag !== undefined && el.hasPointerCapture(e.pointerId))
      el.scrollLeft = drag - e.clientX;
  };
  el.onlostpointercapture = () => {
    drag = undefined;
  };
  observer = new ResizeObserver(update);
  observer.observe(el);
  observer.observe(marker);
}
