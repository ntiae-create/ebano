import { CLASS_EVO_LEVELS, MAX_PLAYER_LEVEL, RACE_EVO_LEVELS, SKILL_RANK_EVERY } from "./constants";
import { CLASS_BY_ID } from "./classes";
import { CREST_BY_ID } from "./crests";
import { ITEM_BY_ID } from "./items";
import { RACE_BY_ID } from "./races";
import type { Attributes, Character, ItemInstance, SkillDef } from "./types";

export const ATTR_LABEL: Record<keyof Attributes, string> = {
  str: "FOR",
  dex: "DES",
  con: "CON",
  int: "INT",
  wis: "SAB",
  cha: "CAR",
};

export function emptyAttr(): Attributes {
  return { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
}

export function addAttr(a: Attributes, b: Partial<Attributes>): Attributes {
  return {
    str: a.str + (b.str ?? 0),
    dex: a.dex + (b.dex ?? 0),
    con: a.con + (b.con ?? 0),
    int: a.int + (b.int ?? 0),
    wis: a.wis + (b.wis ?? 0),
    cha: a.cha + (b.cha ?? 0),
  };
}

export function xpToNext(level: number): number {
  if (level >= MAX_PLAYER_LEVEL) return Infinity;
  return Math.floor(70 * level * Math.pow(1.065, level - 1));
}

export function skillRankForLevel(level: number): number {
  return 1 + Math.floor((level - 1) / SKILL_RANK_EVERY);
}

export function raceStage(level: number): 0 | 1 | 2 {
  if (level >= RACE_EVO_LEVELS[1]) return 2;
  if (level >= RACE_EVO_LEVELS[0]) return 1;
  return 0;
}

export function classStage(level: number): 0 | 1 | 2 {
  if (level >= CLASS_EVO_LEVELS[1]) return 2;
  if (level >= CLASS_EVO_LEVELS[0]) return 1;
  return 0;
}

export function raceNameOf(ch: Character): string {
  const r = RACE_BY_ID[ch.raceId];
  if (!r) return ch.raceId;
  if (ch.raceStage === 0) return r.name;
  return r.evolutions[ch.raceStage - 1] ?? r.name;
}

export function classNameOf(ch: Character): string {
  const c = CLASS_BY_ID[ch.classId];
  if (!c) return ch.classId;
  if (ch.classStage === 0) return c.name;
  return c.evolutions[ch.classStage - 1] ?? c.name;
}

export function itemOf(inst: ItemInstance | null) {
  if (!inst) return null;
  return ITEM_BY_ID[inst.defId] ?? null;
}

export function derived(ch: Character) {
  const race = RACE_BY_ID[ch.raceId];
  const cls = CLASS_BY_ID[ch.classId];
  const crest = CREST_BY_ID[ch.crestId];
  const w = itemOf(ch.equipped.weapon);
  const ar = itemOf(ch.equipped.armor);
  const b = itemOf(ch.equipped.boots);
  const rel = itemOf(ch.equipped.relic);
  const hungerPen = ch.hunger < 15 ? 0.8 : ch.hunger < 35 ? 0.92 : 1;
  const thirstPen = ch.thirst < 15 ? 0.8 : ch.thirst < 35 ? 0.92 : 1;
  const pen = hungerPen * thirstPen;
  const evo = 1 + ch.raceStage * 0.06 + ch.classStage * 0.08;
  const atk =
    (ch.attr.str * 2 + ch.attr.dex * 0.45 + (w?.atk ?? 0) + (crest?.bonus.atk ?? 0)) * evo * pen;
  const mag =
    (ch.attr.int * 2 + ch.attr.wis * 0.5 + ch.attr.cha * 0.25 + (rel?.mag ?? 0) + (w?.mag ?? 0)) *
    evo *
    pen;
  const def =
    (ch.attr.con * 1.6 + (ar?.def ?? 0) + (b?.def ?? 0) + (crest?.bonus.def ?? 0)) * evo * pen;
  const crit = Math.min(48, ch.attr.dex * 0.35 + (crest?.bonus.crit ?? 0) + ch.classStacks * 0.4);
  const hpMax = Math.floor(
    42 +
      ch.attr.con * 8 +
      ch.level * 6 +
      (race?.hp ?? 0) +
      (ar?.hp ?? 0) +
      ch.raceStage * 20 +
      ch.classStage * 16,
  );
  const mpMax = Math.floor(
    18 + ch.attr.int * 5 + ch.attr.wis * 3 + ch.level * 3 + (race?.mp ?? 0) + ch.classStage * 10,
  );
  const stackPer = cls?.stack.per ?? 0;
  return { atk, mag, def, crit, hpMax, mpMax, stackPer, pen, evo, race, cls, crest, w, ar, b, rel };
}

export function skillPower(def: SkillDef, rank: number): number {
  return def.power * (1 + (rank - 1) * 0.12);
}

export function rollDamage(opts: {
  power: number;
  atk: number;
  mag: number;
  kind: SkillDef["kind"];
  def: number;
  crit: number;
  stackBonus: number;
  affinityBonus: number;
  crestBonus: number;
  rng: () => number;
}): { amount: number; crit: boolean; variance: number } {
  if (opts.kind === "heal") {
    const amount = Math.max(1, Math.round(opts.power * opts.mag * (1 + opts.stackBonus) * (0.92 + opts.rng() * 0.16)));
    return { amount, crit: false, variance: 1 };
  }
  if (opts.kind === "buff") {
    return { amount: 0, crit: false, variance: 1 };
  }
  const stat = opts.kind === "phys" ? opts.atk : opts.mag;
  const raw =
    opts.power *
    stat *
    (1 + opts.stackBonus) *
    (1 + opts.affinityBonus) *
    (1 + opts.crestBonus);
  const mitigated = Math.max(1, raw - opts.def * 0.35);
  const variance = 0.9 + opts.rng() * 0.2;
  const crit = opts.rng() * 100 < opts.crit;
  const amount = Math.max(1, Math.round(mitigated * variance * (crit ? 1.65 : 1)));
  return { amount, crit, variance };
}

export function uid(prefix = "i"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function newItem(defId: string): ItemInstance {
  return { uid: uid("it"), defId };
}
