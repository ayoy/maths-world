import { destination, link } from "./navigation.js";
import { captureLine, mountLine } from "./line.js";
import { games, gameTitle, missionFormat, practice } from "./playground.js";
import {
  skills,
  activeSkills,
  retireZeroTable,
  label,
  initial,
  available,
  choose,
  generate,
  record,
  evidence,
  tileCount,
  nextExercise,
  explain,
  recommend,
  objective,
  checkMistake,
  defaults,
} from "./learn.js";
import {
  avatar,
  walkingAvatar,
  changeLook,
  lookValue,
  lookCounts,
  bunny,
  icons,
  building,
  island,
  villageBases,
  decorationBases,
  villageStops,
  onIsland,
  residents,
  plots,
  onGrass,
  decorationSpot,
  landmarks,
  landscapes,
  discovery,
  neighbour,
  snacks,
  ball,
  interior,
  furnishing,
  fabrics,
} from "./art.js";
import {
  furniture,
  slots,
  floorPoint,
  footprints,
  clearPath,
  strideDistance,
  approach,
  walkRoute,
  enterRoom,
  getRoom,
  stand,
  editRoom,
  discardStored,
  isSeat,
  usePiece,
  isActive,
} from "./rooms.js";
import { createSound } from "./sound.js";
const browser = document.body.hasAttribute("data-local-saves")
  ? await import("./browser.js")
  : null;
const root = document.querySelector("main"),
  dialog = document.querySelector("dialog"),
  key = "apps.local.language";
let lang =
  localStorage[key] ||
  navigator.languages
    .map((x) => x.split("-")[0])
    .find((x) => ["en", "pl"].includes(x)) ||
  "en";
const t = (en, pl) => (lang === "pl" ? pl : en);
let id = localStorage.mathsPlayer || "first",
  p,
  players = [],
  rev,
  busy = false,
  pending,
  screen = "village",
  inside,
  panel = "",
  arg = 0,
  move = -1,
  notice = "",
  timer;
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
const btn = (a, s, c = "", attrs = "") =>
  '<button type="button" class="' +
  c +
  '" data-a="' +
  a +
  '" ' +
  attrs +
  ">" +
  s +
  "</button>";
const row = (s, c = "") => '<div class="row ' + c + '">' + s + "</div>";
const title = (s) => "<h2>" + s + "</h2>";
const name = () => t("Maths World", "Świat Matematyki");
const areas = () => [
  t("Forest", "Las"),
  t("Mountains", "Góry"),
  t("Caves", "Jaskinie"),
];
const homes = () => [
  t("Cottage", "Domek"),
  t("Bakery", "Piekarnia"),
  t("Workshop", "Warsztat"),
  t("Windmill", "Wiatrak"),
  t("Greenhouse", "Szklarnia"),
  t("Observatory", "Obserwatorium"),
];
const upgrades = () => [
  [
    t("Flower box", "Skrzynka z kwiatami"),
    t("Attic", "Poddasze"),
    t("Fenced garden", "Ogródek z płotkiem"),
  ],
  [
    t("Striped awning", "Markiza w paski"),
    t("Bread stall", "Stoisko z pieczywem"),
    t("Cake sign", "Szyld z tortem"),
  ],
  [
    t("Golden gear", "Złota zębatka"),
    t("Gear wheels", "Koła zębate"),
    t("Clock tower", "Wieża zegarowa"),
  ],
  [
    t("Balcony", "Balkon"),
    t("Golden sails", "Złote skrzydła"),
    t("Flower garden", "Kwietny ogród"),
  ],
  [
    t("Sunflowers", "Słoneczniki"),
    t("Glass dome", "Szklana kopuła"),
    t("Orchard", "Sad"),
  ],
  [
    t("Telescope", "Teleskop"),
    t("Star balcony", "Gwiezdny balkon"),
    t("Crystal garden", "Kryształowy ogród"),
  ],
];
// Keep icon numbers stable for existing villages and mission rewards.
const decorations = () => [
  [3, t("Daisy", "Stokrotka"), [1]],
  [4, t("Tree", "Drzewo"), [2]],
  [5, t("Blossom", "Wiśnia"), [2, 1]],
  [6, t("Lamp", "Latarnia"), [1, 1, 1]],
  [8, t("Mushroom", "Grzybek"), [1]],
  [9, t("Sunflower", "Słonecznik"), [1]],
  [10, t("Apple tree", "Jabłoń"), [3]],
  [11, t("Flower bed", "Rabatka"), [2, 1]],
  [12, t("Bench", "Ławka"), [2]],
  [13, t("Fence", "Płotek"), [1]],
  [14, t("Birdhouse", "Budka dla ptaków"), [2, 1]],
  [15, t("Swing", "Huśtawka"), [3, 1]],
  [16, t("Lily pond", "Staw z lilią"), [0, 2]],
  [17, t("Fountain", "Fontanna"), [0, 3, 1]],
  [18, t("Bridge", "Mostek"), [2, 2]],
  [19, t("Duck", "Kaczka"), [1, 0, 1]],
];
const decoration = (kind) => decorations().find(([k]) => k === kind);
const level = (n) => t("Level ", "Poziom ") + n;
const maxLevel = 4;
const owned = (h, i) => (h?.type === i ? h.n : (h?.levels?.[i] ?? 0));
const mats = (a, showZero = false) =>
  a
    .map((v, i) =>
      v || showZero ? '<span class="mat">' + icons[i] + v + "</span>" : "",
    )
    .join("");
const m = () => p?.mission;
let freeQuestion,
  levelIndex = 1;
const free = () => screen === "practice";
const q = () => (free() ? freeQuestion : m()?.q);
const tips = (x) => (games[x.format]?.[0]?.tips || explain)(x, t);
const practiceTitle = () => t("Playground", "Plac zabaw");
function playground() {
  const art = [
    icons[2],
    icons[3],
    bunny,
    icons[1],
    neighbour(0, 0),
    neighbour(1, 0),
  ];
  return (
    '<section class="play playground"><div class="progress">' +
    btn("home", "‹ " + t("Village", "Wioska")) +
    "<strong>" +
    practiceTitle() +
    "</strong></div><p>" +
    t(
      "Play as much as you like. Your mission, progress and supplies stay the same.",
      "Baw się do woli. Misja, postępy i zapasy pozostaną bez zmian.",
    ) +
    '</p><div class="game-cards">' +
    Object.keys(games)
      .map((f, i) =>
        btn(
          "practice:" + f,
          art[i] +
            "<strong>" +
            gameTitle(f, t) +
            "</strong><span>" +
            games[f][3] +
            "</span>",
        ),
      )
      .join("") +
    "</div></section>"
  );
}
const expr = (x) => x.a + " " + x.op + " " + x.b;
const toast = (s) => {
  notice = s;
  clearTimeout(timer);
  timer = setTimeout(() => {
    notice = "";
    document.querySelector(".toast")?.remove();
  }, 2700);
};
const sound = createSound();
const animalCues = ["fox", "marmot", "bat"];
function updateAmbience() {
  const area =
    panel === "area"
      ? arg
      : panel === "visit"
        ? arg.i
        : panel === "reward"
          ? arg.area
          : screen === "play"
            ? m()?.area
            : undefined;
  sound.scene(["forest", "wind", "caves"][area] ?? "sea");
}
function speaker() {
  const { muted, effects, nature } = sound.settings;
  return (
    '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path fill="#ffd46c" d="M3 12H8L15 6V26L8 20H3Z"/>' +
    (muted || (!effects && !nature)
      ? '<path d="M21 12L29 20M29 12L21 20"/>'
      : '<path d="M20 11Q25 16 20 21M24 7Q33 16 24 25"/>') +
    "</svg>"
  );
}
function soundPanel() {
  const { muted } = sound.settings;
  const slider = (field, label) => {
    const v = sound.settings[field];
    return (
      '<label class="volume"><span>' +
      label +
      "</span><span>" +
      v +
      '%</span><input type="range" min="0" max="100" step="5" data-volume="' +
      field +
      '" aria-label="' +
      label +
      '" value="' +
      v +
      '" ' +
      (muted ? "disabled" : "") +
      "></label>"
    );
  };
  return (
    title(t("Sound", "Dźwięk")) +
    slider("effects", t("Sound effects", "Efekty dźwiękowe")) +
    slider("nature", t("Nature sounds", "Odgłosy natury")) +
    "<p>" +
    t(
      "Waves by the village, birds in the forest, mountain wind and water drops in the caves.",
      "Fale przy wiosce, ptaki w lesie, wiatr w górach i krople wody w jaskiniach.",
    ) +
    "</p>" +
    row(
      btn(
        "mute",
        speaker() +
          (muted
            ? t("Unmute", "Włącz dźwięk")
            : t("Mute all", "Wycisz wszystko")),
      ) + btn("close", t("Done", "Gotowe"), "primary"),
      "wrap",
    )
  );
}

const close = () => {
  panel = "";
  dialog.close();
  updateAmbience();
};
function open(k, n = 0) {
  panel = k;
  arg = n;
  modal();
}
function celebrate(x) {
  clearTimeout(timer);
  notice = "";
  document.querySelector(".toast")?.remove();
  const flash = document.createElement("div");
  flash.className = "success-flash";
  flash.setAttribute("role", "status");
  document.body.append(flash);
  const praise = document.createElement("strong");
  praise.textContent = "✓ " + t("Well done!", "Brawo!");
  const equation = document.createElement("span");
  equation.textContent = expr(x) + " = " + x.ans;
  flash.append(praise, equation);
  return new Promise((resolve) => {
    const dismiss = () => {
      clearTimeout(timeout);
      flash.remove();
      resolve();
    };
    const timeout = setTimeout(dismiss, 1200);
    flash.addEventListener("click", dismiss, { once: true });
  });
}
async function sync(body = null, feedback = null) {
  if (busy) return;
  stopWalk();
  busy = true;
  pending = body;
  root.inert = true;
  dialog.inert = true;
  try {
    const r = browser
      ? await browser.request(id, body)
      : await fetch("state?id=" + id, {
          method: body ? "POST" : "GET",
          headers: { "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(9000),
        });
    // Save immediately, but keep the solved exercise visible until feedback ends.
    if (feedback) await feedback;
    if (r.status === 409) {
      if (inside) inside.selection = null;
      pending = null;
      busy = false;
      move = -1;
      close();
      toast(
        t(
          "Progress updated on another device",
          "Postępy zmieniły się na innym urządzeniu",
        ),
      );
      return sync();
    }
    if (r.status === 404) {
      const { fallback } = await r.json();
      if (!fallback || fallback === id) throw Error();
      close();
      p = null;
      move = -1;
      screen = "village";
      busy = false;
      id = fallback;
      return sync();
    }
    if (!r.ok) throw Error();
    const a = await r.json();
    if (body?.remove) {
      if (id !== a.id) {
        id = a.id;
        p = null;
        move = -1;
        screen = "village";
      }
      panel = "manage";
      arg = 0;
    }
    if (!body && p && rev !== a.rev) {
      if (inside) inside.selection = null;
      close();
      move = -1;
    }
    if (
      (!body || body.name !== undefined || body.remove) &&
      p &&
      rev === a.rev &&
      a.data &&
      m()?.q &&
      a.data.mission
    ) {
      a.data.mission.q = m().q;
    }
    if (!p) outside.feet = { x: 500, y: 395 };
    p = a.data || initial();
    retireZeroTable(p);
    // Repair older villages without charging or removing decorations.
    p.items.forEach((d, i) => {
      if (!d.stored) Object.assign(d, decorationSpot(d.x, d.y, p.items, i));
    });
    rev = a.rev;
    players = a.players;
    localStorage.mathsPlayer = id;
    pending = null;
    if ((screen === "room" && p.plots[inside.plot]?.type !== inside.type) ||
        (screen === "play" && !m())) {
      screen = "village";
      replaceView = true;
    }
    busy = false;
    root.inert = false;
    dialog.inert = false;
    render();
  } catch (err) {
    if (feedback) await feedback;
    console.error(err);
    busy = false;
    dialog.inert = false;
    root.inert = true;
    dialog.innerHTML = browser
      ? title(
          t(
            "Browser storage unavailable",
            "Pamięć przeglądarki jest niedostępna",
          ),
        ) +
        "<p>" +
        t(
          "Allow site storage and check free space. Keep this tab open to retry.",
          "Zezwól na zapisywanie danych i sprawdź wolne miejsce. Zostaw tę kartę otwartą i spróbuj ponownie.",
        ) +
        "</p>" +
        btn("retry", t("Try again", "Spróbuj ponownie"), "primary")
      : title(t("Waiting for the home server", "Czekam na serwer domowy")) +
        "<p>" +
        t(
          "Check Wi-Fi and reconnect to continue.",
          "Sprawdź Wi-Fi i połącz się ponownie.",
        ) +
        "</p>" +
        btn("retry", t("Reconnect", "Połącz ponownie"), "primary");
    panel = "retry";
    if (!dialog.open) dialog.showModal();
  }
}
const currentPlayer = () => players.find((player) => player.id === id);
const playerLabel = (player) => {
  const label = document.createElement("bdi");
  label.textContent = player.name || t("Player ", "Gracz ") + player.n;
  return label.outerHTML;
};
const save = () => sync({ token: uid(), data: p, rev });
function header() {
  return (
    "<header>" +
    btn("home", '<span class="brand">' + bunny + name() + "</span>") +
    '<div class="stock">' +
    p.stock
      .map((v, i) => '<span class="mat">' + icons[i] + v + "</span>")
      .join("") +
    "</div>" +
    row(
      btn(
        "sound",
        speaker(),
        "small",
        'aria-label="' + t("Sound", "Dźwięk") + '"',
      ) +
        btn("lang", lang === "en" ? "PL" : "EN", "small") +
        btn(
          "parents",
          "⚙",
          "small",
          'aria-label="' + t("Parents", "Rodzice") + '"',
        ) +
        btn(
          "me",
          avatar(p.avatar),
          "portrait",
          'aria-label="' + t("My character", "Moja postać") + '"',
        ),
    ) +
    "</header>"
  );
}
const pos = (x, y, depth) =>
  `style="left:${x}%;top:${y}%${depth ? ";z-index:" + depth : ""}"`;
// The first pet, favourite snack and game each earn one heart per neighbour.
const animalNames = () => [
  t("Rudi the fox", "Lisek Rudi"),
  t("Mela the marmot", "Świstak Mela"),
  t("Luna the bat", "Nietoperz Luna"),
];
const foodNames = () => [
  t("Apple", "Jabłko"),
  t("Carrot", "Marchewka"),
  t("Blueberries", "Jagody"),
];
const friendState = (i) => p.friends?.[i] ?? { hearts: 0, wear: 0 };
const heartCount = (hearts) => [1, 2, 4].filter((bit) => hearts & bit).length;
function heartMeter(i) {
  const count = heartCount(friendState(i).hearts);
  return (
    '<span class="hearts" role="img" aria-label="' +
    t("Friendship", "Przyjaźń") +
    " " +
    count +
    '/3">' +
    "♥".repeat(count) +
    "♡".repeat(3 - count) +
    "</span>"
  );
}
function neighbours() {
  return animalNames()
    .map((name, i) => {
      return btn(
        "friend:" + i,
        neighbour(i, friendState(i).wear),
        "neighbour",
        pos(...residents[i]) + ' aria-label="' + name + '"',
      );
    })
    .join("");
}
function visit({ i, activity, turn }) {
  const { hearts, wear } = friendState(i);
  const count = heartCount(hearts);
  const favourite = [
    t("I love apples!", "Uwielbiam jabłka!"),
    t("I love carrots!", "Uwielbiam marchewki!"),
    t("I love blueberries!", "Uwielbiam jagody!"),
  ][i];
  const lines = {
    dressed: t("How do I look?", "Jak wyglądam?"),
    hello: t("Tap me to pet me!", "Dotknij mnie, żeby mnie pogłaskać!"),
    pet: [
      t("My tail is wagging!", "Aż macham ogonkiem!"),
      t("Ooh, right behind my ears!", "O tak, za uszkiem!"),
      t("That tickles my wings!", "To łaskocze mnie w skrzydełka!"),
    ][i],
    food: favourite,
    miss: t("Try another snack. ", "Spróbuj innego przysmaku. ") + favourite,
    fed: t("Yum! ", "Mniam! ") + favourite,
    catch:
      t("Tap the ball three times!", "Dotknij piłki trzy razy!") +
      " · " +
      turn +
      "/3",
    won: t("Three catches! High five!", "Trzy razy! Przybij piątkę!"),
  };
  const playing = activity === "catch";
  const happy = ["pet", "fed", "won"].includes(activity);
  const animal = neighbour(i, wear, happy);
  const scene =
    '<div class="landscape place-' +
    i +
    ' visit">' +
    landscapes[i] +
    '<span class="visitor">' +
    avatar(p.avatar) +
    "</span>" +
    (playing
      ? '<span class="host">' + animal + "</span>"
      : btn(
          "pet",
          animal,
          "host",
          'aria-label="' + t("Pet", "Pogłaszcz") + '"',
        )) +
    (playing
      ? btn(
          "toss",
          ball,
          "ball turn-" + turn,
          'aria-label="' + t("Catch", "Złap") + '"',
        )
      : "") +
    (activity === "fed" ? '<span class="treat">' + snacks[i] + "</span>" : "") +
    "</div>";
  const choices =
    activity === "food" || activity === "miss"
      ? row(
          foodNames()
            .map((name, j) => btn("snack:" + j, snacks[j] + name, "bite"))
            .join(""),
          "wrap",
        )
      : "";
  const actions = [
    t("Pet", "Pogłaszcz"),
    t("Feed", "Nakarm"),
    t("Play catch", "Łap piłkę"),
  ]
    .map((name, j) =>
      btn(
        ["pet", "food", "catch"][j],
        (hearts & (1 << j) ? "♥ " : "") + name,
        hearts & (1 << j) ? "lit" : "",
      ),
    )
    .join("");
  const wardrobe =
    count === 3
      ? "<p>" +
        t("Best friends! Choose a look.", "Przyjaźń na medal! Wybierz strój.") +
        "</p>" +
        row(
          [
            t("None", "Bez ozdób"),
            t("Scarf", "Szalik"),
            t("Bow", "Kokarda"),
            t("Crown", "Korona"),
          ]
            .map((name, j) =>
              btn(
                "wear:" + j,
                name,
                wear === j ? "lit" : "",
                'aria-pressed="' + (wear === j) + '"',
              ),
            )
            .join(""),
          "wrap",
        )
      : "<p>" +
        t(
          "Try all three activities to unlock accessories.",
          "Wypróbuj wszystkie trzy zabawy, żeby odblokować dodatki.",
        ) +
        "</p>";
  return (
    title(animalNames()[i] + " " + heartMeter(i)) +
    scene +
    '<p class="animal-line" aria-live="polite">' +
    lines[activity] +
    "</p>" +
    choices +
    (playing || choices
      ? btn("friend:" + i, t("Back", "Wróć"))
      : row(actions, "wrap") + wardrobe) +
    row(btn("friends", t("All friends", "Wszyscy przyjaciele")))
  );
}
function bond(activity, bit) {
  const f = friendState(arg.i);
  arg.activity = activity;
  if (f.hearts & bit) {
    modal();
    return;
  }
  p.friends ??= [null, null, null];
  p.friends[arg.i] = { ...f, hearts: f.hearts | bit };
  save();
}

function roomName(kind) {
  const [en, pl] = furniture[kind];
  return t(en, pl);
}
function pieceAction(kind, active) {
  switch (kind) {
    case 0:
    case 1:
      return active ? t("Stand up", "Wstań") : t("Sit down", "Usiądź");
    case 2:
      return active
        ? t("Clear the table", "Posprzątaj")
        : t("Serve tea", "Podaj herbatę");
    case 3:
      return active
        ? t("Close the book", "Zamknij książkę")
        : t("Open a book", "Otwórz książkę");
    case 4:
      return active ? t("Wake up", "Obudź się") : t("Sleep", "Idź spać");
    case 5:
      return active ? t("Switch off", "Wyłącz") : t("Switch on", "Włącz");
    case 6:
      return active
        ? t("Pick the flowers", "Zerwij kwiaty")
        : t("Water the plant", "Podlej roślinę");
    case 7:
      return active ? t("Close", "Zamknij") : t("Open", "Otwórz");
    case 8:
      return active
        ? t("Put out the fire", "Zgaś ogień")
        : t("Light the fire", "Rozpal ogień");
    case 9:
      return active
        ? t("Take out the bread", "Wyjmij chleb")
        : t("Bake bread", "Upiecz chleb");
    case 10:
      return active
        ? t("Put away the toy", "Schowaj zabawkę")
        : t("Build a toy", "Zbuduj zabawkę");
    case 11:
      return active
        ? t("Wave goodbye", "Pomachaj na pożegnanie")
        : t("Feed the chicks", "Nakarm pisklęta");
    case 12:
      return active
        ? t("Let the butterflies go", "Wypuść motyle")
        : t("Call the butterflies", "Przywołaj motyle");
    case 13:
      return active
        ? t("Stop stargazing", "Zakończ obserwację")
        : t("Watch the stars", "Obserwuj gwiazdy");
  }
}
let walkFrame = 0;
function stopWalk() {
  if (!walkFrame) return;
  cancelAnimationFrame(walkFrame);
  walkFrame = 0;
  root.querySelector(".walker")?.classList.remove("striding");
  root.querySelector(".destination")?.classList.remove("destination");
  root.querySelector(".walk-marker")?.remove();
}
function walkerStyle({ x, y }) {
  return `left:${x / 9}%;top:${y / 5.12}%;width:${8.1 + (y - 245) / 115}%;z-index:${Math.round(y)}`;
}
function walkTo(point, index, keyboard = false) {
  stopWalk();
  const room = getRoom(p, inside);
  const piece = room.pieces[index];
  if (inside.selection || (piece && inside.arranging)) return;
  if (piece && inside.resting === index) {
    finishUse(index, keyboard);
    return;
  }
  if (inside.resting != null) {
    inside.resting = null;
    render();
  }
  const actor = root.querySelector(".walker");
  if (!actor) return;
  const boxes = footprints(room);
  const target = piece
    ? approach(piece.cell, inside.feet, isSeat(piece.kind))
    : point;
  const route = walkRoute(inside.feet, target, boxes);
  if (!route.length) return;
  const destination = piece
    ? root.querySelector('[data-a="use:' + index + '"]')
    : null;
  travel(inside, actor, route, walkerStyle, destination, () => {
    if (piece) finishUse(index, keyboard);
  });
}
function travel(location, actor, route, style, destination, arrive) {
  stopWalk();
  const target = route.at(-1);
  const finish = () => {
    stopWalk();
    location.feet = target;
    actor.style.cssText = style(target);
    arrive();
  };
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    strideDistance(location.feet, target) < 1
  ) {
    finish();
    return;
  }
  actor.classList.add("striding");
  if (destination) destination.classList.add("destination");
  else {
    const marker = document.createElement("span");
    marker.className = "walk-marker";
    marker.style.cssText = style(target);
    actor.before(marker);
  }
  let previous = performance.now();
  function advance(time) {
    let remaining = Math.min(60, Math.max(0, time - previous)) * 0.46;
    previous = time;
    while (route.length) {
      const a = location.feet,
        b = route[0];
      const length = strideDistance(a, b);
      if (length <= remaining) {
        remaining -= length;
        location.feet = route.shift();
      } else {
        const t = remaining / length;
        location.feet = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        actor.style.cssText = style(location.feet);
        actor.classList.toggle("west", b.x < a.x);
        walkFrame = requestAnimationFrame(advance);
        return;
      }
    }
    finish();
  }
  walkFrame = requestAnimationFrame(advance);
}

function finishUse(i, keyboard) {
  if (!usePiece(p, inside, i)) return;
  const piece = getRoom(p, inside).pieces[i];
  const active = isActive(piece, i, inside);
  sound.play(
    !active
      ? "release"
      : piece.kind === 4
        ? "sleep"
        : isSeat(piece.kind)
          ? "sit"
          : piece.kind === 5
            ? "switch"
            : "place",
  );
  const focusPiece = () =>
    keyboard &&
    root
      .querySelector('[data-a="use:' + i + '"]')
      ?.focus({ preventScroll: true });
  if (isSeat(piece.kind)) {
    render();
    focusPiece();
  } else save().then(focusPiece);
}
function roomView() {
  const room = getRoom(p, inside);
  const selection = inside.selection;
  const resting = room.pieces[inside.resting];
  const occupied = resting && isSeat(resting.kind) && resting.cell !== null;
  if (!inside.feet || !clearPath(inside.feet, inside.feet, footprints(room))) {
    const cell = stand(room, inside.person);
    inside.feet = cell === undefined ? { x: 450, y: 496 } : floorPoint(cell);
  }
  const sleeping = occupied && resting.kind === 4;
  const stars = room.pieces.some(
    (d) => d.cell !== null && d.kind === 13 && d.active,
  );
  const night = sleeping || stars;
  let stage =
    '<div class="room-stage' +
    (night ? " night" : "") +
    '">' +
    interior(inside.type, room.theme, night);
  if (stars)
    stage +=
      '<div class="constellation" aria-hidden="true">✦　 ⋆　 ✧　 ⋆　 ✦</div>';
  for (let cell = 0; cell < slots; cell++) {
    const r = Math.floor(cell / 5);
    const { x, y } = floorPoint(cell);
    const index = room.pieces.findIndex((item) => item.cell === cell);
    const attrs = pos(x / 9, [52, 69, 87][r], index !== -1 ? y - 25 : 0);
    if (index !== -1) {
      const piece = room.pieces[index];
      const { kind, color } = piece;
      const active = isActive(piece, index, inside);
      const edit = inside.arranging || selection;
      const label =
        roomName(kind) +
        " · " +
        (edit ? t("Edit", "Zmień") : pieceAction(kind, active));
      stage += btn(
        (edit ? "piece:" : "use:") + index,
        furnishing(kind, color, active, p.avatar),
        "room-piece depth-" +
          r +
          (selection ? " muted" : "") +
          (active && (kind === 5 || kind === 8 || kind === 9)
            ? " glowing"
            : ""),
        attrs +
          ' aria-label="' +
          label +
          '" title="' +
          label +
          '"' +
          (selection ? " disabled" : ""),
      );
    } else if (selection) {
      stage += btn(
        "drop:" + cell,
        "＋",
        "floor-spot",
        attrs +
          ' aria-label="' +
          t("Place here", "Ustaw tutaj") +
          " " +
          (cell + 1) +
          '"',
      );
    } else {
      stage += btn(
        "walk:" + cell,
        "",
        "room-step",
        attrs +
          ' aria-label="' +
          t("Walk here", "Podejdź tutaj") +
          " " +
          (cell + 1) +
          '"',
      );
    }
  }
  if (!occupied && !selection)
    stage +=
      '<div class="walker" aria-hidden="true" style="' +
      walkerStyle(inside.feet) +
      '">' +
      walkingAvatar(p.avatar) +
      "</div>";
  const label = homes()[inside.type] + " · " + level(p.plots[inside.plot].n);
  const controls = selection
    ? row(
        furnishing(selection.kind, selection.color) +
          t("Choose a spot", "Wybierz miejsce") +
          (selection.action === "buy"
            ? row(mats(furniture[selection.kind][2]))
            : "") +
          btn("cancel-room", t("Cancel", "Anuluj")),
        "wrap",
      )
    : inside.arranging
      ? row(
          btn("arrange", t("Done", "Gotowe"), "primary") +
            btn("theme", t("Change colours", "Zmień kolory")),
          "wrap",
        )
      : row(
          btn("furnish", t("Furniture", "Meble"), "primary") +
            btn("arrange", t("Arrange", "Urządź")),
          "wrap",
        );
  const hint = inside.arranging
    ? t(
        "Drag furniture to move it. Tap to paint or store it.",
        "Przeciągnij mebel, by go przesunąć. Dotknij, by go pomalować lub schować.",
      )
    : occupied
      ? sleeping
        ? t("Tap the bed to wake up.", "Dotknij łóżka, żeby się obudzić.")
        : t("Tap your seat to stand up.", "Dotknij siedziska, żeby wstać.")
      : t(
          "Tap furniture to use it. Tap the floor to walk.",
          "Dotknij mebla, żeby go użyć, a podłogi, żeby się przejść.",
        );
  return (
    '<section class="room"><div class="room-head">' +
    btn("home", "‹ " + t("Village", "Wioska")) +
    "<strong>" +
    label +
    "</strong></div>" +
    stage +
    "</div>" +
    controls +
    (selection ? "" : '<p role="status">' + hint + "</p>") +
    "</section>"
  );
}
function storedCard(action, index, image, name, full = false) {
  const remove = t("Delete", "Usuń");
  return (
    '<div class="stored-card">' +
    btn(action + ":" + index, image + name, "shop", full ? "disabled" : "") +
    btn("confirmDiscard:" + index, remove, "danger",
      'aria-label="' + remove + " · " + name + '"') +
    "</div>"
  );
}
function roomShop(tab) {
  const room = getRoom(p, inside);
  const full = stand(room) === undefined;
  const stored = room.pieces.flatMap((item, i) =>
    item.cell === null ? [i] : [],
  );
  const groups = [
    t("Basics", "Podstawowe"),
    t("Cosy corner", "Przytulny kącik"),
    t("Specials", "Specjalne"),
    t("Storage", "Schowek") + " · " + stored.length,
  ];
  const cards =
    tab === 3
      ? stored.map((i) => {
          const { kind, color } = room.pieces[i];
          return storedCard("unpack", i, furnishing(kind, color), roomName(kind), full);
        })
      : furniture.flatMap(([en, pl, price], i) => {
          if (Math.min(2, Math.floor(i / 4)) !== tab) return [];
          return [
            btn(
              "buy:" + i,
              furnishing(i) + t(en, pl) + row(mats(price)),
              "shop",
              !full && can(price) ? "" : "disabled",
            ),
          ];
        });
  return (
    title(t("Furniture", "Meble")) +
    row(mats(p.stock, true), "stock") +
    row(
      groups
        .map((s, i) =>
          btn(
            "furnish:" + i,
            s,
            tab === i ? "lit" : "",
            'aria-pressed="' + (i === tab) + '"',
          ),
        )
        .join(""),
      "collections wrap",
    ) +
    (full
      ? "<p>" +
        t(
          "Store a piece to make room.",
          "Schowaj jeden mebel, żeby zrobić miejsce.",
        ) +
        "</p>"
      : "") +
    (cards.length
      ? '<div class="catalog">' + cards.join("") + "</div>"
      : "<p>" +
        t(
          "Tap a piece in this room to store it here.",
          "Dotknij mebla w tym pokoju, żeby go tu schować.",
        ) +
        "</p>") +
    (tab === 3
      ? ""
      : "<p>" +
        t(
          "Materials are spent when you place a piece.",
          "Materiały zużywasz dopiero po ustawieniu mebla.",
        ) +
        "</p>")
  );
}
function roomPiece(index) {
  const { kind, color } = getRoom(p, inside).pieces[index];
  const colors = [
    t("Coral", "Koralowy"),
    t("Mint", "Miętowy"),
    t("Lilac", "Liliowy"),
    t("Yellow", "Żółty"),
    t("Blue", "Niebieski"),
  ];
  return (
    title(roomName(kind)) +
    furnishing(kind, color) +
    row(
      fabrics
        .map((c, i) =>
          btn(
            "paint:" + i,
            i === color ? "✓" : "",
            "swatch",
            'style="background:' +
              c +
              '" aria-label="' +
              colors[i] +
              '" aria-pressed="' +
              (i === color) +
              '"',
          ),
        )
        .join(""),
      "wrap",
    ) +
    row(
      btn(
        "relocate:" + index,
        t("Move", "Przesuń"),
        "primary",
        stand(getRoom(p, inside)) === undefined ? "disabled" : "",
      ) + btn("put-away:" + index, t("Store", "Schowaj")),
      "wrap",
    ) +
    btn("close", t("Done", "Gotowe"))
  );
}

const outside = { feet: { x: 500, y: 395 } };
function islandStyle({ x, y }) {
  return `left:${x / 10}%;top:${y / 5.5}%;width:${6.1 + y / 220}%`;
}
function villageWalk(map, event, button) {
  const area = event.target.closest("[data-area]");
  const key = area ? "area:" + area.dataset.area : button?.dataset.a;
  const [kind, i] = key?.split(":") ?? [];
  const stop = villageStops[kind]?.[i];
  if (key && !stop) return false;
  const actor = map.querySelector(".walker");
  let target = stop;
  if (!stop) {
    const r = map.getBoundingClientRect();
    target = {
      x: ((event.clientX - r.left) * 1000) / r.width,
      y: ((event.clientY - r.top) * 550) / r.height,
    };
    if (!onIsland(target)) return true;
    // Keep scenery tappable even when the player is standing in front of it.
    const bounds = actor.getBoundingClientRect();
    if (
      !walkFrame &&
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY <= bounds.bottom
    ) {
      action("me");
      return true;
    }
    // A trunk or a plot rim may extend beyond the painted button.
    for (const box of villageBases) {
      if (!clearPath(target, target, [box])) target.y = box.bottom + 1;
    }
  }
  // A player can surround a destination with decorations. Keep it reachable
  // even when a route avoiding every player-placed object is impossible.
  const decor = decorationBases(p.items).filter(
    (box) =>
      clearPath(outside.feet, outside.feet, [box]) &&
      clearPath(target, target, [box]),
  );
  let route = walkRoute(
    outside.feet,
    target,
    villageBases.concat(decor),
    onIsland,
  );
  if (!route.length && decor.length)
    route = walkRoute(outside.feet, target, villageBases, onIsland);
  if (!route.length) return true;
  const destination = stop ? map.querySelector('[data-a="' + key + '"]') : null;
  travel(outside, actor, route, islandStyle, destination, () => {
    if (stop) action(key, event.detail === 0);
  });
  return true;
}

function village() {
  const a = m(),
    first = !p.done;
  let map = '<div id="map">' + island();
  map += areas()
    .map((n, i) =>
      btn(
        "area:" + i,
        landmarks[i] + n,
        "area",
        pos(
          ...[
            [19, 34],
            [50, 19],
            [81, 14],
          ][i],
        ),
      ),
    )
    .join("");
  map += plots
    .map(([x, y], i) => {
      const h = p.plots[i];
      return btn(
        "plot:" + i,
        h ? building(h.type, h.n) : "<span>＋</span>",
        "plot " + (h ? "built" : ""),
        pos(x, y) +
          ' aria-label="' +
          (h ? homes()[h.type] + " · " + level(h.n) : t("Build", "Buduj")) +
          '"',
      );
    })
    .join("");
  map +=
    '<div class="walker' +
    (move === -1 ? "" : " placing") +
    '" aria-hidden="true" style="' +
    islandStyle(outside.feet) +
    '">' +
    walkingAvatar(p.avatar) +
    "</div>";
  map += neighbours();
  map +=
    p.items
      .map((d, i) =>
        d.stored
          ? ""
          : btn(
              "item:" + i,
              icons[d.kind],
              move === i ? "item moving" : "item",
              pos(d.x, d.y) +
                ' aria-label="' +
                t("Move decoration", "Przesuń ozdobę") +
                " · " +
                decoration(d.kind)[1] +
                '"',
            ),
      )
      .join("") + "</div>";
  const heading = a
    ? t("Continue your mission", "Dokończ misję")
    : first
      ? t("Let’s build your village!", "Zbudujmy wioskę!")
      : objective(recommend(p), t);
  const sub = a
    ? areas()[a.area] + " · " + (a.n + 1) + " / 8"
    : first
      ? t(
          "Join Pip in the forest to earn your first cottage.",
          "Pomóż Pipi w lesie i zdobądź swój pierwszy domek.",
        )
      : t(
          "Pick a place to gather materials.",
          "Wybierz miejsce i zbieraj materiały.",
        );
  return (
    '<section class="sea">' +
    map +
    "</section><footer>" +
    (move !== -1
      ? row(
          icons[move < 0 ? -move : p.items[move].kind] +
            t(
              "Tap the grass to place it",
              "Dotknij trawy, aby ustawić ozdobę",
            ) +
            (move >= 0 && !p.items[move].stored
              ? btn("store", t("Store", "Schowaj"))
              : "") +
            btn("cancel", t("Cancel", "Anuluj")),
          "wrap",
        )
      : '<div class="guide">' +
        bunny +
        "<div><strong>" +
        heading +
        "</strong><p>" +
        sub +
        "</p></div></div>" +
        row(
          btn(
            "go",
            a
              ? t("Resume", "Wróć")
              : first
                ? t("Let’s go!", "Zaczynamy!")
                : t("Next mission", "Kolejna misja"),
            "primary",
          ) +
            btn("playground", practiceTitle(), "play-link") +
            btn("decor", icons[3] + t("Decorate", "Ozdoby"), "decor"),
        )) +
    "</footer>"
  );
}
function next() {
  const a = m(),
    i = choose(p, a);
  if (i === null) {
    p.mission = null;
    screen = "village";
    return;
  }
  const review = p.follow.includes(i);
  a.q = nextExercise(p, i, [0, 3, 1, 0, 2, 0, 1, 3][a.n]);
  if (!review) {
    const format = missionFormat(a.q, a.n, p.done);
    if (format) Object.assign(a.q, { format, mode: 0 });
  }
}
function start(area, focus = -1) {
  move = -1;
  if (!m()) {
    let manual = focus >= 0;
    if (!manual) focus = recommend(p);
    p.mission = {
      area,
      n: 0,
      focus,
      manual,
      op: manual ? skills[focus].op : "",
      prev: -1,
    };
    next();
  }
  screen = "play";
  close();
  save();
}
function story(x) {
  const { a, b, op } = x;
  if (op === "×")
    return t(
      "Pip packs " +
        a +
        " baskets with " +
        b +
        " apples in each. How many apples altogether?",
      "Pipi napełnia koszyki. Liczba koszyków to " +
        a +
        ", w każdym jest po " +
        b +
        " jabłek. Ile jabłek jest razem?",
    );
  return op === "+"
    ? t(
        "Pip has " + a + " beads and finds " + b + " more. How many now?",
        "Pipi ma koraliki (" +
          a +
          ") i znajduje kolejne (" +
          b +
          "). Ile ma teraz?",
      )
    : t(
        "Pip has " + a + " beads and gives away " + b + ". How many are left?",
        "Pipi ma koraliki (" + a + ") i oddaje część (" + b + "). Ile zostało?",
      );
}
function puzzle(x) {
  const times = x.op === "×",
    steps = tileCount(x);
  const gap = x.op === "+" ? 10 - (x.a % 10) : x.a % 10;
  const split =
    x.b > 10
      ? Math.floor((x.b - 1) / 10) * 10
      : gap && gap < x.b
        ? gap
        : Math.floor(x.b / 2);
  const targets = times ? Array(steps).fill(x.b) : [split, x.b - split];
  const done = x.step === steps;
  const total = targets
    .slice(0, x.step)
    .reduce(
      (sum, value) => (x.op === "−" ? sum - value : sum + value),
      times ? 0 : x.a,
    );
  const caption = done
    ? t("Total", "Razem")
    : x.op === "−"
      ? t("Left", "Zostało")
      : t("So far", "Na razie");
  return (
    `<p class="tile-total"><strong>${caption} · ${total}</strong></p>` +
    "<p>" +
    (done
      ? t("Enter the result.", "Wpisz wynik.")
      : t(
          "Enter your answer or tap the tiles to count.",
          "Wpisz wynik lub policz, dotykając kafelków.",
        )) +
    "</p>" +
    row(
      (times ? "" : "<b>" + x.a + "</b>") +
        targets
          .map((v, i) =>
            btn(
              "step:" + i,
              (times ? "" : x.op) +
                " " +
                v +
                (times ? "<small>" + "●".repeat(v) + "</small>" : ""),
              i < x.step ? "lit" : "",
              i === x.step ? "" : "disabled",
            ),
          )
          .join(""),
      "tiles",
    )
  );
}
function play() {
  const a = m(),
    x = q(),
    e = tips(x);
  const point = x.mode === 3,
    visual = x.mode === 1;
  const prompt = x.format
    ? gameTitle(x.format, t)
    : [
        t("Find the answer", "Oblicz wynik"),
        t("Build the number", "Ułóż działanie"),
        t("Help Pip", "Pomóż Pipi"),
        t("Help Pip cross the river", "Pomóż Pipi przejść przez rzekę"),
      ][x.mode];
  const shown = x.mode !== 2 || x.hint > 0;
  let core =
    (x.mode === 2 ? '<p class="story">' + story(x) + "</p>" : "") +
    (shown
      ? '<div class="equation">' +
        expr(x) +
        " = <span>" +
        (x.entry || "?") +
        "</span></div>"
      : '<div class="equation">' + (x.entry || "?") + "</div>");
  if (x.format) core = games[x.format][0].view(x, t);
  else if (visual) core += puzzle(x);
  if (point)
    core +=
      "<p>" +
      t(
        "Jump on the stone with the right answer.",
        "Wskocz na kamień z poprawnym wynikiem.",
      ) +
      "</p>";
  let pad =
    x.format === "teach"
      ? ""
      : point
        ? row(
            x.choices.map((v) => btn("answer:" + v, v, "stone")).join(""),
            "stones",
          )
        : '<div class="pad">' +
          [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"]
            .map((v) => btn("digit:" + v, v, v === "✓" ? "primary" : ""))
            .join("") +
          "</div>";
  return (
    '<section class="play"><div class="progress">' +
    (free()
      ? btn("playground", "‹ " + practiceTitle()) +
        t("Level ", "Poziom ") +
        (levelIndex + 1) +
        " / 4" +
        btn("practice:" + x.format, t("New puzzle", "Nowe zadanie"))
      : btn("home", "‹ " + t("Village", "Wioska")) +
        areas()[a.area] +
        trail(a) +
        (a.n + 1) +
        " / 8") +
    '</div><article><div class="question"><h2>' +
    prompt +
    "</h2>" +
    core +
    '<div class="clue">' +
    bunny +
    '<div aria-live="polite">' +
    (x.errors && !x.entry ? t("Try again. ", "Spróbuj jeszcze raz. ") : "") +
    (x.hint
      ? e.slice(0, x.hint).join("<br>")
      : free() || !p.done || x.format
        ? t("Take your time.", "Masz czas.")
        : a.n >= 6 && x.i !== a.focus && !p.easy[a.focus]
          ? t(
              "Try the same trick with a new number!",
              "Spróbuj tego samego sposobu z nową liczbą!",
            )
          : a.n === 0 || (a.n === 1 && x.i === a.focus && a.prev !== x.i)
            ? objective(x.i, t)
            : x.i === a.focus
              ? t("Take your time.", "Masz czas.")
              : t("Remember this one?", "Pamiętasz, jak to zrobić?")) +
    "</div></div></div>" +
    pad +
    "</article>" +
    row(
      btn(
        "ease",
        t("Easier", "Łatwiej"),
        "",
        free() && levelIndex === 0 ? "disabled" : "",
      ) +
        btn("hint", t("Help me", "Podpowiedz mi"), "yellow") +
        btn(
          "hard",
          t("Too easy!", "Za łatwe!"),
          "",
          free() && levelIndex === 3 ? "disabled" : "",
        ) +
        btn("together", t("Solve together", "Rozwiążmy razem")),
      "tools",
    ) +
    "</section>"
  );
}
const cost = (i, n) => (n === 0 ? [8, 0, 0] : [4 + n, 2 + n, (i % 3) + n]);
const can = (c) => c.every((v, i) => p.stock[i] >= v);
function pay(c) {
  if (!can(c)) return false;
  c.forEach((v, i) => (p.stock[i] -= v));
  return true;
}
const shop = (action, body, c) =>
  btn(action, body + row(mats(c)), "shop", can(c) ? "" : "disabled");
function exploreText(area) {
  return [
    [
      t(
        "Tap the bushes to find three fox cubs.",
        "Dotknij krzaków i znajdź trzy liski.",
      ),
      t("All three cubs came out!", "Wszystkie trzy liski wyszły z ukrycia!"),
      t("Bush", "Krzak"),
      t("Fox cub", "Lisek"),
    ],
    [
      t(
        "Tap the sleepy marmots to wake them up.",
        "Dotknij świstaków, żeby je obudzić.",
      ),
      t(
        "All three marmots are awake!",
        "Wszystkie trzy świstaki już nie śpią!",
      ),
      t("Sleeping marmot", "Śpiący świstak"),
      t("Awake marmot", "Obudzony świstak"),
    ],
    [
      t(
        "Tap the crystals to light the way for the bats.",
        "Dotknij kryształów i oświetl drogę nietoperzom.",
      ),
      t("Three bats have flown in!", "Przyleciały trzy nietoperze!"),
      t("Crystal", "Kryształ"),
      t("Bat", "Nietoperz"),
    ],
  ][area];
}
function landscape(area, complete = false) {
  const text = exploreText(area);
  const spots = [0, 1, 2]
    .map((i) =>
      complete
        ? '<span class="spot">' + discovery(area, i, true) + "</span>"
        : btn(
            "discover:" + i,
            discovery(area, i, false),
            "spot",
            'aria-label="' + text[2] + " " + (i + 1) + '" aria-pressed="false"',
          ),
    )
    .join("");
  return (
    '<div class="landscape place-' +
    area +
    '">' +
    landscapes[area] +
    spots +
    "</div>" +
    (complete
      ? ""
      : '<div class="discover-status"><span aria-live="polite">' +
        text[0] +
        " · 0/3</span>" +
        btn("again", t("Again", "Jeszcze raz"), "", "hidden") +
        "</div>")
  );
}
// A visit is just for play. Only completing a mission credits materials.
function discover(i) {
  const spot = dialog.querySelectorAll(".spot")[i];
  if (spot.getAttribute("aria-pressed") === "true") return;
  sound.play(animalCues[arg]);
  const text = exploreText(arg);
  spot.setAttribute("aria-pressed", "true");
  spot.setAttribute("aria-label", text[3] + " " + (i + 1));
  spot.innerHTML = discovery(arg, i, true);
  const count = dialog.querySelectorAll('.spot[aria-pressed="true"]').length;
  dialog.querySelector(".discover-status span").textContent =
    count === 3 ? text[1] : text[0] + " · " + count + "/3";
  if (count === 3) dialog.querySelector('[data-a="again"]').hidden = false;
}
function trail(a) {
  const label = t("Activities completed", "Ukończone zadania");
  return (
    '<div class="trail" role="progressbar" aria-label="' +
    label +
    '" aria-valuemin="0" aria-valuemax="8" aria-valuenow="' +
    a.n +
    '">' +
    Array.from(
      { length: 8 },
      (_, i) =>
        '<span class="' +
        (i < a.n ? "packed" : "") +
        '">' +
        icons[a.area] +
        "</span>",
    ).join("") +
    "</div>"
  );
}

function modal() {
  recordView();
  updateAmbience();
  if (!panel || panel === "retry") return;
  const n = arg,
    h = p.plots[n],
    x = q();
  let html = "";
  switch (panel) {
    case "sound":
      html = soundPanel();
      break;
    case "friends":
      html =
        title(t("Village friends", "Przyjaciele z wioski")) +
        row(
          animalNames()
            .map((name, i) =>
              btn(
                "friend:" + i,
                neighbour(i, friendState(i).wear) + name + heartMeter(i),
                "shop",
              ),
            )
            .join(""),
          "wrap",
        );
      break;
    case "visit":
      html = visit(n);
      break;
    case "area":
      html =
        title(areas()[n]) +
        landscape(n) +
        (m() && m().area !== n
          ? ""
          : row(
              icons[n] +
                [
                  t("Wood", "Drewno"),
                  t("Stone", "Kamień"),
                  t("Crystals", "Kryształy"),
                ][n] +
                " × 8",
              "yield",
            )) +
        (m()
          ? btn(
              "go",
              t("Resume", "Wróć") +
                " · " +
                areas()[m().area] +
                " " +
                (m().n + 1) +
                "/8",
              "primary",
            )
          : !p.done
            ? btn(
                "start",
                t("Welcome adventure", "Pierwsza wyprawa"),
                "primary",
              )
            : "<p>" +
              objective(recommend(p), t) +
              "</p>" +
              btn("start", t("Pip’s pick", "Wybór Pipi"), "primary") +
              "<p>" +
              t("Or choose a skill", "Lub wybierz umiejętność") +
              "</p>" +
              row(
                available(p)
                  .map((i) => btn("start:" + i, label(i, t)))
                  .join(""),
                "wrap",
              ));
      break;
    case "furnish":
      html = roomShop(n);
      break;
    case "confirmDiscard": {
      const room = screen === "room";
      const { kind, color } = room ? getRoom(p, inside).pieces[n] : p.items[n];
      html =
        title(t("Delete from storage?", "Usunąć ze schowka?")) +
        (room ? furnishing(kind, color) : icons[kind]) +
        "<strong>" + (room ? roomName(kind) : decoration(kind)[1]) + "</strong><p>" +
        t(
          "This item will be gone forever. You won’t get the materials back.",
          "Ten przedmiot zniknie na zawsze. Nie odzyskasz materiałów.",
        ) +
        "</p>" +
        row(
          btn(room ? "furnish:3" : "decor:4", t("Cancel", "Anuluj"), "primary") +
            btn("discard:" + n, t("Delete", "Usuń"), "danger"),
          "wrap",
        );
      break;
    }
    case "piece":
      html = roomPiece(n);
      break;
    case "plot":
    case "catalog": {
      const choosing = !h || panel === "catalog";
      html =
        title(
          choosing
            ? t("Choose a building", "Wybierz budynek")
            : homes()[h.type],
        ) + row(mats(p.stock, true), "stock");
      if (choosing) {
        if (h)
          html +=
            "<p>" +
            t(
              "Your furniture and upgrades stay here. Switch back for free.",
              "Meble i ulepszenia zostają w budynku. Możesz do niego wrócić za darmo.",
            ) +
            "</p>";
        html +=
          '<div class="catalog">' +
          homes()
            .map((name, i) => {
              const n = owned(h, i);
              const body = building(i, n || 1) + name;
              if (!n) return shop("build:" + i, body, cost(i, 0));
              return btn(
                "build:" + i,
                body +
                  "<small>" +
                  level(n) +
                  (i === h.type ? " ✓" : "") +
                  "</small>",
                "shop lit",
                i === h.type ? "disabled" : "",
              );
            })
            .join("") +
          "</div>";
        if (h) html += btn("plot:" + n, t("Back", "Wróć"));
      } else {
        html += row(
          btn("enter:" + n, t("Go inside", "Wejdź do środka"), "primary"),
        );
        const complete = h.n === maxLevel;
        html +=
          row(
            '<div class="current-home">' +
              building(h.type, h.n) +
              level(h.n) +
              "</div>" +
              (complete
                ? ""
                : '<span aria-hidden="true">→</span>' +
                  shop(
                    "build:" + h.type,
                    building(h.type, h.n + 1) +
                      t("Upgrade to level ", "Ulepsz do poziomu ") +
                      (h.n + 1) +
                      "<small>" +
                      upgrades()[h.type][h.n - 1] +
                      "</small>",
                    cost(h.type, h.n),
                  )),
            "upgrade",
          ) +
          (complete
            ? "<p>★ " + t("Top level!", "Najwyższy poziom!") + "</p>"
            : "") +
          btn("catalog:" + n, t("Change building", "Zmień budynek"));
      }
      if (!choosing && h.n < maxLevel && !can(cost(h.type, h.n))) {
        const missing = cost(h.type, h.n).map((v, i) =>
          Math.max(0, v - p.stock[i]),
        );
        html += row(t("Still needed", "Brakuje") + mats(missing));
      }
      html += row(
        btn("go", t("Go on a mission", "Wyrusz na misję"), "primary"),
      );
      break;
    }
    case "decor": {
      const groups = [
        t("Village", "Wioska"),
        t("Garden", "Ogród"),
        t("Park", "Park"),
        t("Water", "Woda"),
        t("Storage", "Schowek"),
      ];
      const stored = p.items.flatMap((d, i) => (d.stored ? [i] : []));
      const cards =
        n === 4
          ? stored.map((i) => {
              const [kind, name] = decoration(p.items[i].kind);
              return storedCard("restore", i, icons[kind], name);
            })
          : decorations()
              .slice(n * 4, n * 4 + 4)
              .map(([k, name, price]) =>
                shop("place:" + k, icons[k] + name, price),
              );
      html =
        title(t("Decorations", "Ozdoby")) +
        row(mats(p.stock, true), "stock") +
        row(
          groups
            .map((name, i) =>
              btn(
                "decor:" + i,
                name + (i === 4 ? " · " + stored.length : ""),
                i === n ? "lit" : "",
                'aria-pressed="' + (i === n) + '"',
              ),
            )
            .join(""),
          "wrap collections",
        ) +
        '<div class="catalog decor-list">' +
        cards.join("") +
        "</div><p>" +
        (n === 4
          ? t(
              "Tap a stored decoration to place it for free.",
              "Dotknij ozdoby ze schowka, by ustawić ją za darmo.",
            )
          : t(
              "Drag a decoration to move it. Tap to store it.",
              "Przeciągnij ozdobę, by ją przesunąć. Dotknij, by ją schować.",
            )) +
        "</p>";
      break;
    }
    case "me":
      html =
        title(t("My character", "Moja postać")) +
        walkingAvatar(p.avatar) +
        row(btn("rename", playerLabel(currentPlayer()) + " ✎", "player-name")) +
        [
          [0, t("Skin", "Skóra")],
          [1, t("Hairstyle", "Fryzura")],
          [4, t("Hair colour", "Kolor włosów")],
          [2, t("Shirt", "Koszulka")],
          [5, p.avatar[5] ? t("Skirt", "Spódnica") : t("Pants", "Spodnie")],
          [6, p.avatar[5] ? t("Skirt colour", "Kolor spódnicy") : t("Pants colour", "Kolor spodni")],
          [3, t("Hat", "Nakrycie głowy")],
        ]
          .map(([i, v]) => {
            const arrow = (dir) =>
              btn(
                "look:" + i + ":" + dir,
                dir < 0 ? "‹" : "›",
                "",
                'aria-label="' +
                  v +
                  (dir < 0 ? t(" previous", " wstecz") : t(" next", " dalej")) +
                  '"',
              );
            return row(
              arrow(-1) +
                "<b>" +
                v +
                " <small>" +
                (lookValue(p.avatar, i) + 1) +
                "/" +
                lookCounts[i] +
                "</small></b>" +
                arrow(1),
              "look",
            );
          })
          .join("") +
        row(
          btn("profiles", t("Players", "Gracze")) +
            btn("friends", t("Friends", "Przyjaciele")),
          "wrap",
        );
      break;
    case "new":
    case "rename": {
      const creating = panel === "new";
      html =
        title(
          creating
            ? t("New player", "Nowy gracz")
            : t("Change name", "Zmień imię"),
        ) +
        avatar(creating ? [0, 0, 0, 0] : p.avatar) +
        '<form id="player-form"><label for="nickname">' +
        t("Name or nickname (optional)", "Imię lub pseudonim (opcjonalnie)") +
        '</label><input id="nickname" autocomplete="off" maxlength="24" enterkeyhint="done" autofocus><p>' +
        t(
          "Leave blank to use a player number.",
          "Zostaw puste pole, aby użyć numeru gracza.",
        ) +
        '</p><button class="primary" type="submit">' +
        (creating
          ? t("Create player", "Utwórz gracza")
          : t("Save name", "Zapisz imię")) +
        "</button></form>";
      break;
    }
    case "profiles":
      html =
        title(t("Players", "Gracze")) +
        row(
          players
            .map((a) =>
              btn(
                "player:" + a.id,
                avatar(a.avatar || [0, 0, 0, 0]) + playerLabel(a),
                a.id === id ? "shop lit" : "shop",
              ),
            )
            .join("") + btn("new", "＋ " + t("New player", "Nowy gracz")),
          "wrap",
        ) +
        row(
          btn(
            "rename",
            t("Rename current player", "Zmień imię obecnego gracza"),
          ) + btn("manage", t("Manage players", "Zarządzaj graczami")),
          "wrap",
        );
      if (browser)
        html +=
          "<hr><p>" +
          t(
            "Progress stays in this browser. Export a copy before clearing site data.",
            "Postępy są zapisane w tej przeglądarce. Przed usunięciem danych strony wyeksportuj kopię.",
          ) +
          "</p>" +
          row(
            btn(
              "export",
              t("Export", "Eksportuj") + " · " + playerLabel(currentPlayer()),
            ) +
              btn(
                "import",
                t("Import as new player", "Importuj jako nowego gracza"),
              ),
            "wrap",
          ) +
          '<input type="file" id="backup" hidden accept=".json,application/json"><p role="alert" id="backup-error"></p>';
      break;
    case "together": {
      const e = tips(x);
      html =
        title(t("Solve together", "Rozwiążmy razem")) +
        "<h2>" +
        expr(x) +
        " = " +
        x.ans +
        "</h2><p>" +
        e[3] +
        "</p><p>" +
        e[0] +
        "</p><strong>" +
        e[1] +
        "</strong><p>" +
        t("Another way", "Inny sposób") +
        " · " +
        e[2] +
        "</p>" +
        btn("close", t("Try it together", "Spróbujmy razem"), "primary");
      break;
    }
    case "manage":
      html =
        title(t("Manage players", "Zarządzaj graczami")) +
        players
          .map((a, i) =>
            row(
              avatar(a.avatar ?? [0, 0, 0, 0]) +
                "<div>" +
                playerLabel(a) +
                (a.id === id ? " ✓" : "") +
                "<small>" +
                t("Missions completed", "Ukończone misje") +
                " · " +
                a.done +
                "</small></div>" +
                btn(
                  "confirmRemove:" + i,
                  t("Delete", "Usuń"),
                  "danger",
                  players.length === 1 ? "disabled" : "",
                ),
              "player-row",
            ),
          )
          .join("") +
        (players.length === 1
          ? "<p>" +
            t(
              "Keep at least one player.",
              "Musi zostać co najmniej jeden gracz.",
            ) +
            "</p>"
          : "") +
        btn("profiles", t("Back to players", "Wróć do graczy"));
      break;
    case "confirmRemove": {
      const a = players[n];
      html =
        title(t("Delete player?", "Usunąć gracza?")) +
        avatar(a.avatar ?? [0, 0, 0, 0]) +
        '<strong class="player-name">' +
        playerLabel(a) +
        "</strong><p>" +
        t("Missions completed", "Ukończone misje") +
        " · " +
        a.done +
        "</p><p>" +
        t(
          "This permanently deletes this player’s progress and village on all devices.",
          "Postępy i wioska tego gracza znikną na zawsze ze wszystkich urządzeń.",
        ) +
        "</p>" +
        row(
          btn("manage", t("Cancel", "Anuluj"), "primary") +
            btn("remove:" + n, t("Delete player", "Usuń gracza"), "danger"),
          "wrap",
        );
      break;
    }
    case "parents":
      html =
        title(t("For parents", "Dla rodziców")) +
        '<strong class="player-name">' +
        playerLabel(currentPlayer()) +
        "</strong>" +
        row(
          btn("profiles", t("Players", "Gracze")) +
            btn("rules", t("Tutor rules", "Reguły")),
          "wrap",
        ) +
        "<p>" +
        t(
          "Independent answers in recent practice · Priority · Maximum (second factor for ×)",
          "Samodzielne odpowiedzi w ostatnich ćwiczeniach · Priorytet · Maksimum (drugi czynnik dla ×)",
        ) +
        "</p>" +
        activeSkills
          .map((i) => {
            const s = skills[i],
              a = p.settings[i],
              h = p.history[i];
            return (
              '<div class="setting"><b>' +
              label(i, t) +
              "</b><small>" +
              h.filter((v) => v.v === 1).length +
              "/" +
              h.length +
              '</small><select aria-label="' +
              label(i, t) +
              '" data-priority="' +
              i +
              '">' +
              [t("Paused", "Pauza"), t("Normal", "Zwykły"), t("Focus", "Ważne")]
                .map(
                  (v, j) =>
                    '<option value="' +
                    j +
                    '" ' +
                    (a.priority === j ? "selected" : "") +
                    ">" +
                    v +
                    "</option>",
                )
                .join("") +
              '</select><input aria-label="' +
              t("Maximum", "Maksimum") +
              '" data-max="' +
              i +
              '" type="number" min="' +
              s.min +
              '" max="' +
              s.max +
              '" value="' +
              a.max +
              '"></div>'
            );
          })
          .join("") +
        '<div class="save-settings"><div id="warn" role="alert"></div>' +
        btn("apply", t("Save settings", "Zapisz ustawienia"), "primary") +
        "</div>";
      break;
    case "rules":
      html =
        title(t("Tutor rules", "Reguły nauczyciela")) +
        [
          t(
            "Simplify after consecutive struggles",
            "Uprość po trudnościach z rzędu",
          ),
          t("Ease off after struggles in 5", "Łatwiejsze po trudnościach na 5"),
          t("Return after successes in 5", "Powrót po sukcesach na 5"),
          t("Advance after successes in 10", "Awans po sukcesach na 10"),
        ]
          .map(
            (v, i) =>
              "<label>" +
              v +
              '<input type="number" min="1" max="' +
              [5, 5, 5, 10][i] +
              '" value="' +
              p.limits[i] +
              '"></label>',
          )
          .join("") +
        row(
          btn("reset", t("Defaults", "Domyślne")) +
            btn("limits", t("Save", "Zapisz"), "primary"),
        );
      break;
    case "reward":
      html =
        title(t("Mission complete!", "Misja zakończona!")) +
        landscape(n.area, true) +
        row(mats(n.loot)) +
        (p.done === 1
          ? "<p>" +
            t(
              "Your first building is ready to choose!",
              "Wybierz pierwszy budynek!",
            ) +
            "</p>"
          : "") +
        btn("collect", t("Back to the village", "Wróć do wioski"), "primary");
      break;
  }
  if (panel !== "me" || !dialog.querySelector(".look")) dialog.scrollTop = 0;
  dialog.innerHTML =
    btn("close", "×", "x", 'aria-label="' + t("Close", "Zamknij") + '"') + html;
  if (!dialog.open) dialog.showModal();
  const field = dialog.querySelector("#nickname");
  if (field) {
    field.value = panel === "rename" ? currentPlayer().name || "" : "";
    field.focus();
    field.select();
  }
}
dialog.addEventListener("input", ({ target }) => {
  const field = target.dataset.volume;
  if (!field) return;
  sound.set(field, Number(target.value));
  target.previousElementSibling.textContent = target.value + "%";
  root.querySelector('[data-a="sound"]').innerHTML = speaker();
});
dialog.addEventListener("change", async ({ target }) => {
  if (target.id === "backup" && target.files.length) {
    const file = target.files[0];
    target.value = "";
    try {
      if (file.size > 5000000) throw Error();
      const body = browser.parseBackup(await file.text());
      if (busy || panel !== "profiles" || !target.isConnected) return;
      close();
      move = -1;
      screen = "village";
      id = uid();
      p = null;
      toast(t("Imported as a new player", "Zaimportowano jako nowego gracza"));
      sync(body);
    } catch {
      if (target.isConnected)
        dialog.querySelector("#backup-error").textContent = t(
          "Choose a valid Maths World backup (JSON, up to 5 MB).",
          "Wybierz prawidłową kopię gry Świat Matematyki (JSON, do 5 MB).",
        );
    }
    return;
  }
  if (target.dataset.volume === "effects") sound.play("correct");
});
dialog.addEventListener("submit", (e) => {
  e.preventDefault();
  if (busy || e.target.id !== "player-form") return;
  const name = dialog.querySelector("#nickname").value.trim();
  if (panel === "new") {
    close();
    move = -1;
    screen = "village";
    id = uid();
    p = null;
    sync({ create: true, name });
  } else {
    panel = "me";
    sync({ name });
  }
});
// Initial links and browser traversal wait for any in-flight save. Never
// replay game actions or restore an old copy of the player's progress.
let restoring = true, replaceView = false;
function restoreView() {
  const view = destination(location.hash, p);
  dialog.close();
  move = -1;
  screen = view.screen;
  panel = view.panel;
  arg = view.arg;
  inside = view.inside;
  if (free()) {
    if (freeQuestion?.format !== view.format || levelIndex !== view.level)
      freeQuestion = practice(view.format, view.level);
    levelIndex = view.level;
  }
}
function navigate() {
  restoring = true;
  if (p && !busy && panel !== "retry") render();
}
window.addEventListener("popstate", navigate);

function recordView() {
  if (
    busy ||
    ["retry", "confirmDiscard", "confirmRemove", "together"].includes(panel)
  )
    return;
  const hash = link(
    {
      screen,
      inside,
      panel,
      arg,
      format: freeQuestion?.format,
      level: levelIndex,
    },
    p,
  );
  const replace =
    restoring ||
    replaceView ||
    panel === "reward" ||
    (panel === "visit" && ["won", "fed"].includes(arg.activity));
  restoring = replaceView = false;
  if (hash === location.hash) return;
  const url = new URL(location.href);
  url.hash = hash;
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
}

function render() {
  if (restoring && !busy) restoreView();
  drag = null;
  stopWalk();
  document.documentElement.lang = lang;
  document.title = name();
  const viewport = captureLine(root);
  root.innerHTML =
    header() +
    (screen === "room"
      ? roomView()
      : screen === "playground"
        ? playground()
        : free() || (screen === "play" && m())
          ? play()
          : village()) +
    (notice ? '<aside class="toast">' + notice + "</aside>" : "");
  mountLine(root, viewport);
  root.querySelector("#map")?.addEventListener("click", mapClick);
  modal();
}
function answer(v) {
  const a = m(),
    x = q();
  if (+v !== (x.format === "missing" ? x.b : x.ans)) {
    sound.play("retry");
    x.entry = "";
    x.errors++;
    if (!free() && !["teach", "missing"].includes(x.format))
      checkMistake(p, x, +v);
    if (x.reminder) x.hint = Math.max(1, x.hint);
    if (x.errors >= 2) x.hint = Math.min(2, x.hint + 1);
    if (free()) render();
    else save();
    return;
  }
  if (free()) {
    sound.play("correct");
    busy = true;
    root.inert = true;
    celebrate(x).then(() => {
      freeQuestion = practice(x.format, levelIndex, freeQuestion);
      busy = false;
      root.inert = false;
      render();
    });
    return;
  }
  sound.play(a.n === 7 ? "complete" : "correct");
  record(p, x.i, evidence(x), x.rounded);
  a.prev = x.i;
  if (++a.n === 8) {
    let loot = [0, 0, 0];
    loot[a.area] = 8;
    if (!p.done) loot[0] = 8;
    if (++p.done % 3 === 0) {
      loot[2] += 2;
      p.items.push({
        kind: 3,
        ...decorationSpot(25 + (p.done % 50), 70, p.items),
      });
    }
    loot.forEach((v, i) => (p.stock[i] += v));
    p.mission = null;
    screen = "village";
    panel = "reward";
    arg = { area: a.area, loot };
  } else {
    next();
  }
  sync({ token: uid(), data: p, rev }, celebrate(x));
}
function action(s, keyboard = false) {
  if (busy) return;
  stopWalk();
  const [k, v, w] = s.split(":"),
    i = +v,
    x = q();
  switch (k) {
    case "export":
      browser.download(currentPlayer().name, p);
      return;
    case "import":
      dialog.querySelector("#backup").click();
      return;
    case "mute":
      sound.set("muted", !sound.settings.muted);
      if (!sound.settings.muted) sound.play("correct");
      break;
    case "friend":
      sound.play(animalCues[i]);
      open("visit", { i, activity: "hello", turn: 0 });
      return;
    case "pet":
      sound.play(animalCues[arg.i]);
      bond("pet", 1);
      return;
    case "food":
    case "catch":
      open("visit", { i: arg.i, activity: k, turn: 0 });
      if (k === "catch")
        dialog.querySelector(".ball").focus({ preventScroll: true });
      return;
    case "snack":
      sound.play(i === arg.i ? "eat" : animalCues[arg.i]);
      if (i === arg.i) bond("fed", 2);
      else open("visit", { ...arg, activity: "miss" });
      return;
    case "toss":
      sound.play(arg.turn === 2 ? "correct" : "bounce");
      if (++arg.turn === 3) bond("won", 4);
      else {
        modal();
        dialog.querySelector(".ball").focus({ preventScroll: true });
      }
      return;
    case "wear":
      if (friendState(arg.i).hearts !== 7 || friendState(arg.i).wear === i)
        return;
      p.friends[arg.i].wear = i;
      arg.activity = "dressed";
      save();
      return;
    case "discover":
      discover(i);
      return;
    case "again":
      modal();
      dialog.querySelector(".spot").focus({ preventScroll: true });
      return;
    case "retry":
      close();
      sync(pending);
      return;
    case "lang":
      localStorage[key] = lang = lang === "en" ? "pl" : "en";
      break;
    case "home":
      screen = "village";
      move = -1;
      break;
    case "playground":
      screen = "playground";
      break;
    case "practice":
      screen = "practice";
      freeQuestion = practice(v, levelIndex, freeQuestion);
      break;
    case "game": {
      const result = games[x.format][0].act(x, v);
      if (result !== undefined) return answer(result);
      break;
    }
    case "go":
      start(!p.done ? 0 : p.stock.indexOf(Math.min(...p.stock)));
      return;
    case "start":
      start(arg, v === undefined ? -1 : i);
      return;
    case "close":
      close();
      recordView();
      return;
    case "collect":
      close();
      if (p.done === 1) open("plot", 1);
      return;
    case "digit":
      if (!x) return;
      if (v === "✓") {
        if (x.entry !== "") answer(x.entry);
        return;
      }
      x.entry = v === "⌫" ? x.entry.slice(0, -1) : (x.entry + v).slice(0, 4);
      break;
    case "answer":
      answer(i);
      return;
    case "step":
      if (i === x.step) x.step++;
      break;
    case "hint":
      x.hint = Math.min(2, x.hint + 1);
      if (free()) render();
      else save();
      return;
    case "together":
      x.help = true;
      panel = "together";
      if (free()) render();
      else save();
      return;
    case "ease":
    case "hard": {
      const j = x.i,
        dir = k === "ease" ? -1 : 1;
      if (free()) {
        levelIndex = Math.min(3, Math.max(0, levelIndex + dir));
        freeQuestion = practice(x.format, levelIndex, freeQuestion);
        break;
      }
      p.shift[j] = Math.max(-2, Math.min(6, p.shift[j] + dir));
      p.easy[j] = dir < 0;
      const candidate = () => generate(p, j, x.mode);
      const score = (a) => a.a + a.b;
      const samples = Array.from({ length: 6 }, candidate).sort(
        (a, b) => score(a) - score(b),
      );
      m().q = dir > 0 ? samples.at(-1) : samples[0];
      toast(
        dir < 0
          ? t("Let’s take a smaller step", "Spróbujmy łatwiej")
          : t("New challenge!", "Nowe wyzwanie!"),
      );
      save();
      return;
    }
    case "enter":
      close();
      sound.play("enter");
      inside = enterRoom(p, i);
      screen = "room";
      break;
    case "arrange":
      inside.arranging = !inside.arranging;
      inside.resting = null;
      break;
    case "use":
      walkTo(null, i, keyboard);
      return;
    case "walk":
      walkTo(floorPoint(i));
      return;
    case "theme":
      editRoom(p, inside, "theme");
      save();
      return;
    case "buy":
    case "unpack":
    case "relocate": {
      const piece =
        k === "buy" ? { kind: i, color: 0 } : getRoom(p, inside).pieces[i];
      if (!piece || stand(getRoom(p, inside)) === undefined) return;
      inside.resting = null;
      inside.selection = {
        action: k === "buy" ? "buy" : "move",
        index: i,
        kind: piece.kind,
        color: piece.color,
      };
      close();
      break;
    }
    case "drop": {
      const s = inside.selection;
      if (s && editRoom(p, inside, s.action, s.index, i)) {
        sound.play("place");
        save();
      }
      return;
    }
    case "cancel-room":
      inside.selection = null;
      break;
    case "paint":
      if (editRoom(p, inside, "paint", arg, i)) save();
      return;
    case "discard": {
      if (panel !== "confirmDiscard" || arg !== i) return;
      const room = screen === "room";
      if (!discardStored(p, room ? inside : null, i)) return;
      panel = room ? "furnish" : "decor";
      arg = room ? 3 : 4;
      save();
      return;
    }
    case "put-away":
      close();
      if (editRoom(p, inside, "store", i)) save();
      return;
    case "build": {
      const h = p.plots[arg];
      const n = owned(h, i);
      if (panel === "catalog" && h?.type === i) return;
      const restoring = n > 0 && h.type !== i;
      if (!restoring && (n >= maxLevel || !pay(cost(i, n)))) return;
      const levels = homes().map((_, j) => owned(h, j));
      levels[i] = restoring ? n : n + 1;
      p.plots[arg] = { type: i, n: levels[i], levels };
      sound.play(restoring ? "place" : "build");
      close();
      save();
      return;
    }
    case "place":
      move = -i;
      close();
      break;
    case "store":
      if (move < 0 || !p.items[move]) return;
      p.items[move].stored = true;
      move = -1;
      close();
      save();
      return;
    case "restore":
    case "item":
      close();
      move = i;
      break;
    case "cancel":
      move = -1;
      break;
    case "look":
      p.avatar = changeLook(p.avatar, i, Number(w));
      save();
      return;
    case "remove": {
      const target = players[i];
      if (panel !== "confirmRemove" || arg !== i || players.length <= 1) return;
      sync({ remove: { id: target.id, rev: target.rev, name: target.name } });
      return;
    }
    case "player":
      close();
      move = -1;
      screen = "village";
      id = v;
      p = null;
      sync();
      return;
    case "reset":
      p.limits = [...defaults];
      save();
      return;
    case "limits":
    case "apply": {
      const inputs = [...dialog.querySelectorAll("input")];
      if (inputs.some((el) => !el.value || !el.reportValidity())) return;
      if (k === "limits") p.limits = inputs.map((el) => +el.value);
      else {
        const opts = p.settings.slice();
        for (const el of inputs) {
          const i = el.dataset.max;
          opts[i] = {
            max: +el.value,
            priority: +dialog.querySelector('[data-priority="' + i + '"]').value,
          };
        }
        if (!opts.some((o) => o.priority)) {
          dialog.querySelector("#warn").textContent = t(
            "Keep one skill enabled",
            "Włącz przynajmniej jedną umiejętność",
          );
          return;
        }
        p.settings = opts;
        const x = m()?.q;
        if (x && !opts[m().focus].priority) {
          m().manual = false;
          m().op = "";
          m().focus = recommend(p);
        }
        if (
          x &&
          (!opts[x.i].priority ||
            (x.op === "×" ? x.b : Math.max(x.a, x.ans)) > opts[x.i].max)
        ) {
          next();
        }
      }
      close();
      save();
      return;
    }
    default:
      open(k, i || 0);
      return;
  }
  render();
}
function grassPoint(map, e, target) {
  const r = map.getBoundingClientRect();
  const x = ((e.clientX - r.left) * 100) / r.width;
  const y = ((e.clientY - r.top) * 100) / r.height;
  if (onGrass(x, y) && !target?.closest("button:not(.item):not(.neighbour)"))
    return { x, y };
}

function savePlacement() {
  // Show the accepted spot before the drag transform disappears on the next
  // paint. The save response still reconciles conflicts and retries as usual.
  render();
  sound.play("place");
  save();
}

function placeDecoration(index, { x, y }) {
  const spot = decorationSpot(x, y, p.items, index);
  if (index < 0) {
    const kind = -index;
    if (!pay(decoration(kind)[2])) return;
    p.items.push({ ...spot, kind });
  } else Object.assign(p.items[index], { ...spot, stored: false });
  move = -1;
  savePlacement();
}

// Keep receiving events outside the button. Small movements still count as taps.
let drag;
document.addEventListener("pointerdown", (e) => {
  if (busy || drag || !e.isPrimary || e.button !== 0 || move !== -1) return;
  const el = e.target.closest("#map .item, .room-piece:enabled");
  if (!el) return;
  const stage = el.closest("#map, .room-stage");
  const index = Number(el.dataset.a.split(":")[1]);
  drag = { el, stage, index, id: e.pointerId, x: e.clientX, y: e.clientY };
  el.setPointerCapture(e.pointerId);
});

function floorTarget(stage, e) {
  for (const step of stage.querySelectorAll(".room-step")) {
    const r = step.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right &&
        e.clientY >= r.top && e.clientY <= r.bottom) return step;
  }
}

document.addEventListener("pointermove", (e) => {
  if (drag?.id !== e.pointerId) return;
  const { el, stage, x, y } = drag;
  const dx = e.clientX - x, dy = e.clientY - y;
  if (!drag.active) {
    if (Math.hypot(dx, dy) < 6) return;
    stopWalk();
    drag.active = true;
    el.classList.add("dragging");
    stage.classList.add("rearranging");
  }
  el.style.transform = `translate(${dx}px, ${dy}px)`;
  if (stage.id !== "map") {
    drag.target?.classList.remove("drop-target");
    drag.target = floorTarget(stage, e);
    drag.target?.classList.add("drop-target");
  }
});

function finishDrag(e) {
  if (drag?.id !== e.pointerId) return;
  const { el, stage, index, active, target } = drag;
  drag = null;
  if (!active) return;
  // A captured pointer can still generate a click after release.
  const suppress = (click) => {
    if (click.detail) click.stopImmediatePropagation();
  };
  document.addEventListener("click", suppress, true);
  setTimeout(() => document.removeEventListener("click", suppress, true), 0);
  const hit = stage.id === "map" && e.type === "pointerup"
    ? document.elementFromPoint(e.clientX, e.clientY)
    : null;
  el.style.transform = "";
  el.classList.remove("dragging");
  stage.classList.remove("rearranging");
  target?.classList.remove("drop-target");
  if (e.type !== "pointerup" || busy || !el.isConnected) return;
  if (stage.id === "map") {
    const point = grassPoint(stage, e, hit);
    if (point && hit && stage.contains(hit)) placeDecoration(index, point);
  } else {
    const step = floorTarget(stage, e);
    if (!step) return;
    const cell = Number(step.dataset.a.split(":")[1]);
    if (editRoom(p, inside, "move", index, cell)) {
      inside.resting = null;
      savePlacement();
    }
  }
}
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  document.addEventListener(event, finishDrag);

function mapClick(e) {
  e.stopPropagation();
  if (busy) return;
  const map = e.currentTarget;
  if (move !== -1) {
    const point = grassPoint(map, e, e.target);
    if (!point) {
      toast(
        t(
          "Choose an open spot on the grass",
          "Wybierz wolne miejsce na trawie",
        ),
      );
      render();
      return;
    }
    placeDecoration(move, point);
    return;
  }
  const el = e.target.closest("[data-a]");
  if (!villageWalk(map, e, el) && el) action(el.dataset.a, e.detail === 0);
}
document.addEventListener("click", (e) => {
  if (busy) return;
  const el = e.target.closest("[data-a]");
  const stage = e.target.closest(".room-stage");
  if (
    stage &&
    !inside.selection &&
    (!el || el.classList.contains("room-step")) &&
    e.detail
  ) {
    const r = stage.getBoundingClientRect();
    const x =
      ((e.clientX - r.left - stage.clientLeft) * 900) / stage.clientWidth;
    const y =
      ((e.clientY - r.top - stage.clientTop) * 512) / stage.clientHeight;
    const point = { x, y: Math.min(y, 498) };
    if (
      y >= 250 &&
      Math.abs(x - 450) <= 312 + (y - 250) * 0.36 &&
      clearPath(point, point, footprints(getRoom(p, inside)))
    ) {
      walkTo(point);
      return;
    }
  }
  if (el) action(el.dataset.a, e.detail === 0);
});
dialog.oncancel = (e) => {
  e.preventDefault();
  if (panel !== "retry" && !busy) action("close");
};
document.onkeydown = (e) => {
  if (e.key === "Enter") {
    const flash = document.querySelector(".success-flash");
    if (flash || e.repeat) {
      e.preventDefault();
      if (!e.repeat) flash?.click();
      return;
    }
  }
  if (
    busy ||
    dialog.open ||
    (!free() && screen !== "play") ||
    !q() ||
    q().mode === 3 ||
    q().format === "teach" ||
    (e.key === "Enter" && e.target.closest?.("button"))
  )
    return;
  if (/^\d$/.test(e.key) || ["Enter", "Backspace"].includes(e.key)) {
    e.preventDefault();
    action("digit:" + ({ Enter: "✓", Backspace: "⌫" }[e.key] || e.key));
  }
};
window.addEventListener("storage", (e) => {
  if (e.key === key && p && !busy) {
    lang = e.newValue === "pl" ? "pl" : "en";
    render();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !busy && p && !panel) sync();
});
sync();
