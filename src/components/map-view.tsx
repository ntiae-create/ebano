import { useEffect, useRef } from "react";
import { CONTINENTS, CONTINENT_BY_ID } from "@/lib/game/continents";
import { MAP_SIZE } from "@/lib/game/constants";
import { decodeFog, fogGet, tileAt, walkable } from "@/lib/game/dungeon";
import type { Character, DungeonState, PortalState, TableState } from "@/lib/game/types";

const TILE: Record<string, string> = {
  water: "#1a2428",
  sand: "#3a3428",
  grass: "#243028",
  forest: "#1c2820",
  rock: "#2a2a28",
  snow: "#3c3c3a",
  ash: "#2a2220",
  campus: "#2c2a24",
  void: "#16141c",
};

export function MapView({
  table,
  me,
  mode,
  onWalk,
  onSelectContinent,
  onPortal,
  onTreasure,
  onNpc,
  onDungeon,
  onBoss,
  keysRef,
}: {
  table: TableState;
  me: Character | null;
  mode: "world" | "continent" | "dungeon";
  onWalk: (x: number, y: number, facing: number) => void;
  onSelectContinent: (id: string) => void;
  onPortal: (from: string, to: string) => void;
  onTreasure: (id: string) => void;
  onNpc: (id: string) => void;
  onDungeon: () => void;
  onBoss: (id: string) => void;
  keysRef: React.MutableRefObject<Set<string>>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meRef = useRef(me);
  meRef.current = me;
  const tableRef = useRef(table);
  tableRef.current = table;
  const walkRef = useRef(onWalk);
  walkRef.current = onWalk;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let vx = 0;
    let vy = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#10100e";
      ctx.fillRect(0, 0, w, h);

      const ch = meRef.current;
      const st = tableRef.current;
      const md = modeRef.current;

      if (md === "world") {
        drawWorld(ctx, w, h, ch, st);
      } else if (md === "dungeon" && st.dungeon) {
        drawDungeon(ctx, w, h, st.dungeon);
      } else if (ch) {
        let ax = 0;
        let ay = 0;
        const keys = keysRef.current;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) ax -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) ax += 1;
        if (keys.has("KeyW") || keys.has("ArrowUp")) ay -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) ay += 1;
        const len = Math.hypot(ax, ay) || 1;
        const speed = 6.4;
        vx = (ax / len) * speed;
        vy = (ay / len) * speed;
        if (ax || ay) {
          let nx = ch.x + vx * dt;
          let ny = ch.y + vy * dt;
          nx = Math.max(0.4, Math.min(MAP_SIZE - 0.4, nx));
          ny = Math.max(0.4, Math.min(MAP_SIZE - 0.4, ny));
          const biome = CONTINENT_BY_ID[ch.continentId]?.biome ?? "grass";
          if (!walkable(tileAt(ch.continentId, biome, Math.floor(nx), Math.floor(ch.y)))) nx = ch.x;
          if (!walkable(tileAt(ch.continentId, biome, Math.floor(ch.x), Math.floor(ny)))) ny = ch.y;
          const facing = Math.atan2(-vx, -vy);
          walkRef.current(nx, ny, facing);
        }
        drawContinent(ctx, w, h, ch, st, vx, vy);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const probe = {
      getYaw: () => meRef.current?.facing ?? 0,
      getSpeed: () => Math.hypot(vx, vy),
      setKeys: (codes: string[]) => {
        keysRef.current = new Set(codes);
      },
    };
    window.__controlsTest = probe;

    return () => {
      cancelAnimationFrame(raf);
      if (window.__controlsTest === probe) delete window.__controlsTest;
    };
  }, [keysRef]);

  function onClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !me) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;
    if (mode === "world") {
      for (const c of CONTINENTS) {
        const cx = c.wx * w;
        const cy = c.wy * h;
        const rx = c.rx * w * 1.2;
        const ry = c.ry * h * 1.4;
        if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 < 1) {
          onSelectContinent(c.id);
          return;
        }
      }
      return;
    }
    const tile = Math.min(w, h) / MAP_SIZE;
    const ox = (w - tile * MAP_SIZE) / 2;
    const oy = (h - tile * MAP_SIZE) / 2;
    const tx = (x - ox) / tile;
    const ty = (y - oy) / tile;
    const near = (px: number, py: number, r = 1.4) => Math.hypot(tx - px, ty - py) < r;
    for (const p of table.portals.filter((p) => p.from === me.continentId)) {
      if (near(p.x, p.y)) {
        onPortal(p.from, p.to);
        return;
      }
    }
    for (const t of table.treasures.filter((t) => t.continentId === me.continentId && !t.opened)) {
      if (near(t.x, t.y)) {
        onTreasure(t.id);
        return;
      }
    }
    for (const n of table.npcs.filter((n) => n.continentId === me.continentId)) {
      if (near(n.x, n.y)) {
        onNpc(n.id);
        return;
      }
    }
    for (const b of table.bosses.filter((b) => b.alive && b.continentId === me.continentId)) {
      if (near(b.x, b.y, 1.8)) {
        onBoss(b.id);
        return;
      }
    }
    if (near(10, 10) || (CONTINENT_BY_ID[me.continentId]?.academy && near(24, 14))) onDungeon();
  }

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      className="block h-full w-full touch-none bg-inset"
      style={{ touchAction: "none" }}
    />
  );
}

function drawWorld(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ch: Character | null,
  table: TableState,
) {
  ctx.fillStyle = "#12151a";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = "rgba(236,234,228,0.03)";
    ctx.beginPath();
    ctx.arc((i * 97) % w, (i * 53) % h, 40 + (i % 5) * 12, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const c of CONTINENTS) {
    const cx = c.wx * w;
    const cy = c.wy * h;
    const rx = c.rx * w;
    const ry = c.ry * h;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = TILE[c.biome] ?? TILE.grass!;
    ctx.fill();
    ctx.strokeStyle = "rgba(236,234,228,0.16)";
    ctx.lineWidth = 1;
    ctx.stroke();
    if (c.academy) {
      ctx.strokeStyle = "rgba(197,200,194,0.5)";
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(236,234,228,0.78)";
    ctx.font = "500 11px Figtree, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(c.name, cx, cy + 4);
  }
  if (ch) {
    const c = CONTINENT_BY_ID[ch.continentId];
    if (c) {
      ctx.fillStyle = "#eceae4";
      ctx.beginPath();
      ctx.arc(c.wx * w, c.wy * h - 16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const b of table.bosses.filter((b) => b.alive)) {
    const c = CONTINENT_BY_ID[b.continentId];
    if (!c) continue;
    ctx.fillStyle = "#b4554a";
    ctx.beginPath();
    ctx.arc(c.wx * w + 12, c.wy * h - 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawContinent(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ch: Character,
  table: TableState,
  vx: number,
  vy: number,
) {
  const tile = Math.min(w, h) / MAP_SIZE;
  const ox = (w - tile * MAP_SIZE) / 2;
  const oy = (h - tile * MAP_SIZE) / 2;
  const biome = CONTINENT_BY_ID[ch.continentId]?.biome ?? "grass";
  const fog = decodeFog(ch.fog[ch.continentId]);
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      const seen = fogGet(fog, x, y);
      const t = tileAt(ch.continentId, biome, x, y);
      ctx.fillStyle = seen ? TILE[t] ?? TILE.grass! : "#0c0c0b";
      ctx.fillRect(ox + x * tile, oy + y * tile, tile + 0.5, tile + 0.5);
      if (seen) {
        const vis = Math.hypot(x - ch.x, y - ch.y) < 5.5;
        if (!vis) {
          ctx.fillStyle = "rgba(12,12,11,0.35)";
          ctx.fillRect(ox + x * tile, oy + y * tile, tile + 0.5, tile + 0.5);
        }
      }
    }
  }

  const mark = (x: number, y: number, color: string, r = 0.35) => {
    const seen = fogGet(fog, Math.floor(x), Math.floor(y));
    if (!seen) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox + x * tile, oy + y * tile, r * tile, 0, Math.PI * 2);
    ctx.fill();
  };

  for (const p of table.portals.filter((p) => p.from === ch.continentId)) {
    mark(p.x + 0.5, p.y + 0.5, p.unlocked ? "#c5c8c2" : "#6b6962", 0.4);
  }
  for (const t of table.treasures.filter((t) => t.continentId === ch.continentId && !t.opened)) {
    mark(t.x + 0.5, t.y + 0.5, "#b08956", 0.28);
  }
  for (const n of table.npcs.filter((n) => n.continentId === ch.continentId)) {
    mark(n.x + 0.5, n.y + 0.5, "#eceae4", 0.3);
  }
  for (const b of table.bosses.filter((b) => b.alive && b.continentId === ch.continentId)) {
    mark(b.x + 0.5, b.y + 0.5, "#b4554a", 0.45);
  }
  mark(10.5, 10.5, "#9a9890", 0.32);

  for (const s of table.slots) {
    if (!s.character || s.character.continentId !== ch.continentId) continue;
    const isMe = s.character === ch || (s.character.x === ch.x && s.character.name === ch.name);
    ctx.fillStyle = isMe ? "#eceae4" : "#9a9890";
    ctx.beginPath();
    ctx.arc(ox + s.character.x * tile, oy + s.character.y * tile, isMe ? 0.38 * tile : 0.28 * tile, 0, Math.PI * 2);
    ctx.fill();
    if (isMe && (vx || vy)) {
      ctx.strokeStyle = "rgba(236,234,228,0.5)";
      ctx.beginPath();
      ctx.moveTo(ox + ch.x * tile, oy + ch.y * tile);
      ctx.lineTo(ox + (ch.x - Math.sin(ch.facing) * 0.9) * tile, oy + (ch.y - Math.cos(ch.facing) * 0.9) * tile);
      ctx.stroke();
    }
  }
  void vy;
}

function drawDungeon(ctx: CanvasRenderingContext2D, w: number, h: number, dungeon: DungeonState) {
  const scale = Math.min(w / 26, h / 20);
  const ox = (w - 24 * scale) / 2;
  const oy = (h - 18 * scale) / 2;
  ctx.fillStyle = "#0c0c0b";
  ctx.fillRect(0, 0, w, h);
  for (const r of dungeon.rooms) {
    const visited = dungeon.visited.includes(r.id);
    ctx.fillStyle = visited ? "#1c1c19" : "#121210";
    ctx.fillRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
    ctx.strokeStyle = r.id === dungeon.current ? "#c5c8c2" : "rgba(236,234,228,0.12)";
    ctx.strokeRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
    if (visited) {
      ctx.fillStyle = "#9a9890";
      ctx.font = "10px Figtree, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.kind, ox + (r.x + r.w / 2) * scale, oy + (r.y + r.h / 2) * scale);
    }
    for (const lid of r.links) {
      const o = dungeon.rooms.find((x) => x.id === lid);
      if (!o || lid < r.id) continue;
      ctx.strokeStyle = "rgba(236,234,228,0.2)";
      ctx.beginPath();
      ctx.moveTo(ox + (r.x + r.w / 2) * scale, oy + (r.y + r.h / 2) * scale);
      ctx.lineTo(ox + (o.x + o.w / 2) * scale, oy + (o.y + o.h / 2) * scale);
      ctx.stroke();
    }
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      setKeys?: (codes: string[]) => void;
    };
  }
}
