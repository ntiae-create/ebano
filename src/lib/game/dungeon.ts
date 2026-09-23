import { MAP_SIZE } from "./constants";
import { pick, randInt, rngFrom, shuffle } from "./rng";
import type { DungeonRoom, DungeonState, TileKind } from "./types";

export function generateDungeon(seed: string, continentId: string): DungeonState {
  const rng = rngFrom(seed, 0x51ed);
  const rooms: DungeonRoom[] = [];
  const n = randInt(rng, 8, 13);
  for (let i = 0; i < 80 && rooms.length < n; i++) {
    const w = randInt(rng, 3, 6);
    const h = randInt(rng, 3, 5);
    const x = randInt(rng, 1, 22 - w);
    const y = randInt(rng, 1, 16 - h);
    const box = { x, y, w, h };
    if (rooms.some((r) => overlap(r, box))) continue;
    rooms.push({
      id: rooms.length,
      ...box,
      kind: "empty",
      cleared: false,
      links: [],
    });
  }
  if (rooms.length < 5) {
    rooms.push({ id: rooms.length, x: 2, y: 2, w: 4, h: 4, kind: "start", cleared: true, links: [] });
  }
  rooms.sort((a, b) => a.x + a.y - (b.x + b.y));
  rooms.forEach((r, i) => {
    r.id = i;
  });
  rooms[0]!.kind = "start";
  rooms[0]!.cleared = true;
  rooms[rooms.length - 1]!.kind = "boss";
  const middle = rooms.slice(1, -1);
  const kinds: DungeonRoom["kind"][] = ["combat", "combat", "treasure", "npc", "shrine", "empty", "combat"];
  for (const r of middle) r.kind = pick(rng, kinds);

  const order = rooms.map((_, i) => i);
  for (let i = 0; i < order.length - 1; i++) {
    const a = rooms[i]!;
    let best = i + 1;
    let bestD = 999;
    for (let j = i + 1; j < rooms.length; j++) {
      const b = rooms[j]!;
      const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
    link(a, rooms[best]!);
  }
  const extra = randInt(rng, 1, 3);
  const shuffled = shuffle(rng, rooms.slice());
  for (let i = 0; i < extra && i < shuffled.length - 1; i++) {
    link(shuffled[i]!, shuffled[i + 1]!);
  }

  return { seed, continentId, rooms, current: 0, visited: [0] };
}

function overlap(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w + 1 && a.x + a.w + 1 > b.x && a.y < b.y + b.h + 1 && a.y + a.h + 1 > b.y;
}

function link(a: DungeonRoom, b: DungeonRoom) {
  if (a.id === b.id) return;
  if (!a.links.includes(b.id)) a.links.push(b.id);
  if (!b.links.includes(a.id)) b.links.push(a.id);
}

export function fogBits(size = MAP_SIZE): Uint8Array {
  return new Uint8Array(Math.ceil((size * size) / 8));
}

export function encodeFog(bits: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bits.length; i++) bin += String.fromCharCode(bits[i]!);
  return btoa(bin);
}

export function decodeFog(s: string | undefined, size = MAP_SIZE): Uint8Array {
  const bits = fogBits(size);
  if (!s) return bits;
  try {
    const bin = atob(s);
    for (let i = 0; i < Math.min(bin.length, bits.length); i++) bits[i] = bin.charCodeAt(i);
  } catch {
    /* ignore */
  }
  return bits;
}

export function fogGet(bits: Uint8Array, x: number, y: number, size = MAP_SIZE): boolean {
  if (x < 0 || y < 0 || x >= size || y >= size) return false;
  const i = y * size + x;
  return (bits[i >> 3]! & (1 << (i & 7))) !== 0;
}

export function fogSet(bits: Uint8Array, x: number, y: number, size = MAP_SIZE) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const i = y * size + x;
  bits[i >> 3] |= 1 << (i & 7);
}

export function revealAround(bits: Uint8Array, cx: number, cy: number, r = 3, size = MAP_SIZE) {
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  for (let y = y0 - r; y <= y0 + r; y++) {
    for (let x = x0 - r; x <= x0 + r; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r + 0.5) fogSet(bits, x, y, size);
    }
  }
}

export function tileAt(continentId: string, biome: TileKind, x: number, y: number): TileKind {
  const rng = rngFrom(`${continentId}:${x}:${y}`, 0x11);
  const n = rng();
  if (biome === "campus") {
    if (x > 18 && x < 30 && y > 16 && y < 32) return "campus";
    if (n < 0.12) return "rock";
    if (n < 0.22) return "forest";
    return "grass";
  }
  if (biome === "water") return n < 0.18 ? "sand" : "water";
  if (biome === "snow") return n < 0.12 ? "rock" : n < 0.2 ? "forest" : "snow";
  if (biome === "sand") return n < 0.08 ? "rock" : n < 0.14 ? "water" : "sand";
  if (biome === "ash") return n < 0.15 ? "rock" : n < 0.22 ? "void" : "ash";
  if (biome === "void") return n < 0.1 ? "rock" : n < 0.18 ? "ash" : "void";
  if (biome === "rock") return n < 0.15 ? "snow" : n < 0.28 ? "forest" : "rock";
  if (biome === "forest") return n < 0.08 ? "water" : n < 0.18 ? "grass" : "forest";
  if (n < 0.08) return "water";
  if (n < 0.14) return "forest";
  if (n < 0.18) return "rock";
  return "grass";
}

export function walkable(tile: TileKind): boolean {
  return tile !== "water";
}
