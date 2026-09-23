import { ATTR_POINTS_CREATE } from "./constants";
import { CLASS_BY_ID } from "./classes";
import { START_CONTINENT, START_X, START_Y } from "./continents";
import { STARTER_BY_ROLE } from "./items";
import { RACE_BY_ID } from "./races";
import { addAttr, derived, emptyAttr, newItem } from "./formulas";
import { decodeFog, encodeFog, revealAround } from "./dungeon";
import type { Attributes, Character } from "./types";

export interface Draft {
  name: string;
  portrait: string | null;
  raceId: string;
  classId: string;
  affinityId: string;
  crestId: string;
  spent: Attributes;
}

export function blankDraft(): Draft {
  return {
    name: "",
    portrait: null,
    raceId: "humano",
    classId: "guerreiro",
    affinityId: "fogo",
    crestId: "leao",
    spent: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
  };
}

export function draftUnspent(d: Draft): number {
  const used = Object.values(d.spent).reduce((s, n) => s + n, 0);
  return ATTR_POINTS_CREATE - used;
}

export function previewCharacter(d: Draft): Character {
  const race = RACE_BY_ID[d.raceId];
  const cls = CLASS_BY_ID[d.classId];
  let attr = emptyAttr();
  if (race) attr = addAttr(attr, race.bonuses);
  if (cls) attr = addAttr(attr, cls.bonuses);
  attr = addAttr(attr, d.spent);
  const starter = STARTER_BY_ROLE[cls?.role ?? "dps"] ?? STARTER_BY_ROLE.dps!;
  const fog = decodeFog(undefined);
  revealAround(fog, START_X, START_Y, 4);
  const ch: Character = {
    name: d.name.trim() || "Sem nome",
    portrait: d.portrait,
    raceId: d.raceId,
    classId: d.classId,
    affinityId: d.affinityId,
    crestId: d.crestId,
    raceStage: 0,
    classStage: 0,
    level: 1,
    xp: 0,
    attr,
    unspent: draftUnspent(d),
    hp: 1,
    hpMax: 1,
    mp: 1,
    mpMax: 1,
    hunger: 100,
    thirst: 100,
    classStacks: 0,
    raceStacks: 0,
    equipped: {
      weapon: newItem(starter.weapon),
      armor: newItem(starter.armor),
      boots: newItem(starter.boots),
      relic: newItem(starter.relic),
    },
    inventory: [newItem("pao"), newItem("agua"), newItem("kit-cura")],
    continentId: START_CONTINENT,
    x: START_X,
    y: START_Y,
    facing: 0,
    fog: { [START_CONTINENT]: encodeFog(fog) },
    guildId: null,
    skillRanks: [1, 1, 1],
  };
  const der = derived(ch);
  ch.hpMax = der.hpMax;
  ch.mpMax = der.mpMax;
  ch.hp = der.hpMax;
  ch.mp = der.mpMax;
  return ch;
}

export async function resizePortrait(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("imagem inválida"));
      el.src = url;
    });
    const size = 192;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const scale = Math.max(size / img.width, size / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    return canvas.toDataURL("image/jpeg", 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}
