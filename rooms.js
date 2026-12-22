// Furniture and building IDs are persisted. Append new entries without reordering.
export const furniture = [
  ["Armchair", "Fotel", [2]],
  ["Sofa", "Kanapa", [4]],
  ["Table", "Stół", [2]],
  ["Bookshelf", "Regał", [3, 1]],
  ["Bed", "Łóżko", [3, 1]],
  ["Lamp", "Lampa", [1, 0, 1]],
  ["Plant", "Roślina", [1]],
  ["Chest", "Skrzynia", [2, 1]],
  ["Fireplace", "Kominek", [1, 4]],
  ["Bread oven", "Piec chlebowy", [2, 3]],
  ["Workbench", "Stół warsztatowy", [3, 2]],
  ["Grain sacks", "Worki z ziarnem", [2]],
  ["Flower stand", "Kwietnik", [2, 1]],
  ["Telescope", "Teleskop", [1, 2, 2]],
];
export const slots = 15;
export function getRoom(p, { plot, type }) {
  const saved = p.rooms?.[plot]?.[type];
  if (saved) return saved;
  return {
    theme: [0, 0, 3, 1, 1, 2][type],
    pieces: [
      { kind: 8 + type, cell: 0, color: 0 },
      { kind: 6, cell: 4, color: 1 },
      { kind: 0, cell: 8, color: 2 },
    ],
  };
}
export function enterRoom(p, plot) {
  const type = p.plots[plot].type;
  return { plot, type, person: 7, selection: null };
}
export const isFree = (room, cell) =>
  Number.isInteger(cell) &&
  cell >= 0 &&
  cell < slots &&
  !room.pieces.some((piece) => piece.cell === cell);
export function stand(room, cell) {
  if (isFree(room, cell)) return cell;
  return Array.from({ length: slots }, (_, i) => (i + 7) % slots).find((i) =>
    isFree(room, i),
  );
}
// Occupation belongs to this visit. Switches belong to individual saved pieces.
export const isSeat = (kind) => kind === 0 || kind === 1 || kind === 4;
export function isActive(piece, index, visit) {
  if (piece.cell === null) return false;
  return isSeat(piece.kind)
    ? visit.resting === index
    : (piece.active ?? piece.kind === 8);
}

export function usePiece(p, visit, index) {
  if (
    visit.selection ||
    visit.arranging ||
    p.plots[visit.plot]?.type !== visit.type
  )
    return false;
  const piece = getRoom(p, visit).pieces[index];
  if (!piece || piece.cell === null) return false;
  if (isSeat(piece.kind)) {
    visit.resting = visit.resting === index ? null : index;
    return true;
  }
  return editRoom(p, visit, "toggle", index);
}

export function discardStored(p, visit, index) {
  if (!Number.isInteger(index) || index < 0) return false;
  if (visit) {
    if (p.plots[visit.plot]?.type !== visit.type || visit.selection) return false;
    const { pieces } = getRoom(p, visit);
    if (pieces[index]?.cell !== null) return false;
    pieces.splice(index, 1);
    if (visit.resting > index) visit.resting--;
  } else {
    if (!p.items[index]?.stored) return false;
    p.items.splice(index, 1);
  }
  return true;
}

// Never create a room or spend materials just by opening a preview.
export function editRoom(p, visit, action, index, value) {
  const { plot, type } = visit;
  if (p.plots[plot]?.type !== type) return false;
  const room = getRoom(p, visit);
  const piece = room.pieces[index];
  if (action === "buy") {
    const price = furniture[index]?.[2];
    if (
      !price ||
      !isFree(room, value) ||
      !price.every((n, i) => p.stock[i] >= n)
    )
      return false;
    price.forEach((n, i) => (p.stock[i] -= n));
    room.pieces.push({ kind: index, cell: value, color: 0 });
  } else if (action === "theme") {
    room.theme = (room.theme + 1) % 4;
  } else if (!piece) return false;
  else if (action === "toggle" && piece.cell !== null && !isSeat(piece.kind))
    piece.active = !isActive(piece, index, visit);
  else if (action === "move" && isFree(room, value)) piece.cell = value;
  else if (action === "store" && piece.cell !== null) piece.cell = null;
  else if (
    action === "paint" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < 5
  )
    piece.color = value;
  else return false;
  p.rooms ??= {};
  p.rooms[plot] ??= {};
  p.rooms[plot][type] = room;
  visit.selection = null;
  visit.person = stand(room, visit.person);
  return true;
}
// Floor coordinates use the same 900 × 512 viewBox as the interior.
// Only the bases block walking. A player can pass behind a tall piece.
export function floorPoint(cell) {
  const row = Math.floor(cell / 5);
  return {
    x: 450 + ((cell % 5) - 2) * (133.2 + 15.3 * row),
    y: [302, 389, 481][row],
  };
}

export function footprints(room) {
  return room.pieces
    .filter((d) => d.cell !== null)
    .map(({ cell }) => {
      const { x, y } = floorPoint(cell);
      const half = 52 + 4 * Math.floor(cell / 5);
      return { left: x - half, right: x + half, top: y - 34, bottom: y + 9 };
    });
}

export function approach(cell, from, seat) {
  const { x, y } = floorPoint(cell);
  const side = from.x < x ? -1 : 1;
  return {
    x: x + (seat ? 0 : side * (61 + 5 * Math.floor(cell / 5))),
    y: y + 15,
  };
}

export function clearPath(a, b, boxes) {
  // Intersect the open horizontal and vertical intervals of the segment.
  // Travelling along the edge of a footprint is allowed.
  return !boxes.some(({ left, right, top, bottom }) => {
    const dx = b.x - a.x,
      dy = b.y - a.y;
    if (
      Math.max(a.x, b.x) <= left ||
      Math.min(a.x, b.x) >= right ||
      Math.max(a.y, b.y) <= top ||
      Math.min(a.y, b.y) >= bottom
    )
      return false;
    if (!dx || !dy) return true;
    const x1 = (left - a.x) / dx,
      x2 = (right - a.x) / dx,
      y1 = (top - a.y) / dy,
      y2 = (bottom - a.y) / dy;
    return (
      Math.max(Math.min(x1, x2), Math.min(y1, y2)) <
      Math.min(Math.max(x1, x2), Math.max(y1, y2))
    );
  });
}

export const strideDistance = (a, b) =>
  Math.hypot(b.x - a.x, (b.y - a.y) * 1.3);
export function walkRoute(start, end, boxes, onLand = null) {
  function visible(a, b) {
    if (!clearPath(a, b, boxes)) return false;
    if (!onLand) return true;
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!onLand({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }))
        return false;
    }
    return true;
  }
  if (visible(start, end)) return [end];
  // Shortest visible path via the corners of the obstacles.
  const nodes = [
    start,
    end,
    ...boxes.flatMap(({ left, right, top, bottom }) => [
      { x: left, y: top },
      { x: right, y: top },
      { x: left, y: bottom },
      { x: right, y: bottom },
    ]),
  ];
  const costs = nodes.map(() => Infinity),
    previous = [],
    done = new Set();
  costs[0] = 0;
  while (true) {
    let current = -1;
    for (let i = 0; i < nodes.length; i++) {
      if (!done.has(i) && costs[i] < (costs[current] ?? Infinity)) current = i;
    }
    if (current === -1) return [];
    if (current === 1) break;
    done.add(current);
    for (let i = 1; i < nodes.length; i++) {
      if (done.has(i)) continue;
      const next = costs[current] + strideDistance(nodes[current], nodes[i]);
      if (next < costs[i] && visible(nodes[current], nodes[i])) {
        costs[i] = next;
        previous[i] = current;
      }
    }
  }
  const route = [];
  for (let i = 1; i !== 0; i = previous[i]) route.unshift(nodes[i]);
  return route;
}
