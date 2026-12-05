// Caos do Vazio — criação de personagem e de skills (cartas).
//
// Personagens criados pelo jogador vivem só no navegador (localStorage),
// sem auth e sem banco. Cada personagem tem nome, raça, classe e afinidade
// do catálogo do Platis e até 7 cartas criadas por ele. As 7 cartas formam
// o baralho do personagem na corrida (compra de 2 por turno, em vez das 5
// do modo clássico). Sem carta criada, não dá para entrar na corrida.

import { AFFINITY_EFFECTS, AFFINITY_ELEM, classBonus, classById, raceById, type AffinityId } from "./catalog";
import { raceStatusBonus } from "./generator";
import type { CardDef, CardType } from "./data";

export const MAX_CUSTOM_CARDS = 7;
export const MIN_CUSTOM_CARDS = 1;

export type CustomCardKind = "atk" | "buff" | "debuff" | "heal" | "defesa" | "compra";

/** Rótulo e explicação de cada tipo de carta que o jogador pode criar. */
export const CUSTOM_KINDS: { id: CustomCardKind; name: string; desc: string }[] = [
  { id: "atk", name: "ATK", desc: "Ataque com o elemento da afinidade: dano direto e dano de Tenacidade." },
  { id: "buff", name: "Buff", desc: "Aprimoramento: ganha Força pelo resto da batalha." },
  { id: "debuff", name: "Debuff", desc: "Aplica o efeito da afinidade no inimigo por 2 turnos (1 PA = 1º estágio, 2 PA = 2º estágio)." },
  { id: "heal", name: "Heal", desc: "Cura o seu HP." },
  { id: "defesa", name: "Defesa", desc: "Ganha Escudo contra o próximo ataque do inimigo." },
  { id: "compra", name: "Compra", desc: "Compra cartas da sua pilha." },
];

export function customKindName(kind: CustomCardKind): string {
  return CUSTOM_KINDS.find((k) => k.id === kind)?.name ?? kind;
}

export interface CustomCard {
  /** Id estável dentro do personagem: "c0".."c6". */
  id: string;
  name: string;
  kind: CustomCardKind;
  /** Custo em PA: 0 (só compra), 1 ou 2. */
  cost: number;
}

export interface GameCharacter {
  id: string;
  name: string;
  raceId: string;
  classId: string;
  affinityId: AffinityId;
  cards: CustomCard[];
  createdAt: number;
  /** Id do preset que originou o personagem, se veio de um preset. */
  presetId?: string;
}

const CHARS_KEY = "cdv-characters-v1";
const SELECTED_KEY = "cdv-selected-character-v1";

function uid(): string {
  return `ch_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function newCharacterId(): string {
  return uid();
}

export function loadCharacters(): GameCharacter[] {
  try {
    const raw = localStorage.getItem(CHARS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is GameCharacter =>
        typeof c === "object" &&
        c !== null &&
        typeof (c as GameCharacter).id === "string" &&
        typeof (c as GameCharacter).name === "string" &&
        Array.isArray((c as GameCharacter).cards),
    );
  } catch {
    return [];
  }
}

export function saveCharacters(chars: GameCharacter[]): void {
  try {
    localStorage.setItem(CHARS_KEY, JSON.stringify(chars));
  } catch {
    // Armazenamento cheio ou indisponível: o jogo continua sem salvar.
  }
}

export function loadSelectedId(): string | null {
  try {
    return localStorage.getItem(SELECTED_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedId(id: string | null): void {
  try {
    if (id) localStorage.setItem(SELECTED_KEY, id);
    else localStorage.removeItem(SELECTED_KEY);
  } catch {
    // Ignora falha de armazenamento.
  }
}

/** Nome padrão de uma carta criada, quando o jogador não digita um. */
export function defaultCardName(kind: CustomCardKind, n: number): string {
  const base: Record<CustomCardKind, string> = {
    atk: "Golpe",
    buff: "Fúria",
    debuff: "Maldição",
    heal: "Cura",
    defesa: "Guarda",
    compra: "Foco",
  };
  return `${base[kind]} ${n}`;
}

/** Efeito de uma carta criada, em números, por tipo e custo. */
export function customCardDef(
  card: CustomCard,
  affinityId: AffinityId,
): CardDef {
  const elem = AFFINITY_ELEM[affinityId];
  const cost = card.cost;
  switch (card.kind) {
    case "atk": {
      const dmg = cost >= 2 ? 13 : 7;
      const ten = cost >= 2 ? 6 : 3;
      return {
        name: card.name,
        type: "atk",
        cost,
        elem,
        desc: `Causa ${dmg} de dano e ${ten} de Tenacidade.`,
        dmg,
        ten,
      };
    }
    case "buff": {
      const str = cost >= 2 ? 4 : 2;
      return {
        name: card.name,
        type: "upg",
        cost,
        elem: "—",
        desc: `Aprimoramento: +${str} de Força nesta batalha.`,
        str,
      };
    }
    case "debuff": {
      const burn = cost >= 2 ? 5 : 3;
      // O debuff aplica o efeito da afinidade, não uma Queimadura
      // genérica: 1 PA = 1º estágio, 2 PA = 2º estágio (o 3º estágio
      // é o auge e aparece só na ficha). Vale para toda carta criada
      // (manual, preset fixo ou gerada) — a afinidade define o efeito.
      const effect = AFFINITY_EFFECTS[affinityId][cost >= 2 ? 1 : 0];
      return {
        name: card.name,
        type: "skl",
        cost,
        elem,
        desc: `Aplica ${effect} ${burn} por 2 turnos.`,
        burn,
        burnName: effect,
      };
    }
    case "heal": {
      const heal = cost >= 2 ? 14 : 8;
      return {
        name: card.name,
        type: "skl",
        cost,
        elem: "—",
        desc: `Cura ${heal} de HP.`,
        heal,
      };
    }
    case "defesa": {
      const block = cost >= 2 ? 15 : 8;
      return {
        name: card.name,
        type: "skl",
        cost,
        elem: "—",
        desc: `Ganha ${block} de Escudo.`,
        block,
      };
    }
    case "compra": {
      const draw = cost >= 1 ? 2 : 1;
      return {
        name: card.name,
        type: "skl",
        cost,
        elem: "—",
        desc: `Compra ${draw} carta${draw > 1 ? "s" : ""}.`,
        draw,
      };
    }
  }
}

/** Tipo de carta do motor (ataque/habilidade/aprimoramento) de uma carta criada. */
export function customCardType(card: CustomCard): CardType {
  if (card.kind === "atk") return "atk";
  if (card.kind === "buff") return "upg";
  return "skl";
}

/** Id da carta dentro do baralho da corrida: "ch_<personagem>_<carta>". */
export function customDeckId(charId: string, card: CustomCard): string {
  return `x_${charId}_${card.id}`;
}

/** HP máximo do personagem: 72 base + bônus do tier da raça + bônus de HP da raça. */
export function characterHpMax(char: GameCharacter): number {
  const race = raceById(char.raceId);
  const tierBonus: Record<string, number> = {
    basic: 0,
    rare: 6,
    legendary: 10,
    extreme: 14,
    extra: 10,
  };
  return (
    72 +
    (race ? (tierBonus[race.tier] ?? 0) : 0) +
    raceStatusBonus(char.raceId).hp
  );
}

/** Bônus inicial de batalha do personagem, pelo atributo da classe. */
export function characterClassBonus(char: GameCharacter): ReturnType<typeof classBonus> {
  const cls = classById(char.classId);
  return classBonus(cls ? cls.primary : "");
}

/** Bônus inicial de batalha do personagem, pelo status da raça
 *  (Força/Escudo/EP/carta — o HP da raça já entra no HP máximo). */
export function characterRaceBonus(char: GameCharacter): ReturnType<typeof classBonus> {
  const b = raceStatusBonus(char.raceId);
  return { str: b.str, block: b.block, ep: b.ep, draw: b.draw };
}
