// Caos do Vazio — Arena do Platis.
//
// A arena do RPG_platis_mid (src/components/combat/combat-panel.tsx) é o
// palco do combate: um grid de 16 colunas × 12 linhas, o mestre escolhe o
// cenário numa lista de arenas e os participantes ficam posicionados no
// grid, com o mestre movendo eles. Aqui a mesma arena, com o combate por
// cartas do ébano: o herói se move no grid e o alcance das cartas passa
// a contar (distância em casas, Manhattan).
//
// As imagens .jpg das arenas do Platis são binárias e não podem ir no
// push por snapshot do GitHub (só UTF-8) — mesmo motivo da arte das
// cartas. Cada arena aqui é um gradiente CSS + emoji, com o mesmo nome
// do Platis.

import type { CardDef } from "./data";

/** Tamanho do grid da arena, igual ao do Platis: 16 × 12. */
export const ARENA_COLS = 16;
export const ARENA_ROWS = 12;

/** Posição de um participante no grid (x = coluna 0..15, y = linha 0..11). */
export interface ArenaPos {
  x: number;
  y: number;
}

export interface ArenaDef {
  /** Id igual ao arquivo do Platis, sem a extensão (ex.: "fire"). */
  id: string;
  name: string;
  emoji: string;
  /** Gradiente CSS do fundo do grid. */
  bg: string;
}

/** As 20 arenas do Platis, na mesma ordem da lista de lá. */
export const ARENAS: ArenaDef[] = [
  { id: "basic", name: "Arena clássica", emoji: "🏟️", bg: "linear-gradient(160deg, #8a7a5a 0%, #5d5340 55%, #3a332a 100%)" },
  { id: "basic2", name: "Arena clássica II", emoji: "🏟️", bg: "linear-gradient(160deg, #6b7280 0%, #374151 55%, #1f2937 100%)" },
  { id: "break", name: "Arena destruída", emoji: "💥", bg: "linear-gradient(160deg, #57534e 0%, #292524 55%, #0c0a09 100%)" },
  { id: "circle", name: "Arena circular", emoji: "⭕", bg: "linear-gradient(160deg, #78716c 0%, #44403c 55%, #1c1917 100%)" },
  { id: "earth", name: "Terra", emoji: "🌍", bg: "linear-gradient(160deg, #65a30d 0%, #3f6212 55%, #1a2e05 100%)" },
  { id: "fire", name: "Vulcânica", emoji: "🌋", bg: "linear-gradient(160deg, #7f1d1d 0%, #dc2626 55%, #450a0a 100%)" },
  { id: "water", name: "Aquática", emoji: "🌊", bg: "linear-gradient(160deg, #0c4a6e 0%, #0284c7 55%, #082f49 100%)" },
  { id: "magic", name: "Mágica", emoji: "✨", bg: "linear-gradient(160deg, #4c1d95 0%, #9333ea 55%, #2e1065 100%)" },
  { id: "fisic", name: "Física", emoji: "💪", bg: "linear-gradient(160deg, #92400e 0%, #d97706 55%, #451a03 100%)" },
  { id: "forest", name: "Floresta", emoji: "🌲", bg: "linear-gradient(160deg, #14532d 0%, #16a34a 55%, #052e16 100%)" },
  { id: "ruin", name: "Ruínas", emoji: "🏛️", bg: "linear-gradient(160deg, #a8a29e 0%, #57534e 55%, #1c1917 100%)" },
  { id: "sanctuary", name: "Santuário", emoji: "🛕", bg: "linear-gradient(160deg, #fde68a 0%, #d97706 55%, #78350f 100%)" },
  { id: "roses", name: "Rosas", emoji: "🌹", bg: "linear-gradient(160deg, #9d174d 0%, #e11d48 55%, #4c0519 100%)" },
  { id: "sund", name: "Sund", emoji: "☀️", bg: "linear-gradient(160deg, #fef08a 0%, #f59e0b 55%, #92400e 100%)" },
  { id: "ammit", name: "Domínio de Ammit", emoji: "🐊", bg: "linear-gradient(160deg, #365314 0%, #4d7c0f 55%, #1a2e05 100%)" },
  { id: "camazotz", name: "Domínio de Camazotz", emoji: "🦇", bg: "linear-gradient(160deg, #312e81 0%, #1e1b4b 55%, #0f0d2a 100%)" },
  { id: "jormungandr", name: "Domínio de Jörmungandr", emoji: "🐍", bg: "linear-gradient(160deg, #134e4a 0%, #0d9488 55%, #042f2e 100%)" },
  { id: "skoll_e_hati", name: "Domínio de Skoll e Hati", emoji: "🐺", bg: "linear-gradient(160deg, #1e3a8a 0%, #3b82f6 55%, #172554 100%)" },
  { id: "tsuchigumo", name: "Domínio de Tsuchigumo", emoji: "🕷️", bg: "linear-gradient(160deg, #3f3f46 0%, #18181b 55%, #09090b 100%)" },
  { id: "wendigo", name: "Domínio de Wendigo", emoji: "👹", bg: "linear-gradient(160deg, #f8fafc 0%, #94a3b8 55%, #0f172a 100%)" },
];

export function arenaById(id: string): ArenaDef {
  return ARENAS.find((a) => a.id === id) ?? ARENAS[0];
}

/** Posição inicial do herói: lado esquerdo, linha do meio. */
export const HERO_START: ArenaPos = { x: 4, y: 5 };
/** Posição inicial do inimigo: lado direito, linha do meio. */
export const ENEMY_START: ArenaPos = { x: 11, y: 5 };

/** Distância em casas entre duas posições (Manhattan, como no Platis). */
export function arenaDistance(a: ArenaPos, b: ArenaPos): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function inArena(p: ArenaPos): boolean {
  return p.x >= 0 && p.x < ARENA_COLS && p.y >= 0 && p.y < ARENA_ROWS;
}

/** Alcances em casas. */
export const ATK_RANGE = 3;
export const DEBUFF_RANGE = 5;
export const EGO_RANGE = 6;
/** Alcance do ataque do inimigo. */
export const ENEMY_ATK_RANGE = 3;
/** Casas que o herói anda de graça por turno. */
export const FREE_MOVE = 3;
/** Casas que o inimigo anda por turno quando está longe demais para atacar. */
export const ENEMY_MOVE = 2;

/** Alcance de uma carta em casas, ou null quando ela é em si mesmo
 *  (buff, heal, defesa, compra) e não precisa de alcance.
 *  ATK (tem dano) = 3; debuff (aplica efeito, sem dano) = 5. */
export function cardRange(c: CardDef): number | null {
  if (c.dmg) return ATK_RANGE;
  if (c.burn || c.ten) return DEBUFF_RANGE;
  return null;
}

/** Casas que o herói alcança com os movimentos que ainda tem neste
 *  turno (sem passar por cima do inimigo). */
export function reachableCells(from: ArenaPos, moveLeft: number, enemy: ArenaPos): ArenaPos[] {
  const cells: ArenaPos[] = [];
  if (moveLeft <= 0) return cells;
  for (let y = 0; y < ARENA_ROWS; y++) {
    for (let x = 0; x < ARENA_COLS; x++) {
      const p = { x, y };
      if (p.x === enemy.x && p.y === enemy.y) continue;
      const d = arenaDistance(from, p);
      if (d > 0 && d <= moveLeft) cells.push(p);
    }
  }
  return cells;
}

/** Anda de `from` em direção a `to` até `steps` casas (primeiro no
 *  eixo x, depois no y), sem sair do grid. */
export function stepToward(from: ArenaPos, to: ArenaPos, steps: number): ArenaPos {
  let { x, y } = from;
  let left = steps;
  while (left > 0 && x !== to.x) {
    x += Math.sign(to.x - x);
    left -= 1;
  }
  while (left > 0 && y !== to.y) {
    y += Math.sign(to.y - y);
    left -= 1;
  }
  return { x, y };
}
