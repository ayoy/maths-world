import { skills } from "./learn.js";
import { lookCounts } from "./art.js";
import { furniture, slots } from "./rooms.js";

const integer = (x, max = 1e9) => Number.isInteger(x) && x >= 0 && x <= max;
const list = (a, n, check) =>
  Array.isArray(a) && a.length === n && a.every(check);
const skill = (i) => integer(i, skills.length - 1);
const dictionary = (a, max, check) =>
  a &&
  a.constructor === Object &&
  Object.entries(a).every(
    ([k, v]) => /^[0-9]$/.test(k) && +k <= max && check(v),
  );

// Gameplay contains only numbers, flags, operators and short digit strings.
function safe(value, depth = 0) {
  if (depth > 12) return false;
  if (value === null || typeof value === "boolean") return true;
  if (typeof value === "number")
    return Number.isFinite(value) && Math.abs(value) <= 1e9;
  if (typeof value === "string") return /^(?:[+×−]|[0-9]{0,4})$/.test(value);
  return (
    typeof value === "object" &&
    Object.entries(value).every(
      ([key, v]) =>
        !["constructor", "prototype", "__proto__"].includes(key) &&
        (key === "format"
          ? ["missing", "teach", "pyramid", "line", "garden", "shop"].includes(
              v,
            )
          : safe(v, depth + 1)),
    )
  );
}

function validMission(m) {
  if (m === null) return true;
  const q = m?.q;
  return (
    q &&
    integer(m.area, 2) &&
    integer(m.n, 7) &&
    skill(m.focus) &&
    skill(q.i) &&
    skills[q.i].op === q.op &&
    (q.hops === undefined ||
      (Array.isArray(q.hops) &&
        q.hops.length <= 110 &&
        q.hops.every((n) => [1, 5, 10].includes(n)))) &&
    integer(q.mode, 3) &&
    integer(q.a, 1000) &&
    integer(q.b, 1000) &&
    integer(q.ans, 10000) &&
    typeof q.entry === "string" &&
    integer(q.hint, 2) &&
    integer(q.step, 1000) &&
    integer(q.errors) &&
    list(q.choices, 4, (x) => integer(x, 10010)) &&
    q.choices.includes(q.ans)
  );
}

function validState(p) {
  const size = skills.length;
  return (
    p &&
    safe(p) &&
    integer(p.done) &&
    list(p.stock, 3, (x) => integer(x)) &&
    [4, 5, lookCounts.length].includes(p.avatar?.length) &&
    p.avatar.every((v, i) => integer(v, lookCounts[i] - 1)) &&
    list(
      p.plots,
      3,
      (h) =>
        h === null ||
        (integer(h.type, 5) &&
          integer(h.n, 4) &&
          (!h.levels || list(h.levels, 6, (x) => integer(x, 4)))),
    ) &&
    Array.isArray(p.items) &&
    p.items.every(
      (d) =>
        integer(d.kind, 19) &&
        d.kind >= 3 &&
        d.kind !== 7 &&
        Number.isFinite(d.x) &&
        Number.isFinite(d.y),
    ) &&
    (!p.friends ||
      list(
        p.friends,
        3,
        (f) => f === null || (integer(f.hearts, 7) && integer(f.wear, 10)),
      )) &&
    (!p.rooms ||
      dictionary(p.rooms, 2, (group) =>
        dictionary(
          group,
          5,
          (r) =>
            integer(r.theme, 3) &&
            Array.isArray(r.pieces) &&
            r.pieces.every(
              (piece) =>
                integer(piece.kind, furniture.length - 1) &&
                integer(piece.color, 4) &&
                (piece.cell === null || integer(piece.cell, slots - 1)),
            ),
        ),
      )) &&
    list(
      p.settings,
      size,
      (s, i) =>
        integer(s.priority, 2) &&
        integer(s.max, skills[i].max) &&
        s.max >= skills[i].min,
    ) &&
    p.settings.some((s) => s.priority) &&
    list(
      p.history,
      size,
      (h) =>
        Array.isArray(h) &&
        h.length <= 30 &&
        h.every((x) => Number.isFinite(x.v) && integer(x.m)),
    ) &&
    list(p.limits, 4, (x) => integer(x, 10) && x > 0) &&
    list(p.easy, size, (x) => typeof x === "boolean") &&
    list(p.shift, size, (x) => Number.isInteger(x) && x >= -2 && x <= 6) &&
    Array.isArray(p.follow) &&
    p.follow.every(skill) &&
    validMission(p.mission)
  );
}

export function parseBackup(text) {
  const { format, version, name, data } = JSON.parse(text);
  if (
    format !== "maths-world" ||
    version !== 1 ||
    typeof name !== "string" ||
    name.length > 24 ||
    /[\p{Cc}]/u.test(name) ||
    !validState(data)
  )
    throw Error("Invalid backup");
  return { create: true, name, data };
}

export function download(name, data) {
  const text = JSON.stringify({
    format: "maths-world",
    version: 1,
    name,
    data,
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  link.download =
    "maths-world-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("maths-world", 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore("players", { keyPath: "id" });
      store.add({ id: "first", n: 1, name: "", rev: 0, data: null });
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

// Read, compare revisions and write inside one transaction, even across tabs.
export async function request(id, body) {
  const db = await openDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("players", body ? "readwrite" : "readonly");
      const store = tx.objectStore("players");
      const read = store.getAll();
      let result;
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(result);
      read.onsuccess = () => {
        const all = read.result.sort((a, b) => a.n - b.n);
        let row = all.find((x) => x.id === id);
        const reply = (value, status = 200) => {
          result = Response.json(value, { status });
        };
        if (!row && body?.create) {
          row = {
            id,
            n: all.at(-1).n + 1,
            name: body.name,
            rev: 0,
            data: body.data ?? null,
          };
          all.push(row);
          store.add(row);
        }
        if (!row || row.rev < 0)
          return reply({ fallback: all.find((x) => x.rev >= 0).id }, 404);
        if (body?.remove) {
          const target = all.find((x) => x.id === body.remove.id);
          const other = all.find((x) => x !== target && x.rev >= 0);
          if (
            !other ||
            !target ||
            target.rev < 0 ||
            target.rev !== body.remove.rev ||
            target.name !== body.remove.name
          )
            return reply({}, 409);
          store.put({ id: target.id, n: target.n, rev: -1 });
          target.rev = -1;
          if (row === target) row = other;
        } else if (body && !body.create) {
          if (body.name !== undefined)
            row.name = body.name.trim().normalize("NFC");
          else if (row.token !== body.token) {
            if (row.rev !== body.rev) return reply({}, 409);
            Object.assign(row, {
              data: body.data,
              token: body.token,
              rev: row.rev + 1,
            });
          }
          store.put(row);
        }
        const players = all
          .filter((x) => x.rev >= 0)
          .map(({ id, n, name, rev, data }) => ({
            id,
            n,
            name,
            rev,
            avatar: data?.avatar,
            done: data?.done ?? 0,
          }));
        reply({ id: row.id, rev: row.rev, data: row.data, players });
      };
    });
  } finally {
    db.close();
  }
}
