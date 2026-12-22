import { games } from "./playground.js";
import { enterRoom, getRoom, slots } from "./rooms.js";

// Only public view names and fixed game selections belong in links.
// A mission always refers to the current player's live save.
const panels = [
  "me",
  "profiles",
  "manage",
  "new",
  "rename",
  "friends",
  "parents",
  "rules",
  "sound",
];
const tabs = new Map([
  ["area", 3],
  ["plot", 3],
  ["catalog", 3],
  ["decor", 5],
  ["furnish", 4],
]);
const number = (part, count) => /^\d+$/.test(part) && +part < count;

export function destination(hash, player) {
  const parts = hash.replace(/^#\/?/, "").split("/");
  const view = parts.shift();
  const result = { screen: "village", panel: "", arg: 0 };
  if (view === "mission" && player.mission?.q) result.screen = "play";
  else if (view === "playground") {
    result.screen = "playground";
    if (Object.hasOwn(games, parts[0])) {
      result.screen = "practice";
      result.format = parts.shift();
      result.level = /^[1-4]$/.test(parts[0]) ? Number(parts.shift()) - 1 : 1;
    }
  } else if (
    view === "room" &&
    number(parts[0], player.plots.length) &&
    player.plots[+parts[0]]
  ) {
    result.screen = "room";
    result.inside = enterRoom(player, Number(parts.shift()));
    if (parts[0] === "arrange") {
      parts.shift();
      result.inside.arranging = true;
    }
  } else if (view !== "village") return result;

  const [panel, value, activity] = parts;
  if (panels.includes(panel)) result.panel = panel;
  if (panel === "visit" && number(value, 3)) {
    result.panel = panel;
    result.arg = {
      i: +value,
      turn: 0,
      activity: ["food", "catch"].includes(activity) ? activity : "hello",
    };
  }
  if (panel === "piece" && result.inside?.arranging && number(value, slots)) {
    const index = getRoom(player, result.inside).pieces.findIndex(
      (p) => p.cell === +value,
    );
    if (index >= 0) return { ...result, panel, arg: index };
  }
  if (
    tabs.has(panel) &&
    number(value, tabs.get(panel)) &&
    (panel === "furnish" ? result.inside : view === "village")
  )
    return { ...result, panel, arg: +value };
  return result;
}

export function link({ screen, inside, format, level, panel, arg }, player) {
  const path = [screen];
  if (screen === "play") path[0] = "mission";
  if (screen === "practice") path.splice(0, 1, "playground", format, level + 1);
  if (screen === "room") {
    path.push(inside.plot);
    if (inside.arranging) path.push("arrange");
  }
  if (panels.includes(panel)) path.push(panel);
  if (tabs.has(panel)) path.push(panel, arg);
  if (panel === "piece")
    path.push(panel, getRoom(player, inside).pieces[arg].cell);
  if (panel === "visit") {
    path.push(panel, arg.i);
    if (["food", "miss"].includes(arg.activity)) path.push("food");
    if (arg.activity === "catch") path.push("catch");
  }
  return path.length === 1 && screen === "village" ? "" : "#/" + path.join("/");
}
